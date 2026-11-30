import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion, restoreFocus, useModal } from '../../hooks/a11y';
import { useStore, type OpenProductState } from '../../hooks/useStore';
import { assetUrl } from '../../services/product-service';
import { ProductFrameSequence } from '../animations/ProductFrameSequence';
import { Icon } from '../ui/Icon';
import { ProductDetails } from './ProductDetails';
import { playCurtain } from '../ui/curtain';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

interface Props {
  state: OpenProductState;
  /** solicita o fechamento (o App decide se passa pelo histórico) */
  onRequestClose: () => void;
  /** incrementado pelo App quando o fechamento deve animar */
  closing: boolean;
  onClosed: () => void;
}

function expandDuration() {
  if (prefersReducedMotion()) return 0;
  return window.innerWidth < 768 ? 720 : 900;
}

/** Retângulo → clip-path inset relativo à viewport. */
function insetFrom(r: DOMRect, radius: string) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px round ${radius})`;
}

function originUsable(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
}

export function ExpandedProductView({ state, onRequestClose, closing, onClosed }: Props) {
  const { product, origin } = state;
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const cover = !!product.media.hasBackground;
  const targetImg = useRef<HTMLImageElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<'opening' | 'open' | 'closing'>('opening');
  const running = useRef<Animation[]>([]);
  const { count, setDrawerOpen } = useStore();
  // barra do topo ganha fundo quando o texto passa por baixo dela (celular: o visual rola junto)
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = scrollRef.current;
    const vis = visualRef.current;
    if (!el || !vis) return;
    const onScroll = () => setScrolled(el.scrollTop > vis.offsetHeight - 72);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useModal(rootRef, true, onRequestClose);

  const stopAll = () => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
  };

  /**
   * Modo cover: a área visual (vídeo em tela cheia) nasce do retângulo do painel de origem
   * e se expande junto com o fundo — o painel "vira" o vídeo.
   */
  const revealVisual = useCallback((reverse: boolean, dur: number, from: DOMRect, radius: string) => {
    const v = visualRef.current;
    if (!v) return null;
    const b = v.getBoundingClientRect();
    const start = `inset(${Math.max(0, from.top - b.top)}px ${Math.max(0, b.right - from.right)}px ${Math.max(0, b.bottom - from.bottom)}px ${Math.max(0, from.left - b.left)}px round ${radius})`;
    const end = 'inset(0px 0px 0px 0px round 0px)';
    const frames: Keyframe[] = reverse
      ? [{ clipPath: end, opacity: 1 }, { opacity: 1, offset: 0.7 }, { clipPath: start, opacity: 0 }]
      : [{ clipPath: start, opacity: 0.6, transform: 'scale(1.06)' }, { clipPath: end, opacity: 1, transform: 'none' }];
    return v.animate(frames, { duration: dur, easing: EASE, fill: 'both' });
  }, []);

  /** FLIP do produto: da posição do slide para a posição final (ou o inverso). */
  const flyImage = useCallback((reverse: boolean, dur: number) => {
    if (cover) return null;
    const src = origin.image;
    const dst = stageRef.current;
    if (!src || !dst || !originUsable(src)) return null;
    const a = src.getBoundingClientRect();
    const b = (targetImg.current ?? dst).getBoundingClientRect();
    if (!b.width) return null;
    const s = a.width / b.width;
    const dx = a.left + a.width / 2 - (b.left + b.width / 2);
    const dy = a.top + a.height / 2 - (b.top + b.height / 2);
    const from = `translate(${dx}px, ${dy}px) scale(${s})`;
    const frames = reverse ? [{ transform: 'none' }, { transform: from }] : [{ transform: from }, { transform: 'none' }];
    return dst.animate(frames, { duration: dur, easing: EASE, fill: 'both' });
  }, [origin.image]);

  // ---------------------------------------------------------------- abertura
  useLayoutEffect(() => {
    const dur = expandDuration();
    const bg = bgRef.current;
    const container = origin.container;
    if (!bg || !dur || !originUsable(container)) {
      // sem origem visível (deep link, edição pelo carrinho, movimento reduzido): fade simples
      rootRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur ? 280 : 1, easing: EASE });
      setPhase('open');
      return;
    }
    const radius = getComputedStyle(container).borderRadius || '28px';
    const r = container.getBoundingClientRect();
    const anims: Animation[] = [
      bg.animate([{ clipPath: insetFrom(r, radius) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: dur, easing: EASE, fill: 'both' }),
    ];
    const fly = cover ? revealVisual(false, dur, r, radius) : flyImage(false, dur);
    if (fly) anims.push(fly);
    running.current = anims;
    const t = window.setTimeout(() => setPhase('open'), dur * 0.45); // revela textos com stagger durante o fim da expansão
    return () => {
      window.clearTimeout(t);
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'open') closeBtn.current?.focus({ preventScroll: true });
  }, [phase]);

  // ---------------------------------------------------------------- fechamento: cortina de marca
  // A faixa rosa com a logo cobre a tela; coberta, a experiência é desmontada e o carrossel volta
  // por baixo. Evita a "animação inversa", que distorce o vídeo ao encolher para o painel.
  useEffect(() => {
    if (!closing) return;
    setPhase('closing');
    stopAll();
    const done = () => {
      onClosed();
      restoreFocus(origin.returnFocus); // foco volta ao elemento de origem
    };
    if (!expandDuration()) {
      // movimento reduzido: troca imediata, sem deslocamentos
      done();
      return;
    }
    void playCurtain(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  const p = product.palette;
  return (
    <div
      ref={rootRef}
      className={`xp is-${phase} ${cover ? 'xp--cover' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xp-title"
      style={{ '--p-bg': p.bg, '--p-deep': p.bgDeep, '--p-ink': p.ink, '--p-accent': p.accent } as React.CSSProperties}
    >
      <div ref={bgRef} className="xp__bg" aria-hidden="true" />
      <div ref={scrollRef} className="xp__scroll">
        <div className="xp__layout">
          <div ref={visualRef} className="xp__visual">
            {cover ? (
              <ProductFrameSequence
                key={product.id}
                config={product.animation}
                poster={assetUrl(product.animation?.poster ?? product.media.main)}
                alt={product.media.alt}
                width={product.media.width}
                height={product.media.height}
                preload
                active={phase === 'open'}
                imgRef={targetImg}
                fit="cover"
                focus={product.media.focus}
              />
            ) : (
              <div ref={stageRef} className="xp__stage">
                <ProductFrameSequence
                  key={product.id}
                  config={product.animation}
                  poster={assetUrl(product.animation?.poster ?? product.media.main)}
                  alt={product.media.alt}
                  width={product.media.width}
                  height={product.media.height}
                  preload
                active={phase === 'open'}
                  imgRef={targetImg}
                />
                <span className="xp__shadow" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="xp__info">
            <ProductDetails state={state} onDone={onRequestClose} />
          </div>
        </div>
      </div>
      <div className={`xp__bar ${scrolled ? 'is-scrolled' : ''}`}>
        <button ref={closeBtn} type="button" className="xp__close" onClick={onRequestClose}>
          <Icon name="arrow-left" size={20} />
          <span>Voltar</span>
        </button>
        {/* o orçamento fica a um toque daqui: o cabeçalho do site está coberto pela experiência */}
        <button
          type="button"
          className="xp__cart"
          onClick={() => setDrawerOpen(true)}
          aria-label={`Abrir orçamento, ${count} ${count === 1 ? 'item' : 'itens'}`}
        >
          <Icon name="bag" size={20} />
          <span className="xp__cart-label">Orçamento</span>
          {count > 0 && (
            <span key={count} className="cart-btn__badge xp__cart-badge" aria-hidden="true">
              {count}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
