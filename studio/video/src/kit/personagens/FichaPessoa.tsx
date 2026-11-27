import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {Expr, Pessoa, Pose} from './Pessoa';
import {Agente} from './Agente';

/** Folha de modelo (model sheet) — referência visual permanente. Duplique para cada personagem. Still 2400×1700. */
const EXPRS: Expr[] = ['neutro', 'feliz', 'euforico', 'cifrao', 'focado', 'convencido', 'pensativo', 'chocado', 'desesperado', 'chorando', 'aliviado', 'piscadinha', 'dormindo'];
const POSES: Pose[] = ['parado', 'digitando', 'comemorando', 'maosNaCabeca', 'apontando', 'ombros', 'joinha', 'celular', 'rezando', 'tchau'];
const POSE_EXPR: Partial<Record<Pose, Expr>> = {comemorando: 'euforico', maosNaCabeca: 'desesperado', apontando: 'piscadinha', ombros: 'convencido', joinha: 'feliz', digitando: 'focado', rezando: 'chorando', tchau: 'feliz', celular: 'pensativo'};

export const FichaPessoa: React.FC = () => (
  <AbsoluteFill style={{background: C.fundo, padding: 60, fontFamily: F.sans, color: C.texto}}>
    <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
      <div style={{fontWeight: 900, fontSize: 64}}>Pessoa (base)</div>
      <div style={{fontFamily: F.mono, fontSize: 24, color: C.destaque, letterSpacing: '0.12em'}}>FICHA DE PERSONAGEM / MODEL SHEET</div>
    </div>
    <div style={{fontFamily: F.mono, fontSize: 22, color: C.muted, marginTop: 8}}>kit/personagens/Pessoa.tsx · props: expr · pose · poseDe/mistura · olhar · suor · cracha · oculos · inclinar · pulo · tremor · soCabeca</div>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 34}}>
      {EXPRS.map((e) => (
        <div key={e} style={{width: 150, textAlign: 'center'}}>
          <div style={{background: C.fundo2, borderRadius: 20, paddingTop: 8}}>
            <Pessoa f={40} expr={e} soCabeca largura={150} piscar={false} />
          </div>
          <div style={{fontFamily: F.mono, fontSize: 18, marginTop: 6, color: C.muted}}>{e}</div>
        </div>
      ))}
    </div>
    <div style={{display: 'flex', gap: 10, marginTop: 40, alignItems: 'flex-end'}}>
      {POSES.map((p) => (
        <div key={p} style={{width: 176, textAlign: 'center'}}>
          <Pessoa f={40} pose={p} expr={POSE_EXPR[p] ?? 'neutro'} largura={176} piscar={false} cracha={p === 'parado' ? 'CEO' : undefined} />
          <div style={{fontFamily: F.mono, fontSize: 18, marginTop: 6, color: C.muted}}>{p}</div>
        </div>
      ))}
      <div style={{width: 200, textAlign: 'center', marginLeft: 20}}>
        <Agente f={40} expr="confiante" pose="continencia" largura={180} />
        <div style={{fontFamily: F.mono, fontSize: 18, marginTop: 6, color: C.muted}}>Agente (robô)</div>
      </div>
    </div>
  </AbsoluteFill>
);
