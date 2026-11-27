import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, SAFE, W, ease, prog} from './brand';

/*
 * Legendas dinâmicas para narração (estilo entretenimento): blocos de 1–3 palavras que surgem palavra a palavra,
 * palavra ativa maior, destaques verdes (*palavra*) e vermelhos (!palavra!) vindos do sincronizacao.json.
 * Tempos em frames absolutos (cues.falas[].palavras). Posição vertical configurável por cena.
 */
export type PalavraCue = {t: string; f: number; fim: number; k?: 'g' | 'r'; p?: string};
export type FalaCue = {id: string; cena: string; a: number; b: number; palavras: PalavraCue[]};

type Bloco = {ini: number; fim: number; cena: string; ws: PalavraCue[]};

export function blocosDeLegenda(falas: FalaCue[], max = 3, maxChars = 20): Bloco[] {
  const out: Bloco[] = [];
  for (const fala of falas) {
    let cur: PalavraCue[] = [];
    const flush = () => {
      if (cur.length) out.push({ini: cur[0].f, fim: 0, cena: fala.cena, ws: cur});
      cur = [];
    };
    fala.palavras.forEach((w) => {
      const chars = cur.reduce((n, x) => n + x.t.length + 1, 0) + w.t.length;
      const destaqueMuda = cur.length > 0 && !!w.k !== !!cur[cur.length - 1].k && w.t.length > 3;
      if (cur.length >= max || chars > maxChars || destaqueMuda) flush();
      cur.push(w);
      if (w.p && /[.?!:]/.test(w.p)) flush();
      else if (w.p === ',' && cur.length >= 2) flush();
    });
    flush();
    // fim de cada bloco = início do próximo (dentro da fala) ou fim da fala
    const daFala = out.filter((b) => b.cena === fala.cena && b.fim === 0);
    daFala.forEach((b, i) => (b.fim = i < daFala.length - 1 ? daFala[i + 1].ini : fala.b + 8));
  }
  return out;
}

export const LegendaPop: React.FC<{blocos: Bloco[]; y: (cena: string) => number; size?: number; ocultar?: (frame: number) => boolean}> = ({blocos, y, size = 74, ocultar}) => {
  const frame = useCurrentFrame();
  const b = blocos.find((x) => frame >= x.ini - 1 && frame < x.fim);
  if (!b || ocultar?.(frame)) return null;
  const entrada = prog(frame, b.ini - 1, 5, ease.snap);
  const top = y(b.cena);
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: W - SAFE.left - SAFE.right, top, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 24px', scale: String(0.9 + 0.1 * entrada), rotate: `${(b.ini % 3) - 1}deg`}}>
      {b.ws.map((w, i) => {
        const vis = prog(frame, w.f - 1, 4, ease.snap);
        const ativo = frame >= w.f && frame < w.fim + 2;
        const cor = w.k === 'g' ? C.destaque : w.k === 'r' ? '#FF4D5E' : C.texto;
        return (
          <span
            key={i}
            style={{
              fontFamily: F.sans,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: cor,
              WebkitTextStroke: `14px ${C.escuro}`,
              paintOrder: 'stroke fill',
              textShadow: '0 8px 0 rgba(10,15,32,.85)',
              opacity: vis,
              display: 'inline-block',
              whiteSpace: 'nowrap',
              scale: String((0.55 + 0.45 * vis) * (ativo ? 1.06 : 1)),
              translate: `0 ${ativo ? -6 : 0}px`,
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
