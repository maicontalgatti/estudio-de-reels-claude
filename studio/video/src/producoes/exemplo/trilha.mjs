// Trilha original do EXEMPLO — tudo sintetizado (scripts/audio/synth.mjs), sem samples de terceiros.
// Modelo: lê cues.json (gerado por sincronizar.mjs) e prende os efeitos às PALAVRAS (W(cena, palavra)).
// Saídas: <saida>.wav (com narração, se houver) e <saida>-sem-narracao.wav.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {Mix} from '../../../scripts/audio/synth.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cues = JSON.parse(fs.readFileSync(path.join(here, 'cues.json'), 'utf8'));
const out = process.argv[2] ?? path.join(here, 'trilha.wav');
const fps = cues.fps;
const s = (f) => f / fps;
const S = Object.fromEntries(Object.entries(cues.scenes).map(([k, [a, b]]) => [k, [s(a), s(b)]]));
const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
/** Instante (s) da n-ésima palavra que começa com `p` nas falas da cena. */
const W = (cena, p, n = 1) => {
  const ws = cues.falas.filter((f) => f.cena === cena).flatMap((f) => f.palavras);
  const hits = ws.filter((x) => norm(x.t).startsWith(norm(p)));
  const h = hits[Math.min(n, hits.length) - 1];
  if (!h) throw new Error(`palavra "${p}" não encontrada na cena ${cena}`);
  return s(h.f);
};
const dur = s(cues.durationInFrames);
const m = new Mix(dur);
const MUS = ['drums', 'bass', 'pad', 'lead'];

// Groove em Ré maior, 112 BPM (D – A – Bm – G)
{
  const bpm = 112;
  const beat = 60 / bpm;
  const prog = [
    [38, [62, 66, 69, 74]],
    [45, [61, 64, 69, 73]],
    [47, [62, 66, 71, 74]],
    [43, [62, 67, 71, 74]],
  ];
  let k = 0;
  for (let t = 0; t < S.assinatura[0] - 0.01; t += beat, k++) {
    const [root, notes] = prog[Math.floor(k / 4) % 4];
    m.kick(t, 0.7);
    if (k % 2 === 1) m.clap(t, 0.22);
    m.hat(t + beat / 2, 0.1);
    m.bass(t, beat * 0.45, root, 0.32);
    for (let j = 0; j < 4; j++) m.pluck(t + (j * beat) / 4, notes[(j + k) % 4] + 12, 0.04, j % 2 ? 0.3 : -0.3);
    if (k % 4 === 0) m.pad(t, beat * 4, notes, 0.04, 0.4);
  }
}
m.impact(0, 0.5);
m.shimmer(W('gancho', 'forno'), 0.07);
['roteiro', 'voz', 'legendas', 'qualidade'].forEach((p, i) => m.ding(W('como', p), 0.15, 84 + i * 3));
m.pop(W('proximo', 'questionario') - 4 / fps, 0.2, 81);
// assinatura
{
  const a = S.assinatura[0];
  m.impact(a, 0.7);
  m.shimmer(a + 0.05, 0.07);
  m.pad(a, dur - a, [38, 50, 57, 62, 66, 69], 0.08, 0.55);
}
// transições
Object.keys(cues.transitions).forEach((f) => m.whoosh(s(Number(f)) - 0.15, 0.45, 0.3));
// narração (se a produção tiver) + música abaixando sob a voz
const voz = cues.narracao ? path.join(path.dirname(out), cues.narracao) : null;
if (voz && fs.existsSync(voz)) m.loadWav('voz', voz, 0, 1);
m.duckRanges(MUS, cues.falas.map((f) => [s(f.a), s(f.b)]), 0.6, 0.15);
m.reverb('pad', 0.3, 1.1);
m.reverb('sfx', 0.14, 0.8);
m.fadeOut(0.8);
const gains = {drums: 0.17, bass: 0.16, pad: 0.18, lead: 0.16, sfx: 0.27, voz: 1.25};
const info = m.write(out, gains);
m.write(out.replace(/\.wav$/, '-sem-narracao.wav'), gains, {omit: ['voz']});
console.log(`trilha: ${out} · ${dur.toFixed(2)}s · ${info.events} eventos`);
