import {Easing, interpolate} from 'remotion';
import marca from '../marca.json';

/**
 * Identidade da marca: lida de src/marca.json (gerado pela skill criar-estudio a partir do QUESTIONARIO.md).
 * Tokens semânticos: fundo/fundo2/fundo3 (superfícies), escuro (contornos e o fundo mais profundo),
 * destaque (a cor de ênfase), texto/muted/faint (hierarquia de texto) e line (divisórias).
 */
export const MARCA = marca;
export const C = {...marca.cores} as const;

export const F = {
  sans: `"${marca.fontes.titulo}", "Segoe UI", system-ui, sans-serif`,
  mono: `"${marca.fontes.mono}", Consolas, monospace`,
} as const;

export const W = marca.formato.largura;
export const H = marca.formato.altura;
export const FPS = marca.formato.fps;

/**
 * Áreas de segurança da plataforma (UI do app sobre o vídeo). Padrão: Reels do Instagram.
 * Texto importante SEMPRE dentro de x ∈ [left, W-right] e y ∈ [top, H-bottom].
 */
export const SAFE = marca.areaSegura;

/** A capa aparece recortada no grid do perfil: manter o essencial em y ∈ [top, bottom]. */
export const GRID_CROP = marca.recorteCapa;

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // entrada elegante
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // movimentos de câmera
  snap: Easing.bezier(0.2, 0.9, 0.1, 1), // UI/estalos
  in: Easing.bezier(0.7, 0, 0.84, 0), // saídas
} as const;

/** Progresso 0→1 entre `start` e `start+dur` (frames), com easing e clamp. */
export const prog = (frame: number, start: number, dur: number, easing: (t: number) => number = ease.out) =>
  interpolate(frame, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Cor hex (#RGB ou #RRGGBB) com transparência: comAlfa(C.destaque, 0.2) → "rgba(r,g,b,0.2)". */
export const comAlfa = (hex: string, a: number) => {
  if (!hex.startsWith('#')) return hex;
  const h = hex.slice(1);
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
