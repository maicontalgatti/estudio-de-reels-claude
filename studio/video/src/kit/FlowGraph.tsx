import React from 'react';
import {useCurrentFrame} from 'remotion';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import {C, comAlfa, F, ease, prog} from './brand';

export type FlowNode = {id: string; k: string; v: string; x: number; y: number; final?: boolean};
export type FlowEdge = {from: string; to: string; at: number}; // `at` = frame local em que a conexão começa a desenhar

const NW = 300;
const NH = 116;

const edgePath = (a: FlowNode, b: FlowNode) => {
  // sai pela base de A, entra pelo topo de B (fluxo vertical, ideal para 9:16)
  const x1 = a.x;
  const y1 = a.y + NH / 2;
  const x2 = b.x;
  const y2 = b.y - NH / 2;
  const my = (y1 + y2) / 2;
  return `M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2}`;
};

/**
 * Grafo de automação: nós surgem, conexões se desenham e pacotes de dados percorrem as linhas.
 * O nó só "confirma" (✓) quando o primeiro pacote chega — causa e efeito visíveis.
 */
export const FlowGraph: React.FC<{
  nodes: FlowNode[];
  edges: FlowEdge[];
  width: number;
  height: number;
  drawDur?: number;
  packetEvery?: number;
}> = ({nodes, edges, width, height, drawDur = 16, packetEvery = 22}) => {
  const frame = useCurrentFrame();
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  // chegada do 1º pacote em cada nó
  const arrival: Record<string, number> = {};
  edges.forEach((e) => {
    const t = e.at + drawDur;
    arrival[e.to] = Math.min(arrival[e.to] ?? Infinity, t);
  });
  const appear: Record<string, number> = {};
  nodes.forEach((n) => {
    const out = edges.filter((e) => e.from === n.id).map((e) => e.at - 6);
    const inn = edges.filter((e) => e.to === n.id).map((e) => e.at + drawDur - 8);
    appear[n.id] = Math.min(...(inn.length ? inn : out), ...(out.length ? out : [Infinity]));
  });

  return (
    <div style={{position: 'relative', width, height}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <filter id="pk-glow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {edges.map((e, i) => {
          const d = edgePath(byId[e.from], byId[e.to]);
          const p = prog(frame, e.at, drawDur, ease.inOut);
          const ev = evolvePath(p, d);
          const len = getLength(d);
          const packets = [];
          for (let s = e.at + drawDur * 0.6; s < frame; s += packetEvery) {
            const t = (frame - s) / 16;
            if (t >= 0 && t <= 1) {
              const pt = getPointAtLength(d, len * ease.inOut(t));
              if (pt) packets.push(
                <g key={s}>
                  <circle cx={pt.x} cy={pt.y} r={14} fill={C.destaque} opacity={0.55} filter="url(#pk-glow)" />
                  <circle cx={pt.x} cy={pt.y} r={7} fill={C.destaque} />
                </g>,
              );
            }
          }
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={C.fundo3} strokeWidth={3} strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
              <path d={d} fill="none" stroke={C.destaque} strokeOpacity={0.55} strokeWidth={3} strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
              {packets}
            </g>
          );
        })}
      </svg>
      {nodes.map((n) => {
        const p = prog(frame, appear[n.id], 16, ease.snap);
        const ok = arrival[n.id] !== undefined ? prog(frame, arrival[n.id], 10, ease.snap) : 0;
        const fin = n.final ? ok : 0;
        return (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - NW / 2,
              top: n.y - NH / 2,
              width: NW,
              height: NH,
              borderRadius: 20,
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              background: fin > 0.5 ? C.destaque : C.fundo2,
              border: `2px solid ${ok > 0 ? C.destaque : C.fundo3}`,
              boxShadow: ok > 0 ? `0 0 0 ${8 * ok}px ${comAlfa(C.destaque, 0.12 * ok)}` : 'none',
              opacity: p,
              scale: String(0.7 + 0.3 * p),
            }}
          >
            <div style={{flex: 1}}>
              <div style={{fontFamily: F.mono, fontSize: 16, letterSpacing: '0.1em', textTransform: 'uppercase', color: fin > 0.5 ? 'rgba(14,20,40,.6)' : C.faint}}>{n.k}</div>
              <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 31, letterSpacing: '-0.02em', color: fin > 0.5 ? C.fundo : C.texto}}>{n.v}</div>
            </div>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                display: 'grid',
                placeItems: 'center',
                background: fin > 0.5 ? C.fundo : C.destaque,
                scale: String(ok),
                opacity: ok,
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={fin > 0.5 ? C.destaque : C.fundo} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};
