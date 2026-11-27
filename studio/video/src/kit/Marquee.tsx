import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, prog} from './brand';

/**
 * Faixa rolante com os serviços — eco do letreiro do site (SOFTWARE · AUTOMAÇÃO · …).
 * Duas metades idênticas deslocadas em % da própria largura: loop perfeito sem medir texto.
 */
export const Marquee: React.FC<{items: string[]; speed?: number; size?: number; start?: number; outline?: boolean; rotate?: number}> = ({
  items,
  speed = 0.35,
  size = 64,
  start = 0,
  outline = true,
  rotate = -4,
}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, start, 18);
  const half = (
    <div style={{display: 'flex', alignItems: 'center', gap: size * 0.6, paddingRight: size * 0.6}}>
      {items.map((t, i) => (
        <React.Fragment key={i}>
          <span
            style={{
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: size,
              letterSpacing: '-0.02em',
              color: outline ? 'transparent' : C.texto,
              WebkitTextStroke: outline ? `2px rgba(241,241,241,.42)` : undefined,
              whiteSpace: 'nowrap',
            }}
          >
            {t}
          </span>
          <span style={{width: size * 0.28, height: size * 0.28, borderRadius: '50%', background: C.destaque, flex: 'none'}} />
        </React.Fragment>
      ))}
    </div>
  );
  return (
    <div style={{width: '100%', overflow: 'hidden', rotate: `${rotate}deg`, opacity: p, padding: '18px 0', borderTop: `2px solid ${C.line}`, borderBottom: `2px solid ${C.line}`}}>
      <div style={{display: 'flex', width: 'max-content', translate: `${-((frame * speed) % 50)}% 0`}}>
        {half}
        {half}
      </div>
    </div>
  );
};
