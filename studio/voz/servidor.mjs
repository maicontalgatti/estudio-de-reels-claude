#!/usr/bin/env node
// Voice Studio — servidor local (só 127.0.0.1). Sem dependências.
//   node studio/voz/servidor.mjs            → http://127.0.0.1:4747
// A chave do Gemini fica no servidor (GEMINI_API_KEY ou studio/voz/.env). Toda geração exige confirmação de custo na interface.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {DIR, DIR_AMOSTRAS, LIVRO, MARKETING, PERFIS, amostra, chave, chaveAmostra, estimar, gravarJson, indice, lerJson, listarVozesApi, perfis, precos} from './gemini.mjs';

const PORTA = Number(process.env.PORTA ?? 4747);
const ESTADO = path.join(DIR, 'estado.json');
const CAT_API = path.join(DIR, 'catalogo-api.json');
const estado = () => lerJson(ESTADO, {favoritas: [], ultimaDirecao: null, ultimoTexto: null, ultimoModelo: null});

const generoPt = (g) => (g === 'male' ? 'masculina' : g === 'female' ? 'feminina' : g === 'neutral' ? 'neutra' : undefined);
function catalogo() {
  const base = lerJson(path.join(DIR, 'catalogo.json'));
  const api = lerJson(CAT_API, null);
  if (api?.vozes) {
    for (const v of base.vozes) {
      const a = api.vozes.find((x) => (x.display_name ?? x.id ?? '').toLowerCase() === v.nome.toLowerCase() || (x.id ?? '').toLowerCase().endsWith(v.nome.toLowerCase()));
      if (a) Object.assign(v, {id: a.id, genero: generoPt(a.gender) ?? v.genero, generoOficial: !!a.gender, descricaoApi: a.description, pitch: a.pitch});
    }
    // biblioteca estendida: vozes NATIVAS pt-BR (o campo `voice` da API recebe o id, ex.: pt-br-advisor-1)
    base.nativas = api.vozes
      .filter((x) => x.language_code === 'pt-BR')
      .map((x) => ({nome: x.id, exibicao: x.display_name, nativa: true, genero: generoPt(x.gender), generoOficial: true, caracteristica: (x.persona || '').split(' | ')[0].replace(/^.*\/\s*/, ''), pt: x.context, descricaoApi: x.description, pitch: x.pitch}));
  }
  return base;
}

const tipos = {'.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json; charset=utf-8'};
function arquivo(res, f) {
  if (!fs.existsSync(f)) return enviar(res, 404, {erro: 'não encontrado'});
  res.writeHead(200, {'Content-Type': tipos[path.extname(f)] ?? 'application/octet-stream', 'Cache-Control': f.endsWith('.wav') ? 'max-age=31536000, immutable' : 'no-cache'});
  fs.createReadStream(f).pipe(res);
}
function enviar(res, status, obj) {
  res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8'});
  res.end(JSON.stringify(obj));
}
const corpo = (req) =>
  new Promise((ok, falha) => {
    let s = '';
    req.on('data', (c) => {
      s += c;
      if (s.length > 2e6) req.destroy();
    });
    req.on('end', () => {
      try {
        ok(s ? JSON.parse(s) : {});
      } catch (e) {
        falha(e);
      }
    });
  });
const seguro = (base, rel) => {
  const f = path.resolve(base, '.' + path.sep + decodeURIComponent(rel));
  return f.startsWith(path.resolve(base)) ? f : null;
};

function registrarPreferencia(linha) {
  const f = path.join(MARKETING, 'preferencias.md');
  let s = fs.readFileSync(f, 'utf8');
  const marca = '## Aprovações (o que funcionou)';
  s = s.includes(marca) ? s.replace(marca, `${marca}\n${linha}`) : s + `\n${linha}\n`;
  fs.writeFileSync(f, s);
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;
  try {
    if (req.method === 'GET') {
      if (p === '/favicon.ico') return res.writeHead(204).end();
      if (p === '/') return arquivo(res, path.join(DIR, 'ui', 'index.html'));
      if (p === '/direcao.mjs') return arquivo(res, path.join(DIR, 'direcao.mjs'));
      if (p.startsWith('/fonts/')) return arquivo(res, seguro(path.join(MARKETING, 'studio', 'video', 'public', 'fonts'), p.slice(7)));
      if (p === '/logo.png') return arquivo(res, path.join(MARKETING, 'studio', 'video', 'public', JSON.parse(fs.readFileSync(path.join(MARKETING, 'studio', 'video', 'src', 'marca.json'), 'utf8')).logos?.principal || 'logos/logo.png'));
      if (p.startsWith('/amostras/')) return arquivo(res, seguro(DIR_AMOSTRAS, p.slice(10)));
      if (p === '/api/estado') {
        const pr = precos();
        return enviar(res, 200, {
          chave: !!chave(),
          catalogo: catalogo(),
          amostras: Object.values(indice()).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)),
          estado: estado(),
          perfis: perfis().perfis,
          custos: lerJson(LIVRO, {totalUsd: 0, chamadas: []}),
          precos: pr,
        });
      }
    }
    if (req.method === 'POST') {
      const b = await corpo(req);
      if (p === '/api/estimar') {
        const idx = indice();
        const itens = b.itens.map((it) => {
          const id = chaveAmostra({modelo: b.modelo, ...it});
          return {voz: it.voz, cache: !!idx[id], ...estimar({modelo: b.modelo, texto: it.texto, estilo: it.estilo, velocidade: b.velocidade})};
        });
        const novos = itens.filter((i) => !i.cache);
        return enviar(res, 200, {itens, totalUsd: +novos.reduce((n, i) => n + i.usd, 0).toFixed(5), novos: novos.length});
      }
      if (p === '/api/gerar') {
        if (!b.confirmado) return enviar(res, 400, {erro: 'Confirme o custo antes de gerar.'});
        const r = await amostra({modelo: b.modelo, voz: b.voz, texto: b.texto, estilo: b.estilo, direcao: b.direcao});
        gravarJson(ESTADO, {...estado(), ultimaDirecao: b.direcao, ultimoTexto: b.texto, ultimoModelo: b.modelo});
        return enviar(res, 200, r);
      }
      if (p === '/api/favorita') {
        const e = estado();
        e.favoritas = e.favoritas.includes(b.voz) ? e.favoritas.filter((v) => v !== b.voz) : [...e.favoritas, b.voz];
        gravarJson(ESTADO, e);
        return enviar(res, 200, e);
      }
      if (p === '/api/perfil') {
        const todos = perfis();
        const am = b.amostraId ? indice()[b.amostraId] : null;
        todos.perfis[b.escopo] = {
          motor: 'gemini',
          voz: b.voz,
          modelo: b.modelo,
          estilo: b.estilo,
          direcao: b.direcao,
          idioma: 'pt-BR',
          amostraAprovada: am ? `studio/voz/amostras/${am.arquivo}` : null,
          textoDaAmostra: am?.texto ?? null,
          aprovadoEm: new Date().toISOString().slice(0, 10),
          aprovadoPor: 'dono da marca (Voice Studio)',
        };
        gravarJson(PERFIS, todos);
        registrarPreferencia(`- ${todos.perfis[b.escopo].aprovadoEm} · [voz] Perfil **${b.escopo}** = Gemini **${b.voz}** (${b.modelo}), direção: ${JSON.stringify(b.direcao)} — aprovado no Voice Studio (perfil em \`marca/vozes/perfis.json\`)`);
        return enviar(res, 200, todos.perfis);
      }
      if (p === '/api/atualizar-catalogo') {
        const vozes = await listarVozesApi();
        gravarJson(CAT_API, {atualizadoEm: new Date().toISOString(), vozes});
        return enviar(res, 200, {total: vozes.length});
      }
    }
    enviar(res, 404, {erro: 'rota inexistente'});
  } catch (e) {
    enviar(res, e.status && e.status < 600 ? e.status : 500, {erro: e.message, detalhe: e.detalhe});
  }
});

servidor.listen(PORTA, '127.0.0.1', () => {
  const u = `http://127.0.0.1:${PORTA}`;
  console.log(`Voice Studio em ${u}  (chave Gemini: ${chave() ? 'configurada' : 'AUSENTE — crie studio/voz/.env'})`);
  if (!process.argv.includes('--nao-abrir')) execFile('cmd', ['/c', 'start', '', u]);
});
