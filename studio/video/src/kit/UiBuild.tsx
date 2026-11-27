import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, comAlfa, F, ease, prog} from './brand';

/**
 * Interface de software se montando em perspectiva: janela → menu → KPIs → gráfico → tabela.
 * Dados são de demonstração (mock de UI), nunca resultados de clientes.
 * `beats` = frames locais em que cada bloco entra (sincronize com os blips da trilha).
 */
export const UiBuild: React.FC<{
  start?: number;
  beats?: number[];
  url?: string;
  menu?: string[];
  kpis?: Array<{k: string; v: number}>;
  rows?: Array<{a: string; b: string; s: string}>;
  width?: number;
}> = ({
  start = 0,
  beats = [12, 18, 24, 30, 36, 42, 48],
  url = 'app.suaempresa.com.br',
  menu = ['Painel', 'Pedidos', 'Produção', 'Estoque', 'Relatórios'],
  kpis = [
    {k: 'Pedidos hoje', v: 128},
    {k: 'Em produção', v: 42},
    {k: 'Entregues', v: 86},
  ],
  rows = [
    {a: '#0412', b: 'Corte e dobra', s: 'Em produção'},
    {a: '#0413', b: 'Montagem', s: 'Concluído'},
    {a: '#0414', b: 'Expedição', s: 'Aguardando'},
  ],
  width = 900,
}) => {
  const f = useCurrentFrame() - start;
  const win = prog(f, 0, 26, ease.out);
  const cam = prog(f, 0, 100, ease.inOut);
  const [bMenu, bK1, bK2, bK3, bChart, bTable, bFocus] = beats;
  const bars = [0.42, 0.58, 0.5, 0.71, 0.64, 0.82, 0.95];

  return (
    <div style={{perspective: 1800}}>
      <div
        style={{
          width,
          borderRadius: 30,
          background: C.escuro,
          border: `2px solid ${C.fundo3}`,
          overflow: 'hidden',
          boxShadow: `0 60px 140px rgba(0,0,0,.55), 0 0 0 1px ${comAlfa(C.destaque, 0.05)}`,
          opacity: win,
          scale: String(interpolate(win, [0, 1], [0.86, 1])),
          rotate: `x ${interpolate(cam, [0, 1], [24, 7])}deg`,
          translate: `0 ${interpolate(win, [0, 1], [120, 0])}px`,
          transformOrigin: '50% 100%',
        }}
      >
        {/* barra do navegador */}
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '20px 26px', borderBottom: `2px solid ${C.fundo3}`}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: C.fundo3}} />
          ))}
          <div style={{marginLeft: 18, flex: 1, fontFamily: F.mono, fontSize: 20, color: C.faint, background: C.fundo2, borderRadius: 10, padding: '8px 16px'}}>
            {url}
          </div>
        </div>
        <div style={{display: 'flex', height: 780}}>
          {/* menu */}
          <div style={{width: 210, borderRight: `2px solid ${C.fundo3}`, padding: '26px 16px', display: 'flex', flexDirection: 'column', gap: 10}}>
            {menu.map((m, i) => {
              const p = prog(f, bMenu + i * 3, 14);
              const active = i === 1;
              return (
                <div
                  key={m}
                  style={{
                    fontFamily: F.sans,
                    fontWeight: 700,
                    fontSize: 22,
                    padding: '12px 14px',
                    borderRadius: 10,
                    color: active ? C.fundo : C.muted,
                    background: active ? C.destaque : 'transparent',
                    opacity: p,
                    translate: `${(1 - p) * -30}px 0`,
                  }}
                >
                  {m}
                </div>
              );
            })}
          </div>
          {/* conteúdo */}
          <div style={{flex: 1, padding: 26, display: 'flex', flexDirection: 'column', gap: 22}}>
            <div style={{display: 'flex', gap: 16}}>
              {kpis.map((kp, i) => {
                const b = [bK1, bK2, bK3][i];
                const p = prog(f, b, 16, ease.snap);
                const n = Math.round(kp.v * prog(f, b, 28, ease.out));
                return (
                  <div
                    key={kp.k}
                    style={{
                      flex: 1,
                      background: C.fundo2,
                      border: `2px solid ${i === 0 ? comAlfa(C.destaque, 0.5) : C.fundo3}`,
                      borderRadius: 16,
                      padding: '18px 18px',
                      opacity: p,
                      scale: String(0.85 + 0.15 * p),
                    }}
                  >
                    <div style={{fontFamily: F.mono, fontSize: 15, letterSpacing: '0.08em', color: C.faint, textTransform: 'uppercase'}}>{kp.k}</div>
                    <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: i === 0 ? C.destaque : C.texto, letterSpacing: '-0.03em'}}>{n}</div>
                  </div>
                );
              })}
            </div>
            {/* gráfico */}
            <div style={{background: C.fundo2, border: `2px solid ${C.fundo3}`, borderRadius: 16, padding: 22, height: 300, display: 'flex', alignItems: 'flex-end', gap: 18, opacity: prog(f, bChart - 4, 10)}}>
              {bars.map((h, i) => {
                const p = prog(f, bChart + i * 2, 22, ease.out);
                return (
                  <div key={i} style={{flex: 1, height: `${h * 100 * p}%`, borderRadius: 8, background: i === bars.length - 1 ? C.destaque : 'rgba(241,241,241,.16)'}} />
                );
              })}
            </div>
            {/* tabela */}
            <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
              {rows.map((r, i) => {
                const p = prog(f, bTable + i * 4, 14);
                const done = r.s === 'Concluído';
                const focus = prog(f, bFocus, 12, ease.snap) * (i === 0 ? 1 : 0);
                return (
                  <div
                    key={r.a}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                      padding: '14px 18px',
                      borderRadius: 12,
                      background: focus > 0 ? comAlfa(C.destaque, 0.1 * focus) : C.fundo2,
                      border: `2px solid ${focus > 0 ? comAlfa(C.destaque, 0.6 * focus) : 'transparent'}`,
                      opacity: p,
                      translate: `0 ${(1 - p) * 24}px`,
                      fontFamily: F.sans,
                      fontSize: 22,
                      fontWeight: 500,
                    }}
                  >
                    <span style={{fontFamily: F.mono, color: C.faint, width: 80}}>{r.a}</span>
                    <span style={{flex: 1, color: C.texto}}>{r.b}</span>
                    <span
                      style={{
                        fontFamily: F.mono,
                        fontSize: 16,
                        padding: '5px 12px',
                        borderRadius: 999,
                        color: done ? C.fundo : C.destaque,
                        background: done ? C.destaque : 'transparent',
                        border: `2px solid ${C.destaque}`,
                      }}
                    >
                      {r.s}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
