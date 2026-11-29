import { useEffect, useRef, useState } from 'react';
import type { FrameSequenceConfig } from '../../types/product';
import { assetUrl } from '../../services/product-service';
import { FrameLoader, frameRange, frameUrls, readDeviceSignals, shouldUseStaticFallback, sourceSize, type Frame } from './frame-loader';

interface Props {
  config: FrameSequenceConfig | null;
  /** imagem estática (poster ou principal) — sempre renderizada primeiro (nível 1) */
  poster: string;
  alt: string;
  width: number;
  height: number;
  /** começa a baixar/decodificar (ex.: no clique, durante a animação de abertura) */
  preload?: boolean;
  /** reproduz (ex.: após a expansão terminar) */
  active: boolean;
  className?: string;
  imgRef?: React.Ref<HTMLImageElement>;
  /** 'cover' preenche o container inteiro (vídeos com fundo); 'contain' mostra o produto recortado inteiro. */
  fit?: 'contain' | 'cover';
  focus?: { x: number; y: number };
}

type Status = 'static' | 'loading' | 'playing' | 'error';

/** Loop/pingpong: inicia com esta fração decodificada (o resto entra durante a reprodução). */
const START_THRESHOLD = 0.5;
/** 'once': inicia quando esta fração inicial CONTÍNUA estiver pronta; se faltar quadro, segura no último em vez de pular. */
const ONCE_BUFFER = 0.3;
/** Acima desta taxa de falhas a animação é abandonada e fica a imagem estática. */
const MAX_FAIL_RATIO = 0.25;
/** Limite de densidade de pixels do canvas (qualidade x memória). */
const MAX_DPR = 2;

export function ProductFrameSequence({
  config,
  poster,
  alt,
  width,
  height,
  preload = false,
  active,
  className,
  imgRef,
  fit = 'contain',
  focus = { x: 0.5, y: 0.5 },
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<Status>('static');
  const [progress, setProgress] = useState(0);
  const activeRef = useRef(active);
  const playRef = useRef<() => void>(() => {});

  const hasFrames = !!config && frameRange(config).count > 0;
  const shouldLoad = preload || active;

  // ---------------------------------------------------------------- carregamento + motor (montado uma vez por produto)
  useEffect(() => {
    if (!shouldLoad || !hasFrames || !config) return;
    if (shouldUseStaticFallback(readDeviceSignals())) return; // nível 1/2: só imagem

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return;

    // ---- canvas sizing
    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(canvas.offsetWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.offsetHeight * dpr));
      ctx.imageSmoothingQuality = 'high';
      lastDrawn = -1;
    };

    // Largura de decodificação: só o necessário para a tela (memória), nunca acima do arquivo.
    // offsetWidth/Height = tamanho de layout, imune às transformações da animação de abertura.
    const dpr0 = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const src = sourceSize(config);
    let decodeWidth: number | undefined;
    if (src && canvas.offsetWidth && canvas.offsetHeight) {
      const aspect = src.w / src.h;
      const needW = canvas.offsetWidth * dpr0;
      const needH = canvas.offsetHeight * dpr0;
      const needed = fit === 'cover' ? Math.max(needW, needH * aspect) : Math.min(needW, needH * aspect);
      decodeWidth = Math.min(src.w, Math.ceil(needed));
    }

    const urls = frameUrls(config, assetUrl);
    const total = urls.length;
    const once = config.mode === 'once';
    let raf = 0;
    let started = false;
    let paused = document.hidden;
    let visible = true;
    let last = 0;
    let elapsed = 0;
    let lastDrawn = -1;

    const contiguous = () => {
      let n = 0;
      while (n < total && loader.frames[n]) n++;
      return n;
    };

    const loader = new FrameLoader(urls, {
      concurrency: 6,
      order: once ? 'sequential' : 'progressive',
      decodeWidth,
      onProgress: (loaded, failed) => {
        setProgress(Math.round((loaded / total) * 100));
        if (failed / total > MAX_FAIL_RATIO) {
          setStatus('error');
          stop();
          loader.dispose();
          return;
        }
        const ready = once ? contiguous() / total >= Math.min(1, ONCE_BUFFER) || loaded + failed === total : (loaded + failed) / total >= START_THRESHOLD;
        if (!started && ready && loader.frames[0]) {
          started = true;
          tryPlay();
        }
      },
    });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const draw = (f: Frame) => {
      const fw = 'naturalWidth' in f ? f.naturalWidth : f.width;
      const fh = 'naturalHeight' in f ? f.naturalHeight : f.height;
      const s = (fit === 'cover' ? Math.max : Math.min)(canvas.width / fw, canvas.height / fh);
      const dw = fw * s;
      const dh = fh * s;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(f, (canvas.width - dw) * focus.x, (canvas.height - dh) * focus.y, dw, dh);
    };

    const frameAt = (t: number): number => {
      const n = Math.floor(t * config.fps);
      switch (config.mode) {
        case 'once':
          return Math.min(n, total - 1);
        case 'pingpong': {
          const period = Math.max(1, total * 2 - 2);
          const p = n % period;
          return p < total ? p : period - p;
        }
        default:
          return config.loop ? n % total : Math.min(n, total - 1);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (paused || !visible) return;
      elapsed += last ? (now - last) / 1000 : 0;
      last = now;
      let i = frameAt(elapsed);
      if (once && !loader.frames[i]) {
        // segura no último quadro contínuo disponível — a narrativa nunca pula
        i = Math.max(0, contiguous() - 1);
        elapsed = i / config.fps;
      } else {
        while (i > 0 && !loader.frames[i]) i--;
      }
      const f = loader.frames[i];
      if (f && i !== lastDrawn) {
        draw(f);
        lastDrawn = i;
      }
      const finished = (once || !config.loop) && config.mode !== 'pingpong' && i >= total - 1;
      if (!finished) raf = requestAnimationFrame(tick);
    };

    function tryPlay() {
      if (!started || !activeRef.current) return;
      setStatus('playing');
      if (!raf && !paused && visible) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    playRef.current = tryPlay;

    const onVisibility = () => {
      paused = document.hidden;
      if (paused) stop();
      else tryPlay();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) tryPlay();
      else stop();
    });
    io.observe(canvas);

    setStatus('loading');
    loader.start();

    return () => {
      stop();
      playRef.current = () => {};
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      loader.dispose();
      setStatus('static');
      setProgress(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldLoad, hasFrames, config, fit]);

  // ---------------------------------------------------------------- reprodução
  useEffect(() => {
    activeRef.current = active;
    if (active) playRef.current();
  }, [active]);

  return (
    <div
      className={`frame-seq frame-seq--${fit} ${className ?? ''}`}
      data-status={status}
      style={fit === 'contain' ? { aspectRatio: `${width} / ${height}` } : ({ '--focus-pos': `${focus.x * 100}% ${focus.y * 100}%` } as React.CSSProperties)}
    >
      <img
        ref={imgRef}
        className="frame-seq__poster"
        src={poster}
        alt={alt}
        width={width}
        height={height}
        decoding="async"
        fetchPriority="high"
        draggable={false}
        onError={(e) => {
          const img = e.currentTarget;
          const fb = assetUrl('assets/brand/fallback-product.svg');
          if (!img.src.endsWith('fallback-product.svg')) img.src = fb; // uma única troca: sem loop de requisições
        }}
      />
      {hasFrames && <canvas ref={canvasRef} className="frame-seq__canvas" aria-hidden="true" />}
      {status === 'loading' && active && (
        <span className="frame-seq__progress" role="status" aria-live="polite">
          <span className="sr-only">Carregando animação do produto: {progress}%</span>
          <span className="frame-seq__bar" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
