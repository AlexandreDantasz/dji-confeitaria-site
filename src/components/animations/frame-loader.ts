/**
 * Carregador de sequências WebP: progressivo (grosso → fino), concorrência limitada,
 * cancelável (AbortController), com liberação explícita de memória (ImageBitmap.close).
 */
import type { FrameSequenceConfig } from '../../types/product';

export function frameRange(cfg: FrameSequenceConfig): { start: number; end: number; count: number } {
  if (!cfg.frameCount || cfg.frameCount <= 0) return { start: cfg.startFrame, end: cfg.startFrame - 1, count: 0 };
  const start = Math.max(1, cfg.startFrame);
  const maxEnd = start + cfg.frameCount - 1;
  const end = Math.min(cfg.endFrame ?? maxEnd, maxEnd);
  return { start, end, count: Math.max(0, end - start + 1) };
}

/** Caminhos relativos dos frames. Lista vazia quando os frames ainda não foram fornecidos (nenhuma requisição). */
export function frameUrls(cfg: FrameSequenceConfig, resolve: (p: string) => string = (p) => p): string[] {
  const { start, count } = frameRange(cfg);
  const base = cfg.basePath.replace(/\/+$/, '');
  return Array.from({ length: count }, (_, i) =>
    resolve(`${base}/${cfg.prefix}${String(start + i).padStart(cfg.padLength, '0')}.${cfg.extension}`),
  );
}

/**
 * Ordem de carregamento progressiva: primeiro frame, depois a cada 8, 4, 2, 1.
 * Assim a animação pode começar "grossa" e ganhar fluidez sem esperar tudo.
 */
export function priorityOrder(n: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  for (const step of [Math.max(1, 2 ** Math.floor(Math.log2(Math.max(1, n / 2)))), 8, 4, 2, 1]) {
    for (let i = 0; i < n; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  return order;
}

export interface DeviceSignals {
  reducedMotion: boolean;
  saveData?: boolean;
  effectiveType?: string;
  deviceMemory?: number;
}

/** Decide se a experiência imersiva (nível 3) deve ser desligada. */
export function shouldUseStaticFallback(s: DeviceSignals): boolean {
  if (s.reducedMotion || s.saveData) return true;
  if (s.effectiveType && ['slow-2g', '2g'].includes(s.effectiveType)) return true;
  if (typeof s.deviceMemory === 'number' && s.deviceMemory > 0 && s.deviceMemory < 2) return true;
  return false;
}

export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  return {
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData,
    effectiveType: nav.connection?.effectiveType,
    deviceMemory: nav.deviceMemory,
  };
}

export type Frame = ImageBitmap | HTMLImageElement;

/** Dimensões dos arquivos de frame, lidas de `recommendedResolution` ("1920x1068"). */
export function sourceSize(cfg: FrameSequenceConfig): { w: number; h: number } | null {
  const m = cfg.recommendedResolution?.match(/^(\d+)x(\d+)$/);
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
}

/** Sequencial: 1, 2, 3… (narrativas 'once', permite começar a tocar cedo). */
export function sequentialOrder(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i);
}

export interface LoaderOptions {
  concurrency?: number;
  /** 'progressive' (grosso→fino, bom para loops) ou 'sequential' (bom para 'once') */
  order?: 'progressive' | 'sequential';
  /** decodifica já reduzido a esta largura (economiza memória em telas menores) */
  decodeWidth?: number;
  onProgress?: (loaded: number, failed: number, total: number) => void;
}

export class FrameLoader {
  readonly frames: (Frame | null)[];
  private queue: number[];
  private active = 0;
  private loaded = 0;
  private failed = 0;
  private controller = new AbortController();
  private disposed = false;

  constructor(private urls: string[], private opts: LoaderOptions = {}) {
    this.frames = new Array(urls.length).fill(null);
    this.queue = opts.order === 'sequential' ? sequentialOrder(urls.length) : priorityOrder(urls.length);
  }

  start() {
    const max = this.opts.concurrency ?? 4;
    while (this.active < max && this.queue.length && !this.disposed) this.next();
  }

  private next() {
    const i = this.queue.shift();
    if (i === undefined) return;
    this.active++;
    this.fetchFrame(this.urls[i])
      .then((f) => {
        if (this.disposed) return closeFrame(f);
        this.frames[i] = f;
        this.loaded++;
      })
      .catch(() => {
        if (!this.disposed) this.failed++;
      })
      .finally(() => {
        this.active--;
        if (this.disposed) return;
        this.opts.onProgress?.(this.loaded, this.failed, this.urls.length);
        this.start();
      });
  }

  private async fetchFrame(url: string): Promise<Frame> {
    if (typeof createImageBitmap === 'function') {
      const res = await fetch(url, { signal: this.controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const w = this.opts.decodeWidth;
      return w ? createImageBitmap(blob, { resizeWidth: w, resizeQuality: 'high' }) : createImageBitmap(blob);
    }
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  }

  /** Cancela downloads pendentes e libera a memória decodificada. */
  dispose() {
    this.disposed = true;
    this.controller.abort();
    this.queue = [];
    this.frames.forEach((f, i) => {
      if (f) closeFrame(f);
      this.frames[i] = null;
    });
  }
}

function closeFrame(f: Frame) {
  if ('close' in f && typeof f.close === 'function') f.close();
}

/**
 * Prefetch na intenção (mouse sobre / toque / foco em "Pedir agora"), somente com rede favorável:
 * poster + primeiros quadros entram no cache HTTP antes do clique.
 */
const prefetched = new Set<string>();
export function prefetchFirstFrame(cfg: FrameSequenceConfig | null, resolve: (p: string) => string, count = 6) {
  if (!cfg) return;
  const signals = readDeviceSignals();
  if (shouldUseStaticFallback(signals) || signals.effectiveType === '3g') return;
  const list = [...(cfg.poster ? [resolve(cfg.poster)] : []), ...frameUrls(cfg, resolve).slice(0, count)];
  for (const href of list) {
    if (prefetched.has(href)) continue;
    prefetched.add(href);
    fetch(href, { priority: 'low' } as RequestInit).catch(() => prefetched.delete(href));
  }
}
