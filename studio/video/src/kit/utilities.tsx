import React from 'react';
import {AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Video} from '@remotion/media';
import {C, F, GRID_CROP, H, SAFE, W, ease, prog} from './brand';

/** Sobreposição de QA: zonas cobertas pela UI do Reels (vermelho) e recorte 3:4 da capa (amarelo). Nunca vai para o vídeo final. */
export const SafeGuide: React.FC<{showGrid?: boolean}> = ({showGrid = false}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,40,40,.28)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: SAFE.bottom, background: 'rgba(255,40,40,.28)'}} />
    <div style={{position: 'absolute', right: 0, top: H * 0.45, bottom: SAFE.bottom, width: SAFE.right, background: 'rgba(255,40,40,.28)'}} />
    <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, right: SAFE.right, bottom: SAFE.bottom, border: '3px dashed rgba(255,80,80,.9)'}} />
    {showGrid ? <div style={{position: 'absolute', left: 0, right: 0, top: GRID_CROP.top, bottom: H - GRID_CROP.bottom, border: '4px dashed rgba(255,220,0,.9)'}} /> : null}
  </AbsoluteFill>
);

export type CaptionCue = {text: string; startMs: number; endMs: number};

/**
 * Legendas sincronizadas para narração (palavra ativa em verde). Gere os `cues` a partir do
 * roteiro + duração do áudio, ou de transcrição (ver skill remotion-captions).
 * Posição padrão dentro da área segura, acima da legenda nativa do Instagram.
 */
export const Captions: React.FC<{cues: CaptionCue[]; y?: number; size?: number}> = ({cues, y = H - SAFE.bottom - 220, size = 52}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const cue = cues.find((c) => ms >= c.startMs && ms < c.endMs);
  if (!cue) return null;
  const ws = cue.text.split(' ');
  const per = (cue.endMs - cue.startMs) / ws.length;
  const inP = prog(frame, (cue.startMs / 1000) * fps, 6, ease.snap);
  return (
    <div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, top: y, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: size, lineHeight: 1.15, textAlign: 'center', letterSpacing: '-0.02em', color: C.texto, background: 'rgba(10,15,32,.78)', padding: '14px 26px', borderRadius: 18, scale: String(0.94 + 0.06 * inP)}}>
        {ws.map((w, i) => {
          const active = ms >= cue.startMs + i * per;
          return (
            <span key={i} style={{color: active ? C.destaque : C.texto}}>
              {w}
              {i < ws.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Moldura para mídia enviada pelo cliente (screenshot, gravação de tela, foto, vídeo).
 * Arquivos vão em public/producoes/<slug>/ e entram via staticFile(). Inclui Ken Burns sutil.
 * ATENÇÃO: remover dados pessoais/sigilosos ANTES de usar (desfoque/recorte na própria mídia).
 */
export const MediaFrame: React.FC<{
  src: string;
  kind: 'image' | 'video';
  frame?: 'browser' | 'phone' | 'none';
  width?: number;
  aspect?: number; // largura/altura do conteúdo
  kenBurns?: number; // zoom extra ao longo da cena (0.06 = 6%)
  label?: string;
  start?: number;
  trimBefore?: number;
}> = ({src, kind, frame: chrome = 'browser', width = 900, aspect = 16 / 10, kenBurns = 0.05, label, start = 0, trimBefore}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const z = 1 + kenBurns * interpolate(f, [0, durationInFrames], [0, 1]);
  const p = prog(f, start, 20);
  const radius = chrome === 'phone' ? 58 : 24;
  const media =
    kind === 'image' ? (
      <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(z)}} />
    ) : (
      <Video src={src} trimBefore={trimBefore} style={{width: '100%', height: '100%', objectFit: 'cover', scale: String(z)}} />
    );
  return (
    <div style={{width, opacity: p, translate: `0 ${(1 - p) * 60}px`, borderRadius: radius + 8, padding: chrome === 'phone' ? 16 : 0, background: chrome === 'phone' ? '#05080F' : 'transparent', boxShadow: '0 50px 120px rgba(0,0,0,.5)'}}>
      {chrome === 'browser' ? (
        <div style={{display: 'flex', gap: 10, alignItems: 'center', padding: '16px 20px', background: C.escuro, border: `2px solid ${C.fundo3}`, borderBottom: 0, borderRadius: `${radius}px ${radius}px 0 0`}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: C.fundo3}} />
          ))}
          {label ? <span style={{marginLeft: 14, fontFamily: F.mono, fontSize: 18, color: C.faint}}>{label}</span> : null}
        </div>
      ) : null}
      <div style={{aspectRatio: String(aspect), overflow: 'hidden', borderRadius: chrome === 'browser' ? `0 0 ${radius}px ${radius}px` : radius, border: chrome === 'browser' ? `2px solid ${C.fundo3}` : 'none'}}>{media}</div>
    </div>
  );
};

export {W, H};
