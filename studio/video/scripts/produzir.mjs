#!/usr/bin/env node
// Pipeline de produção de vídeos verticais do estúdio.
//
//   node studio/video/scripts/produzir.mjs <id> [--data AAAA-MM-DD] [--so-qa]
//
//   <id>  = pasta em src/producoes/<id>/ (composições "Reel-<id>" e "Capa-<id>" registradas no Root.tsx)
//
// Etapas: trilha (trilha.mjs) → render MP4 H.264 1080×1920 30fps + AAC → faststart → capa.png →
//         QA (ffprobe, frames decodificados do MP4 final, frames com guias de área segura,
//         prancha de contato, gráfico de sincronia áudio×cenas, níveis) → arquivos-fonte/.
// Saída: <raiz>/reels/<data>-<id>/

import {bundle} from '@remotion/bundler';
import {ensureBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {chromium} from 'playwright-core';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {CHROME, COMPOSITOR, EXE} from './plataforma.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..'); // studio/video
const marketing = path.resolve(root, '..', '..');
const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
if (!id) {
  console.error('uso: node studio/video/scripts/produzir.mjs <id> [--data AAAA-MM-DD] [--so-qa]');
  process.exit(1);
}
// 0) Ambiente permanente: só verifica (nunca reinstala aqui). Se faltar algo, orienta o reparo pontual.
try {
  execFileSync(process.execPath, [path.join(here, 'verificar-ambiente.mjs'), '--silencioso'], {stdio: 'inherit'});
} catch {
  console.error('Ambiente incompleto. Rode: node studio/video/scripts/verificar-ambiente.mjs --reparar');
  process.exit(1);
}
const prodSrc = path.join(root, 'src', 'producoes', id);
const cues = JSON.parse(fs.readFileSync(path.join(prodSrc, 'cues.json'), 'utf8'));
const slug = cues.slug; // ex.: 2026-11-25-institucional-tecnologia
const outDir = path.join(marketing, 'reels', slug);
const qaDir = path.join(outDir, 'qa');
const fonteDir = path.join(outDir, 'arquivos-fonte');
const soQa = args.includes('--so-qa');
fs.mkdirSync(qaDir, {recursive: true});

const FF = path.join(root, 'node_modules', ...COMPOSITOR.split('/'));
const ffmpeg = path.join(FF, 'ffmpeg' + EXE);
const ffprobe = path.join(FF, 'ffprobe' + EXE);
const t0 = Date.now();
const log = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s] ${m}`);
const tmp = path.join(outDir, '_render.mp4');
const mp4 = path.join(outDir, 'reel.mp4');

// 1) Trilha
const publicDir = path.join(root, 'public', 'producoes', slug);
fs.mkdirSync(publicDir, {recursive: true});
const wav = path.join(publicDir, 'trilha.wav');
if (fs.existsSync(path.join(prodSrc, 'trilha.mjs'))) {
  execFileSync(process.execPath, [path.join(prodSrc, 'trilha.mjs'), wav], {stdio: 'inherit'});
}

// 2) Bundle + render
log('empacotando projeto…');
await ensureBrowser();
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public')});
const comp = await selectComposition({serveUrl, id: `Reel-${id}`, inputProps: {guias: false}});
if (!soQa) {
  log(`renderizando ${comp.id} · ${comp.width}×${comp.height} · ${comp.fps}fps · ${comp.durationInFrames} frames`);
  let last = -1;
  await renderMedia({
    serveUrl,
    composition: comp,
    codec: 'h264',
    crf: 17,
    x264Preset: 'slow',
    pixelFormat: 'yuv420p',
    colorSpace: 'bt709',
    imageFormat: 'jpeg',
    jpegQuality: 95,
    audioCodec: 'aac',
    audioBitrate: '320k',
    outputLocation: tmp,
    inputProps: {guias: false},
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) {
        last = p;
        log(`  ${p * 10}%`);
      }
    },
  });
  // faststart (moov no início — reprodução imediata/upload mais robusto)
  execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', mp4]);
  fs.rmSync(tmp, {force: true});

  // Produções narradas: versão sem narração (mesma imagem e legendas; música + efeitos), para narrar no CapCut
  if ('semNarracao' in (comp.defaultProps ?? {}) && fs.existsSync(path.join(publicDir, 'trilha-sem-narracao.wav'))) {
    log('renderizando versão sem narração…');
    const comp2 = await selectComposition({serveUrl, id: `Reel-${id}`, inputProps: {guias: false, semNarracao: true}});
    await renderMedia({serveUrl, composition: comp2, codec: 'h264', crf: 17, x264Preset: 'slow', pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'jpeg', jpegQuality: 95, audioCodec: 'aac', audioBitrate: '320k', outputLocation: tmp, inputProps: {guias: false, semNarracao: true}});
    execFileSync(ffmpeg, ['-y', '-v', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', path.join(outDir, 'reel-sem-narracao.mp4')]);
    fs.rmSync(tmp, {force: true});
  }

  log('renderizando capa…');
  const capa = await selectComposition({serveUrl, id: `Capa-${id}`, inputProps: {guias: false}});
  await renderStill({serveUrl, composition: capa, output: path.join(outDir, 'capa.png'), inputProps: {guias: false}, imageFormat: 'png'});
  await renderStill({serveUrl, composition: {...capa, props: {guias: true}}, output: path.join(qaDir, 'capa-guias.png'), inputProps: {guias: true}, imageFormat: 'png'});
}

// 3) QA — metadados
const probe = JSON.parse(execFileSync(ffprobe, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4]).toString());
const v = probe.streams.find((s) => s.codec_type === 'video');
const a = probe.streams.find((s) => s.codec_type === 'audio');
const [rn, rd] = v.r_frame_rate.split('/').map(Number);
const checks = [
  ['vídeo H.264', v.codec_name === 'h264'],
  ['1080×1920', v.width === 1080 && v.height === 1920],
  ['30 fps', Math.abs(rn / rd - 30) < 0.01],
  ['yuv420p', v.pix_fmt === 'yuv420p'],
  ['áudio AAC', !!a && a.codec_name === 'aac'],
  [`duração ${(+probe.format.duration).toFixed(2)}s`, Math.abs(+probe.format.duration - cues.durationInFrames / cues.fps) < 0.15],
];

// 4) QA — frames com guias de área segura (render direto da composição)
const scenes = Object.entries(cues.scenes);
const qaFrames = [];
for (const [name, [from, to]] of scenes) qaFrames.push({f: Math.round(from + (to - from) * 0.75), nome: `cena-${name}`});
for (const f of Object.keys(cues.transitions).map(Number)) qaFrames.push({f: f + Math.round(cues.transition / 2), nome: `transicao-${f}`});
qaFrames.push({f: 3, nome: 'gancho-0.1s'}, {f: 30, nome: 'gancho-1s'});
fs.mkdirSync(path.join(qaDir, 'guias'), {recursive: true});
log(`QA: ${qaFrames.length} frames com guias de área segura…`);
for (const q of qaFrames) {
  await renderStill({serveUrl, composition: {...comp, props: {guias: true, semAudio: true}}, frame: q.f, output: path.join(qaDir, 'guias', `${String(q.f).padStart(3, '0')}-${q.nome}.jpg`), inputProps: {guias: true, semAudio: true}, imageFormat: 'jpeg', jpegQuality: 80});
}

// 5) QA — decodifica o MP4 FINAL no Chrome: prancha de contato (1 frame/s) + análise de áudio
log('QA: decodificando o MP4 final (vídeo + áudio)…');
const browser = await chromium.launch({executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--allow-file-access-from-files']});
const page = await browser.newPage({viewport: {width: 1700, height: 1200}});
const htmlPath = path.join(qaDir, '_qa.html');
fs.writeFileSync(htmlPath, '<!doctype html><body style="margin:0;background:#111"></body>');
await page.goto(pathToFileURL(htmlPath).href);
const events = JSON.parse(fs.readFileSync(wav.replace(/\.wav$/, '.eventos.json'), 'utf8'));
const result = await page.evaluate(
  async ({src, fps, dur, scenes, events}) => {
    const vid = document.createElement('video');
    vid.src = src;
    vid.muted = true;
    await new Promise((r) => (vid.onloadeddata = r));
    const W = 216;
    const Hh = 384;
    const n = Math.floor(dur);
    const sheet = document.createElement('canvas');
    const cols = 7;
    sheet.width = cols * (W + 8) + 8;
    sheet.height = Math.ceil((n + 1) / cols) * (Hh + 30) + 8;
    const sc = sheet.getContext('2d');
    sc.fillStyle = '#111';
    sc.fillRect(0, 0, sheet.width, sheet.height);
    let blackFrames = 0;
    for (let i = 0; i <= n; i++) {
      const t = Math.min(i + 0.02, dur - 0.04);
      vid.currentTime = t;
      await new Promise((r) => (vid.onseeked = r));
      const x = 8 + (i % cols) * (W + 8);
      const y = 8 + Math.floor(i / cols) * (Hh + 30);
      sc.drawImage(vid, x, y, W, Hh);
      const px = sc.getImageData(x, y, W, Hh).data;
      let sum = 0;
      for (let k = 0; k < px.length; k += 16) sum += px[k] + px[k + 1] + px[k + 2];
      if (sum / (px.length / 16) < 6) blackFrames++;
      sc.fillStyle = '#ddd';
      sc.font = '16px monospace';
      sc.fillText(`${t.toFixed(1)}s · f${Math.round(t * fps)}`, x, y + Hh + 20);
    }
    // áudio do MP4
    const buf = await (await fetch(src)).arrayBuffer();
    const ac = new OfflineAudioContext(2, 48000, 48000);
    const audio = await ac.decodeAudioData(buf);
    const L = audio.getChannelData(0);
    const R = audio.numberOfChannels > 1 ? audio.getChannelData(1) : L;
    const per = Math.round(audio.sampleRate / fps);
    const env = [];
    let peak = 0;
    let sq = 0;
    for (let f = 0; f * per < L.length; f++) {
      let e = 0;
      for (let k = f * per; k < Math.min(L.length, (f + 1) * per); k++) {
        const s = (L[k] + R[k]) / 2;
        e += s * s;
        peak = Math.max(peak, Math.abs(L[k]), Math.abs(R[k]));
      }
      sq += e;
      env.push(Math.sqrt(e / per));
    }
    const rmsDb = 10 * Math.log10(sq / L.length);
    // gráfico de sincronia
    const g = document.createElement('canvas');
    g.width = 1600;
    g.height = 420;
    const c = g.getContext('2d');
    c.fillStyle = '#0E1428';
    c.fillRect(0, 0, g.width, g.height);
    const X = (f) => 20 + (f / (dur * fps)) * 1560;
    scenes.forEach(([name, [a, b]], i) => {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.1)';
      c.fillRect(X(a), 30, X(b) - X(a), 330);
      c.fillStyle = '#F1F1F1';
      c.font = '15px monospace';
      c.fillText(name, X(a) + 4, 24);
    });
    const mx = Math.max(...env);
    c.fillStyle = '#BAFF29';
    env.forEach((e, f) => c.fillRect(X(f), 360 - (e / mx) * 320, Math.max(1, 1560 / env.length - 0.5), (e / mx) * 320));
    const colors = {kick: '#555', whoosh: '#4af', impact: '#f44', blip: '#fff', tick: '#f8f', scan: '#fa0'};
    events.forEach((ev) => {
      if (ev.type === 'kick') return;
      c.fillStyle = colors[ev.type] || '#fff';
      c.fillRect(X(ev.t * fps) - 1, 362, 3, 26);
    });
    c.fillStyle = '#aaa';
    c.fillText('verde: envelope do áudio do MP4 · marcas: eventos da trilha (azul whoosh, vermelho impacto, branco blip, rosa tick, laranja scan) · faixas: cenas do cues.json', 20, 408);
    return {sheet: sheet.toDataURL('image/png'), graph: g.toDataURL('image/png'), peakDb: 20 * Math.log10(peak), rmsDb, blackFrames, audioDur: audio.duration};
  },
  {src: pathToFileURL(mp4).href, fps: cues.fps, dur: cues.durationInFrames / cues.fps, scenes, events},
);
await browser.close();
fs.rmSync(htmlPath, {force: true});
const save = (dataUrl, file) => fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
save(result.sheet, path.join(qaDir, 'prancha-1fps.png'));
save(result.graph, path.join(qaDir, 'sincronia-audio.png'));
checks.push(['sem frames pretos', result.blackFrames === 0]);
checks.push([`pico ${result.peakDb.toFixed(1)} dBFS (≤ -0.5)`, result.peakDb <= -0.5]);
checks.push([`RMS ${result.rmsDb.toFixed(1)} dBFS (-22…-12)`, result.rmsDb > -22 && result.rmsDb < -12]);
checks.push([`áudio ${result.audioDur.toFixed(2)}s cobre o vídeo`, Math.abs(result.audioDur - cues.durationInFrames / cues.fps) < 0.15]);

// 6) Arquivos-fonte (produção autocontida, re-renderizável com o kit em studio/video)
fs.rmSync(fonteDir, {recursive: true, force: true});
fs.mkdirSync(fonteDir, {recursive: true});
fs.cpSync(prodSrc, path.join(fonteDir, 'composicao'), {recursive: true});
fs.cpSync(publicDir, path.join(fonteDir, 'midia'), {recursive: true});
fs.writeFileSync(
  path.join(fonteDir, 'LEIA-ME.md'),
  `# Arquivos-fonte — ${slug}\n\n- \`composicao/\`: componentes React/Remotion, \`cues.json\` (fonte única de tempo) e \`trilha.mjs\` (trilha original).\n- \`midia/\`: trilha renderizada (WAV) e mídias usadas.\n\nPara re-renderizar: copie \`composicao/\` para \`studio/video/src/producoes/${id}/\`, \`midia/\` para \`studio/video/public/producoes/${slug}/\`, e rode\n\`node studio/video/scripts/produzir.mjs ${id}\`. Para editar ao vivo: \`cd studio/video && npx remotion studio\`.\n`,
);

// 7) Relatório
const ok = checks.every(([, v]) => v);
const rel = [`# QA — ${slug}`, '', ...checks.map(([k, v]) => `- ${v ? '✅' : '❌'} ${k}`), '', `Frames com guias: qa/guias/ · Prancha: qa/prancha-1fps.png · Sincronia: qa/sincronia-audio.png`, ''].join('\n');
fs.writeFileSync(path.join(qaDir, 'relatorio.md'), rel);
console.log('\n' + rel);
log(ok ? 'PRODUÇÃO OK — fazer inspeção visual dos frames antes de entregar.' : 'ATENÇÃO: há checagens reprovadas.');
process.exit(ok ? 0 : 2);
