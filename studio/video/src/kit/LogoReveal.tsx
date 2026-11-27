import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {C, F, MARCA, ease, prog} from './brand';

/**
 * Vinheta de marca com os arquivos ORIGINAIS do logo (nunca redesenhar o logo).
 * Símbolo entra com onda de choque na cor de destaque; depois o logotipo completo é revelado por máscara.
 * Logos em public/ (caminhos em src/marca.json → logos). Sem logo configurado, mostra o nome da marca em texto.
 */
export const LogoReveal: React.FC<{at: number; fullAt?: number; symbolSize?: number; fullWidth?: number}> = ({at, fullAt = at + 22, symbolSize = 300, fullWidth = 760}) => {
  const frame = useCurrentFrame();
  const sym = prog(frame, at, 18, ease.snap);
  const ring = prog(frame, at, 34, ease.out);
  const toFull = prog(frame, fullAt, 22, ease.inOut);
  const wipe = prog(frame, fullAt + 4, 24, ease.inOut);

  return (
    <div style={{position: 'relative', width: 1080, height: 700, display: 'grid', placeItems: 'center'}}>
      {/* ondas */}
      {[0, 1].map((k) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            width: 260,
            height: 260,
            borderRadius: '50%',
            border: `3px solid ${C.destaque}`,
            scale: String(interpolate(ring, [0, 1], [0.4, 2.6 + k * 0.8])),
            opacity: interpolate(ring, [0, 0.15, 1], [0, 0.6 - k * 0.25, 0]),
          }}
        />
      ))}
      {MARCA.logos.simbolo ? (<Img
        src={staticFile(MARCA.logos.simbolo)}
        style={{
          position: 'absolute',
          width: symbolSize,
          opacity: sym * (1 - toFull),
          scale: String(interpolate(sym, [0, 1], [0.5, 1]) * interpolate(toFull, [0, 1], [1, 0.7])),
          filter: `drop-shadow(0 0 ${30 * (1 - ring)}px ${C.destaque})`,
        }}
      />) : null}
      <div style={{position: 'absolute', width: fullWidth, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)`, opacity: toFull}}>
        {MARCA.logos.principal ? (
          <Img src={staticFile(MARCA.logos.principal)} style={{width: '100%', display: 'block'}} />
        ) : (
          <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 110, color: C.texto, textAlign: 'center', letterSpacing: '-0.03em'}}>{MARCA.nome}</div>
        )}
      </div>
    </div>
  );
};
