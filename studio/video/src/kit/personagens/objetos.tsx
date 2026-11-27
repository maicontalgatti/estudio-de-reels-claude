import React from 'react';
import {C, F} from '../brand';

/* Objetos ilustrados da estúdio (mesmo traço do personagem: contorno navy grosso, cores chapadas). */
export const OBJ = {
  contorno: '#0A0F20',
  vermelho: '#FF4D5E',
  vermelhoEsc: '#8E1B2A',
  ouro: '#F5C84C',
  nota: '#A9DB8F',
  notaEsc: '#5E9A4B',
  carro: '#E8323C',
  tela: '#0B1124',
} as const;

const o = OBJ.contorno;

export const Nota: React.FC<{w?: number; style?: React.CSSProperties}> = ({w = 170, style}) => (
  <svg viewBox="0 0 170 86" width={w} height={(w * 86) / 170} style={style}>
    <rect x={3} y={3} width={164} height={80} rx={8} fill={OBJ.nota} stroke={o} strokeWidth={5} />
    <rect x={14} y={14} width={142} height={58} rx={4} fill="none" stroke={OBJ.notaEsc} strokeWidth={3} />
    <circle cx={85} cy={43} r={22} fill={OBJ.notaEsc} />
    <text x={85} y={52} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={24} fill={OBJ.nota}>
      R$
    </text>
  </svg>
);

export const Caneca: React.FC<{f: number; w?: number; texto?: string; vapor?: boolean; style?: React.CSSProperties}> = ({f, w = 120, texto, vapor = true, style}) => (
  <svg viewBox="0 -60 130 180" width={w} height={(w * 180) / 130} style={{overflow: 'visible', ...style}}>
    {vapor
      ? [30, 60].map((x, i) => (
          <path key={x} d={`M ${x} 0 C ${x - 12} -18 ${x + 12} -30 ${x} -50`} stroke="rgba(241,241,241,.5)" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="60" strokeDashoffset={-((f * 2 + i * 20) % 120) + 60} />
        ))
      : null}
    <path d="M 92 30 C 128 30 128 84 92 84" stroke={o} strokeWidth={18} fill="none" />
    <path d="M 92 30 C 128 30 128 84 92 84" stroke="#F1F1F1" strokeWidth={8} fill="none" />
    <rect x={6} y={10} width={92} height={104} rx={12} fill="#F1F1F1" stroke={o} strokeWidth={6} />
    <rect x={6} y={10} width={92} height={16} rx={8} fill="#4A2A18" />
    {texto ? (
      <text x={52} y={74} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={texto.length > 4 ? 18 : 26} fill={C.fundo}>
        {texto}
      </text>
    ) : null}
  </svg>
);

/** Notebook visto por trás (o personagem fica atrás dele). */
export const NotebookCostas: React.FC<{w?: number; brilho?: string; style?: React.CSSProperties}> = ({w = 420, brilho = C.destaque, style}) => (
  <svg viewBox="0 0 420 300" width={w} height={(w * 300) / 420} style={{overflow: 'visible', ...style}}>
    <ellipse cx={210} cy={-10} rx={260} ry={60} fill={brilho} opacity={0.12} />
    <path d="M 40 0 L 380 0 L 400 260 L 20 260 Z" fill="#2B3350" stroke={o} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={210} cy={120} r={38} fill={C.destaque} stroke={o} strokeWidth={5} />
    <text x={210} y={136} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={44} fill={C.fundo}>★</text>
    <rect x={292} y={170} width={70} height={42} rx={8} fill="#F1F1F1" transform="rotate(-10 327 191)" stroke={o} strokeWidth={4} />
    <text x={327} y={198} textAnchor="middle" fontFamily={F.mono} fontWeight={500} fontSize={15} fill={C.fundo} transform="rotate(-10 327 191)">CEO</text>
    <rect x={0} y={258} width={420} height={34} rx={10} fill="#3A4466" stroke={o} strokeWidth={7} />
  </svg>
);

/** Janela de interface (sistema, chat, planilha…). */
export const Janela: React.FC<{titulo: string; w: number; h?: number; tom?: 'ok' | 'alerta' | 'neutro'; children?: React.ReactNode; style?: React.CSSProperties}> = ({titulo, w, h, tom = 'neutro', children, style}) => {
  const cor = tom === 'alerta' ? OBJ.vermelho : tom === 'ok' ? C.destaque : C.fundo3;
  return (
    <div style={{width: w, height: h, background: OBJ.tela, border: `5px solid ${o}`, borderRadius: 22, boxShadow: `0 0 0 3px ${cor}, 0 30px 80px rgba(0,0,0,.55)`, overflow: 'hidden', display: 'flex', flexDirection: 'column', ...style}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 9, padding: '12px 16px', background: tom === 'alerta' ? OBJ.vermelhoEsc : '#141B33'}}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{width: 13, height: 13, borderRadius: 7, background: i === 0 && tom !== 'neutro' ? cor : 'rgba(241,241,241,.25)'}} />
        ))}
        <span style={{marginLeft: 8, fontFamily: F.mono, fontSize: 20, color: 'rgba(241,241,241,.8)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{titulo}</span>
      </div>
      <div style={{flex: 1, padding: 18, position: 'relative'}}>{children}</div>
    </div>
  );
};

/** Notificação estilo sistema operacional. */
export const Toast: React.FC<{icone: string; texto: string; sub?: string; tom?: 'ok' | 'alerta' | 'neutro'; w?: number; style?: React.CSSProperties}> = ({icone, texto, sub, tom = 'neutro', w = 560, style}) => {
  const bg = tom === 'alerta' ? '#3A0E18' : '#141B33';
  const cor = tom === 'alerta' ? OBJ.vermelho : tom === 'ok' ? C.destaque : C.texto;
  return (
    <div style={{width: w, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 22, background: bg, border: `4px solid ${o}`, boxShadow: `0 0 0 2px ${tom === 'alerta' ? OBJ.vermelho : 'rgba(241,241,241,.14)'}, 0 20px 50px rgba(0,0,0,.5)`, ...style}}>
      <div style={{width: 58, height: 58, flexShrink: 0, borderRadius: 16, background: tom === 'alerta' ? OBJ.vermelho : tom === 'ok' ? C.destaque : C.fundo3, display: 'grid', placeItems: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 34, color: tom === 'neutro' ? C.texto : C.fundo}}>{icone}</div>
      <div style={{minWidth: 0}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 30, color: cor, lineHeight: 1.1}}>{texto}</div>
        {sub ? <div style={{fontFamily: F.mono, fontSize: 20, color: 'rgba(241,241,241,.6)', marginTop: 4}}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Carro esportivo genérico (sem marca). */
export const Carro: React.FC<{f: number; w?: number; style?: React.CSSProperties}> = ({f, w = 620, style}) => (
  <svg viewBox="0 0 620 220" width={w} height={(w * 220) / 620} style={{overflow: 'visible', ...style}}>
    {[0, 1, 2].map((i) => (
      <line key={i} x1={-40 - i * 70} x2={-200 - i * 90} y1={90 + i * 36} y2={90 + i * 36} stroke="rgba(241,241,241,.6)" strokeWidth={8} strokeLinecap="round" />
    ))}
    <path d="M 20 150 C 20 120 60 112 120 104 L 210 60 C 260 40 360 40 420 66 L 500 104 C 570 112 604 126 604 156 L 596 172 L 30 172 Z" fill={OBJ.carro} stroke={o} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 226 72 C 270 56 350 56 400 76 L 440 104 L 190 104 Z" fill="#1B2440" stroke={o} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 60 130 L 560 130" stroke="rgba(255,255,255,.35)" strokeWidth={6} />
    {[140, 480].map((x) => (
      <g key={x} transform={`rotate(${f * 40} ${x} 172)`}>
        <circle cx={x} cy={172} r={42} fill="#111" stroke={o} strokeWidth={6} />
        <circle cx={x} cy={172} r={18} fill="#9AA3B8" />
        <rect x={x - 3} y={140} width={6} height={64} fill="#555" />
      </g>
    ))}
  </svg>
);

/** Chave de acesso dourada (com asinhas opcionais para "fugir"). */
export const Chave: React.FC<{f: number; w?: number; asas?: boolean; style?: React.CSSProperties}> = ({f, w = 160, asas = false, style}) => (
  <svg viewBox="-40 -40 240 160" width={w} height={(w * 160) / 240} style={{overflow: 'visible', ...style}}>
    {asas
      ? [-1, 1].map((s) => (
          <path key={s} d={`M 60 30 C ${60 + s * 10} ${-30 + Math.sin(f * 1.2) * 20} ${60 + s * 70} ${-20 + Math.sin(f * 1.2) * 24} ${60 + s * 70} 10 C ${60 + s * 50} 0 ${60 + s * 30} 16 60 30 Z`} fill="#F1F1F1" stroke={o} strokeWidth={4} />
        ))
      : null}
    <circle cx={40} cy={40} r={34} fill={OBJ.ouro} stroke={o} strokeWidth={6} />
    <circle cx={40} cy={40} r={12} fill={C.fundo} />
    <path d="M 72 34 L 180 34 L 180 46 L 166 46 L 166 66 L 150 66 L 150 46 L 136 46 L 136 60 L 122 60 L 122 46 L 72 46 Z" fill={OBJ.ouro} stroke={o} strokeWidth={6} strokeLinejoin="round" />
  </svg>
);

/** Servidor (rack 1U empilhado) com LEDs. */
export const Servidor: React.FC<{f: number; w?: number; estado?: 'ok' | 'alerta'; style?: React.CSSProperties}> = ({f, w = 260, estado = 'ok', style}) => {
  const cor = estado === 'ok' ? C.destaque : OBJ.vermelho;
  return (
    <svg viewBox="0 0 260 300" width={w} height={(w * 300) / 260} style={style}>
      <rect x={4} y={4} width={252} height={292} rx={18} fill={C.fundo3} stroke={o} strokeWidth={7} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(22 ${26 + i * 66})`}>
          <rect width={216} height={50} rx={8} fill={C.fundo} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={22 + k * 24} cy={25} r={7} fill={cor} opacity={estado === 'alerta' ? ((f + i * 3 + k * 5) % 10 < 5 ? 1 : 0.2) : (f + i * 7 + k * 11) % 23 < 18 ? 1 : 0.3} />
          ))}
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={110 + k * 18} y={14} width={8} height={22} rx={3} fill="rgba(241,241,241,.18)" />
          ))}
        </g>
      ))}
    </svg>
  );
};

/** Ícones simples (escudo, cadeado, banco de dados, olho, gráfico, porta, usuário-coroa). */
export const Icone: React.FC<{nome: 'escudo' | 'cadeado' | 'cadeadoAberto' | 'banco' | 'olho' | 'grafico' | 'porta' | 'coroa' | 'chaveCadeado' | 'nuvem' | 'engrenagem'; w?: number; cor?: string; fundo?: string; style?: React.CSSProperties}> = ({
  nome,
  w = 120,
  cor = C.destaque,
  fundo = '#141B33',
  style,
}) => {
  const s = {stroke: o, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const g = (() => {
    switch (nome) {
      case 'escudo':
        return (
          <>
            <path d="M 60 12 L 100 26 L 100 60 C 100 86 82 102 60 110 C 38 102 20 86 20 60 L 20 26 Z" fill={cor} {...s} />
            <path d="M 42 60 L 55 74 L 80 46" fill="none" {...s} strokeWidth={9} />
          </>
        );
      case 'cadeado':
      case 'cadeadoAberto':
        return (
          <>
            <path d={nome === 'cadeado' ? 'M 38 54 L 38 38 C 38 14 82 14 82 38 L 82 54' : 'M 38 54 L 38 38 C 38 14 82 14 82 30'} fill="none" {...s} strokeWidth={10} />
            <rect x={26} y={52} width={68} height={54} rx={10} fill={cor} {...s} />
            <circle cx={60} cy={76} r={7} fill={o} />
          </>
        );
      case 'banco':
        return (
          <>
            <path d="M 24 28 L 24 92 C 24 106 96 106 96 92 L 96 28" fill={cor} {...s} />
            <ellipse cx={60} cy={28} rx={36} ry={12} fill={cor} {...s} />
            <path d="M 24 50 C 24 64 96 64 96 50 M 24 72 C 24 86 96 86 96 72" fill="none" {...s} />
          </>
        );
      case 'olho':
        return (
          <>
            <path d="M 12 60 C 34 26 86 26 108 60 C 86 94 34 94 12 60 Z" fill={cor} {...s} />
            <circle cx={60} cy={60} r={16} fill={o} />
          </>
        );
      case 'grafico':
        return (
          <>
            <path d="M 18 98 L 102 98" {...s} />
            <path d="M 20 86 L 44 64 L 62 74 L 98 30" fill="none" {...s} stroke={cor} strokeWidth={10} />
            <path d="M 20 86 L 44 64 L 62 74 L 98 30" fill="none" {...s} strokeWidth={3} />
          </>
        );
      case 'porta':
        return (
          <>
            <rect x={30} y={14} width={60} height={94} rx={6} fill={C.fundo3} {...s} />
            <path d="M 30 14 L 70 26 L 70 108 L 30 108 Z" fill={cor} {...s} />
            <circle cx={62} cy={66} r={4} fill={o} />
          </>
        );
      case 'coroa':
        return (
          <>
            <circle cx={60} cy={72} r={22} fill={cor} {...s} />
            <path d="M 24 108 C 24 90 96 90 96 108" fill={cor} {...s} />
            <path d="M 36 44 L 40 18 L 52 32 L 60 14 L 68 32 L 80 18 L 84 44 Z" fill={OBJ.ouro} {...s} />
          </>
        );
      case 'chaveCadeado':
        return (
          <>
            <circle cx={42} cy={60} r={20} fill={OBJ.ouro} {...s} />
            <path d="M 60 60 L 104 60 L 104 72 M 90 60 L 90 74" fill="none" {...s} strokeWidth={9} />
          </>
        );
      case 'nuvem':
        return <path d="M 32 92 C 12 92 10 64 30 60 C 30 36 62 28 72 46 C 90 36 108 52 100 68 C 116 72 112 92 96 92 Z" fill={cor} {...s} />;
      case 'engrenagem':
        return (
          <>
            <path d="M 60 16 L 70 30 L 88 24 L 90 42 L 106 50 L 96 64 L 106 78 L 90 84 L 88 102 L 70 96 L 60 110 L 50 96 L 32 102 L 30 84 L 14 78 L 24 64 L 14 50 L 30 42 L 32 24 L 50 30 Z" fill={cor} {...s} />
            <circle cx={60} cy={63} r={14} fill={fundo} {...s} />
          </>
        );
    }
  })();
  return (
    <svg viewBox="0 0 120 120" width={w} height={w} style={style}>
      {g}
    </svg>
  );
};

/** Celular na mão (tela com conteúdo livre). */
export const Celular: React.FC<{w?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({w = 300, children, style}) => (
  <div style={{width: w, aspectRatio: '9 / 18.5', background: '#05070D', borderRadius: w * 0.14, border: `6px solid ${o}`, boxShadow: '0 0 0 3px #2B3350, 0 40px 90px rgba(0,0,0,.6)', padding: w * 0.035, ...style}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.11, background: OBJ.tela, overflow: 'hidden', position: 'relative'}}>{children}</div>
  </div>
);

/** Planilha genérica (sem marca): janela com grade de células, cabeçalho A–E e células destacadas.. */
export const Planilha: React.FC<{
  titulo: string;
  w: number;
  linhas?: number;
  dados?: Array<Array<string | undefined>>;
  erro?: [number, number]; // [linha, coluna] da célula com #REF!
  piscaErro?: boolean;
  tom?: 'ok' | 'alerta' | 'neutro';
  style?: React.CSSProperties;
}> = ({titulo, w, linhas = 5, dados = [], erro, piscaErro = true, tom = 'neutro', style}) => {
  const cols = 5;
  const cw = (w - 46) / cols;
  const rh = Math.max(28, Math.round(w * 0.075));
  return (
    <div style={{width: w, background: '#F4F6F2', border: `5px solid ${o}`, borderRadius: 18, overflow: 'hidden', boxShadow: `0 0 0 3px ${tom === 'alerta' ? OBJ.vermelho : tom === 'ok' ? C.destaque : '#2B3350'}, 0 24px 60px rgba(0,0,0,.45)`, ...style}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px', background: '#1F6B3A'}}>
        <div style={{width: 22, height: 22, borderRadius: 5, background: '#F4F6F2', display: 'grid', placeItems: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 15, color: '#1F6B3A'}}>x</div>
        <span style={{fontFamily: F.mono, fontSize: Math.max(14, Math.round(w * 0.036)), color: '#F4F6F2', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{titulo}</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: `46px repeat(${cols}, ${cw}px)`}}>
        {['', 'A', 'B', 'C', 'D', 'E'].map((c) => (
          <div key={c} style={{height: rh * 0.8, background: '#DDE3DA', borderRight: '1px solid #B8C2B4', borderBottom: '1px solid #B8C2B4', fontFamily: F.mono, fontSize: rh * 0.42, color: '#4C5A4A', display: 'grid', placeItems: 'center'}}>{c}</div>
        ))}
        {Array.from({length: linhas}).flatMap((_, r) => [
          <div key={`n${r}`} style={{height: rh, background: '#DDE3DA', borderRight: '1px solid #B8C2B4', borderBottom: '1px solid #B8C2B4', fontFamily: F.mono, fontSize: rh * 0.42, color: '#4C5A4A', display: 'grid', placeItems: 'center'}}>{r + 1}</div>,
          ...Array.from({length: cols}).map((__, c) => {
            const isErr = erro && erro[0] === r && erro[1] === c;
            const v = isErr ? '#REF!' : dados[r]?.[c];
            return (
              <div key={`${r}-${c}`} style={{height: rh, borderRight: '1px solid #CDD5CA', borderBottom: '1px solid #CDD5CA', background: isErr ? (piscaErro ? OBJ.vermelho : '#FFD9DD') : '#FFFFFF', fontFamily: F.mono, fontWeight: isErr ? 500 : 400, fontSize: rh * 0.44, color: isErr ? (piscaErro ? '#fff' : OBJ.vermelho) : '#20302A', padding: '0 6px', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', overflow: 'hidden'}}>
                {v ?? ''}
              </div>
            );
          }),
        ])}
      </div>
    </div>
  );
};

/** Certificado emoldurado (curso genérico, fictício).. */
export const Certificado: React.FC<{titulo: string; w?: number; style?: React.CSSProperties}> = ({titulo, w = 260, style}) => (
  <div style={{width: w, padding: w * 0.05, background: '#7A5230', border: `5px solid ${o}`, borderRadius: 10, boxShadow: '0 16px 30px rgba(0,0,0,.45)', ...style}}>
    <div style={{background: '#FFF8E6', border: `3px solid ${OBJ.ouro}`, padding: `${w * 0.06}px ${w * 0.05}px`, textAlign: 'center'}}>
      <div style={{fontFamily: F.mono, fontSize: w * 0.055, letterSpacing: '0.12em', color: '#7A5230'}}>CERTIFICADO</div>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: w * 0.085, color: C.fundo, lineHeight: 1.05, marginTop: w * 0.03}}>{titulo}</div>
      <div style={{width: w * 0.22, height: w * 0.22, borderRadius: '50%', background: OBJ.ouro, border: `4px solid ${o}`, margin: `${w * 0.04}px auto 0`}} />
    </div>
  </div>
);

/** Rosto de robô genérico do "agente de IA" (sem marca). Ep. 02 (antes desenhado à mão no ep. 01). */
export const RoboIA: React.FC<{f: number; w?: number; humor?: 'ok' | 'confiante' | 'bug'; style?: React.CSSProperties}> = ({f, w = 120, humor = 'ok', style}) => {
  const olho = humor === 'bug' ? OBJ.vermelho : C.destaque;
  return (
    <svg viewBox="0 0 120 130" width={w} height={(w * 130) / 120} style={{overflow: 'visible', ...style}}>
      <line x1={60} y1={18} x2={60} y2={2} stroke={o} strokeWidth={6} />
      <circle cx={60} cy={2} r={8} fill={olho} stroke={o} strokeWidth={4} opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 5))} />
      <rect x={8} y={18} width={104} height={96} rx={26} fill="#DCE3F2" stroke={o} strokeWidth={6} />
      <rect x={20} y={38} width={80} height={42} rx={14} fill="#05070D" />
      {humor === 'confiante' ? (
        <>
          <path d="M 32 62 Q 42 50 52 62" stroke={olho} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M 68 62 Q 78 50 88 62" stroke={olho} strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      ) : humor === 'bug' ? (
        <>
          <path d="M 34 50 L 50 66 M 50 50 L 34 66" stroke={olho} strokeWidth={7} strokeLinecap="round" />
          <path d="M 70 50 L 86 66 M 86 50 L 70 66" stroke={olho} strokeWidth={7} strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x={34} y={50} width={14} height={18 * (Math.floor(f / 50) % 9 === 0 ? 0.2 : 1)} rx={5} fill={olho} />
          <rect x={72} y={50} width={14} height={18 * (Math.floor(f / 50) % 9 === 0 ? 0.2 : 1)} rx={5} fill={olho} />
        </>
      )}
      <rect x={42} y={92} width={36} height={8} rx={4} fill={o} />
    </svg>
  );
};

/** Estrelas de avaliação (n cheias de 5).. */
export const Estrelas: React.FC<{n: number; w?: number; cor?: string; style?: React.CSSProperties}> = ({n, w = 300, cor = OBJ.ouro, style}) => {
  const s = w / 5;
  const pts = (cx: number, cy: number, r: number) =>
    Array.from({length: 10})
      .map((_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
      })
      .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${s}`} width={w} height={s} style={{overflow: 'visible', ...style}}>
      {Array.from({length: 5}).map((_, i) => (
        <polygon key={i} points={pts(s * i + s / 2, s / 2 + 2, s * 0.44)} fill={i < n ? cor : '#2B3350'} stroke={o} strokeWidth={Math.max(3, s * 0.06)} strokeLinejoin="round" />
      ))}
    </svg>
  );
};

/** Moeda genérica com letra (ex.: uma moeda fictícia). Gira pelo frame.. */
export const Moeda: React.FC<{f: number; w?: number; letra?: string; gira?: boolean; style?: React.CSSProperties}> = ({f, w = 160, letra = 'J', gira = true, style}) => {
  const sx = gira ? Math.cos(f / 6) : 1;
  return (
    <svg viewBox="0 0 160 160" width={w} height={w} style={{overflow: 'visible', ...style}}>
      <g transform={`translate(80 80) scale(${Math.max(0.12, Math.abs(sx))} 1)`}>
        <circle r={74} fill="#C9971F" stroke={o} strokeWidth={7} />
        <circle r={58} fill={OBJ.ouro} stroke="#C9971F" strokeWidth={6} />
        {sx > 0 ? (
          <text y={26} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={76} fill="#8A6514">
            {letra}
          </text>
        ) : null}
      </g>
    </svg>
  );
};

/** Avatar genérico redondo (pessoas fictícias): neutro, mae (coque + coração) ou primo (boné).. */
export const Avatar: React.FC<{tipo?: 'neutro' | 'mae' | 'primo'; w?: number; fundo?: string; style?: React.CSSProperties}> = ({tipo = 'neutro', w = 120, fundo = '#56678F', style}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 120 120" width={w} height={w} style={{overflow: 'visible', ...style}}>
      <defs>
        <clipPath id={`av${uid}`}>
          <circle cx={60} cy={60} r={53} />
        </clipPath>
      </defs>
      <circle cx={60} cy={60} r={56} fill={fundo} stroke={o} strokeWidth={6} />
      <g clipPath={`url(#av${uid})`}>
        <path d="M 14 124 C 18 92 40 82 60 82 C 80 82 102 92 106 124 Z" fill={tipo === 'mae' ? '#D96C8A' : tipo === 'primo' ? '#3E8E5A' : '#2B3350'} stroke={o} strokeWidth={5} />
        <circle cx={60} cy={54} r={24} fill="#E8B48C" stroke={o} strokeWidth={5} />
        {tipo === 'mae' ? (
          <>
            <path d="M 36 52 C 36 26 84 26 84 52 C 78 38 42 38 36 52 Z" fill="#5A3A2A" stroke={o} strokeWidth={4} />
            <circle cx={60} cy={26} r={11} fill="#5A3A2A" stroke={o} strokeWidth={4} />
          </>
        ) : tipo === 'primo' ? (
          <path d="M 34 48 C 36 26 84 26 86 48 L 100 50 L 86 54 Z" fill="#F5C84C" stroke={o} strokeWidth={4} strokeLinejoin="round" />
        ) : (
          <path d="M 36 50 C 36 28 84 28 84 50 C 74 42 46 42 36 50 Z" fill="#3A2A20" stroke={o} strokeWidth={4} />
        )}
        <circle cx={51} cy={56} r={3.5} fill={o} />
        <circle cx={69} cy={56} r={3.5} fill={o} />
        <path d="M 52 66 Q 60 72 68 66" stroke={o} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      </g>
      {tipo === 'mae' ? <path d="M 98 18 C 98 8 112 8 112 18 C 112 26 105 30 98 36 C 91 30 84 26 84 18 C 84 8 98 8 98 18 Z" fill={OBJ.vermelho} stroke={o} strokeWidth={4} /> : null}
    </svg>
  );
};

/** Calendário de arrancar (folha com dia da semana + número).. */
export const Calendario: React.FC<{dia: string; numero: string | number; w?: number; cor?: string; style?: React.CSSProperties}> = ({dia, numero, w = 260, cor = OBJ.vermelho, style}) => (
  <div style={{width: w, background: '#F1F1F1', borderRadius: w * 0.08, border: `6px solid ${o}`, overflow: 'hidden', textAlign: 'center', boxShadow: `8px 10px 0 ${o}`, ...style}}>
    <div style={{background: cor, color: '#fff', fontFamily: F.mono, fontWeight: 500, fontSize: w * 0.11, letterSpacing: '0.08em', padding: `${w * 0.03}px 0`}}>{dia}</div>
    <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: w * 0.36, color: C.fundo, lineHeight: 1.15}}>{numero}</div>
  </div>
);

/** Relógio de parede (horas e minutos; `treme` faz o ponteiro dos minutos vibrar).. */
export const Relogio: React.FC<{h: number; m: number; f?: number; treme?: boolean; w?: number; style?: React.CSSProperties}> = ({h, m, f = 0, treme = false, w = 240, style}) => {
  const am = (m / 60) * 360 + (treme ? Math.sin(f * 2.3) * 4 : 0);
  const ah = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <svg viewBox="0 0 200 200" width={w} height={w} style={{overflow: 'visible', ...style}}>
      <circle cx={100} cy={100} r={92} fill="#F1F1F1" stroke={o} strokeWidth={9} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={100 + Math.sin(a) * 72} y1={100 - Math.cos(a) * 72} x2={100 + Math.sin(a) * 82} y2={100 - Math.cos(a) * 82} stroke={o} strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" />;
      })}
      <line x1={100} y1={100} x2={100 + Math.sin((ah * Math.PI) / 180) * 44} y2={100 - Math.cos((ah * Math.PI) / 180) * 44} stroke={o} strokeWidth={10} strokeLinecap="round" />
      <line x1={100} y1={100} x2={100 + Math.sin((am * Math.PI) / 180) * 68} y2={100 - Math.cos((am * Math.PI) / 180) * 68} stroke={OBJ.vermelho} strokeWidth={6} strokeLinecap="round" />
      <circle cx={100} cy={100} r={8} fill={o} />
    </svg>
  );
};

/** Lâmpada de "ideia" (acesa = amarela; `alerta` pisca em vermelho).. */
export const Lampada: React.FC<{f: number; acesa?: boolean; alerta?: boolean; w?: number; style?: React.CSSProperties}> = ({f, acesa = true, alerta = false, w = 140, style}) => {
  const pisca = alerta && Math.floor(f / 5) % 2 === 0;
  const cor = !acesa ? '#3A4466' : pisca ? OBJ.vermelho : '#FFE97A';
  return (
    <svg viewBox="0 0 140 190" width={w} height={(w * 190) / 140} style={{overflow: 'visible', ...style}}>
      {acesa
        ? Array.from({length: 8}).map((_, i) => {
            const a = -Math.PI / 2 + ((i - 3.5) / 7) * Math.PI * 1.3;
            return <line key={i} x1={70 + Math.cos(a) * 78} y1={70 + Math.sin(a) * 78} x2={70 + Math.cos(a) * 100} y2={70 + Math.sin(a) * 100} stroke={cor} strokeWidth={8} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f / 3 + i)} />;
          })
        : null}
      <path d="M 70 10 C 30 10 14 40 14 66 C 14 92 36 104 44 124 L 96 124 C 104 104 126 92 126 66 C 126 40 110 10 70 10 Z" fill={cor} stroke={o} strokeWidth={7} />
      <rect x={44} y={124} width={52} height={36} rx={8} fill="#8A93A8" stroke={o} strokeWidth={6} />
      <path d="M 50 136 L 90 136 M 50 148 L 90 148" stroke={o} strokeWidth={4} />
      <path d="M 58 160 L 82 160 L 76 176 L 64 176 Z" fill={o} />
    </svg>
  );
};

/** Gabinete de PC velho e bege. `ligado` acende o LED; `treme` faz vibrar.. */
export const Gabinete: React.FC<{f: number; w?: number; ligado?: boolean; treme?: number; postit?: string; style?: React.CSSProperties}> = ({f, w = 260, ligado = true, treme = 0, postit, style}) => {
  const tx = treme ? Math.sin(f * 3.1) * treme : 0;
  const ty = treme ? Math.cos(f * 2.7) * treme * 0.5 : 0;
  return (
    <div style={{position: 'relative', width: w, height: w * 1.55, translate: `${tx}px ${ty}px`, ...style}}>
      <svg viewBox="0 0 200 310" width={w} height={w * 1.55} style={{overflow: 'visible'}}>
        <rect x={10} y={8} width={180} height={294} rx={14} fill="#D9CFB4" stroke={o} strokeWidth={7} />
        <rect x={10} y={8} width={180} height={24} rx={10} fill="#C4B99B" />
        <rect x={30} y={50} width={140} height={28} rx={5} fill="#BFB394" stroke={o} strokeWidth={4} />
        <rect x={30} y={90} width={140} height={28} rx={5} fill="#BFB394" stroke={o} strokeWidth={4} />
        <rect x={60} y={100} width={80} height={6} rx={3} fill={o} />
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={40} y={150 + i * 12} width={120} height={5} rx={2} fill="#A89C7E" />)}
        <circle cx={150} cy={262} r={14} fill="#C4B99B" stroke={o} strokeWidth={5} />
        <circle cx={60} cy={262} r={7} fill={ligado ? (Math.floor(f / 6) % 2 ? C.destaque : '#5E8F1F') : '#3A3A3A'} stroke={o} strokeWidth={3} />
        <circle cx={84} cy={262} r={5} fill={ligado && Math.sin(f * 1.3) > 0.3 ? '#FFB020' : '#3A3A3A'} />
        {/* poeira */}
        {Array.from({length: 6}).map((_, i) => <circle key={i} cx={30 + ((i * 37) % 150)} cy={30 + ((i * 53) % 260)} r={4 + (i % 3)} fill="rgba(120,110,90,.45)" />)}
      </svg>
      {postit ? (
        <div style={{position: 'absolute', left: w * 0.12, top: w * 0.62, width: w * 0.62, background: '#FFE97A', border: `3px solid ${o}`, padding: w * 0.025, rotate: '-6deg', fontFamily: F.sans, fontWeight: 900, fontSize: w * 0.075, color: C.fundo, lineHeight: 1.05, boxShadow: '3px 4px 0 rgba(0,0,0,.35)'}}>{postit}</div>
      ) : null}
    </div>
  );
};

/** Aspirador de pó genérico (sem marca).. */
export const Aspirador: React.FC<{f: number; w?: number; ligado?: boolean; style?: React.CSSProperties}> = ({f, w = 280, ligado = false, style}) => (
  <svg viewBox="0 0 280 300" width={w} height={(w * 300) / 280} style={{overflow: 'visible', ...style}}>
    <path d="M 210 60 C 240 20 270 20 270 60 L 270 240" stroke={o} strokeWidth={10} fill="none" />
    <rect x={240} y={240} width={40} height={18} rx={6} fill="#4A5578" stroke={o} strokeWidth={5} />
    <rect x={30} y={120} width={190} height={130} rx={50} fill="#E8323C" stroke={o} strokeWidth={8} />
    <rect x={60} y={140} width={90} height={40} rx={14} fill="#FFB1B9" stroke={o} strokeWidth={5} />
    <circle cx={70} cy={256} r={26} fill="#2B3350" stroke={o} strokeWidth={6} />
    <circle cx={180} cy={256} r={26} fill="#2B3350" stroke={o} strokeWidth={6} />
    <path d="M 30 190 C -10 190 -10 120 20 110" stroke={o} strokeWidth={8} fill="none" />
    {ligado ? [0, 1, 2].map((i) => <path key={i} d={`M ${226 + i * 8} ${150 + i * 18} q 14 ${Math.sin(f + i) * 6} 28 0`} stroke="rgba(241,241,241,.6)" strokeWidth={5} fill="none" strokeLinecap="round" />) : null}
  </svg>
);

/** Tomada dupla com plugues. `puxado` 0→1 tira o plugue da esquerda (o do PC).. */
export const Tomada: React.FC<{puxado?: number; w?: number; rotuloEsq?: string; outroPlugue?: number; style?: React.CSSProperties}> = ({puxado = 0, w = 420, rotuloEsq, outroPlugue = 0, style}) => (
  <svg viewBox="0 0 420 300" width={w} height={(w * 300) / 420} style={{overflow: 'visible', ...style}}>
    <rect x={20} y={20} width={380} height={190} rx={34} fill="#F1F1F1" stroke={o} strokeWidth={8} />
    {[120, 300].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={115} r={58} fill="#E3E6EE" stroke={o} strokeWidth={6} />
        <circle cx={cx - 20} cy={115} r={9} fill={o} />
        <circle cx={cx + 20} cy={115} r={9} fill={o} />
      </g>
    ))}
    {/* plugue do PC (esquerda) */}
    <g transform={`translate(${-puxado * 40} ${puxado * 170}) rotate(${puxado * 25} 120 115)`}>
      <path d={`M 120 160 C 120 240 60 260 40 ${300 + puxado * 100}`} stroke={o} strokeWidth={12} fill="none" />
      <rect x={82} y={78} width={76} height={86} rx={18} fill="#2B3350" stroke={o} strokeWidth={6} />
      {rotuloEsq ? <text x={120} y={128} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={24} fill="#FFE97A">{rotuloEsq}</text> : null}
    </g>
    {/* o plugue que chega (direita) */}
    {outroPlugue > 0 ? (
      <g transform={`translate(0 ${(1 - outroPlugue) * 200})`}>
        <path d="M 300 160 C 300 240 360 260 380 400" stroke={o} strokeWidth={12} fill="none" />
        <rect x={262} y={78} width={76} height={86} rx={18} fill="#E8323C" stroke={o} strokeWidth={6} />
      </g>
    ) : null}
  </svg>
);

/** Ventilador de mesa (gira pelo frame).. */
export const Ventilador: React.FC<{f: number; w?: number; style?: React.CSSProperties}> = ({f, w = 220, style}) => (
  <svg viewBox="0 0 220 260" width={w} height={(w * 260) / 220} style={{overflow: 'visible', ...style}}>
    <rect x={100} y={150} width={20} height={80} fill="#8A93A8" stroke={o} strokeWidth={5} />
    <ellipse cx={110} cy={236} rx={70} ry={18} fill="#56678F" stroke={o} strokeWidth={6} />
    <circle cx={110} cy={100} r={92} fill="rgba(220,227,242,.25)" stroke={o} strokeWidth={7} />
    <g transform={`rotate(${f * 40} 110 100)`}>
      {[0, 120, 240].map((a) => (
        <ellipse key={a} cx={110} cy={52} rx={22} ry={44} fill="#7FD3FF" stroke={o} strokeWidth={4} transform={`rotate(${a} 110 100)`} />
      ))}
    </g>
    <circle cx={110} cy={100} r={16} fill="#2B3350" stroke={o} strokeWidth={5} />
    {[0, 1, 2].map((i) => <line key={i} x1={14 + i * 4} y1={70 + i * 30} x2={-60 - i * 10} y2={70 + i * 30 + Math.sin(f / 3 + i) * 8} stroke="rgba(241,241,241,.4)" strokeWidth={5} strokeLinecap="round" />)}
  </svg>
);
