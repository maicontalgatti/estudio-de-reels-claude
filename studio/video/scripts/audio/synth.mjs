// Motor de síntese de áudio do estúdio — trilhas e efeitos 100% originais (sem samples de terceiros).
// Tudo é gerado matematicamente, então não há questões de licença: a obra é própria.
// API: crie um Mix, adicione instrumentos/efeitos em segundos, depois mix.write(caminho).

import fs from 'node:fs';

export const SR = 48000;
const TAU = Math.PI * 2;
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

// ruído determinístico (mesma trilha a cada render)
function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

// Biquad (RBJ) com coeficientes atualizáveis
class Biquad {
  constructor() {
    this.x1 = this.x2 = this.y1 = this.y2 = 0;
  }
  set(type, freq, q = 0.707) {
    const w = (TAU * Math.min(freq, SR * 0.45)) / SR;
    const cs = Math.cos(w);
    const a = Math.sin(w) / (2 * q);
    let b0, b1, b2;
    if (type === 'lp') [b0, b1, b2] = [(1 - cs) / 2, 1 - cs, (1 - cs) / 2];
    else if (type === 'hp') [b0, b1, b2] = [(1 + cs) / 2, -(1 + cs), (1 + cs) / 2];
    else [b0, b1, b2] = [a, 0, -a]; // bp
    const a0 = 1 + a;
    this.b0 = b0 / a0;
    this.b1 = b1 / a0;
    this.b2 = b2 / a0;
    this.a1 = (-2 * cs) / a0;
    this.a2 = (1 - a) / a0;
    return this;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1;
    this.x1 = x;
    this.y2 = this.y1;
    this.y1 = y;
    return y;
  }
}

export class Mix {
  constructor(seconds) {
    this.n = Math.ceil(seconds * SR);
    this.bus = {};
    this.events = []; // registro para QA de sincronia
  }
  track(name) {
    if (!this.bus[name]) this.bus[name] = {L: new Float32Array(this.n), R: new Float32Array(this.n)};
    return this.bus[name];
  }
  _add(name, start, len, fn) {
    const b = this.track(name);
    const i0 = Math.max(0, Math.round(start * SR));
    const i1 = Math.min(this.n, i0 + Math.round(len * SR));
    for (let i = i0; i < i1; i++) {
      const [l, r] = fn((i - i0) / SR, i - i0);
      b.L[i] += l;
      b.R[i] += r;
    }
  }
  mark(t, type) {
    this.events.push({t: +t.toFixed(3), type});
  }

  // ---------------- percussão ----------------
  kick(t, g = 0.9) {
    this.mark(t, 'kick');
    let ph = 0;
    const nz = rng(7);
    this._add('drums', t, 0.5, (tt) => {
      const f = 46 + 120 * Math.exp(-tt * 32);
      ph += (TAU * f) / SR;
      const s = Math.sin(ph) * Math.exp(-tt * 7.5) * g + nz() * Math.exp(-tt * 500) * 0.25 * g;
      return [s, s];
    });
  }
  hat(t, g = 0.18, open = false) {
    const nz = rng(Math.round(t * 1000) + 11);
    const hp = new Biquad().set('hp', 7500, 0.8);
    const dec = open ? 14 : 70;
    const pan = Math.sin(t * 3.1) * 0.35;
    this._add('drums', t, open ? 0.35 : 0.08, (tt) => {
      const s = hp.run(nz()) * Math.exp(-tt * dec) * g;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  clap(t, g = 0.35) {
    const nz = rng(Math.round(t * 1000) + 23);
    const bp = new Biquad().set('bp', 1400, 0.9);
    this._add('drums', t, 0.3, (tt) => {
      const burst = [0, 0.011, 0.022].reduce((a, o) => a + (tt >= o ? Math.exp(-(tt - o) * 90) : 0), 0) * 0.5 + Math.exp(-tt * 16) * 0.4;
      const s = bp.run(nz()) * burst * g;
      return [s, s];
    });
  }

  // ---------------- tonais ----------------
  bass(t, dur, midi, g = 0.42) {
    const f = mtof(midi);
    const lp = new Biquad().set('lp', 380, 0.9);
    this._add('bass', t, dur + 0.05, (tt) => {
      const env = Math.min(1, tt * 200) * Math.exp(-tt * 3.2) * (tt > dur ? Math.exp(-(tt - dur) * 60) : 1);
      const ph = TAU * f * tt;
      const s = lp.run(Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.2 * Math.sign(Math.sin(ph))) * env * g;
      return [s, s];
    });
  }
  pad(t, dur, notes, g = 0.08, bright = 0.5) {
    const rel = 1.2;
    this._add('pad', t, dur + rel, (tt) => {
      const env = Math.min(1, tt / 0.5) * (tt > dur ? Math.exp(-(tt - dur) * 3.5) : 1);
      let l = 0;
      let r = 0;
      for (const m of notes) {
        const f = mtof(m);
        for (let h = 1; h <= 7; h++) {
          const amp = (1 / h) * Math.exp(-h * (1.2 - bright));
          l += Math.sin(TAU * f * 0.996 * h * tt + h) * amp;
          r += Math.sin(TAU * f * 1.004 * h * tt + h * 2) * amp;
        }
      }
      const k = (env * g) / notes.length;
      return [l * k, r * k];
    });
  }
  pluck(t, midi, g = 0.12, pan = 0) {
    const f = mtof(midi);
    this._add('lead', t, 0.45, (tt) => {
      const env = Math.min(1, tt * 400) * Math.exp(-tt * 9);
      let s = 0;
      for (let h = 1; h <= 7; h += 2) s += Math.sin(TAU * f * h * tt) / (h * h);
      s *= env * g;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  drone(t, dur, midi, g = 0.12) {
    const f = mtof(midi);
    this._add('pad', t, dur, (tt) => {
      const env = Math.min(1, tt / 0.3) * Math.min(1, (dur - tt) / 0.15);
      const wob = 1 + 0.004 * Math.sin(TAU * 5.5 * tt);
      const s = (Math.sin(TAU * f * wob * tt) + 0.5 * Math.sin(TAU * f * 1.5 * tt) + 0.3 * Math.sin(TAU * f * 2.01 * tt)) * env * g;
      return [s, s * 0.95];
    });
  }

  // ---------------- efeitos ----------------
  whoosh(t, dur = 0.5, g = 0.5, up = true) {
    this.mark(t + dur / 2, 'whoosh');
    const nz = rng(Math.round(t * 1000) + 41);
    const bp = new Biquad();
    this._add('sfx', t, dur, (tt, i) => {
      const x = tt / dur;
      if (i % 32 === 0) bp.set('bp', up ? 250 * 2 ** (x * 5) : 8000 / 2 ** (x * 5), 1.4);
      const env = Math.sin(Math.PI * x) ** 2;
      const s = bp.run(nz()) * env * g * 2.2;
      const pan = (x - 0.5) * 1.2;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  riser(t, dur, g = 0.3) {
    const nz = rng(91);
    const bp = new Biquad();
    let ph = 0;
    this._add('sfx', t, dur, (tt, i) => {
      const x = tt / dur;
      if (i % 32 === 0) bp.set('bp', 300 + 7000 * x * x, 2);
      ph += (TAU * (180 + 900 * x * x)) / SR;
      const env = x ** 1.6;
      const s = (bp.run(nz()) * 1.6 + Math.sin(ph) * 0.25) * env * g;
      return [s, s];
    });
  }
  impact(t, g = 0.9) {
    this.mark(t, 'impact');
    const nz = rng(5);
    const lp = new Biquad().set('lp', 900, 0.7);
    let ph = 0;
    this._add('sfx', t, 2.2, (tt) => {
      ph += (TAU * (38 + 70 * Math.exp(-tt * 10))) / SR;
      const s = (Math.sin(ph) * Math.exp(-tt * 2.6) + lp.run(nz()) * Math.exp(-tt * 9) * 0.9) * g;
      return [s, s];
    });
  }
  blip(t, midi = 84, g = 0.16) {
    this.mark(t, 'blip');
    const f = mtof(midi);
    this._add('sfx', t, 0.12, (tt) => {
      const s = Math.sin(TAU * f * (1 + tt * 2) * tt) * Math.exp(-tt * 40) * g;
      return [s, s];
    });
  }
  tick(t, g = 0.2, pan = 0) {
    this.mark(t, 'tick');
    const nz = rng(Math.round(t * 997) + 3);
    const hp = new Biquad().set('hp', 3000, 1);
    this._add('sfx', t, 0.03, (tt) => {
      const s = (hp.run(nz()) * 0.6 + Math.sin(TAU * 2400 * tt)) * Math.exp(-tt * 260) * g;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  scan(t, dur, g = 0.14) {
    this.mark(t, 'scan');
    let ph = 0;
    this._add('sfx', t, dur, (tt) => {
      const x = tt / dur;
      ph += (TAU * (600 + 1800 * x)) / SR;
      const trem = 0.5 + 0.5 * Math.sin(TAU * 24 * tt);
      const s = Math.sin(ph) * trem * Math.sin(Math.PI * x) * g;
      return [s * (1 - x + 0.3), s * (x + 0.3)];
    });
  }
  shimmer(t, g = 0.08) {
    const notes = [88, 91, 95, 100];
    this._add('sfx', t, 2.5, (tt) => {
      let s = 0;
      notes.forEach((m, k) => (s += Math.sin(TAU * mtof(m) * tt + k) * Math.exp(-tt * (1.6 + k * 0.3))));
      s *= g * Math.min(1, tt * 60);
      return [s * (1 + 0.3 * Math.sin(tt * 5)), s * (1 - 0.3 * Math.sin(tt * 5))];
    });
  }

  // ---------------- efeitos cômicos (série Joãozinho; reutilizáveis) ----------------
  /** Mola "boing": seno com glide e vibrato decrescente. */
  boing(t, g = 0.3, midi = 62) {
    this.mark(t, 'boing');
    let ph = 0;
    this._add('sfx', t, 0.55, (tt) => {
      const f = mtof(midi) * (1 + 0.6 * Math.exp(-tt * 9)) * (1 + 0.08 * Math.sin(TAU * 22 * tt) * Math.exp(-tt * 4));
      ph += (TAU * f) / SR;
      const s = (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * Math.exp(-tt * 5) * Math.min(1, tt * 300) * g;
      return [s, s];
    });
  }
  /** Apito deslizante (sobe ou desce). */
  slide(t, dur, from = 72, to = 84, g = 0.18) {
    this.mark(t, 'slide');
    let ph = 0;
    this._add('lead', t, dur, (tt) => {
      const x = tt / dur;
      const f = mtof(from + (to - from) * x) * (1 + 0.012 * Math.sin(TAU * 6 * tt));
      ph += (TAU * f) / SR;
      const s = Math.sin(ph) * Math.sin(Math.PI * Math.min(1, x * 1.05)) ** 0.6 * g;
      return [s, s];
    });
  }
  /** Caixa registradora: sino duplo + sacolejo de moedas. */
  chaChing(t, g = 0.3) {
    this.mark(t, 'chaChing');
    const nz = rng(Math.round(t * 777));
    const hp = new Biquad().set('hp', 4000, 0.9);
    this._add('sfx', t, 0.12, (tt) => {
      const s = hp.run(nz()) * Math.exp(-tt * 30) * g * 0.7;
      return [s, s];
    });
    for (const [o, m] of [[0.1, 96], [0.16, 100]])
      this._add('sfx', t + o, 1.2, (tt) => {
        const f = mtof(m);
        const s = (Math.sin(TAU * f * tt) + 0.5 * Math.sin(TAU * f * 2.76 * tt) + 0.25 * Math.sin(TAU * f * 5.4 * tt)) * Math.exp(-tt * 4) * g * 0.45;
        return [s * 0.9, s];
      });
  }
  /** Arranhão de disco (corte cômico da música). */
  scratch(t, g = 0.45) {
    this.mark(t, 'scratch');
    const nz = rng(Math.round(t * 313));
    const bp = new Biquad();
    this._add('sfx', t, 0.42, (tt, i) => {
      const x = tt / 0.42;
      const sp = Math.sin(Math.PI * 2.2 * x);
      if (i % 16 === 0) bp.set('bp', 500 + 2600 * Math.abs(sp), 2.2);
      const s = bp.run(nz()) * (0.4 + 0.6 * Math.abs(sp)) * Math.sin(Math.PI * x) * g * 2.4;
      return [s, s];
    });
  }
  /** Sirene/alarme de dois tons. */
  siren(t, dur, g = 0.16) {
    this.mark(t, 'siren');
    let ph = 0;
    this._add('sfx', t, dur, (tt) => {
      const f = Math.floor(tt * 3.2) % 2 ? 660 : 880;
      ph += (TAU * f) / SR;
      const env = Math.min(1, tt * 30) * Math.min(1, (dur - tt) * 20);
      const s = (Math.sign(Math.sin(ph)) * 0.35 + Math.sin(ph) * 0.65) * env * g;
      return [s, s * 0.85];
    });
  }
  /** Vibração de celular (zumbido grave em pulsos). */
  buzz(t, g = 0.22, pulses = 2) {
    this.mark(t, 'buzz');
    for (let k = 0; k < pulses; k++)
      this._add('sfx', t + k * 0.16, 0.12, (tt) => {
        const s = Math.tanh(Math.sin(TAU * 150 * tt) * 3) * Math.sin((Math.PI * tt) / 0.12) * g;
        return [s, s];
      });
  }
  /** "Pop" de balão/elemento surgindo. */
  pop(t, g = 0.22, midi = 76) {
    this.mark(t, 'pop');
    this._add('sfx', t, 0.09, (tt) => {
      const f = mtof(midi) * (1 + 3 * Math.exp(-tt * 60));
      const s = Math.sin(TAU * f * tt) * Math.exp(-tt * 55) * g;
      return [s, s];
    });
  }
  /** Notificação simpática (dois tons ascendentes). */
  ding(t, g = 0.16, midi = 88) {
    this.mark(t, 'ding');
    [0, 0.07].forEach((o, k) =>
      this._add('sfx', t + o, 0.5, (tt) => {
        const f = mtof(midi + k * 7);
        const s = (Math.sin(TAU * f * tt) + 0.2 * Math.sin(TAU * f * 3 * tt)) * Math.exp(-tt * 9) * g;
        return [s, s];
      }),
    );
  }
  /** Buzina de erro ("resposta errada"). */
  wrong(t, g = 0.2) {
    this.mark(t, 'wrong');
    this._add('sfx', t, 0.38, (tt) => {
      const env = Math.min(1, tt * 200) * Math.min(1, (0.38 - tt) * 40);
      const s = Math.tanh((Math.sin(TAU * 110 * tt) + Math.sin(TAU * 116 * tt) + 0.6 * Math.sign(Math.sin(TAU * 55 * tt))) * 1.5) * env * g;
      return [s, s];
    });
  }
  /** Trombone triste (wah-wah-wah-waaah). */
  sadTrombone(t, g = 0.2) {
    this.mark(t, 'trombone');
    const notes = [[0, 0.32, 63], [0.36, 0.32, 62], [0.72, 0.32, 61], [1.08, 0.9, 60]];
    for (const [o, d, m] of notes) {
      const lp = new Biquad();
      this._add('lead', t + o, d, (tt, i) => {
        const wah = 0.5 - 0.5 * Math.cos(Math.min(1, tt / 0.12) * Math.PI);
        if (i % 32 === 0) lp.set('lp', 500 + 1800 * wah, 1.5);
        const vib = d > 0.5 ? 1 + 0.02 * Math.sin(TAU * 5 * tt) * Math.min(1, tt * 3) : 1;
        const f = mtof(m - 12) * vib;
        let s = 0;
        for (let h = 1; h <= 9; h++) s += Math.sin(TAU * f * h * tt) / h;
        s = lp.run(s) * Math.min(1, tt * 40) * Math.min(1, (d - tt) * 12) * g;
        return [s, s];
      });
    }
  }
  /** Teclado frenético: cliques aleatórios por `dur` segundos. */
  typing(t, dur, g = 0.12, rate = 14) {
    this.mark(t, 'typing');
    const r = rng(Math.round(t * 51) + 5);
    const n0 = this.events.length;
    for (let x = t; x < t + dur; x += 1 / rate + Math.abs(r()) * (0.5 / rate)) this.tick(x, g * (0.6 + 0.4 * Math.abs(r())), r() * 0.3);
    this.events.length = n0; // não poluir o gráfico de sincronia com cada tecla
  }
  /** Passarinhos de manhã. */
  birds(t, dur, g = 0.08) {
    const r = rng(17);
    for (let x = t; x < t + dur - 0.3; x += 0.35 + Math.abs(r()) * 0.5) {
      const base = 2600 + Math.abs(r()) * 1600;
      const pan = r() * 0.6;
      this._add('sfx', x, 0.22, (tt) => {
        const f = base * (1 + 0.25 * Math.sin(TAU * 18 * tt)) * (1 + tt * 1.5);
        const s = Math.sin(TAU * f * tt) * Math.sin((Math.PI * tt) / 0.22) ** 2 * g;
        return [s * (1 - pan), s * (1 + pan)];
      });
    }
  }
  /** Grilos (silêncio constrangedor). */
  crickets(t, dur, g = 0.06) {
    this.mark(t, 'crickets');
    for (let x = t; x < t + dur - 0.2; x += 0.42)
      this._add('sfx', x, 0.18, (tt) => {
        const s = Math.sin(TAU * 4400 * tt) * (0.5 + 0.5 * Math.sign(Math.sin(TAU * 60 * tt))) * Math.sin((Math.PI * tt) / 0.18) * g;
        return [s * 0.7, s];
      });
  }
  /** Carimbo/pancada seca. */
  stamp(t, g = 0.4) {
    this.mark(t, 'stamp');
    const nz = rng(Math.round(t * 91));
    const lp = new Biquad().set('lp', 1400, 0.8);
    this._add('sfx', t, 0.3, (tt) => {
      const s = (Math.sin(TAU * (90 + 140 * Math.exp(-tt * 40)) * tt) * Math.exp(-tt * 14) + lp.run(nz()) * Math.exp(-tt * 40)) * g;
      return [s, s];
    });
  }
  /** Glitch digital: rajadas de bitcrush. */
  glitch(t, dur = 0.3, g = 0.25) {
    this.mark(t, 'glitch');
    const r = rng(Math.round(t * 1234));
    let hold = 40;
    let v = 0;
    this._add('sfx', t, dur, (tt, i) => {
      if (i % 960 === 0) hold = 20 + Math.floor(Math.abs(r()) * 120);
      if (i % hold === 0) v = r();
      const s = v * (Math.sin(TAU * 13 * tt) > -0.3 ? 1 : 0) * g * Math.min(1, (dur - tt) * 30);
      return [s, -s];
    });
  }
  /** Carro passando (doppler). */
  carPass(t, dur = 1.1, g = 0.3) {
    this.mark(t + dur / 2, 'car');
    let ph = 0;
    const nz = rng(33);
    const lp = new Biquad().set('lp', 1800, 0.7);
    this._add('sfx', t, dur, (tt) => {
      const x = tt / dur;
      const f = 140 * (x < 0.5 ? 1.25 : 0.8) * (1 + 0.05 * Math.sin(TAU * 30 * tt));
      ph += (TAU * f) / SR;
      const env = Math.exp(-((x - 0.5) ** 2) / 0.03);
      const s = (Math.tanh(Math.sin(ph) * 3) * 0.6 + lp.run(nz()) * 0.5) * env * g;
      const pan = (x - 0.5) * 1.6;
      return [s * (1 - pan), s * (1 + pan)];
    });
  }
  /** Assobio melódico (lead alegre). */
  whistle(t, dur, midi, g = 0.1) {
    this._add('lead', t, dur, (tt) => {
      const f = mtof(midi) * (1 + 0.01 * Math.sin(TAU * 5.5 * tt) * Math.min(1, tt * 4));
      const env = Math.min(1, tt * 30) * Math.min(1, (dur - tt) * 25);
      const s = (Math.sin(TAU * f * tt) + 0.08 * Math.sin(TAU * f * 2 * tt)) * env * g;
      return [s, s];
    });
  }
  /** Batimento cardíaco (tensão). */
  heartbeat(t, g = 0.5) {
    this.mark(t, 'heart');
    for (const [o, a] of [[0, 1], [0.2, 0.7]])
      this._add('drums', t + o, 0.25, (tt) => {
        const s = Math.sin(TAU * (48 + 30 * Math.exp(-tt * 25)) * tt) * Math.exp(-tt * 14) * g * a;
        return [s, s];
      });
  }
  /** Importa um WAV PCM 16 bits (ex.: narração) para uma faixa, a partir de t segundos. */
  loadWav(name, file, t = 0, gain = 1) {
    const b = fs.readFileSync(file);
    let p = 12;
    let fmt;
    let data;
    while (p < b.length - 8) {
      const idc = b.toString('ascii', p, p + 4);
      const sz = b.readUInt32LE(p + 4);
      if (idc === 'fmt ') fmt = {ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12)};
      if (idc === 'data') data = b.subarray(p + 8, p + 8 + sz);
      p += 8 + sz + (sz % 2);
    }
    const n = Math.floor(data.length / (2 * fmt.ch));
    const tr = this.track(name);
    const ratio = fmt.sr / SR;
    const i0 = Math.round(t * SR);
    const rd = (kk, c) => data.readInt16LE((kk * fmt.ch + Math.min(c, fmt.ch - 1)) * 2) / 32768;
    for (let i = 0; i0 + i < this.n; i++) {
      const src = i * ratio;
      const k = Math.floor(src);
      if (k + 1 >= n) break;
      const fr = src - k;
      tr.L[i0 + i] += (rd(k, 0) * (1 - fr) + rd(k + 1, 0) * fr) * gain;
      tr.R[i0 + i] += (rd(k, 1) * (1 - fr) + rd(k + 1, 1) * fr) * gain;
    }
    return n / fmt.sr;
  }
  /** Abaixa faixas dentro de intervalos [a,b] (ex.: música sob a narração), com rampas suaves. */
  duckRanges(names, ranges, depth = 0.5, ramp = 0.12) {
    const env = new Float32Array(this.n).fill(1);
    for (const [a, b] of ranges) {
      const i0 = Math.max(0, Math.round((a - ramp) * SR));
      const i1 = Math.min(this.n, Math.round((b + ramp) * SR));
      for (let i = i0; i < i1; i++) {
        const t = i / SR;
        const x = Math.min(1, (t - (a - ramp)) / ramp, (b + ramp - t) / ramp);
        env[i] = Math.min(env[i], 1 - depth * Math.max(0, x));
      }
    }
    for (const nm of names) {
      const b = this.bus[nm];
      if (!b) continue;
      for (let i = 0; i < this.n; i++) {
        b.L[i] *= env[i];
        b.R[i] *= env[i];
      }
    }
  }
  /** Silencia faixas no intervalo [a,b] (corte abrupto da música). */
  mute(names, a, b, ramp = 0.01) {
    for (const nm of names) {
      const bus = this.bus[nm];
      if (!bus) continue;
      const i0 = Math.max(0, Math.round((a - ramp) * SR));
      const i1 = Math.min(this.n, Math.round(b * SR));
      for (let i = i0; i < i1; i++) {
        const t = i / SR;
        const k = t < a ? (a - t) / ramp : 0;
        bus.L[i] *= k;
        bus.R[i] *= k;
      }
    }
  }

  // ---------------- processamento ----------------
  /** "Sidechain": abaixa as faixas musicais a cada bumbo (respiração característica). */
  duck(names, times, depth = 0.55, release = 0.22) {
    const env = new Float32Array(this.n).fill(1);
    for (const t of times) {
      const i0 = Math.round(t * SR);
      for (let i = i0; i < Math.min(this.n, i0 + release * SR); i++) {
        const x = (i - i0) / (release * SR);
        env[i] = Math.min(env[i], 1 - depth * (1 - x) ** 2);
      }
    }
    for (const nm of names) {
      const b = this.bus[nm];
      if (!b) continue;
      for (let i = 0; i < this.n; i++) {
        b.L[i] *= env[i];
        b.R[i] *= env[i];
      }
    }
  }
  /** Reverb Schroeder simples aplicado em uma faixa (envio). */
  reverb(name, mix = 0.25, size = 1) {
    const b = this.bus[name];
    if (!b) return;
    const combs = [1557, 1617, 1491, 1422].map((d) => Math.round(d * size * (SR / 44100)));
    const aps = [225, 556].map((d) => Math.round(d * (SR / 44100)));
    for (const ch of ['L', 'R']) {
      const x = b[ch];
      const out = new Float32Array(this.n);
      combs.forEach((d, k) => {
        const buf = new Float32Array(d + (ch === 'R' ? 23 : 0));
        let p = 0;
        for (let i = 0; i < this.n; i++) {
          const y = buf[p];
          buf[p] = x[i] + y * 0.8;
          p = (p + 1) % buf.length;
          out[i] += y * 0.25;
        }
      });
      for (const d of aps) {
        const buf = new Float32Array(d);
        let p = 0;
        for (let i = 0; i < this.n; i++) {
          const bv = buf[p];
          const y = -out[i] + bv;
          buf[p] = out[i] + bv * 0.5;
          p = (p + 1) % d;
          out[i] = y;
        }
      }
      for (let i = 0; i < this.n; i++) x[i] = x[i] * (1 - mix) + out[i] * mix;
    }
  }
  fadeOut(seconds) {
    const i0 = this.n - Math.round(seconds * SR);
    for (const b of Object.values(this.bus))
      for (let i = i0; i < this.n; i++) {
        const k = 1 - (i - i0) / (this.n - i0);
        b.L[i] *= k;
        b.R[i] *= k;
      }
  }
  /** Soma faixas com ganhos (omit: faixas a excluir, ex. ["voz"] para a versão sem narração), satura suavemente e normaliza o pico em -1 dBFS. Grava WAV 48 kHz/16 bits. */
  write(path, gains = {}, {omit = []} = {}) {
    const L = new Float32Array(this.n);
    const R = new Float32Array(this.n);
    for (const [nm, b] of Object.entries(this.bus)) {
      if (omit.includes(nm)) continue;
      const g = gains[nm] ?? 1;
      for (let i = 0; i < this.n; i++) {
        L[i] += b.L[i] * g;
        R[i] += b.R[i] * g;
      }
    }
    for (let i = 0; i < this.n; i++) {
      L[i] = Math.tanh(L[i] * 0.95);
      R[i] = Math.tanh(R[i] * 0.95);
    }
    let peak = 0;
    for (let i = 0; i < this.n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    const norm = 10 ** (-1.5 / 20) / (peak || 1);
    const buf = Buffer.alloc(44 + this.n * 4);
    buf.write('RIFF', 0);
    buf.writeUInt32LE(36 + this.n * 4, 4);
    buf.write('WAVEfmt ', 8);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24);
    buf.writeUInt32LE(SR * 4, 28);
    buf.writeUInt16LE(4, 32);
    buf.writeUInt16LE(16, 34);
    buf.write('data', 36);
    buf.writeUInt32LE(this.n * 4, 40);
    for (let i = 0; i < this.n; i++) {
      buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * norm)) * 32767), 44 + i * 4);
      buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * norm)) * 32767), 46 + i * 4);
    }
    fs.writeFileSync(path, buf);
    fs.writeFileSync(path.replace(/\.wav$/, '.eventos.json'), JSON.stringify(this.events.sort((a, b) => a.t - b.t), null, 1));
    return {peakBefore: peak, events: this.events.length};
  }
}
