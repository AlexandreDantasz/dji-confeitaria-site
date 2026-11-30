import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { useStore } from '../../hooks/useStore';
import { prefersReducedMotion } from '../../hooks/a11y';
import { ProductService } from '../../services/product-service';
import { easeInOutQuart, easeOutCubic, mod, slideVisual, snapTarget, wrapOffset } from './carousel-math';
import { ProductSlide } from './ProductSlide';
import { Icon } from '../ui/Icon';

const DRAG_THRESHOLD = 6; // px antes de considerar arrasto (preserva cliques)
const SNAP_MS = 520;
/** Tempo de cada produto na troca automática (a barrinha do ponto ativo mostra o andamento). */
const AUTOPLAY_MS = 5200;
/** Duração da troca automática: mais lenta e simétrica que a resposta a um gesto. */
const AUTOPLAY_GLIDE_MS = 1150;

export function HeroCarousel() {
  const real = ProductService.featured();
  const R = real.length;
  // Com 2 produtos o loop infinito cruzaria os slides; duplicamos a lista (A,B,A,B) só na renderização.
  const products = R === 2 ? [...real, ...real] : real;
  const n = products.length;
  const { openProduct, setOpenProduct } = useStore();

  const [active, setActive] = useState(0);
  const pos = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const layout = useRef({ spacing: 300, sideScale: 0.78 });
  const anim = useRef(0);
  const drag = useRef<{ id: number; x0: number; pos0: number; moved: boolean; samples: { t: number; p: number }[] } | null>(null);
  const suppressClick = useRef(false);

  // ---------------------------------------------------------------- render loop (DOM direto, sem re-render por frame)
  const paint = useCallback(() => {
    const { spacing, sideScale } = layout.current;
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      const v = slideVisual(wrapOffset(i, pos.current, n), sideScale);
      el.style.transform = `translate3d(${(v.x * spacing).toFixed(2)}px,0,0) scale(${v.scale.toFixed(4)})`;
      el.style.opacity = String(v.opacity);
      el.style.zIndex = String(v.z);
      el.style.setProperty('--focus', v.focus.toFixed(3));
      // deslocamento com sinal (−1 esquerda … 1 direita): alimenta o parallax interno da foto e do nome
      const off = Math.max(-1.5, Math.min(1.5, v.x));
      el.style.setProperty('--offset', off.toFixed(4));
      el.style.setProperty('--offset-abs', Math.abs(off).toFixed(4));
      el.dataset.side = v.x < -0.5 ? 'left' : v.x > 0.5 ? 'right' : 'center';
    });
    const idx = mod(Math.round(pos.current), n);
    setActive((a) => (a === idx ? a : idx));
  }, [n]);

  const measure = useCallback(() => {
    const first = slideRefs.current[0];
    if (!first) return;
    const w = first.offsetWidth;
    const sideScale = window.matchMedia('(min-width: 768px)').matches ? 0.8 : 0.74;
    const gap = Math.max(12, window.innerWidth * 0.02);
    layout.current = { spacing: w / 2 + (w * sideScale) / 2 + gap, sideScale };
    paint();
  }, [paint]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measure]);

  const animateTo = useCallback(
    (target: number, glide?: { ms: number; ease: (t: number) => number }) => {
      cancelAnimationFrame(anim.current);
      const from = pos.current;
      if (prefersReducedMotion() || from === target) {
        pos.current = target;
        paint();
        return;
      }
      const t0 = performance.now();
      const dur = glide?.ms ?? Math.min(SNAP_MS, 260 + Math.abs(target - from) * 260);
      const ease = glide?.ease ?? easeOutCubic;
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        pos.current = from + (target - from) * ease(t);
        paint();
        if (t < 1) anim.current = requestAnimationFrame(step);
      };
      anim.current = requestAnimationFrame(step);
    },
    [paint],
  );

  const go = useCallback((delta: number) => animateTo(Math.round(pos.current) + delta), [animateTo]);
  /** Vai até um slide virtual pelo caminho mais curto do loop. */
  const goTo = useCallback(
    (index: number) => {
      const cur = Math.round(pos.current);
      const d = wrapOffset(index, cur, n);
      animateTo(cur + Math.round(d));
    },
    [animateTo, n],
  );
  /** Vai até um produto real (escolhe a cópia virtual mais próxima). */
  const goToReal = useCallback(
    (realIndex: number) => {
      const cur = Math.round(pos.current);
      let best = realIndex;
      for (let j = realIndex; j < n; j += R) {
        if (Math.abs(wrapOffset(j, cur, n)) < Math.abs(wrapOffset(best, cur, n))) best = j;
      }
      goTo(best);
    },
    [goTo, n, R],
  );

  // ---------------------------------------------------------------- pointer (swipe/drag)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || openProduct) return;
    cancelAnimationFrame(anim.current);
    drag.current = { id: e.pointerId, x0: e.clientX, pos0: pos.current, moved: false, samples: [{ t: e.timeStamp, p: pos.current }] };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      trackRef.current?.setPointerCapture(e.pointerId);
      trackRef.current?.classList.add('is-dragging');
    }
    pos.current = d.pos0 - dx / layout.current.spacing;
    d.samples.push({ t: e.timeStamp, p: pos.current });
    if (d.samples.length > 6) d.samples.shift();
    paint();
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    trackRef.current?.classList.remove('is-dragging');
    if (!d.moved) return;
    suppressClick.current = true;
    const a = d.samples[0];
    const b = d.samples[d.samples.length - 1];
    const dt = Math.max(1, b.t - a.t) / 1000;
    const velocity = (b.p - a.p) / dt;
    animateTo(snapTarget(pos.current, velocity, d.pos0));
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      e.stopPropagation();
      e.preventDefault();
    }
  };

  // ---------------------------------------------------------------- troca automática
  // O relógio é a animação CSS da barrinha do ponto ativo: pausar a animação pausa a troca (hover, foco,
  // arrasto, fora da tela, produto aberto ou botão de pausa) e o tempo retoma de onde parou.
  const [reducedMotion] = useState(prefersReducedMotion);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [inView, setInView] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const autoplay = R > 1 && !reducedMotion && !userPaused;
  const holding = hovered || focusWithin || !inView || !!openProduct;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onAutoplayTick = (e: React.AnimationEvent) => {
    if (e.animationName !== 'dot-progress' || !autoplay) return;
    animateTo(Math.round(pos.current) + 1, { ms: AUTOPLAY_GLIDE_MS, ease: easeInOutQuart });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (openProduct) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToReal(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToReal(R - 1);
    }
  };

  // Trackpad horizontal (wheel deltaX) — gesto nativo em notebooks
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    let acc = 0;
    let timer = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      acc += e.deltaX;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => (acc = 0), 180);
      if (Math.abs(acc) > 60) {
        go(acc > 0 ? 1 : -1);
        acc = 0;
        window.clearTimeout(timer);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [go]);

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const activeProduct = products[active];
  const realActive = R ? active % R : 0;
  const expandedHere = openProduct && slideRefs.current.some((s) => s && s.contains(openProduct.origin.container));

  if (!n) return null;

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`hero ${expandedHere ? 'is-expanded' : ''} ${autoplay ? 'is-autoplay' : ''} ${holding ? 'is-holding' : ''}`}
      aria-roledescription="carrossel"
      aria-label="Produtos em destaque"
      style={{ '--tint': activeProduct.palette.bg, '--tint-deep': activeProduct.palette.bgDeep, '--autoplay-ms': `${AUTOPLAY_MS}ms` } as React.CSSProperties}
      onKeyDown={onKeyDown}
      onFocus={() => setFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false);
      }}
    >
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__tint" />
        <svg className="hero__arc" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <path d="M0 160 Q500 760 1000 160 L1000 600 L0 600 Z" />
        </svg>
      </div>

      <h1 className="hero__tagline">{siteConfig.tagline}</h1>

      <div
        ref={trackRef}
        className="hero__track"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {products.map((p, i) => (
          <ProductSlide
            key={`${p.id}-${i}`}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            product={p}
            index={i % R}
            eager={i === 0}
            total={R}
            isActive={i === active}
            isOpen={!!openProduct && i === active && openProduct.product.id === p.id && !!expandedHere}
            onSelect={() => goTo(i)}
            onOrder={(origin) => setOpenProduct({ product: p, origin })}
          />
        ))}
      </div>

      {R > 1 && <div className="hero__controls">
        <button type="button" className="round-btn" onClick={() => go(-1)} aria-label="Produto anterior">
          <Icon name="arrow-left" />
        </button>
        <div className="dots" role="group" aria-label="Escolher produto" onAnimationEnd={onAutoplayTick}>
          {real.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="dot"
              aria-label={`Mostrar ${p.name}`}
              aria-current={i === realActive ? 'true' : undefined}
              onClick={() => goToReal(i)}
            />
          ))}
        </div>
        <button type="button" className="round-btn" onClick={() => go(1)} aria-label="Próximo produto">
          <Icon name="arrow-right" />
        </button>
        {!reducedMotion && (
          <button
            type="button"
            className="round-btn round-btn--quiet"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? 'Retomar troca automática dos produtos' : 'Pausar troca automática dos produtos'}
          >
            <Icon name={userPaused ? 'play' : 'pause'} size={18} />
          </button>
        )}
      </div>}

      {/* girando sozinho, o anúncio fica desligado (padrão ARIA de carrossel); com foco ou pausa volta a anunciar */}
      <p className="sr-only" aria-live={autoplay && !holding ? 'off' : 'polite'}>
        {`Produto ${realActive + 1} de ${R}: ${activeProduct.name}`}
      </p>
    </section>
  );
}
