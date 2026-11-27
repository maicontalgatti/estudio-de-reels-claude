import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, MARCA, SafeGuide} from '../../kit';
import {Agente} from '../../kit/personagens';
import {Luz, Raios} from '../../kit/humor';

/** Capa do exemplo. Essencial dentro do recorte do grid (y 240–1680). */
export const CapaExemplo: React.FC<{guias: boolean}> = ({guias}) => (
  <AbsoluteFill style={{background: C.fundo}}>
    <Raios f={4} cor1={C.fundo} cor2={C.fundo2} vel={0} cy={1150} />
    <Luz cor={C.destaqueSuave} y={60} r={55} />
    <div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 110, lineHeight: 0.98, color: C.texto}}>
      SEU ESTÚDIO
      <br />
      <span style={{color: C.destaque}}>ESTÁ PRONTO.</span>
    </div>
    <div style={{position: 'absolute', left: 540 - 220, top: 760}}>
      <Agente f={30} expr="confiante" pose="bracosAbertos" largura={440} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1580, textAlign: 'center', fontFamily: F.mono, fontSize: 30, letterSpacing: '0.14em', color: C.destaque}}>{MARCA.nome.toUpperCase()}</div>
    {guias ? <SafeGuide showGrid /> : null}
  </AbsoluteFill>
);
