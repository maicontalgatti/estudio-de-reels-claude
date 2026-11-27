import React from 'react';
import {C, F} from '../brand';

/*
 * AGENTE — robô genérico de corpo inteiro (agente de IA). EXEMPLO de personagem com rig paramétrico (expr + pose),
 * para servir de base a personagens novos. Traço: contorno navy grosso, cores chapadas. Sem marca nem semelhança com robôs de franquias.
 * viewBox 400×560. Rosto numa tela com expressões; poses de braço simples.
 */
export type AgenteExpr = 'ok' | 'confiante' | 'cifrao' | 'pane' | 'dormindo' | 'duvida';
export type AgentePose = 'parado' | 'continencia' | 'apertando' | 'bracosAbertos' | 'escrevendo';

const o = '#0A0F20';
const corpo = '#DCE3F2';
const sombra = '#B8C2DA';

const BRACOS: Record<AgentePose, {e: [number, number]; d: [number, number]}> = {
  parado: {e: [70, 420], d: [330, 420]},
  continencia: {e: [70, 420], d: [262, 150]},
  apertando: {e: [70, 420], d: [395, 300]},
  bracosAbertos: {e: [20, 200], d: [380, 200]},
  escrevendo: {e: [140, 360], d: [250, 360]},
};

export const Agente: React.FC<{f: number; expr?: AgenteExpr; pose?: AgentePose; largura?: number; style?: React.CSSProperties}> = ({f, expr = 'ok', pose = 'parado', largura = 300, style}) => {
  const b = BRACOS[pose];
  const flut = Math.sin(f / 8) * 6;
  const olho = expr === 'pane' ? '#FF4D5E' : C.destaque;
  const vib = pose === 'escrevendo' ? Math.sin(f * 2.4) * 6 : pose === 'apertando' ? Math.sin(f * 1.8) * 8 : 0;
  const braco = (ombro: [number, number], mao: [number, number], lado: number) => {
    const m: [number, number] = [mao[0] + vib * lado, mao[1] + Math.abs(vib) * 0.5];
    const d = `M ${ombro[0]} ${ombro[1]} Q ${(ombro[0] + m[0]) / 2 + 30 * lado} ${(ombro[1] + m[1]) / 2 + 20} ${m[0]} ${m[1]}`;
    return (
      <g>
        <path d={d} stroke={o} strokeWidth={50} fill="none" strokeLinecap="round" />
        <path d={d} stroke={sombra} strokeWidth={36} fill="none" strokeLinecap="round" />
        <circle cx={m[0]} cy={m[1]} r={30} fill={corpo} stroke={o} strokeWidth={7} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 400 560" width={largura} height={(largura * 560) / 400} style={{overflow: 'visible', ...style}}>
      <g transform={`translate(0 ${flut})`}>
        {/* pernas */}
        <rect x={130} y={430} width={50} height={110} rx={20} fill={sombra} stroke={o} strokeWidth={7} />
        <rect x={220} y={430} width={50} height={110} rx={20} fill={sombra} stroke={o} strokeWidth={7} />
        {/* braço esquerdo atrás */}
        {braco([110, 290], b.e, -1)}
        {/* tronco */}
        <rect x={100} y={250} width={200} height={200} rx={44} fill={corpo} stroke={o} strokeWidth={8} />
        <rect x={150} y={300} width={100} height={70} rx={16} fill="#141B33" stroke={o} strokeWidth={6} />
        <circle cx={180} cy={335} r={10} fill={expr === 'pane' ? '#FF4D5E' : C.destaque} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 5))} />
        <rect x={198} y={328} width={36} height={14} rx={7} fill={C.destaque} opacity={0.6} />
        {/* pescoço + cabeça */}
        <rect x={180} y={225} width={40} height={34} fill={sombra} stroke={o} strokeWidth={6} />
        <line x1={200} y1={30} x2={200} y2={64} stroke={o} strokeWidth={8} />
        <circle cx={200} cy={26} r={14} fill={olho} stroke={o} strokeWidth={6} opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 4))} />
        <rect x={90} y={60} width={220} height={175} rx={52} fill={corpo} stroke={o} strokeWidth={8} />
        <rect x={115} y={92} width={170} height={100} rx={30} fill="#05070D" />
        {/* rosto na tela */}
        {expr === 'ok' ? (
          <>
            <rect x={150} y={120} width={26} height={(Math.floor(f / 50) % 9 === 0 ? 0.2 : 1) * 40} rx={10} fill={olho} />
            <rect x={224} y={120} width={26} height={(Math.floor(f / 50) % 9 === 0 ? 0.2 : 1) * 40} rx={10} fill={olho} />
          </>
        ) : expr === 'confiante' ? (
          <>
            <path d="M 142 160 Q 163 128 184 160" stroke={olho} strokeWidth={12} fill="none" strokeLinecap="round" />
            <path d="M 216 160 Q 237 128 258 160" stroke={olho} strokeWidth={12} fill="none" strokeLinecap="round" />
          </>
        ) : expr === 'cifrao' ? (
          <>
            <text x={163} y={172} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={66} fill={olho}>
              $
            </text>
            <text x={237} y={172} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={66} fill={olho}>
              $
            </text>
          </>
        ) : expr === 'pane' ? (
          <>
            <path d="M 146 120 L 180 160 M 180 120 L 146 160" stroke={olho} strokeWidth={12} strokeLinecap="round" />
            <path d="M 220 120 L 254 160 M 254 120 L 220 160" stroke={olho} strokeWidth={12} strokeLinecap="round" />
            {Array.from({length: 5}).map((_, i) => (
              <rect key={i} x={115} y={96 + ((f * 9 + i * 23) % 92)} width={170} height={3} fill="rgba(255,255,255,.25)" />
            ))}
          </>
        ) : expr === 'duvida' ? (
          <>
            <rect x={150} y={128} width={26} height={30} rx={10} fill={olho} />
            <path d="M 222 132 Q 236 112 252 132" stroke={olho} strokeWidth={10} fill="none" strokeLinecap="round" />
            <rect x={226} y={140} width={22} height={18} rx={8} fill={olho} />
          </>
        ) : (
          <>
            <path d="M 146 146 L 180 146" stroke={olho} strokeWidth={10} strokeLinecap="round" />
            <path d="M 220 146 L 254 146" stroke={olho} strokeWidth={10} strokeLinecap="round" />
          </>
        )}
        <rect x={180} y={205} width={40} height={10} rx={5} fill={o} />
        {expr === 'dormindo' ? (
          <path d="M 120 64 Q 200 0 296 70 L 306 48 Q 200 -30 106 46 Z" fill="#56678F" stroke={o} strokeWidth={6} />
        ) : null}
        {/* braço direito na frente */}
        {braco([290, 290], b.d, 1)}
      </g>
    </svg>
  );
};
