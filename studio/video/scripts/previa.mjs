#!/usr/bin/env node
// Prévia rápida (sem renderizar o vídeo): prancha com frames escolhidos de uma composição, com guias de área segura.
//   node studio/video/scripts/previa.mjs <id> [--frames 0,30,90] [--por-cena 3] [--saida arquivo.png] [--escala 0.4]
// --cenas gancho,pausa filtra cenas · --colunas 6. Padrão: 3 frames por cena (25%, 55%, 85%) lidos do cues.json. Ideal para iterar no visual em ~1 min.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {chromium} from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CHROME} from './plataforma.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const args = process.argv.slice(2);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const id = args[0];
const cues = JSON.parse(fs.readFileSync(path.join(root, 'src', 'producoes', id, 'cues.json'), 'utf8'));
const escala = Number(opt('--escala', '0.4'));
const porCena = Number(opt('--por-cena', '3'));
let frames = [];
if (args.includes('--frames')) frames = opt('--frames').split(',').map((x) => ({f: Number(x), nome: `f${x}`}));
else
  for (const [nome, [a, b]] of Object.entries(cues.scenes).filter(([n]) => !args.includes('--cenas') || opt('--cenas').split(',').includes(n))) {
    const fr = porCena === 1 ? [0.6] : porCena === 2 ? [0.3, 0.8] : [0.25, 0.55, 0.85];
    fr.forEach((p) => frames.push({f: Math.round(a + (b - a) * p), nome}));
  }
const saida = path.resolve(opt('--saida', path.join(root, '..', '..', 'reels', cues.slug, 'qa', 'previa.png')));
fs.mkdirSync(path.dirname(saida), {recursive: true});
const tmp = path.join(path.dirname(saida), '_previa');
fs.mkdirSync(tmp, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public')});
const comp = await selectComposition({serveUrl, id: `Reel-${id}`, inputProps: {guias: true, semAudio: true}});
const imgs = [];
for (const q of frames) {
  const out = path.join(tmp, `${String(q.f).padStart(5, '0')}.jpg`);
  await renderStill({serveUrl, composition: {...comp, props: {guias: true, semAudio: true}}, frame: q.f, output: out, inputProps: {guias: true, semAudio: true}, imageFormat: 'jpeg', jpegQuality: 75, scale: escala});
  imgs.push({...q, b64: fs.readFileSync(out).toString('base64')});
}
const html = `<body style="margin:0;background:#111;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:${Number(opt('--colunas', '6')) * (1080 * escala + 8) + 8}px;font:16px monospace;color:#ddd">${imgs
  .map((i) => `<div><img src="data:image/jpeg;base64,${i.b64}" style="width:${1080 * escala}px;display:block"><div>${i.nome} · f${i.f} · ${(i.f / cues.fps).toFixed(1)}s</div></div>`)
  .join('')}</body>`;
const browser = await chromium.launch({executablePath: CHROME});
const page = await browser.newPage({viewport: {width: 1200, height: 800}});
await page.setContent(html);
await page.screenshot({path: saida, fullPage: true});
await browser.close();
fs.rmSync(tmp, {recursive: true, force: true});
console.log(`prévia: ${saida} (${imgs.length} frames)`);
