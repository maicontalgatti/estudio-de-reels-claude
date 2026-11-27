import React from 'react';
import {interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, F, H, W} from './brand';

/**
 * Gancho "caos operacional": tarefas manuais brotam pela tela num ritmo crescente e tremem
 * quando a tensão chega ao pico (`shakeFrom`). Cada `spawns[i]` vira um "tick" na trilha.
 */
export const TaskStorm: React.FC<{
  tasks: string[];
  spawns: number[];
  shakeFrom?: number;
  seed?: string;
}> = ({tasks, spawns, shakeFrom = 9999, seed = 'storm'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const shake = frame >= shakeFrom ? interpolate(frame, [shakeFrom, shakeFrom + 12], [0, 1], {extrapolateRight: 'clamp'}) : 0;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {spawns.map((at, i) => {
        const t = tasks[i % tasks.length];
        const s = spring({frame: frame - at, fps, config: {damping: 13, stiffness: 180, mass: 0.6}});
        // espalha em zonas para cobrir a tela sem amontoar no centro
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 60 + col * 320 + (random(`${seed}x${i}`) - 0.5) * 120;
        const y = 230 + ((row * 263 + random(`${seed}y${i}`) * 140) % (H - 560));
        const rot = (random(`${seed}r${i}`) - 0.5) * 16;
        const jx = shake * (random(`${seed}jx${i}-${frame}`) - 0.5) * 18;
        const jy = shake * (random(`${seed}jy${i}-${frame}`) - 0.5) * 18;
        const hot = i % 4 === 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: Math.min(x, W - 380),
              top: y,
              rotate: `${rot}deg`,
              scale: String(s),
              opacity: Math.min(1, s * 1.4),
              translate: `${jx}px ${jy}px`,
              fontFamily: F.mono,
              fontWeight: 500,
              fontSize: 28,
              whiteSpace: 'nowrap',
              color: hot ? C.fundo : C.muted,
              background: hot ? C.destaque : 'rgba(21,28,53,.92)',
              border: `2px dashed ${hot ? C.destaque : 'rgba(241,241,241,.3)'}`,
              borderRadius: 14,
              padding: '14px 22px',
              boxShadow: '0 18px 40px rgba(0,0,0,.35)',
            }}
          >
            {t}
          </div>
        );
      })}
    </div>
  );
};
