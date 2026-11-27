import React from 'react';
import {C, F} from '../brand';

/*
 * PESSOA — rig humano NEUTRO de exemplo (estilo "cabeçudo" vetorial, contorno grosso, cores chapadas).
 * Motor: expr (13 expressões), pose (10 poses de braço, misturáveis com poseDe + mistura), olhar, piscar, suor,
 * crachá, inclinar, pulo, tremor, soCabeca (close). viewBox 600×820, pescoço em (300, 430).
 *
 * COMO CRIAR UM PERSONAGEM NOVO: duplique este arquivo (ex.: Ana.tsx), troque a paleta PESSOA, o desenho do cabelo
 * e acrescente os TRAÇOS-ASSINATURA (acessório, roupa, detalhe de cor da marca). Registre tudo numa ficha em
 * marca/personagens/<nome>.md e gere a folha de modelo (ver FichaPessoa.tsx). Nunca redesenhe entre episódios.
 */

export const PESSOA = {
  pele: '#D9A07A',
  peleSombra: '#C0855F',
  cabelo: '#3B2A20',
  cabeloLuz: '#5A4232',
  jaqueta: '#4F6D7A',
  jaquetaSombra: '#40596A',
  camiseta: '#F1F1F1',
  contorno: '#0A0F20',
  bochecha: 'rgba(240,110,110,.30)',
  lagrima: '#7FD3FF',
} as const;

export type Expr =
  | 'neutro'
  | 'feliz'
  | 'euforico'
  | 'cifrao'
  | 'focado'
  | 'convencido'
  | 'chocado'
  | 'desesperado'
  | 'chorando'
  | 'aliviado'
  | 'dormindo'
  | 'piscadinha'
  | 'pensativo';

export type Pose = 'parado' | 'digitando' | 'comemorando' | 'maosNaCabeca' | 'apontando' | 'ombros' | 'joinha' | 'celular' | 'rezando' | 'tchau';

type Pt = [number, number];
type Braco = {cot: Pt; mao: Pt; tipo?: 'punho' | 'aponta' | 'joinha' | 'aberta'};
const P: Record<Pose, {e: Braco; d: Braco; ombro?: number}> = {
  parado: {e: {cot: [150, 615], mao: [168, 735]}, d: {cot: [450, 615], mao: [432, 735]}},
  digitando: {e: {cot: [132, 620], mao: [232, 712]}, d: {cot: [468, 620], mao: [368, 712]}},
  comemorando: {e: {cot: [92, 360], mao: [118, 196], tipo: 'aberta'}, d: {cot: [508, 360], mao: [482, 196], tipo: 'aberta'}},
  maosNaCabeca: {e: {cot: [70, 385], mao: [168, 214], tipo: 'aberta'}, d: {cot: [530, 385], mao: [432, 214], tipo: 'aberta'}},
  apontando: {e: {cot: [150, 615], mao: [168, 735]}, d: {cot: [505, 500], mao: [548, 392], tipo: 'aponta'}},
  ombros: {e: {cot: [118, 590], mao: [70, 505], tipo: 'aberta'}, d: {cot: [482, 590], mao: [530, 505], tipo: 'aberta'}, ombro: -14},
  joinha: {e: {cot: [150, 615], mao: [168, 735]}, d: {cot: [488, 600], mao: [478, 470], tipo: 'joinha'}},
  celular: {e: {cot: [160, 650], mao: [262, 575]}, d: {cot: [440, 650], mao: [338, 575]}},
  rezando: {e: {cot: [175, 640], mao: [285, 540], tipo: 'aberta'}, d: {cot: [425, 640], mao: [315, 540], tipo: 'aberta'}},
  tchau: {e: {cot: [150, 615], mao: [168, 735]}, d: {cot: [500, 430], mao: [520, 270], tipo: 'aberta'}},
};

const mixPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const Arm: React.FC<{ombro: Pt; b: Braco; lado: 1 | -1; f: number; tremor?: number}> = ({ombro, b, lado, f, tremor = 0}) => {
  const j = tremor ? Math.sin(f * 2.7 + lado) * tremor : 0;
  const mao: Pt = [b.mao[0] + j, b.mao[1] + Math.cos(f * 3.1 + lado) * tremor];
  const d = `M ${ombro[0]} ${ombro[1]} Q ${b.cot[0]} ${b.cot[1]} ${mao[0]} ${mao[1]}`;
  const ang = Math.atan2(mao[1] - b.cot[1], mao[0] - b.cot[0]);
  return (
    <g>
      <path d={d} stroke={PESSOA.contorno} strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d={d} stroke={PESSOA.jaqueta} strokeWidth={70} fill="none" strokeLinecap="round" />
      {/* punho da jaqueta */}
      <circle cx={mao[0] - Math.cos(ang) * 22} cy={mao[1] - Math.sin(ang) * 22} r={33} fill={PESSOA.jaquetaSombra} stroke={PESSOA.contorno} strokeWidth={6} />
      <g transform={`translate(${mao[0]} ${mao[1]})`}>
        {b.tipo === 'aponta' ? (
          <rect x={-8} y={-62} width={22} height={56} rx={11} fill={PESSOA.pele} stroke={PESSOA.contorno} strokeWidth={6} transform={`rotate(${(ang * 180) / Math.PI + 90})`} />
        ) : null}
        {b.tipo === 'joinha' ? <rect x={-11} y={-58} width={22} height={50} rx={11} fill={PESSOA.pele} stroke={PESSOA.contorno} strokeWidth={6} /> : null}
        {b.tipo === 'aberta'
          ? [-26, -9, 9, 26].map((x, i) => (
              <rect key={i} x={x - 8} y={-46 + Math.abs(x) * 0.4} width={16} height={34} rx={8} fill={PESSOA.pele} stroke={PESSOA.contorno} strokeWidth={5} transform={`rotate(${(ang * 180) / Math.PI + 90})`} />
            ))
          : null}
        <circle r={31} fill={PESSOA.pele} stroke={PESSOA.contorno} strokeWidth={6} />
      </g>
    </g>
  );
};

/** Olho com esclera, pupila, brilho e pálpebra (lid 0 = aberto, 1 = fechado). */
const Olho: React.FC<{cx: number; lado: 1 | -1; e: Expr; olhar: Pt; pisca: number; f: number}> = ({cx, lado, e, olhar, pisca, f}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const cy = 288;
  const big = e === 'chocado' || e === 'desesperado' ? 1.18 : 1;
  const rx = 40 * big;
  const ry = 48 * big;
  if (e === 'feliz' || e === 'euforico' || (e === 'piscadinha' && lado === 1) || e === 'aliviado') {
    const k = e === 'aliviado' ? 0.55 : 1;
    return <path d={`M ${cx - 34} ${cy + 8} Q ${cx} ${cy - 38 * k} ${cx + 34} ${cy + 8}`} stroke={PESSOA.contorno} strokeWidth={10} fill="none" strokeLinecap="round" />;
  }
  if (e === 'dormindo') return <path d={`M ${cx - 32} ${cy} Q ${cx} ${cy + 18} ${cx + 32} ${cy}`} stroke={PESSOA.contorno} strokeWidth={9} fill="none" strokeLinecap="round" />;
  const tremor = e === 'desesperado' || e === 'chorando' ? Math.sin(f * 2.1 + lado) * 2.5 : 0;
  const pr = e === 'chocado' ? 9 : e === 'desesperado' ? 13 : 18;
  const px = cx + olhar[0] * 14 + tremor;
  const py = cy + olhar[1] * 14 + (e === 'pensativo' ? -12 : 0);
  // pálpebra superior: fração fechada
  const lid = Math.max(pisca, e === 'convencido' ? 0.48 : e === 'focado' ? 0.32 : e === 'pensativo' ? 0.12 : 0);
  const id = `olho${uid}${lado}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        {e === 'cifrao' ? (
          <text x={px} y={py + 22} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={66} fill={C.destaque} stroke={PESSOA.contorno} strokeWidth={4} paintOrder="stroke">
            $
          </text>
        ) : (
          <>
            <circle cx={px} cy={py} r={pr} fill={PESSOA.contorno} />
            <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={Math.max(3, pr * 0.32)} fill="#fff" />
          </>
        )}
        {lid > 0 ? <rect x={cx - rx - 4} y={cy - ry - 4} width={rx * 2 + 8} height={(ry * 2 + 8) * lid} fill={PESSOA.pele} /> : null}
        {lid > 0.05 ? <line x1={cx - rx} x2={cx + rx} y1={cy - ry - 4 + (ry * 2 + 8) * lid} y2={cy - ry - 4 + (ry * 2 + 8) * lid} stroke={PESSOA.contorno} strokeWidth={7} /> : null}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={PESSOA.contorno} strokeWidth={6} />
      {e === 'desesperado' || e === 'chorando' ? <path d={`M ${cx - 30} ${cy + ry - 6} Q ${cx} ${cy + ry + 8} ${cx + 30} ${cy + ry - 6}`} stroke={PESSOA.lagrima} strokeWidth={7} fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

// sobrancelhas: [y externo, y interno] por expressão
const SOB: Record<Expr, [number, number]> = {
  neutro: [222, 220],
  feliz: [212, 208],
  euforico: [204, 198],
  cifrao: [208, 210],
  focado: [210, 238],
  convencido: [216, 222],
  chocado: [188, 184],
  desesperado: [226, 190],
  chorando: [228, 194],
  aliviado: [218, 214],
  dormindo: [232, 232],
  piscadinha: [214, 214],
  pensativo: [214, 204],
};

const Boca: React.FC<{e: Expr; f: number; fala?: number}> = ({e, f, fala = 0}) => {
  const o = PESSOA.contorno;
  const open = fala > 0 ? 0.3 + 0.7 * Math.abs(Math.sin(f * 0.9)) * fala : 1;
  switch (e) {
    case 'euforico':
    case 'cifrao':
      return (
        <g>
          <path d="M 252 352 Q 300 350 348 352 Q 344 425 300 428 Q 256 425 252 352 Z" fill="#4A1424" stroke={o} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 262 356 L 338 356 L 334 372 L 266 372 Z" fill="#fff" />
          <ellipse cx={300} cy={410} rx={26} ry={12} fill="#F07A8A" />
        </g>
      );
    case 'feliz':
    case 'aliviado':
      return <path d="M 262 358 Q 300 398 338 358" stroke={o} strokeWidth={8} fill="none" strokeLinecap="round" />;
    case 'piscadinha':
      return (
        <g>
          <path d="M 262 356 Q 300 400 340 350 Z" fill="#4A1424" stroke={o} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 268 358 L 336 354 L 330 366 L 272 368 Z" fill="#fff" />
        </g>
      );
    case 'convencido':
      return <path d="M 266 372 Q 306 384 342 350" stroke={o} strokeWidth={8} fill="none" strokeLinecap="round" />;
    case 'focado':
      return <path d="M 278 372 L 322 368" stroke={o} strokeWidth={8} strokeLinecap="round" />;
    case 'chocado':
      return <ellipse cx={300} cy={382} rx={24} ry={32 * open} fill="#4A1424" stroke={o} strokeWidth={7} />;
    case 'desesperado':
      return (
        <g>
          <path d={`M 248 ${398} C 258 ${342 - 6 * Math.sin(f * 1.3)} 342 ${342 - 6 * Math.sin(f * 1.3)} 352 ${398} C 330 410 270 410 248 398 Z`} fill="#4A1424" stroke={o} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 270 360 L 330 360 L 326 372 L 274 372 Z" fill="#fff" />
        </g>
      );
    case 'chorando':
      return <path d={`M 262 392 Q 281 ${368 + 4 * Math.sin(f * 1.7)} 300 380 Q 319 ${368 - 4 * Math.sin(f * 1.7)} 338 392`} stroke={o} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'dormindo':
      return <ellipse cx={300} cy={378} rx={10} ry={12} fill="#4A1424" stroke={o} strokeWidth={5} />;
    case 'pensativo':
      return <path d="M 282 376 Q 300 368 322 374" stroke={o} strokeWidth={8} fill="none" strokeLinecap="round" />;
    default:
      return <path d="M 270 362 Q 300 384 330 362" stroke={o} strokeWidth={8} fill="none" strokeLinecap="round" />;
  }
};

export type PessoaProps = {
  f: number;
  expr?: Expr;
  pose?: Pose;
  poseDe?: Pose;
  mistura?: number;
  olhar?: Pt;
  largura?: number;
  inclinar?: number; // graus (cabeça)
  pulo?: number; // px para cima (corpo inteiro)
  oculos?: boolean;
  suor?: boolean;
  cracha?: string;
  piscar?: boolean;
  tremor?: number; // braços
  soCabeca?: boolean;
  style?: React.CSSProperties;
};


export const Pessoa: React.FC<PessoaProps> = ({
  f,
  expr = 'neutro',
  pose = 'parado',
  poseDe,
  mistura = 1,
  olhar = [0, 0],
  largura = 600,
  inclinar = 0,
  pulo = 0,
  oculos = false,
  suor = false,
  cracha,
  piscar = true,
  tremor,
  soCabeca = false,
  style,
}) => {
  const o = PESSOA.contorno;
  const a = P[poseDe ?? pose];
  const b = P[pose];
  const t = poseDe ? Math.max(0, Math.min(1, mistura)) : 1;
  const braco = (x: Braco, y: Braco): Braco => ({cot: mixPt(x.cot, y.cot, t), mao: mixPt(x.mao, y.mao, t), tipo: t > 0.5 ? y.tipo : x.tipo});
  const ombroY = (a.ombro ?? 0) + ((b.ombro ?? 0) - (a.ombro ?? 0)) * t;
  const respira = Math.sin(f / 9) * 4;
  // piscada: 3 frames a cada ~70 (deslocada para não parecer mecânica)
  const ciclo = (f + 23) % 71;
  const pisca = piscar && ciclo < 4 ? [0.5, 1, 1, 0.5][ciclo] : 0;
  const trem = tremor ?? (pose === 'digitando' ? 7 : 0);
  const [sOut, sIn] = SOB[expr];
  const vb = soCabeca ? '110 40 380 430' : '0 0 600 820';
  const altura = soCabeca ? (largura * 430) / 380 : (largura * 820) / 600;
  const ombroE: Pt = [182, 490 + ombroY];
  const ombroD: Pt = [418, 490 + ombroY];
  return (
    <svg viewBox={vb} width={largura} height={altura} style={{overflow: 'visible', ...style}}>
      <g transform={`translate(0 ${-pulo})`}>
                {!soCabeca ? (
          <g transform={`translate(0 ${respira * 0.4})`}>
            {/* tronco: jaqueta aberta + camiseta */}
            <path d={`M 200 ${452 + ombroY} C 160 ${462 + ombroY} 140 490 134 545 L 118 830 L 482 830 L 466 545 C 460 490 440 ${462 + ombroY} 400 ${452 + ombroY} Z`} fill={PESSOA.jaqueta} stroke={o} strokeWidth={7} strokeLinejoin="round" />
            <path d="M 258 455 L 342 455 L 326 830 L 274 830 Z" fill={PESSOA.camiseta} />
            <path d="M 258 455 L 274 830 M 342 455 L 326 830" stroke={o} strokeWidth={6} />
            <path d="M 214 438 C 232 486 368 486 386 438 C 360 418 240 418 214 438 Z" fill={PESSOA.jaquetaSombra} stroke={o} strokeWidth={6} />
            
            {cracha ? (
              <g transform={`translate(300 ${640 + Math.sin(f / 10) * 3}) rotate(${Math.sin(f / 12) * 3})`}>
                <path d="M -40 -150 L -14 -40 M 40 -150 L 14 -40" stroke={C.destaque} strokeWidth={6} />
                <rect x={-92} y={-44} width={184} height={92} rx={14} fill="#F1F1F1" stroke={o} strokeWidth={6} />
                <rect x={-92} y={-44} width={184} height={24} rx={10} fill={C.fundo} />
                <text x={0} y={28} textAnchor="middle" fontFamily={F.sans} fontWeight={900} fontSize={cracha.length > 7 ? 26 : 36} fill={C.fundo}>
                  {cracha}
                </text>
              </g>
            ) : null}
          </g>
        ) : null}
        {/* pescoço */}
        <rect x={268} y={392} width={64} height={62} fill={PESSOA.peleSombra} stroke={o} strokeWidth={6} />
        {/* cabeça */}
        <g transform={`rotate(${inclinar + Math.sin(f / 14) * 1.5} 300 430)`}>
          <ellipse cx={154} cy={300} rx={26} ry={32} fill={PESSOA.pele} stroke={o} strokeWidth={6} />
          <ellipse cx={446} cy={300} rx={26} ry={32} fill={PESSOA.pele} stroke={o} strokeWidth={6} />
          <path d="M 152 250 C 150 150 220 108 300 108 C 380 108 450 150 448 250 C 446 350 400 420 300 422 C 200 420 154 350 152 250 Z" fill={PESSOA.pele} stroke={o} strokeWidth={7} />
          {/* bochechas + sardas (traço-assinatura) */}
          <ellipse cx={208} cy={346} rx={28} ry={16} fill={PESSOA.bochecha} />
          <ellipse cx={392} cy={346} rx={28} ry={16} fill={PESSOA.bochecha} />
          
          <Olho cx={245} lado={-1} e={expr} olhar={olhar} pisca={pisca} f={f} />
          <Olho cx={355} lado={1} e={expr} olhar={olhar} pisca={pisca} f={f} />
          {/* sobrancelhas */}
          <path d={`M 206 ${sOut} Q 240 ${(sOut + sIn) / 2 - 8} 276 ${sIn}`} stroke={PESSOA.cabelo} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d={`M 394 ${sOut} Q 360 ${(sOut + sIn) / 2 - 8} 324 ${sIn}`} stroke={PESSOA.cabelo} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M 291 326 Q 300 336 309 326" stroke={o} strokeWidth={6} fill="none" strokeLinecap="round" />
                    <Boca e={expr} f={f} />
          {/* cabelo curto simples (troque pelo penteado do seu personagem) */}
          <path
            d="M 150 262 C 140 150 210 96 300 96 C 390 96 460 150 450 262 C 440 220 420 196 396 186 C 360 206 300 200 262 176 C 236 196 196 206 172 214 C 162 230 156 246 150 262 Z"
            fill={PESSOA.cabelo}
            stroke={PESSOA.contorno}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 230 128 Q 270 112 312 118" stroke={PESSOA.cabeloLuz} strokeWidth={9} fill="none" strokeLinecap="round" />
          {oculos ? (
            <g>
              <path d="M 196 262 L 294 262 L 286 316 Q 246 334 206 312 Z M 306 262 L 404 262 L 394 312 Q 354 334 314 316 Z" fill="#05070D" stroke={o} strokeWidth={6} strokeLinejoin="round" />
              <path d="M 294 270 L 306 270" stroke={o} strokeWidth={8} />
              <path d={`M ${214 + ((f * 6) % 160)} 268 l 18 0 l -26 40 l -18 0 Z`} fill={C.destaque} opacity={0.55} />
            </g>
          ) : null}
          {suor ? (
            <g transform={`translate(0 ${(f * 3) % 40})`} opacity={1 - ((f * 3) % 40) / 40}>
              <path d="M 438 196 C 426 222 426 236 438 240 C 450 236 450 222 438 196 Z" fill={PESSOA.lagrima} stroke={o} strokeWidth={4} />
            </g>
          ) : null}
          {expr === 'chorando' ? (
            <g>
              <path d={`M 222 336 Q ${214 + Math.sin(f) * 4} 380 ${218 + Math.sin(f * 1.3) * 5} ${420 + ((f * 4) % 30)}`} stroke={PESSOA.lagrima} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />
              <path d={`M 378 336 Q ${386 - Math.sin(f) * 4} 380 ${382 - Math.sin(f * 1.3) * 5} ${420 + ((f * 4 + 15) % 30)}`} stroke={PESSOA.lagrima} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />
            </g>
          ) : null}
        </g>
        {!soCabeca ? (
          <>
            <Arm ombro={ombroE} b={braco(a.e, b.e)} lado={-1} f={f} tremor={trem} />
            <Arm ombro={ombroD} b={braco(a.d, b.d)} lado={1} f={f} tremor={trem} />
          </>
        ) : null}
      </g>
    </svg>
  );
};
