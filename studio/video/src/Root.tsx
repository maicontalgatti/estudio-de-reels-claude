import React from 'react';
import {Composition, Still} from 'remotion';
import {FPS, H, W} from './kit';
import {FichaPessoa} from './kit/personagens';
import {ReelExemplo} from './producoes/exemplo/Reel';
import {CapaExemplo} from './producoes/exemplo/Capa';
import cuesExemplo from './producoes/exemplo/cues.json';

/**
 * Registro de produções. Convenção de IDs (usados por scripts/produzir.mjs):
 *   Reel-<id>  → vídeo (W×H @ FPS, de src/marca.json)
 *   Capa-<id>  → still da capa
 * IDs do Remotion só aceitam a-z, A-Z, 0-9 e "-".
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel-exemplo" component={ReelExemplo} durationInFrames={cuesExemplo.durationInFrames} fps={FPS} width={W} height={H} defaultProps={{guias: false, semAudio: false, semNarracao: false}} />
    <Still id="Capa-exemplo" component={CapaExemplo} width={W} height={H} defaultProps={{guias: false}} />
    <Still id="Ficha-pessoa" component={FichaPessoa} width={2400} height={1700} />
  </>
);
