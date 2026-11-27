import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {noise2D} from '@remotion/noise';
import {C, F, ease, prog} from './brand';

/**
 * Infraestrutura viva: servidores com LEDs de atividade, gráfico de monitoramento desenhando
 * e terminal de deploy confirmando etapas. `serverBeats`/`logBeats` sincronizam com a trilha.
 */
export const InfraOps: React.FC<{
  serverBeats: number[];
  logBeats: number[];
  chartAt: number;
  servers?: string[];
  logs?: string[];
}> = ({
  serverBeats,
  logBeats,
  chartAt,
  servers = ['app-01', 'db-01', 'worker-01'],
  logs = ['$ deploy --producao', 'build concluído', 'testes aprovados', 'health check ok', 'backup agendado'],
}) => {
  const frame = useCurrentFrame();
  // linha de monitoramento (estável, com pequenas oscilações)
  const pts = Array.from({length: 40}, (_, i) => {
    const x = (i / 39) * 860;
    const y = 120 + noise2D('lat', i / 6, 0) * 40 + Math.sin(i / 3) * 10;
    return [x, y] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const draw = prog(frame, chartAt, 40, ease.inOut);
  const ev = evolvePath(draw, d);

  return (
    <div style={{width: 900, display: 'flex', flexDirection: 'column', gap: 22}}>
      {servers.map((s, i) => {
        const p = prog(frame, serverBeats[i], 14, ease.snap);
        return (
          <div
            key={s}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              height: 104,
              padding: '0 28px',
              borderRadius: 18,
              background: `linear-gradient(90deg, ${C.fundo2}, ${C.escuro})`,
              border: `2px solid ${C.fundo3}`,
              opacity: p,
              translate: `${(1 - p) * 120}px 0`,
            }}
          >
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(6, 12px)', gap: 8}}>
              {Array.from({length: 12}, (_, j) => {
                const on = random(`${s}-${j}-${Math.floor(frame / 3)}`) > 0.45;
                return <div key={j} style={{width: 12, height: 12, borderRadius: 3, background: on ? C.destaque : C.fundo3, opacity: on ? 0.95 : 1}} />;
              })}
            </div>
            <div style={{flex: 1, fontFamily: F.mono, fontSize: 28, color: C.texto}}>srv-{s}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: F.mono, fontSize: 20, color: C.destaque, letterSpacing: '0.08em'}}>
              <div style={{width: 12, height: 12, borderRadius: 6, background: C.destaque, boxShadow: `0 0 ${10 + 6 * Math.sin(frame / 4)}px ${C.destaque}`}} />
              ONLINE
            </div>
          </div>
        );
      })}

      <div style={{borderRadius: 18, background: C.escuro, border: `2px solid ${C.fundo3}`, padding: '20px 20px 10px', opacity: prog(frame, chartAt - 6, 10)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 18, color: C.faint, letterSpacing: '0.1em', padding: '0 4px'}}>
          <span>MONITORAMENTO</span>
          <span style={{color: C.destaque}}>● AO VIVO</span>
        </div>
        <svg width={860} height={200} style={{display: 'block'}}>
          {[50, 100, 150].map((y) => (
            <line key={y} x1={0} x2={860} y1={y} y2={y} stroke={C.fundo3} strokeWidth={1.5} />
          ))}
          <path d={d} fill="none" stroke={C.destaque} strokeWidth={4} strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
        </svg>
      </div>

      <div style={{borderRadius: 18, background: '#060A16', border: `2px solid ${C.fundo3}`, padding: '18px 26px', fontFamily: F.mono, fontSize: 26, lineHeight: 1.7}}>
        {logs.map((l, i) => {
          const p = prog(frame, logBeats[i], 6, ease.snap);
          const first = i === 0;
          return (
            <div key={l} style={{opacity: p, display: 'flex', gap: 16, color: first ? C.texto : C.muted}}>
              {first ? null : <span style={{color: C.destaque}}>✓</span>}
              <span>{l}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
