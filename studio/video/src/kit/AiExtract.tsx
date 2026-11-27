import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, comAlfa, F, ease, prog} from './brand';

/**
 * IA lendo uma imagem: feixe de varredura percorre o documento, campos são detectados (caixas)
 * e "voam" para um registro estruturado. Use `fields` com dados genéricos ou autorizados.
 */
export const AiExtract: React.FC<{
  scan: [number, number]; // frames locais [início, fim] da varredura
  fieldBeats: number[]; // frame local em que cada campo é extraído
  fields?: Array<{key: string; value: string; line: number}>;
  docLines?: string[];
  title?: string;
}> = ({
  scan,
  fieldBeats,
  fields = [
    {key: 'data', value: '"09/11 17:51"', line: 1},
    {key: 'valor', value: '2.78', line: 4},
    {key: 'categoria', value: '"Alimentação"', line: 2},
    {key: 'pagamento', value: '"débito"', line: 5},
  ],
  docLines = ['CUPOM FISCAL', '09/11/2026  17:51', 'BANANA PRATA KG', '0,400 x 6,95', 'TOTAL R$      2,78', 'DÉBITO        2,78'],
  title = 'registro.json',
}) => {
  const frame = useCurrentFrame();
  const appear = prog(frame, 0, 20);
  const s = interpolate(frame, scan, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease.inOut});
  const scanning = frame >= scan[0] && frame <= scan[1] + 4;
  const DOC_W = 420;
  const LINE_H = 54;
  const TOP = 40;
  const docH = TOP * 2 + docLines.length * LINE_H + 70;

  return (
    <div style={{position: 'relative', width: 900, height: 1000}}>
      {/* documento */}
      <div
        style={{
          position: 'absolute',
          left: 20,
          top: 0,
          width: DOC_W,
          height: docH,
          background: '#F4F2EC',
          borderRadius: 6,
          boxShadow: '0 40px 100px rgba(0,0,0,.5)',
          rotate: `${interpolate(appear, [0, 1], [-9, -3])}deg`,
          translate: `${interpolate(appear, [0, 1], [-80, 0])}px 0`,
          opacity: appear,
          overflow: 'hidden',
        }}
      >
        {docLines.map((l, i) => (
          <div key={i} style={{position: 'absolute', left: 30, right: 30, top: TOP + i * LINE_H, height: LINE_H, display: 'flex', alignItems: 'center', fontFamily: F.mono, fontSize: 21, color: '#222', whiteSpace: 'pre', justifyContent: i === 0 ? 'center' : 'flex-start', letterSpacing: i === 0 ? '0.14em' : 0}}>
            {l}
          </div>
        ))}
        <div style={{position: 'absolute', left: 30, right: 30, bottom: 28, height: 40, background: 'repeating-linear-gradient(90deg,#222 0 3px,transparent 3px 6px,#222 6px 7px,transparent 7px 11px)'}} />
        {/* caixas de detecção */}
        {fields.map((fd, i) => {
          const p = prog(frame, fieldBeats[i] - 6, 8, ease.snap);
          return (
            <div key={fd.key} style={{position: 'absolute', left: 22, right: 22, top: TOP + fd.line * LINE_H + 4, height: LINE_H - 8, border: `3px solid ${C.fundo}`, borderRadius: 6, background: comAlfa(C.destaque, 0.45), opacity: p, scale: `${0.9 + 0.1 * p}`}} />
          );
        })}
        {/* feixe */}
        {scanning ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: s * docH - 60, height: 120, background: `linear-gradient(180deg, transparent, ${comAlfa(C.destaque, 0.35)} 50%, transparent)`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 59, height: 3, background: C.destaque, boxShadow: `0 0 24px ${C.destaque}`}} />
          </div>
        ) : null}
      </div>

      {/* registro estruturado */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 330,
          width: 470,
          borderRadius: 22,
          background: C.escuro,
          border: `2px solid ${C.fundo3}`,
          boxShadow: '0 40px 100px rgba(0,0,0,.45)',
          opacity: prog(frame, fieldBeats[0] - 10, 12),
          translate: `0 ${(1 - prog(frame, fieldBeats[0] - 10, 16)) * 40}px`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '16px 22px', borderBottom: `2px solid ${C.fundo3}`, fontFamily: F.mono, fontSize: 18, color: C.faint}}>
          <div style={{width: 12, height: 12, borderRadius: 6, background: C.destaque}} />
          {title}
        </div>
        <div style={{padding: '18px 24px 22px', fontFamily: F.mono, fontSize: 24, lineHeight: 1.75, color: C.muted}}>
          <div>{'{'}</div>
          {fields.map((fd, i) => {
            const p = prog(frame, fieldBeats[i], 10, ease.snap);
            return (
              <div key={fd.key} style={{paddingLeft: 26, opacity: p, translate: `${(1 - p) * -60}px 0`, whiteSpace: 'nowrap'}}>
                <span style={{color: C.texto}}>"{fd.key}"</span>: <span style={{color: C.destaque}}>{fd.value}</span>
                {i < fields.length - 1 ? ',' : ''}
              </div>
            );
          })}
          <div>{'}'}</div>
        </div>
      </div>
    </div>
  );
};
