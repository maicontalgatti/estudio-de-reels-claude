#!/usr/bin/env node
// Provador de vozes: gera a mesma fala em todas as vozes do catálogo (e velocidades) + página para ouvir e comparar.
//   node studio/video/scripts/provador-vozes.mjs                       gera studio/video/vozes/provador/index.html e abre
//   node studio/video/scripts/provador-vozes.mjs --texto "..."          com outro texto
//   node studio/video/scripts/provador-vozes.mjs --escolher kokoro-dora [--velocidade 1.1]   define a voz padrão do estúdio
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {DIR_VOZES, catalogo, salvarCatalogo, sintetizar} from './audio/vozes.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);

if (args.includes('--escolher')) {
  const id = opt('--escolher');
  const c = catalogo();
  if (!c.vozes[id]) throw new Error(`voz "${id}" não existe: ${Object.keys(c.vozes).join(', ')}`);
  c.padrao = id;
  if (args.includes('--velocidade')) c.vozes[id].velocidade = Number(opt('--velocidade'));
  salvarCatalogo(c);
  console.log(`voz padrão do estúdio: ${id} (${c.vozes[id].nome}) · velocidade ${c.vozes[id].velocidade ?? c.velocidadePadrao}`);
  process.exit(0);
}

const texto = opt('--texto', 'Joãozinho queria ficar rico com inteligência artificial. Tudo começou quando ele descobriu o Claude. Em poucos dias, tinha VPS e agentes de IA. Segurança? Depois a gente vê. Até que acordou com 47 notificações!');
const velocidades = opt('--velocidades', '1,1.15').split(',').map(Number);
const out = path.join(DIR_VOZES, 'provador');
fs.rmSync(out, {recursive: true, force: true});
fs.mkdirSync(out, {recursive: true});
const c = catalogo();
const linhas = [];
for (const [id, v] of Object.entries(c.vozes)) {
  const t0 = Date.now();
  const itens = velocidades.map((vel) => ({texto, saida: path.join(out, `${id}-${vel}.wav`), vel}));
  for (const it of itens) sintetizar(id, [it], {velocidade: it.vel});
  console.log(`${id}: ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  linhas.push({id, v, itens});
}
const html = `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Provador de vozes</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#0E1428;color:#F1F1F1;max-width:980px;margin:40px auto;padding:0 20px}
h1{margin:0 0 4px}p{color:#aab}.v{background:#151C35;border-radius:16px;padding:18px 22px;margin:14px 0;display:grid;grid-template-columns:200px 1fr;gap:10px 20px;align-items:center}
.n{font-weight:800;font-size:22px}.g{color:#BAFF29;font-size:13px;text-transform:uppercase;letter-spacing:.1em}.l{font-size:12px;color:#889}
code{background:#000;padding:3px 8px;border-radius:6px;color:#BAFF29}audio{width:100%}.row{display:flex;gap:12px;align-items:center}.row span{width:70px;font-size:13px;color:#aab}
.p{outline:3px solid #BAFF29}</style>
<h1>Provador de vozes</h1><p>Texto: “${texto}”<br>Todas locais, gratuitas e com licença para uso comercial (detalhe em cada voz). Para escolher a padrão do estúdio:<br><code>node studio/video/scripts/provador-vozes.mjs --escolher ID --velocidade 1.15</code></p>
${linhas
  .map(
    ({id, v, itens}) => `<div class="v${c.padrao === id ? ' p' : ''}"><div><div class="n">${v.nome}${c.padrao === id ? ' ✓' : ''}</div><div class="g">${v.genero} · ${v.motor}</div><div class="l">ID: ${id}<br>${v.licenca}</div></div>
<div>${itens.map((i) => `<div class="row"><span>${i.vel.toFixed(2)}×</span><audio controls preload="none" src="${path.basename(i.saida)}"></audio></div>`).join('')}</div></div>`,
  )
  .join('\n')}
</html>`;
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`provador: ${path.join(out, 'index.html')}`);
if (!args.includes('--nao-abrir')) execFileSync('cmd', ['/c', 'start', '', path.join(out, 'index.html')]);
