import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {SafeGuide, blinds, iris, slash, zoom} from '../../kit';
import * as T from '../../kit/transicoesHumor';
import {FalaCue, LegendaPop, blocosDeLegenda} from '../../kit/LegendaPop';
import {CENAS} from './cenas';
import cues from './cues.json';

/*
 * MODELO de Reel (copie esta pasta para criar uma produção nova).
 * Tempo: tudo vem de cues.json, gerado por scripts/sincronizar.mjs a partir de sincronizacao.json.
 * Cada cena recebe w('palavra') = frame LOCAL em que a palavra é dita/mostrada → animações presas à fala.
 */
export type ReelProps = {guias: boolean; semAudio?: boolean; semNarracao?: boolean};

const norm = (w: string) =>
  w
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');

const falas = cues.falas as unknown as FalaCue[];
const ids = Object.keys(cues.scenes) as Array<keyof typeof cues.scenes>;
const LEN = cues.transicoes as Record<string, number>;
const saidas = cues.saidas as Record<string, string>;

/** Marcas de palavra por cena: frame LOCAL da n-ésima palavra que começa com `palavra` nas falas da cena. */
const marcas = (cena: string) => {
  const ini = cues.scenes[cena as keyof typeof cues.scenes][0];
  const ws = falas.filter((f) => f.cena === cena).flatMap((f) => f.palavras);
  return (palavra: string, n = 1) => {
    const k = norm(palavra);
    const hits = ws.filter((x) => norm(x.t).startsWith(k));
    const hit = hits[Math.min(n, hits.length) - 1];
    return hit ? hit.f - ini : 0;
  };
};

/** Todas as transições do kit, por nome (o mesmo nome usado em "transicaoSaida" no sincronizacao.json). */
const apresentacao = (t: string): any => {
  const mapa: Record<string, () => any> = {
    whip: () => T.whip({dir: 1}),
    whipReverso: () => T.whip({dir: -1}),
    flash: () => T.flash(),
    crt: () => T.crt(),
    glitch: () => T.glitch(),
    push: () => T.push(),
    celulas: () => T.celulas(),
    ctrlv: () => T.ctrlv(),
    succao: () => T.succao({x: 540, y: 760}),
    puxar: () => T.puxar(),
    notificacao: () => T.notificacao(),
    carregando: () => T.carregando(),
    calendario: () => T.calendario(),
    relogio: () => T.relogio(),
    barras: () => T.barras(),
    despertador: () => T.despertador(),
    envelope: () => T.envelope(),
    pane: () => T.pane(),
    energia: () => T.energia(),
    poeira: () => T.poeira(),
    plugue: () => T.plugue(),
    pagina: () => T.pagina(),
    postit: () => T.postit(),
    embaralhar: () => T.embaralhar(),
    zoom: () => zoom(),
    blinds: () => blinds(),
    iris: () => iris(),
  };
  return (mapa[t] ?? (() => slash({dir: 1})))();
};

const blocos = blocosDeLegenda(falas);
/** Altura da legenda por cena (y do bloco). Padrão 1310: acima da UI da plataforma. */
const Y_LEGENDA: Record<string, number> = {};

export const ReelExemplo: React.FC<ReelProps> = ({guias, semAudio = false, semNarracao = false}) => (
  <AbsoluteFill style={{background: '#0A0C11'}}>
    <TransitionSeries>
      {ids.map((id, i) => {
        const [a, b] = cues.scenes[id];
        const saida = saidas[id] ?? 'corte';
        const Tn = i < ids.length - 1 ? LEN[saida] ?? 0 : 0;
        const Comp = CENAS[id];
        return (
          <React.Fragment key={id}>
            <TransitionSeries.Sequence durationInFrames={b - a + Tn} name={id}>
              <Comp d={b - a} w={marcas(id)} />
            </TransitionSeries.Sequence>
            {Tn > 0 ? <TransitionSeries.Transition presentation={apresentacao(saida)} timing={linearTiming({durationInFrames: Tn})} /> : null}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
    <LegendaPop blocos={blocos} y={(c) => Y_LEGENDA[c] ?? 1310} />
    {!semAudio ? <Audio src={staticFile(`producoes/${cues.slug}/${semNarracao ? 'trilha-sem-narracao.wav' : 'trilha.wav'}`)} /> : null}
    {guias ? <SafeGuide /> : null}
  </AbsoluteFill>
);
