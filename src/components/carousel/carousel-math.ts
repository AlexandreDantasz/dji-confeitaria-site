/** Matemática do carrossel infinito — funções puras (tests/carousel-math.test.ts). */

export const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Deslocamento contínuo do slide i em relação à posição atual, no intervalo [-n/2, n/2). */
export function wrapOffset(i: number, pos: number, n: number): number {
  return mod(i - pos + n / 2, n) - n / 2;
}

export interface SlideVisual {
  x: number;       // múltiplos de "spacing"
  scale: number;
  opacity: number;
  focus: number;   // 1 = centro, 0 = lateral
  z: number;
}

/**
 * Visual do slide por deslocamento. Slides além de ±1 desaparecem gradualmente até ±1.5,
 * de modo que a troca de lado do loop infinito acontece invisível (sem saltos).
 */
export function slideVisual(offset: number, sideScale: number): SlideVisual {
  const a = Math.abs(offset);
  const t = Math.min(a, 1);
  return {
    x: offset,
    scale: 1 - (1 - sideScale) * t,
    opacity: a <= 1 ? 1 : Math.max(0, Math.min(1, (1.5 - a) * 2)),
    focus: 1 - t,
    z: Math.round(100 - a * 10),
  };
}

/**
 * Alvo do snap após soltar: projeta a inércia (velocidade em slides/s) mas limita a
 * um slide por gesto — inércia controlada, o usuário nunca "perde" o produto de vista.
 */
export function snapTarget(pos: number, velocity: number, startPos: number): number {
  const projected = pos + velocity * 0.2;
  const base = Math.round(startPos);
  return Math.max(base - 1, Math.min(base + 1, Math.round(projected)));
}

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** Curva da troca automática: arranca e pousa devagar — o movimento "desliza" em vez de saltar. */
export const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
