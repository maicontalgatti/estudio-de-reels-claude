import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {C, H, W, ease} from './brand';

/*
 * Transições autorais do estúdio. Alternar entre elas — nunca usar a mesma em todos os cortes.
 *  slash   → lâmina verde diagonal corta a tela (assinatura da marca, use 1–2× por vídeo)
 *  zoom    → atravessa a cena (sai crescendo/desfocando, a próxima assenta)
 *  blinds  → persianas horizontais revelam a próxima cena (sensação de "scan")
 *  iris    → abertura circular a partir de um ponto de interesse
 */

type SlashProps = {dir?: 1 | -1};
const Slash: React.FC<TransitionPresentationComponentProps<SlashProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = ease.inOut(presentationProgress);
  if (presentationDirection === 'exiting') {
    return <AbsoluteFill style={{scale: String(1 + 0.05 * p), filter: `brightness(${1 - 0.5 * p})`}}>{children}</AbsoluteFill>;
  }
  const dir = passedProps.dir ?? 1;
  const skew = 0.32 * W;
  const x = interpolate(p, [0, 1], [-skew - 40, W + skew + 40]);
  const pts = dir === 1 ? `0 0, ${x}px 0, ${x - skew}px ${H}px, 0 ${H}px` : `${W}px 0, ${W - x}px 0, ${W - x + skew}px ${H}px, ${W}px ${H}px`;
  const lx1 = dir === 1 ? x : W - x;
  const lx2 = dir === 1 ? x - skew : W - x + skew;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `polygon(${pts})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <svg width={W} height={H}>
          <line x1={lx1} y1={-20} x2={lx2} y2={H + 20} stroke={C.destaque} strokeWidth={46} opacity={0.25} />
          <line x1={lx1} y1={-20} x2={lx2} y2={H + 20} stroke={C.destaque} strokeWidth={14} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const slash = (props: SlashProps = {}): TransitionPresentation<SlashProps> => ({component: Slash, props});

const Zoom: React.FC<TransitionPresentationComponentProps<Record<string, never>>> = ({children, presentationDirection, presentationProgress}) => {
  const p = presentationProgress;
  if (presentationDirection === 'exiting') {
    return (
      <AbsoluteFill style={{scale: String(interpolate(p, [0, 1], [1, 1.7], {easing: ease.in})), opacity: interpolate(p, [0, 0.8], [1, 0], {extrapolateRight: 'clamp'}), filter: `blur(${16 * p}px)`}}>
        {children}
      </AbsoluteFill>
    );
  }
  const q = ease.out(p);
  return <AbsoluteFill style={{scale: String(interpolate(q, [0, 1], [0.8, 1])), opacity: interpolate(p, [0.15, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), filter: `blur(${12 * (1 - q)}px)`}}>{children}</AbsoluteFill>;
};
export const zoom = (): TransitionPresentation<Record<string, never>> => ({component: Zoom, props: {}});

type BlindsProps = {bands?: number};
const Blinds: React.FC<TransitionPresentationComponentProps<BlindsProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = ease.inOut(presentationProgress);
  if (presentationDirection === 'exiting') {
    return <AbsoluteFill style={{filter: `brightness(${1 - 0.6 * p})`, translate: `0 ${-60 * p}px`}}>{children}</AbsoluteFill>;
  }
  const band = H / (passedProps.bands ?? 10);
  const fill = Math.max(0.001, p) * band;
  const mask = `repeating-linear-gradient(180deg, #000 0px, #000 ${fill}px, transparent ${fill}px, transparent ${band}px)`;
  return (
    <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask, translate: `0 ${(1 - p) * 40}px`}}>
      {children}
    </AbsoluteFill>
  );
};
export const blinds = (props: BlindsProps = {}): TransitionPresentation<BlindsProps> => ({component: Blinds, props});

type IrisProps = {x?: number; y?: number};
const Iris: React.FC<TransitionPresentationComponentProps<IrisProps>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = ease.inOut(presentationProgress);
  if (presentationDirection === 'exiting') {
    return <AbsoluteFill style={{scale: String(1 - 0.06 * p), filter: `brightness(${1 - 0.5 * p})`}}>{children}</AbsoluteFill>;
  }
  const cx = (passedProps.x ?? 0.5) * W;
  const cy = (passedProps.y ?? 0.5) * H;
  const r = p * Math.hypot(W, H);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${cx}px ${cy}px)`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <svg width={W} height={H}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.destaque} strokeWidth={10} opacity={1 - p * 0.6} />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const iris = (props: IrisProps = {}): TransitionPresentation<IrisProps> => ({component: Iris, props});
