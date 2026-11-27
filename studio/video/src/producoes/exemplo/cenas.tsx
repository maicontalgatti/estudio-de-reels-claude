import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, C, F, KineticText, LogoReveal, MARCA, ease, prog, words} from '../../kit';
import {Agente, Janela, Toast} from '../../kit/personagens';
import {Adesivo, Cena, Luz, Pop, Raios, sp} from '../../kit/humor';

/*
 * Produção de EXEMPLO (valida a instalação, sem narração e sem API).
 * Mostra o padrão de cena: componente que recebe w('palavra') e anima em cima da palavra.
 */

/* 01 · GANCHO */
export const Gancho: React.FC<Cena> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Raios f={f} cor1={C.fundo} cor2={C.fundo2} vel={0.4} />
      <Luz cor={C.destaqueSuave} y={40} r={50} />
      <div style={{position: 'absolute', left: 72, right: 150, top: 320}}>
        <KineticText lines={[words('Seu primeiro'), words('vídeo saiu'), words('do *forno.*')]} start={-12} stagger={3} size={110} variant="rise" />
      </div>
      <div style={{position: 'absolute', left: 540 - 170, top: 860, scale: String(sp(f, -8, 10)), transformOrigin: '50% 100%', translate: `0 ${Math.abs(Math.sin(f / 5)) * -18}px`}}>
        <Agente f={f} expr="confiante" pose="bracosAbertos" largura={340} />
      </div>
    </AbsoluteFill>
  );
};

/* 02 · COMO FUNCIONA */
export const Como: React.FC<Cena> = ({w}) => {
  const f = useCurrentFrame();
  const etapas: Array<[string, string, string]> = [
    ['roteiro', '1', 'roteiro aprovado'],
    ['voz', '2', 'voz escolhida por você'],
    ['legendas', '3', 'legendas na palavra exata'],
    ['qualidade', '4', 'QA automático + inspeção'],
  ];
  return (
    <AbsoluteFill style={{background: C.fundo}}>
      <Backdrop glow={{x: 0.5, y: 0.4, strength: 0.12}} gridOpacity={0.3} drift={1} seed="exemplo-como" />
      <div style={{position: 'absolute', left: 72, top: 280}}>
        <Janela titulo="estúdio · pipeline" w={858} h={760} tom="ok">
          <div style={{display: 'flex', flexDirection: 'column', gap: 18, marginTop: 8}}>
            {etapas.map(([k, n, t]) => (
              <div key={k} style={{scale: String(sp(f, w(k) - 4, 11)), transformOrigin: 'left center'}}>
                <Toast icone={n} texto={t} tom="ok" w={800} />
              </div>
            ))}
          </div>
        </Janela>
      </div>
    </AbsoluteFill>
  );
};

/* 03 · PRÓXIMO PASSO */
export const Proximo: React.FC<Cena> = ({w}) => {
  const f = useCurrentFrame();
  const tQuest = w('questionario');
  return (
    <AbsoluteFill style={{background: C.escuro}}>
      <Luz cor={C.destaqueSuave} y={55} r={55} />
      <Pop f={f} at={tQuest - 4} x={72} y={330} rot={-4}>
        <Adesivo texto="QUESTIONARIO.md" size={70} />
      </Pop>
      <div style={{position: 'absolute', left: 72, right: 150, top: 560, fontFamily: F.sans, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: C.texto, opacity: prog(f, tQuest, 10)}}>
        responda, e o Claude monta <span style={{color: C.destaque}}>o seu estúdio.</span>
      </div>
      <div style={{position: 'absolute', left: 540 - 140, top: 900, rotate: `${Math.sin(f / 10) * 3}deg`}}>
        <Agente f={f} expr="ok" pose="continencia" largura={280} />
      </div>
    </AbsoluteFill>
  );
};

/* 04 · ASSINATURA */
export const Assinatura: React.FC<Cena> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: C.fundo}}>
      <Backdrop glow={{x: 0.5, y: 0.45, strength: 0.14}} gridOpacity={0.35} drift={1} seed="exemplo-assin" />
      <div style={{position: 'absolute', left: 0, top: 560}}>
        <LogoReveal at={2} />
      </div>
      <div style={{position: 'absolute', left: 72, right: 72, top: 1180, textAlign: 'center', fontFamily: F.mono, fontSize: 28, letterSpacing: '0.1em', color: C.muted, opacity: prog(f, 20, 10, ease.out)}}>
        {MARCA.assinatura.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

export const CENAS: Record<string, React.FC<Cena>> = {gancho: Gancho, como: Como, proximo: Proximo, assinatura: Assinatura};
