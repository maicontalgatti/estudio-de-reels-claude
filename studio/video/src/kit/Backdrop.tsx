import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {C, comAlfa, H, W} from './brand';

/**
 * Fundo vivo: grid técnico em deriva, brilho verde que respira, grão de filme e vinheta.
 * Varie `glow`, `drift`, `gridSize` e `tilt` entre cenas para não repetir a mesma textura.
 */
export const Backdrop: React.FC<{
  glow?: {x: number; y: number; size?: number; strength?: number};
  drift?: number;
  gridSize?: number;
  gridOpacity?: number;
  tilt?: number; // grid em perspectiva (graus) — dá profundidade de "chão"
  grain?: boolean;
  seed?: string;
}> = ({glow = {x: 0.75, y: 0.2}, drift = 0.6, gridSize = 90, gridOpacity = 0.55, tilt = 0, grain = true, seed = 'bg'}) => {
  const frame = useCurrentFrame();
  const gx = glow.x * W + noise2D(seed + 'x', frame / 140, 0) * 90;
  const gy = glow.y * H + noise2D(seed + 'y', 0, frame / 140) * 90;
  const size = glow.size ?? 1100;
  const strength = glow.strength ?? 0.14;
  const mask = 'radial-gradient(ellipse 85% 70% at 50% 45%, #000 25%, transparent 100%)';

  return (
    <AbsoluteFill style={{background: C.fundo, overflow: 'hidden'}}>
      <AbsoluteFill style={{perspective: 1400}}>
        <AbsoluteFill
          style={{
            inset: tilt ? -600 : 0,
            rotate: tilt ? `x ${tilt}deg` : undefined,
            backgroundImage: `linear-gradient(${C.line} 1.5px, transparent 1.5px), linear-gradient(90deg, ${C.line} 1.5px, transparent 1.5px)`,
            backgroundSize: `${gridSize}px ${gridSize}px`,
            backgroundPosition: `0px ${(frame * drift) % gridSize}px`,
            opacity: gridOpacity,
            maskImage: mask,
            WebkitMaskImage: mask,
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{background: `radial-gradient(${size}px circle at ${gx}px ${gy}px, ${comAlfa(C.destaque, strength)}, transparent 62%)`}}
      />
      {grain ? <Grain /> : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 65% at 50% 48%, transparent 55%, rgba(4,7,15,.7) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Grão de filme sutil (muda a cada 2 frames) — tira o aspecto "chapado" de gráfico digital. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 2) % 12;
  return (
    <AbsoluteFill style={{opacity, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
