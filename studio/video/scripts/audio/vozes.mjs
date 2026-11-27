// Vozes locais do estúdio (Piper + Kokoro, gratuitas e offline). Catálogo em studio/video/vozes/vozes.json.
//   import {catalogo, sintetizar} from './audio/vozes.mjs'
//   await sintetizar('kokoro-dora', [{texto, saida}], {velocidade: 1.1})
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DIR_VOZES = path.resolve(here, '..', '..', 'vozes');
const PY = path.join(DIR_VOZES, 'venv', 'Scripts', 'python.exe');

export const catalogo = () => JSON.parse(fs.readFileSync(path.join(DIR_VOZES, 'vozes.json'), 'utf8'));
export const salvarCatalogo = (c) => fs.writeFileSync(path.join(DIR_VOZES, 'vozes.json'), JSON.stringify(c, null, 1) + '\n');

/** Aplica o dicionário de pronúncia (só no áudio). */
export function paraFala(texto, pronuncia = catalogo().pronuncia) {
  let t = texto;
  for (const [de, para] of Object.entries(pronuncia)) {
    if (de.startsWith('//')) continue;
    t = t.replace(new RegExp(`(?<![\\p{L}\\d])${de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'gu'), para);
  }
  return t;
}

/** Sintetiza vários trechos com uma voz do catálogo (carrega o modelo uma vez). Gera WAV mono na taxa nativa. */
export function sintetizar(vozId, itens, {velocidade} = {}) {
  const cat = catalogo();
  const v = cat.vozes[vozId];
  if (!v) throw new Error(`voz "${vozId}" não existe em vozes.json (${Object.keys(cat.vozes).join(', ')})`);
  const pedido = {...v, velocidade: velocidade ?? v.velocidade ?? cat.velocidadePadrao ?? 1, itens: itens.map((i) => ({saida: path.resolve(i.saida), texto: paraFala(i.texto, cat.pronuncia)}))};
  const tmp = path.join(os.tmpdir(), `voz-${process.pid}-${Date.now()}.json`);
  fs.writeFileSync(tmp, JSON.stringify(pedido));
  try {
    execFileSync(PY, [path.join(DIR_VOZES, 'falar.py'), tmp], {stdio: ['ignore', 'pipe', 'inherit'], env: {...process.env, PYTHONIOENCODING: 'utf-8'}});
  } finally {
    fs.rmSync(tmp, {force: true});
  }
}

/** Lê WAV PCM 16 bits mono/estéreo → {sr, x: Float32Array mono}. */
export function lerWavMono(file) {
  const b = fs.readFileSync(file);
  let p = 12;
  let fmt;
  let data;
  while (p < b.length - 8) {
    const idc = b.toString('ascii', p, p + 4);
    const sz = b.readUInt32LE(p + 4);
    if (idc === 'fmt ') fmt = {ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12)};
    if (idc === 'data') data = b.subarray(p + 8, p + 8 + Math.min(sz, b.length - p - 8));
    p += 8 + sz + (sz % 2);
  }
  const n = Math.floor(data.length / (2 * fmt.ch));
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < fmt.ch; c++) s += data.readInt16LE((i * fmt.ch + c) * 2) / 32768;
    x[i] = s / fmt.ch;
  }
  return {sr: fmt.sr, x};
}

export function gravarWavMono(file, x, sr) {
  const buf = Buffer.alloc(44 + x.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + x.length * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, buf);
}

/** Remove silêncio do começo/fim (limiar relativo ao pico). */
export function aparar(x, sr, margem = 0.02) {
  let pk = 0;
  for (const v of x) pk = Math.max(pk, Math.abs(v));
  const thr = pk * 0.02;
  let a = 0;
  let b = x.length - 1;
  while (a < b && Math.abs(x[a]) < thr) a++;
  while (b > a && Math.abs(x[b]) < thr) b--;
  const m = Math.round(margem * sr);
  return x.subarray(Math.max(0, a - m), Math.min(x.length, b + m));
}
