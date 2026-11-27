import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, F, ease, prog} from './brand';

export type Word = {t: string; c?: string};

/** Converte "Tecnologia que *trabalha*" em palavras; *asteriscos* = destaque verde. */
export const words = (s: string, hl: string = C.destaque): Word[] =>
  s.split(' ').map((w) => (w.startsWith('*') && w.endsWith('*') ? {t: w.slice(1, -1), c: hl} : {t: w}));

/**
 * Palavras revelando por máscara (sobem de dentro de uma "fenda").
 * Variantes: rise (sobe), drop (desce), blur (foco), tilt (gira levemente no eixo X, mais 3D).
 */
export const KineticText: React.FC<{
  lines: Word[][];
  start: number;
  stagger?: number;
  dur?: number;
  size: number;
  weight?: number;
  lineHeight?: number;
  tracking?: number;
  variant?: 'rise' | 'drop' | 'blur' | 'tilt';
  exitAt?: number;
  align?: 'left' | 'center';
  color?: string;
}> = ({lines, start, stagger = 3, dur = 18, size, weight = 900, lineHeight = 0.98, tracking = -0.04, variant = 'rise', exitAt, align = 'left', color = C.texto}) => {
  const frame = useCurrentFrame();
  let idx = 0;
  return (
    <div style={{fontFamily: F.sans, fontWeight: weight, fontSize: size, lineHeight, letterSpacing: `${tracking}em`, color, textAlign: align}}>
      {lines.map((line, li) => (
        <div key={li} style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.24}}>
          {line.map((w, wi) => {
            const i = idx++;
            const p = prog(frame, start + i * stagger, dur);
            const e = exitAt !== undefined ? prog(frame, exitAt + i * 1.5, 12, ease.in) : 0;
            const y = variant === 'drop' ? -(1 - p) * 110 : (1 - p) * 110;
            const style: React.CSSProperties = {
              display: 'inline-block',
              color: w.c,
              translate: `0 ${y - e * 110}%`,
              filter: variant === 'blur' ? `blur(${(1 - p) * 24}px)` : undefined,
              opacity: variant === 'blur' ? p : 1,
              rotate: variant === 'tilt' ? `x ${(1 - p) * -80}deg` : undefined,
              transformOrigin: '50% 100%',
            };
            return (
              <span key={wi} style={{display: 'inline-block', overflow: 'hidden', padding: `0 0.04em ${size * 0.16}px`, margin: `0 -0.04em ${-size * 0.16}px`, perspective: 600}}>
                <span style={style}>{w.t}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-=+*#';

/** Texto mono que "decodifica" caractere a caractere — rótulos técnicos, nomes de módulos. */
export const Decode: React.FC<{text: string; start: number; perChar?: number; settle?: number; style?: React.CSSProperties}> = ({
  text,
  start,
  perChar = 1,
  settle = 7,
  style,
}) => {
  const frame = useCurrentFrame();
  const out = text.split('').map((ch, i) => {
    if (ch === ' ' || ch === '/') return ch;
    const t0 = start + i * perChar;
    if (frame < t0) return ' ';
    if (frame >= t0 + settle) return ch;
    return GLYPHS[Math.floor(random(`${text}-${i}-${frame}`) * GLYPHS.length)];
  });
  return <span style={{fontFamily: F.mono, fontWeight: 500, whiteSpace: 'pre', ...style}}>{out.join('')}</span>;
};

/** Rótulo de seção "01 / SOFTWARE SOB MEDIDA" com índice em caixa verde e linha que cresce. */
export const SectionTag: React.FC<{index: string; label: string; start: number}> = ({index, label, start}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 14, ease.snap);
  const line = prog(frame, start + 6, 26);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
      <div
        style={{
          fontFamily: F.mono,
          fontWeight: 500,
          fontSize: 26,
          color: C.fundo,
          background: C.destaque,
          padding: '8px 14px',
          borderRadius: 8,
          scale: String(0.6 + 0.4 * p),
          opacity: p,
        }}
      >
        {index}
      </div>
      <Decode text={label} start={start + 4} style={{fontSize: 26, letterSpacing: '0.14em', color: C.texto}} />
      <div style={{flex: 1, height: 2, background: C.line, position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, background: C.destaque, scale: `${line} 1`, transformOrigin: '0 50%', opacity: 0.8}} />
      </div>
    </div>
  );
};
