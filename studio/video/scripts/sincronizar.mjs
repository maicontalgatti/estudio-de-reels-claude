#!/usr/bin/env node
// Sincronização narração × cenas (reutilizável para qualquer produção narrada).
//
//   node studio/video/scripts/sincronizar.mjs <id> --voz [id] [--velocidade 1.1]  narra com a voz local do estúdio (padrão em vozes/vozes.json; provador: scripts/provador-vozes.mjs)
//   node studio/video/scripts/sincronizar.mjs <id> --guia            gera narração-guia local (voz do Windows) e cronometra por ela
//   node studio/video/scripts/sincronizar.mjs <id> --audio <arquivo>  importa o áudio do CapCut (mp3/wav/m4a…) e ajusta tudo automaticamente
//   node studio/video/scripts/sincronizar.mjs <id> --manual           usa os tempos editados à mão em sincronizacao.json (inicio/fim de cada fala)
//   node studio/video/scripts/sincronizar.mjs <id>                    só regenera cues.json a partir do sincronizacao.json atual
//   --sem-narracao                                                     com --guia: cronometra, mas não usa a voz-guia no vídeo
//
// Fonte de verdade: src/producoes/<id>/sincronizacao.json (textos das falas, cena de cada fala, transições, tempos).
// Saídas: sincronizacao.json (tempos), cues.json (frames, lido pelo vídeo e pela trilha),
//         public/producoes/<slug>/narracao.wav (48 kHz estéreo) e reels/<slug>/narracao.txt + sincronizacao.json.
//
// Marcações no texto das falas (somem do narracao.txt): *palavra* = destaque verde na legenda · !palavra! = destaque vermelho (alerta).

import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {COMPOSITOR, EXE} from './plataforma.mjs';
import {aparar, catalogo, gravarWavMono, lerWavMono, sintetizar} from './audio/vozes.mjs';
import {DIR_AMOSTRAS, amostra as amostraGemini, chaveAmostra, estimar as estimarGemini, indice as indiceGemini, perfis} from '../../voz/gemini.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const marketing = path.resolve(root, '..', '..');
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--audio');
if (!id) {
  console.error('uso: node studio/video/scripts/sincronizar.mjs <id> [--guia | --audio <arquivo> | --manual]');
  process.exit(1);
}
const prod = path.join(root, 'src', 'producoes', id);
const syncPath = path.join(prod, 'sincronizacao.json');
const S = JSON.parse(fs.readFileSync(syncPath, 'utf8'));
const fps = S.fps ?? 30;
const pub = path.join(root, 'public', 'producoes', S.slug);
const out = path.join(marketing, 'reels', S.slug);
fs.mkdirSync(pub, {recursive: true});
fs.mkdirSync(out, {recursive: true});
const ffmpeg = path.join(root, 'node_modules', ...COMPOSITOR.split('/'), 'ffmpeg' + EXE);
const narrWav = path.join(pub, 'narracao.wav');

// ---------- texto ----------
const semMarcas = (t) => t.replace(/!([^!\s]+)!/g, '$1').replace(/\*/g, '');
const norm = (w) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
/** Sílabas aproximadas (números e siglas são lidos por extenso: 47 ≈ 5, VPS ≈ 3, IA ≈ 2). */
const silabas = (w) => {
  const so = w.replace(/[^\p{L}\d]/gu, '');
  if (/^\d+$/.test(so)) return so.length * 2.5;
  if (so.length > 1 && so === so.toUpperCase() && /\p{L}/u.test(so)) return so.length * 1.2;
  return Math.max(1, (norm(w).match(/[aeiouy]+/g) || []).length);
};
/** Tokens de uma fala: texto exibido, chave normalizada, destaque (g/r) e pontuação final. */
function tokens(texto) {
  let clean = '';
  const flag = [];
  let g = false;
  for (let i = 0; i < texto.length; ) {
    const ch = texto[i];
    if (ch === '*') {
      g = !g;
      i++;
      continue;
    }
    const m = ch === '!' ? texto.slice(i).match(/^!([^!\s]+)!/) : null;
    if (m) {
      for (const c of m[1]) (clean += c), flag.push('r');
      i += m[0].length;
      continue;
    }
    clean += ch;
    flag.push(g ? 'g' : null);
    i++;
  }
  const out = [];
  for (const m of clean.matchAll(/\S+/g)) {
    const w = m[0];
    const pont = (w.match(/[.,:;?!]+$/) || [''])[0];
    out.push({t: w.replace(/[.,:;]+$/, ''), key: norm(w), k: flag[m.index] ?? undefined, pont});
  }
  return out;
}
const falas = S.falas.map((f) => ({...f, tok: tokens(f.texto)}));
const textoNarrado = falas.map((f) => semMarcas(f.texto).replace(/\s+/g, ' ').trim()).join('\n');

// ---------- áudio ----------
function lerWav(file) {
  const b = fs.readFileSync(file);
  let p = 12;
  let fmt;
  let data;
  while (p < b.length - 8) {
    const idc = b.toString('ascii', p, p + 4);
    const sz = b.readUInt32LE(p + 4);
    if (idc === 'fmt ') fmt = {ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22)};
    if (idc === 'data') data = b.subarray(p + 8, p + 8 + sz);
    p += 8 + sz + (sz % 2);
  }
  const n = Math.floor(data.length / (2 * fmt.ch));
  const mono = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2) / 32768;
    mono[i] = s / fmt.ch;
  }
  return {sr: fmt.sr, mono, dur: n / fmt.sr};
}
function converter(src) {
  execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', src, '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', narrWav]);
}
/** Envelope em janelas de 10 ms (dB) + limiar adaptativo → trechos de fala e silêncios. */
function analisar(file) {
  const {sr, mono, dur} = lerWav(file);
  const win = Math.round(sr * 0.01);
  const db = [];
  for (let i = 0; i + win <= mono.length; i += win) {
    let e = 0;
    for (let k = i; k < i + win; k++) e += mono[k] * mono[k];
    db.push(10 * Math.log10(e / win + 1e-12));
  }
  const sorted = [...db].sort((a, b) => a - b);
  const piso = sorted[Math.floor(sorted.length * 0.08)];
  const voz = sorted[Math.floor(sorted.length * 0.9)];
  const thr = Math.max(piso + 8, voz - 30);
  const ativo = db.map((d) => d > thr);
  // silêncios ≥ 90 ms
  const gaps = [];
  let i0 = null;
  for (let i = 0; i <= ativo.length; i++) {
    const a = i < ativo.length ? ativo[i] : true;
    if (!a && i0 === null) i0 = i;
    if (a && i0 !== null) {
      if (i - i0 >= 9) gaps.push({a: i0 / 100, b: i / 100});
      i0 = null;
    }
  }
  // estalos < 60 ms entre dois silêncios não são fala: une os silêncios (evita palavras "espremidas" num trecho de 1 ms)
  for (let k = gaps.length - 1; k > 0; k--) if (gaps[k].a - gaps[k - 1].b < 0.06) gaps.splice(k - 1, 2, {a: gaps[k - 1].a, b: gaps[k].b});
  const primeiro = ativo.indexOf(true) / 100;
  const ultimo = (ativo.lastIndexOf(true) + 1) / 100;
  return {dur, gaps: gaps.filter((g) => g.a > primeiro && g.b < ultimo), inicio: primeiro, fim: ultimo};
}

/** Distribui as palavras de uma fala entre [a,b], usando silêncios internos para ancorar palavras após pontuação. */
function distribuir(f, a, b, gaps) {
  const tok = f.tok;
  const pesos = tok.map((t) => silabas(t.t) + 0.6);
  const total = pesos.reduce((x, y) => x + y, 0);
  const est = [];
  let acc = 0;
  tok.forEach((t, i) => {
    est.push(a + ((b - a) * acc) / total);
    acc += pesos[i];
  });
  // âncoras: palavra que vem depois de pontuação ↔ silêncio interno mais próximo
  const internos = gaps.filter((g) => g.a > a + 0.15 && g.b < b - 0.1);
  const ancoras = [{i: 0, t: a}];
  const usados = new Set();
  tok.forEach((t, i) => {
    if (i === 0 || !tok[i - 1].pont) return;
    let melhor = null;
    internos.forEach((g, gi) => {
      if (usados.has(gi)) return;
      const d = Math.abs(g.b - est[i]);
      if (d < 0.6 && (!melhor || d < melhor.d)) melhor = {gi, d, t: g.b};
    });
    if (melhor && melhor.t > ancoras[ancoras.length - 1].t) {
      usados.add(melhor.gi);
      ancoras.push({i, t: melhor.t, fimAnterior: internos[melhor.gi].a});
    }
  });
  ancoras.push({i: tok.length, t: b});
  const palavras = [];
  for (let k = 0; k < ancoras.length - 1; k++) {
    const {i: i0, t: t0} = ancoras[k];
    const {i: i1} = ancoras[k + 1];
    const t1 = ancoras[k + 1].fimAnterior ?? ancoras[k + 1].t;
    const ps = pesos.slice(i0, i1);
    const tot = ps.reduce((x, y) => x + y, 0);
    let c = 0;
    for (let i = i0; i < i1; i++) {
      palavras.push({t: tok[i].t, i: +(t0 + ((t1 - t0) * c) / tot).toFixed(3)});
      c += pesos[i];
    }
  }
  return palavras;
}

let modo = args.includes('--voz') ? 'voz' : args.includes('--guia') ? 'guia' : args.includes('--audio') ? 'audio' : args.includes('--manual') ? 'manual' : 'derivar';

// ---------- perfil de voz aprovado (Voice Studio / Gemini TTS) ----------
// --voz sem id → perfil da produção (sincronizacao.json "perfilVoz", ex.: "serie-principal") em marca/vozes/perfis.json.
// --voz gemini:<Voz> → força uma voz Gemini com o estilo do perfil. --voz <id-local> → Piper/Kokoro (vozes/vozes.json).
let audioEntrada = null;
let usadoGemini = null;
if (modo === 'voz') {
  const vozArg = args[args.indexOf('--voz') + 1];
  const explicito = vozArg && !vozArg.startsWith('--') && vozArg !== id ? vozArg : null;
  const todos = perfis().perfis;
  const nomePerfil = S.perfilVoz ?? 'estudio';
  const perfil = todos[nomePerfil];
  const querGemini = explicito ? explicito.startsWith('gemini:') : perfil?.motor === 'gemini';
  if (!explicito && !perfil && !catalogo().padrao) {
    console.error(`Nenhuma voz aprovada para "${nomePerfil}". Abra o Voice Studio (node studio/voz/servidor.mjs), ouça, compare e defina a padrão.`);
    process.exit(1);
  }
  if (querGemini) {
    const voz = explicito ? explicito.slice(7) : perfil.voz;
    const cfg = {modelo: perfil?.modelo ?? 'gemini-3.8-flash-tts', voz, estilo: perfil?.estilo ?? '', direcao: perfil?.direcao};
    const texto = falas.map((f) => semMarcas(f.texto).replace(/\s+/g, ' ').trim()).join('\n');
    const est = estimarGemini({modelo: cfg.modelo, texto, estilo: cfg.estilo, velocidade: cfg.direcao?.velocidade ?? 5});
    const emCache = !!indiceGemini()[chaveAmostra({...cfg, texto})];
    console.log(`voz Gemini: ${voz} · ${cfg.modelo} · perfil "${explicito ? 'manual' : nomePerfil}" · ${emCache ? 'em cache (grátis)' : `estimativa ≈ ${est.segundos}s · US$ ${est.usd}`}`);
    if (!emCache && !args.includes('--confirmar-custo')) {
      console.error('Geração paga: confira a estimativa acima e repita com --confirmar-custo.');
      process.exit(3);
    }
    const r = await amostraGemini({...cfg, texto, origem: `narracao:${id}`});
    audioEntrada = path.join(DIR_AMOSTRAS, r.arquivo);
    // --alvo N: ajusta o andamento do áudio (atempo, 0,85–1,25×) para o vídeo durar ≈ N s
    if (args.includes('--alvo')) {
      const alvo = Number(args[args.indexOf('--alvo') + 1]);
      const segs = r.segundos;
      const k = Math.min(1.25, Math.max(0.85, (segs + (S.respiroFinal ?? 0.6) + (S.cauda ?? 2.8)) / alvo));
      const ajustado = path.join(pub, '_gemini-ajustado.wav');
      execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', audioEntrada, '-af', `atempo=${k.toFixed(3)}`, ajustado]);
      audioEntrada = ajustado;
      console.log(`andamento ajustado ${k.toFixed(3)}× para ≈ ${alvo}s`);
    }
    usadoGemini = {perfil: explicito ? null : nomePerfil, motor: 'gemini', voz, modelo: cfg.modelo, estilo: cfg.estilo, custoUsd: r.cache ? 0 : r.custo?.usd};
    modo = 'audio';
  } else if (explicito || !perfil) {
    // segue para o modo de voz local (Piper/Kokoro)
  } else {
    console.error(`Perfil "${nomePerfil}" usa motor "${perfil.motor}", não suportado.`);
    process.exit(1);
  }
}


if (modo === 'guia') {
  const base = path.join(pub, '_guia');
  execFileSync('powershell', ['-ExecutionPolicy', 'Bypass', '-File', path.join(here, 'audio', 'narrar.ps1'), '-Texto', textoNarrado.replace(/\n/g, ' '), '-Saida', base, '-Velocidade', String(S.guia?.velocidade ?? 6), '-Voz', S.guia?.voz ?? 'Microsoft Maria Desktop'], {stdio: 'inherit'});
  const sapi = JSON.parse(fs.readFileSync(base + '.palavras.json', 'utf8').replace(/^﻿/, '')).map((w) => ({key: norm(w.texto), t: w.inicioMs / 1000}));
  converter(base + '.wav');
  const an = analisar(narrWav);
  // alinhamento sequencial tolerante (números viram várias palavras na voz sintetizada)
  let j = 0;
  for (const f of falas) {
    f.palavras = [];
    for (const tk of f.tok) {
      let achou = -1;
      for (let d = 0; d < 6 && j + d < sapi.length; d++)
        if (sapi[j + d].key === tk.key || (tk.key && sapi[j + d].key.startsWith(tk.key.slice(0, 4)))) {
          achou = j + d;
          break;
        }
      if (achou >= 0) {
        f.palavras.push({t: tk.t, i: +sapi[achou].t.toFixed(3)});
        j = achou + 1;
      } else f.palavras.push({t: tk.t, i: null});
    }
  }
  falas.forEach((f, fi) => {
    // interpola palavras sem par
    f.palavras.forEach((p, i) => {
      if (p.i !== null) return;
      const prev = f.palavras.slice(0, i).reverse().find((x) => x.i !== null);
      const next = f.palavras.slice(i + 1).find((x) => x.i !== null);
      p.i = +(((prev?.i ?? next.i - 0.3) + (next?.i ?? prev.i + 0.6)) / 2).toFixed(3);
    });
    f.inicio = f.palavras[0].i;
    const prox = falas[fi + 1];
    const limite = prox ? sapi.find((w, k) => k > 0 && w.t > f.palavras[f.palavras.length - 1].i && prox.tok[0].key === w.key)?.t ?? an.fim : an.fim;
    // fim = último instante com voz antes do limite
    const antes = an.gaps.filter((g) => g.b <= limite + 0.02 && g.a > f.palavras[f.palavras.length - 1].i);
    f.fim = +(antes.length ? antes[antes.length - 1].a : Math.min(limite, an.fim)).toFixed(3);
  });
  S.fonte = args.includes('--sem-narracao') ? 'guia-local (sem voz no vídeo)' : 'guia-local';
  S.audio = args.includes('--sem-narracao') ? null : 'narracao.wav';
  fs.rmSync(base + '.wav', {force: true});
  fs.rmSync(base + '.palavras.json', {force: true});
}

if (modo === 'audio') {
  const src = audioEntrada ?? path.resolve(args[args.indexOf('--audio') + 1]);
  if (!fs.existsSync(src)) throw new Error(`áudio não encontrado: ${src}`);
  converter(src);
  const an = analisar(narrWav);
  // Alinhamento por FRASE: cada pontuação forte (. ? !) vira uma âncora que precisa cair num silêncio.
  // Programação dinâmica: posição esperada (proporcional às sílabas) × duração do silêncio.
  const frases = [];
  falas.forEach((f, fi) => {
    let ini = 0;
    f.tok.forEach((t, i) => {
      if (/[.?!]/.test(t.pont) || i === f.tok.length - 1) {
        frases.push({fi, de: ini, ate: i + 1});
        ini = i + 1;
      }
    });
  });
  const K = frases.length;
  const sil = frases.map((fr) => falas[fr.fi].tok.slice(fr.de, fr.ate).reduce((n, t) => n + silabas(t.t) + 0.6, 0));
  const totalS = sil.reduce((a, b) => a + b, 0);
  const span = an.fim - an.inicio;
  const esperado = [];
  let acc = 0;
  for (let k = 0; k < K - 1; k++) esperado.push(an.inicio + (span * (acc += sil[k])) / totalS);
  const G = an.gaps;
  if (G.length < K - 1) throw new Error(`só ${G.length} pausas detectadas para ${K} frases — use --manual`);
  const custo = (k, g) => (((G[g].a + G[g].b) / 2 - esperado[k]) / 2.5) ** 2 - 8 * Math.min(G[g].b - G[g].a, 0.6);
  const dp = Array.from({length: K - 1}, () => new Array(G.length).fill(Infinity));
  const de = Array.from({length: K - 1}, () => new Array(G.length).fill(-1));
  for (let g = 0; g < G.length; g++) dp[0][g] = custo(0, g);
  for (let k = 1; k < K - 1; k++)
    for (let g = k; g < G.length; g++)
      for (let h = k - 1; h < g; h++)
        if (dp[k - 1][h] + custo(k, g) < dp[k][g]) {
          dp[k][g] = dp[k - 1][h] + custo(k, g);
          de[k][g] = h;
        }
  let g = dp[K - 2].indexOf(Math.min(...dp[K - 2]));
  const escolha = [];
  for (let k = K - 2; k >= 0; k--) {
    escolha.unshift(G[g]);
    g = de[k][g];
  }
  falas.forEach((f) => (f.palavras = []));
  frases.forEach((fr, k) => {
    const a = k === 0 ? an.inicio : escolha[k - 1].b;
    const b = k === K - 1 ? an.fim : escolha[k].a;
    const f = falas[fr.fi];
    if (fr.de === 0) f.inicio = +a.toFixed(3);
    if (fr.ate === f.tok.length) f.fim = +b.toFixed(3);
    f.palavras.push(...distribuir({tok: f.tok.slice(fr.de, fr.ate)}, a, b, G));
  });
  S.fonte = usadoGemini ? `gemini: ${usadoGemini.voz} (${usadoGemini.modelo})${usadoGemini.perfil ? ' · perfil ' + usadoGemini.perfil : ''}` : `capcut (${path.basename(src)})`;
  if (usadoGemini) S.voz = usadoGemini;
  S.audio = 'narracao.wav';
}

if (modo === 'voz') {
  // Narração com voz local do estúdio (Piper/Kokoro): cada FRASE é sintetizada à parte e montada com pausas
  // controladas — os limites de frase/fala ficam exatos; as palavras se distribuem dentro de cada frase.
  const cat = catalogo();
  const vozArg = args[args.indexOf('--voz') + 1];
  const vozId = vozArg && !vozArg.startsWith('--') && vozArg !== id ? vozArg : S.voz?.id ?? cat.padrao;
  if (!vozId) throw new Error('Nenhuma voz padrão. Escolha no provador: node studio/video/scripts/provador-vozes.mjs');
  let vel = args.includes('--velocidade') ? Number(args[args.indexOf('--velocidade') + 1]) : S.voz?.velocidade ?? cat.vozes[vozId]?.velocidade ?? cat.velocidadePadrao ?? 1;
  const pausas = {...cat.pausas, ...(S.pausas ?? {})};
  const frases = [];
  falas.forEach((f, fi) => {
    let ini = 0;
    f.tok.forEach((t, i) => {
      if (/[.?!]/.test(t.pont) || i === f.tok.length - 1) {
        frases.push({fi, de: ini, ate: i + 1, texto: f.tok.slice(ini, i + 1).map((x) => x.t + (/[.?!:,;]/.test(x.pont) && !x.t.endsWith(x.pont) ? x.pont : '')).join(' ')});
        ini = i + 1;
      }
    });
  });
  const tmpDir = fs.mkdtempSync(path.join(pub, '_voz-'));
  const gerar = (v) => {
    sintetizar(vozId, frases.map((fr, k) => ({texto: fr.texto, saida: path.join(tmpDir, `${k}.wav`)})), {velocidade: v});
    return frases.map((fr, k) => lerWavMono(path.join(tmpDir, `${k}.wav`)));
  };
  let partes = gerar(vel);
  // --alvo N: ajusta a velocidade para o vídeo inteiro durar ≈ N segundos (2 iterações; limites 0,8×–1,6×)
  const alvo = args.includes('--alvo') ? Number(args[args.indexOf('--alvo') + 1]) : S.voz?.alvo;
  if (alvo) {
    const pausasTot = pausas.inicio + frases.slice(1).reduce((n, fr, k) => n + (fr.fi !== frases[k].fi ? pausas.fala : pausas.frase), 0);
    const disponivel = alvo - (S.respiroFinal ?? 0.6) - (S.cauda ?? 2.8) - pausasTot;
    for (let it = 0; it < 2; it++) {
      const fala = partes.reduce((n, p) => n + aparar(p.x, p.sr).length / p.sr, 0);
      const novo = Math.min(1.6, Math.max(0.8, +((vel * fala) / disponivel).toFixed(3)));
      if (Math.abs(novo - vel) < 0.01) break;
      vel = novo;
      partes = gerar(vel);
    }
  }
  console.log(`voz: ${vozId} (${cat.vozes[vozId].nome}) · velocidade ${vel} · ${frases.length} frases`);
  const sr = partes[0].sr;
  const blocos = [];
  let t = pausas.inicio;
  const lim = [];
  frases.forEach((fr, k) => {
    const x = aparar(partes[k].x, sr);
    lim.push([t, t + x.length / sr]);
    blocos.push({at: Math.round(t * sr), x});
    t += x.length / sr + (k < frases.length - 1 ? (frases[k + 1].fi !== fr.fi ? pausas.fala : pausas.frase) : 0.4);
  });
  const total = new Float32Array(Math.ceil(t * sr));
  for (const b of blocos) total.set(b.x, b.at);
  // normaliza a voz em -3 dBFS de pico
  let pk = 0;
  for (const v of total) pk = Math.max(pk, Math.abs(v));
  for (let i = 0; i < total.length; i++) total[i] *= 0.708 / (pk || 1);
  const mono = path.join(tmpDir, 'mono.wav');
  gravarWavMono(mono, total, sr);
  converter(mono);
  fs.rmSync(tmpDir, {recursive: true, force: true});
  const G = analisar(narrWav).gaps;
  falas.forEach((f) => (f.palavras = []));
  frases.forEach((fr, k) => {
    const f = falas[fr.fi];
    const [a, b] = lim[k];
    if (fr.de === 0) f.inicio = +a.toFixed(3);
    if (fr.ate === f.tok.length) f.fim = +b.toFixed(3);
    f.palavras.push(...distribuir({tok: f.tok.slice(fr.de, fr.ate)}, a, b, G));
  });
  S.fonte = `voz local: ${vozId} (${cat.vozes[vozId].nome}, ${cat.vozes[vozId].motor}) · ${vel}×`;
  S.voz = {id: vozId, velocidade: vel, ...(alvo ? {alvo} : {})};
  S.audio = 'narracao.wav';
}

if (modo === 'manual') {
  const gaps = fs.existsSync(narrWav) ? analisar(narrWav).gaps : [];
  falas.forEach((f) => {
    if (typeof f.inicio !== 'number' || typeof f.fim !== 'number') throw new Error(`${f.id}: defina "inicio" e "fim" (segundos)`);
    const ok = Array.isArray(f.palavras) && f.palavras.length === f.tok.length && f.palavras.every((p) => p.i >= f.inicio - 0.01 && p.i < f.fim);
    if (!ok) f.palavras = distribuir(f, f.inicio, f.fim, gaps);
  });
  S.fonte = 'manual';
}

// ---------- alinhamento palavra a palavra por transcrição local (faster-whisper, offline e gratuito) ----------
// Roda depois de --audio / --voz (e com --transcrever sobre a narracao.wav existente). Substitui as estimativas por sílaba
// pelos tempos reais de cada palavra. Desligar: --sem-transcricao.
function alinharPorTranscricao() {
  const py = path.join(root, 'vozes', 'venv', process.platform === 'win32' ? 'Scripts' : 'bin', process.platform === 'win32' ? 'python.exe' : 'python');
  const scr = path.join(root, 'vozes', 'transcrever.py');
  if (!fs.existsSync(py) || !fs.existsSync(path.join(root, 'vozes', 'venv')) || !fs.existsSync(narrWav)) {
    console.log('transcrição: faster-whisper indisponível — mantendo tempos estimados (ver INSTALAR.md)');
    return false;
  }
  const tmpTxt = path.join(pub, '_roteiro.txt');
  const tmpJson = path.join(pub, '_transcricao.json');
  fs.writeFileSync(tmpTxt, textoNarrado);
  execFileSync(py, ['-I', scr, narrWav, tmpJson, S.modeloTranscricao ?? 'base', tmpTxt], {stdio: ['ignore', 'inherit', 'inherit']});
  // formas faladas × escritas que o Whisper normaliza (pra→para, pro→para, tá→esta, 47→quarentaesete fica por conta do sim)
  const ALIAS = {pra: 'para', pro: 'para', pros: 'para', ta: 'esta', to: 'estou', ce: 'voce', cê: 'voce'};
  const asr = JSON.parse(fs.readFileSync(tmpJson, 'utf8')).map((w) => ({...w, key: ALIAS[norm(w.w)] ?? norm(w.w)}));
  fs.rmSync(tmpTxt, {force: true});
  // Needleman–Wunsch entre as palavras do roteiro e as reconhecidas
  const ref = falas.flatMap((f, fi) => f.tok.map((t, ti) => ({fi, ti, key: ALIAS[t.key] ?? t.key})));
  const sim = (a, b) => (a === b ? 3 : a.length >= 3 && b.length >= 3 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)) || a.slice(-4) === b.slice(-4)) ? 1.5 : -1.5);
  const n = ref.length;
  const m = asr.length;
  const D = Array.from({length: n + 1}, (_, i) => Float64Array.from({length: m + 1}, (_, j) => -(i + j) * 0.6));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.max(D[i - 1][j - 1] + sim(ref[i - 1].key, asr[j - 1].key), D[i - 1][j] - 0.6, D[i][j - 1] - 0.6);
  const par = new Array(n).fill(null);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    if (D[i][j] === D[i - 1][j - 1] + sim(ref[i - 1].key, asr[j - 1].key)) {
      if (sim(ref[i - 1].key, asr[j - 1].key) > 0) par[i - 1] = asr[j - 1];
      i--, j--;
    } else if (D[i][j] === D[i - 1][j] - 0.6) i--;
    else j--;
  }
  const casadas = par.filter(Boolean).length;
  if (casadas < n * 0.6) {
    console.log(`transcrição: só ${casadas}/${n} palavras reconhecidas — mantendo tempos estimados`);
    return false;
  }
  // interpola as palavras sem par entre vizinhas reconhecidas
  const tempos = par.map((p) => (p ? {i: p.s, e: p.e} : null));
  for (let k = 0; k < n; k++) {
    if (tempos[k]) continue;
    let a = k - 1;
    while (a >= 0 && !tempos[a]) a--;
    let b = k + 1;
    while (b < n && !tempos[b]) b++;
    const ta = a >= 0 ? tempos[a].e : (tempos[b]?.i ?? 0) - 0.3;
    const tb = b < n ? tempos[b].i : ta + 0.4 * (k - a);
    tempos[k] = {i: ta + ((tb - ta) * (k - a)) / (b - a), e: ta + ((tb - ta) * (k - a + 1)) / (b - a), interp: true};
  }
  falas.forEach((f) => (f.palavras = []));
  ref.forEach((r, k) => falas[r.fi].palavras.push({t: falas[r.fi].tok[r.ti].t, i: +tempos[k].i.toFixed(3)}));
  // monotonia + início/fim de cada fala
  let ult = 0;
  falas.forEach((f, fi) => {
    f.palavras.forEach((p) => (p.i = ult = +Math.max(p.i, ult + 0.04).toFixed(3)));
    const kUlt = ref.findLastIndex((r) => r.fi === fi);
    f.inicio = f.palavras[0].i;
    f.fim = +Math.max(tempos[kUlt].e, f.palavras[f.palavras.length - 1].i + 0.15).toFixed(3);
  });
  falas.forEach((f, fi) => {
    const prox = falas[fi + 1];
    if (prox && f.fim > prox.inicio - 0.02) f.fim = +(prox.inicio - 0.02).toFixed(3);
  });
  if (casadas < n * 0.9) console.log(`ATENÇÃO: só ${casadas}/${n} palavras casaram com a transcrição — conferir a sincronia antes de entregar.`);
  console.log(`transcrição: ${casadas}/${n} palavras com tempo real (faster-whisper ${S.modeloTranscricao ?? 'base'})`);
  S.alinhamento = `transcrição local (${casadas}/${n} palavras)`;
  return true;
}
if ((modo === 'audio' || modo === 'voz' || args.includes('--transcrever')) && !args.includes('--sem-transcricao')) alinharPorTranscricao();

if (modo === 'derivar' && falas.some((f) => typeof f.inicio !== 'number')) {
  console.error('Sem tempos ainda. Rode com --guia, --audio <arquivo> ou --manual.');
  process.exit(1);
}

// ---------- grava sincronizacao.json (tempos em segundos) ----------
S.falas = falas.map(({tok, ...f}) => ({...f, palavras: f.palavras}));
S.narracao = textoNarrado;
S.instrucoes =
  'Tempos em segundos. Ajuste manual: edite inicio/fim das falas (apague "palavras" para redistribuir) e rode `node studio/video/scripts/sincronizar.mjs ' +
  id +
  ' --manual`. Deslocar uma cena: "deslocamento" (s) na cena. Importar áudio do CapCut: `--audio caminho/do/arquivo.mp3`. Depois: `node studio/video/scripts/produzir.mjs ' +
  id +
  '`.';

// ---------- deriva cenas (frames) ----------
const F = (s) => Math.round(s * fps);
const cenaIds = S.cenas.map((c) => c.id);
const inicioCena = {};
for (const c of S.cenas) {
  const fs0 = S.falas.filter((f) => f.cena === c.id);
  if (fs0.length) inicioCena[c.id] = Math.max(0, fs0[0].inicio - (S.antecipacao ?? 0.12) + (c.deslocamento ?? 0));
}
inicioCena[cenaIds[0]] = 0;
const ultimaFala = S.falas[S.falas.length - 1];
const ultimaCenaFalada = [...cenaIds].reverse().find((c) => inicioCena[c] !== undefined);
const semFala = cenaIds.filter((c) => inicioCena[c] === undefined);
let t = ultimaFala.fim + (S.respiroFinal ?? 0.6);
for (const c of semFala) inicioCena[c] = t; // cenas finais sem fala (assinatura)
const dur = t + (semFala.length ? S.cauda ?? 2.8 : 0);
const scenes = {};
cenaIds.forEach((c, i) => (scenes[c] = [F(inicioCena[c]), i < cenaIds.length - 1 ? F(inicioCena[cenaIds[i + 1]]) : F(dur)]));
const LEN = {whip: 8, whipReverso: 8, flash: 6, crt: 12, glitch: 8, slash: 14, push: 10, celulas: 14, ctrlv: 12, succao: 14, puxar: 12, notificacao: 12, carregando: 16, calendario: 14, relogio: 14, barras: 14, despertador: 14, envelope: 14, pane: 12, energia: 16, poeira: 14, plugue: 12, pagina: 14, postit: 14, embaralhar: 14, corte: 0};
const transitions = {};
const saidas = {};
S.cenas.forEach((c, i) => {
  if (i === S.cenas.length - 1) return;
  saidas[c.id] = c.transicaoSaida ?? 'corte';
  if (saidas[c.id] !== 'corte') transitions[scenes[c.id][1]] = saidas[c.id];
});
const cues = {
  '//': `GERADO por scripts/sincronizar.mjs a partir de sincronizacao.json (${S.fonte}). Não editar à mão.`,
  slug: S.slug,
  fps,
  durationInFrames: F(dur),
  transition: 8,
  transicoes: LEN,
  scenes,
  saidas,
  transitions,
  narracao: S.audio ?? null,
  ultimaCenaFalada,
  falas: falas.map((f) => ({
    id: f.id,
    cena: f.cena,
    a: F(f.inicio),
    b: F(f.fim),
    palavras: f.palavras.map((p, i) => ({t: f.tok[i].t, f: F(p.i), fim: i < f.palavras.length - 1 ? F(f.palavras[i + 1].i) : F(f.fim), k: f.tok[i].k, p: f.tok[i].pont || undefined})),
  })),
};
fs.writeFileSync(syncPath, JSON.stringify(S, null, 1));
fs.writeFileSync(path.join(prod, 'cues.json'), JSON.stringify(cues, null, 1));
fs.writeFileSync(path.join(out, 'narracao.txt'), textoNarrado + '\n');
fs.copyFileSync(syncPath, path.join(out, 'sincronizacao.json'));
console.log(`sincronização (${S.fonte}): ${(dur).toFixed(2)} s · ${cues.durationInFrames} frames`);
for (const c of cenaIds) console.log(`  ${c.padEnd(12)} ${(scenes[c][0] / fps).toFixed(2).padStart(6)}s → ${(scenes[c][1] / fps).toFixed(2).padStart(6)}s  (${((scenes[c][1] - scenes[c][0]) / fps).toFixed(2)} s)`);
