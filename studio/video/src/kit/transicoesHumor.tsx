import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {C, H, W, ease} from './brand';

/*
 * Transições de storytelling/humor (criadas para storytelling com humor). Complementam slash/zoom/blinds/iris.
 *  whip   → chicote lateral com borrão de movimento (troca rápida de ação)
 *  flash  → clarão branco seco (batida, revelação)
 *  crt    → TV desligando: a cena colapsa numa linha e num ponto (fim de um "capítulo")
 *  glitch → fatias deslocadas + separação RGB (invasão, pane)
 *  push   → a nova cena empurra a anterior de baixo para cima (virada de página/"agora sim")
 */

type Dir = {dir?: 1 | -1};
const Whip: React.FC<TransitionPresentationComponentProps<Dir>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = ease.inOut(presentationProgress);
  const d = passedProps.dir ?? 1;
  const blur = Math.sin(Math.PI * presentationProgress) * 28;
  const x = presentationDirection === 'exiting' ? -d * W * p : d * W * (1 - p);
  return <AbsoluteFill style={{translate: `${x}px 0`, filter: `blur(${blur}px)`}}>{children}</AbsoluteFill>;
};
export const whip = (props: Dir = {}): TransitionPresentation<Dir> => ({component: Whip, props});

const Flash: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') return <AbsoluteFill style={{opacity: p < 0.5 ? 1 : 0}}>{children}</AbsoluteFill>;
  const white = interpolate(p, [0, 0.45, 1], [0, 1, 0]);
  return (
    <AbsoluteFill style={{opacity: p >= 0.5 ? 1 : 0}}>
      <AbsoluteFill style={{scale: String(1.06 - 0.06 * ease.out(p))}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: '#FFFFFF', opacity: white}} />
    </AbsoluteFill>
  );
};
export const flash = (): TransitionPresentation<Record<string, never>> => ({component: Flash, props: {}});

const Crt: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    const sy = interpolate(p, [0, 0.45], [1, 0.004], {extrapolateRight: 'clamp', easing: ease.in});
    const sx = interpolate(p, [0.4, 0.7], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.in});
    return (
      <AbsoluteFill style={{background: '#000'}}>
        <AbsoluteFill style={{scale: `${sx} ${sy}`, filter: `brightness(${1 + 3 * p})`}}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const o = interpolate(p, [0.7, 1], [0, 1], {extrapolateLeft: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
export const crt = (): TransitionPresentation<Record<string, never>> => ({component: Crt, props: {}});

const Glitch: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const k = Math.sin(Math.PI * p);
  const show = presentationDirection === 'exiting' ? p < 0.5 : p >= 0.5;
  if (!show) return null;
  const fatias = 7;
  const seed = Math.floor(p * 9);
  return (
    <AbsoluteFill>
      {Array.from({length: fatias}).map((_, i) => {
        const off = Math.sin(i * 12.9 + seed * 7.3) * 140 * k;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${(i / fatias) * 100}% 0 ${100 - ((i + 1) / fatias) * 100}% 0)`, translate: `${off}px 0`}}>
            {children}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(255,0,60,${0.25 * k}), transparent 40%, transparent 60%, rgba(0,220,255,${0.25 * k}))`, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
export const glitch = (): TransitionPresentation<Record<string, never>> => ({component: Glitch, props: {}});

const Push: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = ease.inOut(presentationProgress);
  const y = presentationDirection === 'exiting' ? -H * p : H * (1 - p);
  return (
    <AbsoluteFill style={{translate: `0 ${y}px`}}>
      {children}
      {presentationDirection === 'entering' ? <div style={{position: 'absolute', left: 0, right: 0, top: -14, height: 14, background: C.destaque}} /> : null}
    </AbsoluteFill>
  );
};
export const push = (): TransitionPresentation<Record<string, never>> => ({component: Push, props: {}});

/*
 * Pacote "planilhas":
 *  celulas → a tela vira uma planilha: células preenchem em diagonal (A1→fim) e revelam a próxima cena
 *  ctrlv   → a cena se cola em cascata (Ctrl+V ×3) e a nova cena "é colada" por cima
 *  succao  → a cena é sugada em espiral para um ponto (tudo indo para dentro do sistema)
 */
const COLS = 6;
const ROWS = 11;
const Celulas: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const saindo = presentationDirection === 'exiting';
  if (saindo ? p >= 0.5 : p < 0.5) return null;
  const fase = saindo ? p / 0.5 : 1 - (p - 0.5) / 0.5; // 0→1 (cobrindo) / 1→0 (revelando)
  const cw = W / COLS;
  const rh = H / ROWS;
  return (
    <AbsoluteFill>
      {children}
      {Array.from({length: COLS * ROWS}).map((_, k) => {
        const c = k % COLS;
        const r = Math.floor(k / COLS);
        const ordem = (c + r) / (COLS + ROWS - 2);
        const s = Math.max(0, Math.min(1, (fase * 1.6 - ordem * 0.6) / 1));
        if (s <= 0) return null;
        return (
          <div key={k} style={{position: 'absolute', left: c * cw, top: r * rh, width: cw, height: rh, display: 'grid', placeItems: 'center'}}>
            <div style={{width: cw * s, height: rh * s, background: r === 0 || c === 0 ? '#DDE3DA' : '#F4F6F2', outline: '2px solid #B8C2B4', boxShadow: s > 0.95 && (c + r) % 5 === 2 ? `inset 0 0 0 6px ${C.destaque}` : undefined}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const celulas = (): TransitionPresentation<Record<string, never>> => ({component: Celulas, props: {}});

const CtrlV: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>; // fora da transição a cena fica intacta
    if (p >= 0.62) return null;
    const copias = 1 + Math.min(3, Math.floor(p / 0.15));
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        {Array.from({length: copias}).map((_, k) => (
          <AbsoluteFill key={k} style={{scale: String(0.78 - k * 0.02), translate: `${-120 + k * 80}px ${-160 + k * 110}px`, borderRadius: 30, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,.6)', outline: `6px solid ${k === copias - 1 ? C.destaque : 'rgba(241,241,241,.25)'}`}}>
            {children}
          </AbsoluteFill>
        ))}
        <div style={{position: 'absolute', left: 72, top: 300, fontFamily: '"Plex Mono", Consolas, monospace', fontSize: 44, color: C.fundo, background: C.destaque, padding: '8px 22px', borderRadius: 14, border: `5px solid ${C.escuro}`}}>Ctrl+V ×{copias}</div>
      </AbsoluteFill>
    );
  }
  if (p < 0.6) return null;
  const k = ease.out((p - 0.6) / 0.4);
  return <AbsoluteFill style={{scale: String(1.08 - 0.08 * k), opacity: Math.min(1, k * 2)}}>{children}</AbsoluteFill>;
};
export const ctrlv = (): TransitionPresentation<Record<string, never>> => ({component: CtrlV, props: {}});

type Ponto = {x?: number; y?: number};
const Succao: React.FC<TransitionPresentationComponentProps<Ponto>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = presentationProgress;
  const ox = passedProps.x ?? 540;
  const oy = passedProps.y ?? 900;
  if (presentationDirection === 'exiting') {
    const k = ease.in(Math.min(1, p / 0.7));
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        <AbsoluteFill style={{transformOrigin: `${ox}px ${oy}px`, scale: String(1 - k), rotate: `${k * 200}deg`, filter: `blur(${k * 10}px)`, opacity: 1 - Math.max(0, (p - 0.6) / 0.1)}}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (p < 0.55) return null;
  const k = ease.out((p - 0.55) / 0.45);
  return <AbsoluteFill style={{transformOrigin: `${ox}px ${oy}px`, scale: String(0.2 + 0.8 * k), opacity: k}}>{children}</AbsoluteFill>;
};
export const succao = (props: Ponto = {}): TransitionPresentation<Ponto> => ({component: Succao, props});

/*
 * Pacote "apps":
 *  puxar       → "arrastar para atualizar": a cena desce, aparece o spinner, a nova cena cai no lugar
 *  notificacao → a nova cena chega como notificação no topo e se expande até ocupar a tela
 *  carregando  → tela de carregamento (spinner + barra) entre as cenas
 * Regra fixa: com progresso 0, a saída devolve a cena intacta.
 */
const Spinner: React.FC<{p: number; size?: number}> = ({p, size = 90}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{rotate: `${p * 900}deg`}}>
    <circle cx={50} cy={50} r={38} stroke="rgba(241,241,241,.2)" strokeWidth={12} fill="none" />
    <path d="M 50 12 A 38 38 0 0 1 88 50" stroke={C.destaque} strokeWidth={12} fill="none" strokeLinecap="round" />
  </svg>
);

const Puxar: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.6) return null;
    const k = ease.out(Math.min(1, p / 0.45));
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        <div style={{position: 'absolute', left: W / 2 - 45, top: 150 + 120 * k, opacity: k}}>
          <Spinner p={p} />
        </div>
        <AbsoluteFill style={{translate: `0 ${360 * k}px`, borderRadius: 40 * k, overflow: 'hidden'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (p < 0.55) return null;
  const k = ease.out((p - 0.55) / 0.45);
  return <AbsoluteFill style={{translate: `0 ${-140 * (1 - k)}px`, opacity: k}}>{children}</AbsoluteFill>;
};
export const puxar = (): TransitionPresentation<Record<string, never>> => ({component: Puxar, props: {}});

const Notificacao: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') return <AbsoluteFill style={{filter: `brightness(${1 - 0.5 * p})`}}>{children}</AbsoluteFill>;
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const desce = ease.out(Math.min(1, p / 0.3));
  const abre = ease.inOut(Math.max(0, (p - 0.35) / 0.65));
  const top = 3 * (1 - abre);
  const lado = 4 * (1 - abre);
  const base = 84 * (1 - abre);
  return (
    <AbsoluteFill style={{translate: `0 ${-260 * (1 - desce)}px`, clipPath: `inset(${top}% ${lado}% ${base}% ${lado}% round ${44 * (1 - abre)}px)`}}>
      {children}
      <AbsoluteFill style={{background: C.destaque, opacity: 0.25 * (1 - abre)}} />
    </AbsoluteFill>
  );
};
export const notificacao = (): TransitionPresentation<Record<string, never>> => ({component: Notificacao, props: {}});

const Carregando: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p < 0.3) return <AbsoluteFill style={{opacity: 1 - p / 0.3, scale: String(1 - 0.06 * (p / 0.3))}}>{children}</AbsoluteFill>;
    const barra = Math.min(1, (p - 0.3) / 0.35);
    return (
      <AbsoluteFill style={{background: C.escuro, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34}}>
        <Spinner p={p} size={120} />
        <div style={{width: 520, height: 26, borderRadius: 13, background: C.fundo3, overflow: 'hidden', border: `3px solid ${C.escuro}`}}>
          <div style={{width: `${barra * 100}%`, height: '100%', background: C.destaque}} />
        </div>
        <div style={{fontFamily: '"Plex Mono", Consolas, monospace', fontSize: 30, color: C.texto}}>carregando… {Math.round(barra * 99)}%</div>
      </AbsoluteFill>
    );
  }
  if (p < 0.66) return null;
  return <AbsoluteFill style={{opacity: ease.out((p - 0.66) / 0.34)}}>{children}</AbsoluteFill>;
};
export const carregando = (): TransitionPresentation<Record<string, never>> => ({component: Carregando, props: {}});

/*
 * Pacote "rotina/relatórios":
 *  calendario → "folha arrancada": a nova cena desce do topo com a borda rasgada (zigue-zague)
 *  relogio    → varredura de relógio: a nova cena aparece num giro de 360° com um ponteiro
 *  barras     → barras de gráfico sobem e cobrem a tela, depois descem revelando a próxima cena
 */
const Calendario: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') return <AbsoluteFill style={{filter: `brightness(${1 - 0.35 * p})`}}>{children}</AbsoluteFill>;
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const y = ease.inOut(p) * (H + 80);
  const dentes = 14;
  const pts = ['0 0', `${W}px 0`];
  for (let i = dentes; i >= 0; i--) pts.push(`${(i / dentes) * W}px ${y + (i % 2 ? 38 : -10)}px`);
  return (
    <AbsoluteFill style={{clipPath: `polygon(${pts.join(', ')})`, rotate: `${(1 - p) * -2}deg`, transformOrigin: 'left top'}}>
      {children}
    </AbsoluteFill>
  );
};
export const calendario = (): TransitionPresentation<Record<string, never>> => ({component: Calendario, props: {}});

const Relogio: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const deg = ease.inOut(p) * 360;
  const mask = `conic-gradient(from 0deg at 50% 50%, #000 ${deg}deg, transparent ${deg}deg)`;
  const a = (deg * Math.PI) / 180;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <line x1={W / 2} y1={H / 2} x2={W / 2 + Math.sin(a) * 1400} y2={H / 2 - Math.cos(a) * 1400} stroke={C.destaque} strokeWidth={14} strokeLinecap="round" />
        <circle cx={W / 2} cy={H / 2} r={22} fill={C.destaque} stroke={C.escuro} strokeWidth={6} />
      </svg>
    </AbsoluteFill>
  );
};
export const relogio = (): TransitionPresentation<Record<string, never>> => ({component: Relogio, props: {}});

const NB = 8;
const Barras: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const saindo = presentationDirection === 'exiting';
  if (saindo ? p >= 0.5 : p < 0.5) return null;
  const fase = saindo ? p / 0.5 : 1 - (p - 0.5) / 0.5;
  const bw = W / NB;
  return (
    <AbsoluteFill>
      {children}
      {Array.from({length: NB}).map((_, i) => {
        const atraso = [0.1, 0.35, 0.2, 0.5, 0.3, 0.6, 0.15, 0.45][i];
        const h = Math.max(0, Math.min(1, (fase * 1.6 - atraso * 0.6) / 1)) * (H + 20);
        return <div key={i} style={{position: 'absolute', left: i * bw - 1, bottom: 0, width: bw + 2, height: h, background: i % 2 ? C.destaque : '#1E2747', borderTop: `10px solid ${C.escuro}`}} />;
      })}
    </AbsoluteFill>
  );
};
export const barras = (): TransitionPresentation<Record<string, never>> => ({component: Barras, props: {}});

/*
 * Pacote "agente de IA":
 *  despertador → a cena treme como despertador tocando e estoura num clarão amarelo ("manhã")
 *  envelope    → a cena encolhe para dentro de um envelope que voa (e-mail enviado)
 *  pane        → chuvisco + faixas de ruído + "ERRO" e a próxima cena "religa"
 */
const Despertador: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.55) return null;
    const k = p / 0.55;
    return <AbsoluteFill style={{translate: `${Math.sin(p * 120) * 26 * k}px ${Math.cos(p * 97) * 10 * k}px`, rotate: `${Math.sin(p * 90) * 2 * k}deg`}}>{children}</AbsoluteFill>;
  }
  if (p < 0.45) return null;
  const k = (p - 0.45) / 0.55;
  return (
    <AbsoluteFill>
      {children}
      <AbsoluteFill style={{background: '#FFE7A3', opacity: Math.max(0, 1 - k * 1.4)}} />
    </AbsoluteFill>
  );
};
export const despertador = (): TransitionPresentation<Record<string, never>> => ({component: Despertador, props: {}});

const Envelope: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.6) return null;
    const enc = ease.inOut(Math.min(1, p / 0.3));
    const voa = ease.in(Math.max(0, (p - 0.3) / 0.3));
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        <div style={{position: 'absolute', left: W / 2 - 240, top: H / 2 - 170, width: 480, height: 340, translate: `${voa * 900}px ${-voa * 1300}px`, rotate: `${-voa * 30}deg`, scale: String(1 - 0.5 * voa)}}>
          <AbsoluteFill style={{scale: String(1 - 0.7 * enc), opacity: 1 - enc, transformOrigin: '50% 50%', width: W, height: H, left: 240 - W / 2, top: 170 - H / 2}}>{children}</AbsoluteFill>
          <svg viewBox="0 0 480 340" width={480} height={340} style={{position: 'absolute', inset: 0, opacity: enc}}>
            <rect x={6} y={6} width={468} height={328} rx={26} fill="#F1F1F1" stroke={C.escuro} strokeWidth={10} />
            <path d="M 12 20 L 240 190 L 468 20" stroke={C.escuro} strokeWidth={10} fill="none" strokeLinejoin="round" />
          </svg>
        </div>
      </AbsoluteFill>
    );
  }
  if (p < 0.55) return null;
  return <AbsoluteFill style={{opacity: ease.out((p - 0.55) / 0.45)}}>{children}</AbsoluteFill>;
};
export const envelope = (): TransitionPresentation<Record<string, never>> => ({component: Envelope, props: {}});

const Pane: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const saindo = presentationDirection === 'exiting';
  if (saindo ? p >= 0.5 : p < 0.5) return null;
  const k = Math.sin(Math.PI * p);
  if (k < 0.02) return <AbsoluteFill>{children}</AbsoluteFill>; // fora da troca: cena intacta
  const seed = Math.floor(p * 40);
  return (
    <AbsoluteFill style={{filter: `contrast(${1 + k}) saturate(${1 - 0.8 * k})`}}>
      {children}
      {Array.from({length: 12}).map((_, i) => {
        const y = (Math.abs(Math.sin(i * 7.1 + seed * 3.3)) * H) | 0;
        return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y, height: 10 + (i % 4) * 14, background: i % 3 ? 'rgba(241,241,241,.35)' : 'rgba(255,77,94,.45)', translate: `${Math.sin(i + seed) * 60 * k}px 0`}} />;
      })}
      <AbsoluteFill style={{display: 'grid', placeItems: 'center', opacity: k > 0.5 ? 1 : 0}}>
        <div style={{fontFamily: '"Plex Mono", Consolas, monospace', fontWeight: 500, fontSize: 120, color: '#FF4D5E', background: 'rgba(10,15,32,.85)', padding: '10px 40px', borderRadius: 20, border: '6px solid #FF4D5E'}}>ERRO</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const pane = (): TransitionPresentation<Record<string, never>> => ({component: Pane, props: {}});

/*
 * Pacote "infraestrutura":
 *  energia → queda de energia: a luz pisca, apaga (preto) e a próxima cena volta piscando
 *  poeira  → nuvem de poeira cobre a tela e se dissipa revelando a próxima cena
 *  plugue  → um plugue sai da tomada (cena some) e entra de novo (cena nova acende)
 * Regra: fora da troca (saída p = 0 / entrada p = 1) a cena fica intacta.
 */
const Energia: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.4)
      return (
        <AbsoluteFill style={{background: C.escuro, display: 'grid', placeItems: 'center'}}>
          <div style={{fontFamily: '"Plex Mono", Consolas, monospace', fontSize: 40, letterSpacing: '0.2em', color: '#FF4D5E', opacity: Math.floor(p * 30) % 2 ? 0.9 : 0.3}}>SEM ENERGIA</div>
        </AbsoluteFill>
      );
    const pisca = [1, 0.2, 0.9, 0.1, 0.6, 0][Math.min(5, Math.floor((p / 0.4) * 6))];
    return <AbsoluteFill style={{background: C.escuro}}><AbsoluteFill style={{opacity: pisca}}>{children}</AbsoluteFill></AbsoluteFill>;
  }
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p < 0.65) return null;
  const k = (p - 0.65) / 0.35;
  const pisca = [0, 0.5, 0.1, 0.8, 0.4, 1][Math.min(5, Math.floor(k * 6))];
  return <AbsoluteFill style={{background: C.escuro}}><AbsoluteFill style={{opacity: pisca}}>{children}</AbsoluteFill></AbsoluteFill>;
};
export const energia = (): TransitionPresentation<Record<string, never>> => ({component: Energia, props: {}});

const NUVENS = Array.from({length: 14}).map((_, i) => ({x: ((i * 211) % 1100) - 40, y: ((i * 389) % 1900) - 40, r: 260 + (i % 4) * 80}));
const Poeira: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const saindo = presentationDirection === 'exiting';
  if (saindo ? p <= 0 : p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (saindo ? p >= 0.5 : p < 0.5) return null;
  const fase = saindo ? ease.out(p / 0.5) : 1 - ease.in((p - 0.5) / 0.5);
  return (
    <AbsoluteFill>
      {children}
      {NUVENS.map((n, i) => (
        <div key={i} style={{position: 'absolute', left: n.x - n.r, top: n.y - n.r, width: n.r * 2, height: n.r * 2, borderRadius: '50%', background: i % 2 ? '#B8AD92' : '#CFC5AC', opacity: Math.min(1, fase * 1.3), scale: String(0.2 + 0.9 * fase), filter: 'blur(6px)'}} />
      ))}
    </AbsoluteFill>
  );
};
export const poeira = (): TransitionPresentation<Record<string, never>> => ({component: Poeira, props: {}});

const PlugueSvg: React.FC<{y: number}> = ({y}) => (
  <svg width={260} height={700} viewBox="0 0 260 700" style={{position: 'absolute', left: W / 2 - 130, top: H / 2 - 120 + y}}>
    <rect x={40} y={0} width={180} height={40} rx={10} fill="#F1F1F1" stroke={C.escuro} strokeWidth={8} />
    <rect x={80} y={-50} width={20} height={60} rx={6} fill="#C9971F" stroke={C.escuro} strokeWidth={5} />
    <rect x={160} y={-50} width={20} height={60} rx={6} fill="#C9971F" stroke={C.escuro} strokeWidth={5} />
    <rect x={50} y={30} width={160} height={180} rx={34} fill="#2B3350" stroke={C.escuro} strokeWidth={8} />
    <path d="M 130 210 L 130 700" stroke={C.escuro} strokeWidth={26} />
  </svg>
);
const Plugue: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.5) return null;
    const k = ease.in(p / 0.5);
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        <AbsoluteFill style={{opacity: 1 - k, filter: `brightness(${1 - 0.7 * k})`}}>{children}</AbsoluteFill>
        <PlugueSvg y={k * 500} />
      </AbsoluteFill>
    );
  }
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p < 0.5) return null;
  const k = ease.out((p - 0.5) / 0.5);
  return (
    <AbsoluteFill style={{background: C.escuro}}>
      <AbsoluteFill style={{opacity: k}}>{children}</AbsoluteFill>
      <PlugueSvg y={(1 - k) * 500 + k * 1400} />
      {k > 0.3 && k < 0.7 ? <AbsoluteFill style={{background: C.destaque, opacity: 0.25}} /> : null}
    </AbsoluteFill>
  );
};
export const plugue = (): TransitionPresentation<Record<string, never>> => ({component: Plugue, props: {}});

/*
 * Séries interativas:
 *  pagina     → a cena vira como página de caderno (rotação 3D pela margem esquerda) e revela a próxima
 *  postit     → post-its coloridos cobrem a tela e são arrancados revelando a próxima cena
 *  embaralhar → a cena se divide em 4 cartões (A/B/C/D) que embaralham e abrem a próxima
 * Regra: fora da troca a cena fica intacta.
 */
const Pagina: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    const k = ease.inOut(Math.min(1, p / 0.8));
    return (
      <AbsoluteFill style={{perspective: 2400, zIndex: 2}}>
        <AbsoluteFill style={{transformOrigin: 'left center', transform: `rotateY(${-100 * k}deg)`, boxShadow: `${30 * k}px 0 80px rgba(0,0,0,${0.5 * k})`, opacity: k > 0.95 ? 0 : 1}}>{children}</AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return <AbsoluteFill style={{filter: `brightness(${0.6 + 0.4 * p})`}}>{children}</AbsoluteFill>;
};
export const pagina = (): TransitionPresentation<Record<string, never>> => ({component: Pagina, props: {}});

const CORES_POSTIT = ['#FFE97A', '#FF9FB1', '#9FE8FF', '#C9F07A', '#FFC67A'];
const POSTITS = Array.from({length: 22}).map((_, i) => ({x: ((i * 263) % 1120) - 80, y: ((i * 431) % 2020) - 100, r: ((i * 37) % 30) - 15, s: 340 + (i % 3) * 60, c: CORES_POSTIT[i % 5], o: (i * 7) % 22}));
const PostitT: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  const saindo = presentationDirection === 'exiting';
  if (saindo ? p <= 0 : p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (saindo ? p >= 0.5 : p < 0.5) return null;
  return (
    <AbsoluteFill>
      {children}
      {POSTITS.map((n, i) => {
        const ordem = n.o / 22;
        const k = saindo ? Math.max(0, Math.min(1, p / 0.5 * 1.6 - ordem * 0.6)) : 1;
        const sai = saindo ? 0 : Math.max(0, Math.min(1, ((p - 0.5) / 0.5) * 1.6 - ordem * 0.6));
        if (k <= 0) return null;
        return <div key={i} style={{position: 'absolute', left: n.x, top: n.y + sai * -1200, width: n.s, height: n.s, background: n.c, border: '5px solid #0A0F20', rotate: `${n.r + sai * 40}deg`, scale: String(k), boxShadow: '6px 8px 0 rgba(0,0,0,.3)', opacity: 1 - sai}} />;
      })}
    </AbsoluteFill>
  );
};
export const postit = (): TransitionPresentation<Record<string, never>> => ({component: PostitT, props: {}});

const Embaralhar: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    if (p <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
    if (p >= 0.55) return null;
    const k = ease.inOut(p / 0.55);
    const quads: Array<[number, number, string]> = [
      [0, 0, '#FF8A3D'],
      [1, 0, '#7FD3FF'],
      [0, 1, '#C9A0FF'],
      [1, 1, C.destaque],
    ];
    return (
      <AbsoluteFill style={{background: C.escuro}}>
        {quads.map(([qx, qy, cor], i) => {
          const ang = (i / 4) * Math.PI * 2 + k * Math.PI * 1.5;
          const dx = Math.cos(ang) * 260 * k;
          const dy = Math.sin(ang) * 260 * k;
          return (
            <AbsoluteFill key={i} style={{clipPath: `inset(${qy * 50}% ${(1 - qx) * 50}% ${(1 - qy) * 50}% ${qx * 50}% round ${30 * k}px)`, translate: `${dx}px ${dy}px`, scale: String(1 - 0.35 * k), outline: `8px solid ${cor}`}}>
              {children}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    );
  }
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  if (p < 0.5) return null;
  const k = ease.out((p - 0.5) / 0.5);
  return <AbsoluteFill style={{scale: String(0.7 + 0.3 * k), opacity: k, rotate: `${(1 - k) * 8}deg`}}>{children}</AbsoluteFill>;
};
export const embaralhar = (): TransitionPresentation<Record<string, never>> => ({component: Embaralhar, props: {}});
