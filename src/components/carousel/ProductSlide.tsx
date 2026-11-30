import { forwardRef, useRef } from 'react';
import type { ProductOrigin } from '../../hooks/useStore';
import { prefetchFirstFrame } from '../animations/frame-loader';
import { assetUrl } from '../../services/product-service';
import type { Product } from '../../types/product';
import { formatBRL } from '../../utils/format';

interface Props {
  product: Product;
  index: number;
  /** primeira imagem do carrossel (LCP): carrega já, com prioridade */
  eager?: boolean;
  total: number;
  isActive: boolean;
  isOpen: boolean;
  onSelect: () => void;
  onOrder: (origin: ProductOrigin) => void;
}

export const ProductSlide = forwardRef<HTMLElement, Props>(function ProductSlide(
  { product, index, eager = false, total, isActive, isOpen, onSelect, onOrder },
  ref,
) {
  const panelRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const p = product.palette;

  return (
    <article
      ref={ref}
      className={`slide ${isActive ? 'is-active' : ''} ${isOpen ? 'is-open' : ''}`}
      aria-roledescription="slide"
      aria-label={`${index + 1} de ${total}: ${product.name}`}
      aria-hidden={!isActive}
      onClick={() => !isActive && onSelect()}
    >
      <div
        ref={panelRef}
        className={`slide__panel ${product.media.hasBackground ? 'slide__panel--plate' : ''}`}
        style={{ '--p-bg': p.bg, '--p-deep': p.bgDeep, '--p-ink': p.ink, '--p-accent': p.accent } as React.CSSProperties}
      >
        {product.media.hasBackground && (
          <img
            ref={imgRef}
            className="slide__plate"
            src={assetUrl(product.media.main)}
            alt={product.media.alt}
            width={product.media.width}
            height={product.media.height}
            draggable={false}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : 'auto'}
            decoding={eager ? 'sync' : 'async'}
          />
        )}
        {/* --name-chars: o tamanho da fonte encolhe com nomes longos para não cobrir o produto (ver hero.css) */}
        <h2 className="slide__name" style={{ '--name-chars': product.name.length } as React.CSSProperties}>
          {product.name}
        </h2>
        <div className="slide__product">
          {!product.media.hasBackground && (
            <>
              <div className="slide__float">
                <img
                  ref={imgRef}
                  src={assetUrl(product.media.main)}
                  alt={product.media.alt}
                  width={product.media.width}
                  height={product.media.height}
                  draggable={false}
                  style={{ aspectRatio: `${product.media.width} / ${product.media.height}` }}
                  loading={eager ? 'eager' : 'lazy'}
                  fetchPriority={eager ? 'high' : 'auto'}
                  decoding={eager ? 'sync' : 'async'}
                />
              </div>
              <span className="slide__shadow" aria-hidden="true" />
            </>
          )}
        </div>
        <p className="slide__meta">
          <span className="slide__headline">{product.headline}</span>
          <span className="slide__price">a partir de {formatBRL(product.basePrice)}</span>
        </p>
        <button
          ref={ctaRef}
          type="button"
          className="btn btn--primary btn--lg slide__cta"
          tabIndex={isActive ? 0 : -1}
          onPointerEnter={() => prefetchFirstFrame(product.animation, assetUrl)}
          onPointerDown={() => prefetchFirstFrame(product.animation, assetUrl)}
          onFocus={() => prefetchFirstFrame(product.animation, assetUrl)}
          onClick={(e) => {
            e.stopPropagation();
            if (!isActive) return onSelect();
            onOrder({ container: panelRef.current, image: imgRef.current, returnFocus: ctaRef.current });
          }}
        >
          {product.ctaLabel ?? 'Pedir agora'}
        </button>
        {product.isDemo && <span className="demo-tag">Exemplo</span>}
      </div>
    </article>
  );
});
