import React from 'react';
// Peças de humor reutilizáveis (Pop, Adesivo, Carimbo, Raios, Luz, Velocidade, digitado…): nasceram numa série de storytelling com personagem.
import {AbsoluteFill, spring} from 'remotion';
import {C, F, H, W, ease, prog} from './brand';

/** Contexto de cada cena: duração, frame local e marcas de palavra (frame local em que a palavra é dita). */
export type Cena = {d: number; w: (palavra: string, n?: number) => number};

export const sp = (f: number, at: number, damping = 11, stiffness = 190) => spring({frame: f - at, fps: 30, config: {damping, stiffness, mass: 0.6}});

/** Posiciona um elemento com "pop" elástico a partir de `at`. */
export const Pop: React.FC<{f: number; at: number; x: number; y: number; w?: number; rot?: number; origin?: string; children: React.ReactNode; sai?: number; style?: React.CSSProperties}> = ({f, at, x, y, w, rot = 0, origin = 'center', children, sai, style}) => {
  const s = sp(f, at);
  const out = sai !== undefined ? prog(f, sai, 6, ease.in) : 0;
  if (f < at - 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, scale: String(s * (1 - out)), rotate: `${rot * (2 - s)}deg`, transformOrigin: origin, opacity: 1 - out, ...style}}>
      {children}
    </div>
  );
};

/** Adesivo de texto (piada visual / rótulo). */
export const Adesivo: React.FC<{texto: React.ReactNode; bg?: string; cor?: string; size?: number; mono?: boolean; style?: React.CSSProperties}> = ({texto, bg = C.destaque, cor = C.fundo, size = 34, mono = false, style}) => (
  <div style={{display: 'inline-block', background: bg, color: cor, fontFamily: mono ? F.mono : F.sans, fontWeight: mono ? 500 : 900, fontSize: size, lineHeight: 1.1, padding: `${size * 0.32}px ${size * 0.55}px`, borderRadius: size * 0.4, border: `5px solid ${C.escuro}`, boxShadow: `6px 8px 0 ${C.escuro}`, whiteSpace: 'nowrap', ...style}}>{texto}</div>
);

/** Raios de HQ girando (energia/euforia). */
export const Raios: React.FC<{f: number; cor1?: string; cor2?: string; cx?: number; cy?: number; vel?: number}> = ({f, cor1 = C.fundo, cor2 = '#18214180', cx = W / 2, cy = H * 0.45, vel = 0.25}) => {
  const n = 18;
  const R = 2400;
  return (
    <AbsoluteFill style={{background: cor1}}>
      <svg width={W} height={H}>
        <g transform={`rotate(${f * vel} ${cx} ${cy})`}>
          {Array.from({length: n}).map((_, i) => {
            const a0 = (i / n) * Math.PI * 2;
            const a1 = a0 + Math.PI / n;
            return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z`} fill={cor2} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Vinheta de luz colorida (brilho de tela, alarme…). */
export const Luz: React.FC<{cor: string; x?: number; y?: number; r?: number; o?: number}> = ({cor, x = 50, y = 50, r = 60, o = 1}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}% ${y}%, ${cor} 0%, transparent ${r}%)`, opacity: o, pointerEvents: 'none'}} />
);

/** Linhas de velocidade (mangá). */
export const Velocidade: React.FC<{f: number; o?: number; cor?: string}> = ({f, o = 0.5, cor = 'rgba(241,241,241,.5)'}) => (
  <AbsoluteFill style={{opacity: o}}>
    <svg width={W} height={H}>
      {Array.from({length: 26}).map((_, i) => {
        const a = (i / 26) * Math.PI * 2 + Math.sin(i * 7.7) * 0.1;
        const r0 = 520 + ((f * 37 + i * 97) % 260);
        return <line key={i} x1={W / 2 + Math.cos(a) * r0} y1={H * 0.45 + Math.sin(a) * r0} x2={W / 2 + Math.cos(a) * (r0 + 500)} y2={H * 0.45 + Math.sin(a) * (r0 + 500)} stroke={cor} strokeWidth={6 + (i % 3) * 4} strokeLinecap="round" />;
      })}
    </svg>
  </AbsoluteFill>
);

/** Carimbo inclinado (alerta/selo). */
export const Carimbo: React.FC<{f: number; at: number; texto: string; cor?: string; size?: number; rot?: number}> = ({f, at, texto, cor = '#FF4D5E', size = 40, rot = -10}) => {
  if (f < at) return null;
  const s = interpolatePunch(f - at);
  return (
    <div style={{display: 'inline-block', rotate: `${rot}deg`, scale: String(s), border: `6px solid ${cor}`, color: cor, fontFamily: F.sans, fontWeight: 900, fontSize: size, padding: '6px 18px', borderRadius: 12, letterSpacing: '0.04em', background: 'rgba(10,15,32,.82)', whiteSpace: 'nowrap'}}>{texto}</div>
  );
};
const interpolatePunch = (t: number) => (t <= 0 ? 2.2 : t >= 5 ? 1 : 2.2 - 1.2 * ease.out(t / 5));

/** Texto digitado caractere a caractere entre `a` e `b`. */
export const digitado = (texto: string, f: number, a: number, b: number) => texto.slice(0, Math.round(texto.length * prog(f, a, Math.max(1, b - a), (t) => t)));

/** Mini "bug" (inseto) que anda — piada escondida. */
export const Bug: React.FC<{f: number; w?: number}> = ({f, w = 46}) => (
  <svg viewBox="0 0 60 50" width={w} height={(w * 50) / 60} style={{overflow: 'visible'}}>
    {[-1, 0, 1].map((k) => (
      <g key={k}>
        <line x1={30} y1={26 + k * 8} x2={8} y2={22 + k * 12 + Math.sin(f * 1.5 + k) * 4} stroke={C.escuro} strokeWidth={4} />
        <line x1={30} y1={26 + k * 8} x2={52} y2={22 + k * 12 - Math.sin(f * 1.5 + k) * 4} stroke={C.escuro} strokeWidth={4} />
      </g>
    ))}
    <ellipse cx={30} cy={28} rx={14} ry={17} fill="#FF4D5E" stroke={C.escuro} strokeWidth={4} />
    <circle cx={30} cy={10} r={8} fill={C.escuro} />
  </svg>
);
