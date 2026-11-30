import { describe, expect, it } from 'vitest';
import { easeInOutQuart, slideVisual, snapTarget, wrapOffset } from '../src/components/carousel/carousel-math';
import { frameUrls, priorityOrder, shouldUseStaticFallback } from '../src/components/animations/frame-loader';
import type { FrameSequenceConfig } from '../src/types/product';

describe('carousel-math', () => {
  it('loop infinito: offsets sempre em [-n/2, n/2)', () => {
    for (let pos = -5; pos <= 5; pos += 0.25) {
      for (let i = 0; i < 3; i++) {
        const o = wrapOffset(i, pos, 3);
        expect(o).toBeGreaterThanOrEqual(-1.5);
        expect(o).toBeLessThan(1.5);
      }
    }
  });
  it('slide ativo no centro e vizinhos nas laterais', () => {
    expect(wrapOffset(0, 0, 3)).toBe(0);
    expect(wrapOffset(1, 0, 3)).toBe(1);
    expect(wrapOffset(2, 0, 3)).toBe(-1);
    expect(wrapOffset(0, 3, 3)).toBe(0);
  });
  it('troca de lado ocorre com opacidade zero (sem salto visível)', () => {
    expect(slideVisual(1.5, 0.8).opacity).toBe(0);
    expect(slideVisual(-1.5, 0.8).opacity).toBe(0);
    expect(slideVisual(1, 0.8).opacity).toBe(1);
    expect(slideVisual(0, 0.8).scale).toBe(1);
    expect(slideVisual(1, 0.8).scale).toBeCloseTo(0.8);
  });
  it('inércia controlada: no máximo um slide por gesto', () => {
    expect(snapTarget(0.2, 0, 0)).toBe(0);
    expect(snapTarget(0.3, 5, 0)).toBe(1);
    expect(snapTarget(0.3, 50, 0)).toBe(1);
    expect(snapTarget(-0.3, -50, 0)).toBe(-1);
  });
});

const cfg = (frameCount: number, extra: Partial<FrameSequenceConfig> = {}): FrameSequenceConfig => ({
  basePath: 'assets/animations/produto-01/', prefix: 'frame_', extension: 'webp', padLength: 4,
  frameCount, startFrame: 1, fps: 24, mode: 'loop', loop: true, poster: null, ...extra,
});

describe('carousel-math: troca automática', () => {
  it('easeInOutQuart é simétrica e começa/termina parada', () => {
    expect(easeInOutQuart(0)).toBe(0);
    expect(easeInOutQuart(1)).toBe(1);
    expect(easeInOutQuart(0.5)).toBeCloseTo(0.5);
    expect(easeInOutQuart(0.1)).toBeLessThan(0.01);
    expect(1 - easeInOutQuart(0.9)).toBeLessThan(0.01);
  });
});

describe('frame-sequence', () => {
  it('sem frames configurados => nenhuma URL (nenhuma requisição a assets ausentes)', () => {
    expect(frameUrls(cfg(0))).toEqual([]);
  });
  it('gera nomes padronizados com quantidade variável', () => {
    expect(frameUrls(cfg(3))).toEqual([
      'assets/animations/produto-01/frame_0001.webp',
      'assets/animations/produto-01/frame_0002.webp',
      'assets/animations/produto-01/frame_0003.webp',
    ]);
    expect(frameUrls(cfg(48))).toHaveLength(48);
  });
  it('respeita frame inicial/final', () => {
    const u = frameUrls(cfg(10, { startFrame: 3, endFrame: 5 }));
    expect(u.map((x) => x.slice(-9))).toEqual(['0003.webp', '0004.webp', '0005.webp']);
  });
  it('ordem progressiva cobre todos os frames uma vez, começando pelo primeiro', () => {
    for (const n of [1, 7, 24, 48, 61]) {
      const o = priorityOrder(n);
      expect(o[0]).toBe(0);
      expect(new Set(o).size).toBe(n);
      expect(o).toHaveLength(n);
    }
  });
  it('desliga animação para movimento reduzido, economia de dados e redes lentas', () => {
    expect(shouldUseStaticFallback({ reducedMotion: true })).toBe(true);
    expect(shouldUseStaticFallback({ reducedMotion: false, saveData: true })).toBe(true);
    expect(shouldUseStaticFallback({ reducedMotion: false, effectiveType: '2g' })).toBe(true);
    expect(shouldUseStaticFallback({ reducedMotion: false, effectiveType: '4g', deviceMemory: 8 })).toBe(false);
  });
});

import { sequentialOrder, sourceSize } from '../src/components/animations/frame-loader';

describe('frame-sequence: modo once', () => {
  it('ordem sequencial para narrativas', () => {
    expect(sequentialOrder(4)).toEqual([0, 1, 2, 3]);
  });
  it('lê dimensões dos arquivos de recommendedResolution', () => {
    expect(sourceSize(cfg(1, { recommendedResolution: '1920x1068' }))).toEqual({ w: 1920, h: 1068 });
    expect(sourceSize(cfg(1))).toBeNull();
  });
});
