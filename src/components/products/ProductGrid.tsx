import { useRef, useState } from 'react';
import { useStore } from '../../hooks/useStore';
import { initialSelections, validateSelections } from '../../services/pricing-engine';
import { ProductService, assetUrl } from '../../services/product-service';
import type { Product } from '../../types/product';
import { formatBRL } from '../../utils/format';
import { CategoryFilter } from './CategoryFilter';

export function ProductGrid() {
  const [category, setCategory] = useState<string | null>(null);
  const products = ProductService.byCategory(category);

  return (
    <section id="catalogo" className="section catalog" aria-labelledby="catalog-title">
      <div className="container">
        <header className="section__head">
          <h2 id="catalog-title" className="section__title">Título de exemplo</h2>
        </header>
        <CategoryFilter value={category} onChange={setCategory} />
        <p className="sr-only" aria-live="polite">{`${products.length} produtos exibidos`}</p>
        <ul className="grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProductCard({ product: p }: { product: Product }) {
  const { setOpenProduct, addToCart } = useStore();
  const mediaRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const defaults = initialSelections(p);
  // Adição rápida só quando não há decisão obrigatória: o site nunca escolhe tamanho/sabor pelo cliente.
  const firstRequired = p.customization.find((f) => f.required);
  const quickAdd = p.availability === 'available' && !firstRequired && validateSelections(p, defaults, 1).length === 0;
  // o botão diz o que falta decidir ("Escolher tamanho"); sem decisão pendente, só abre os detalhes
  const openLabel = p.availability !== 'unavailable' && firstRequired ? `Escolher ${firstRequired.label.toLowerCase()}` : 'Ver detalhes';
  const open = () => setOpenProduct({ product: p, origin: { container: mediaRef.current, image: imgRef.current, returnFocus: btnRef.current } });

  return (
    <li className="card">
      <div ref={mediaRef} className={`card__media ${p.media.hasBackground ? 'card__media--plate' : ''}`} style={{ background: `radial-gradient(120% 90% at 50% 20%, ${p.palette.bg}, ${p.palette.bgDeep})` }}>
        <img ref={imgRef} src={assetUrl(p.media.main)} alt={p.media.alt} width={p.media.width} height={p.media.height} loading="lazy" decoding="async" />
        {p.availability === 'on-request' && <span className="card__badge">
            <span className="card__badge-long">Disponibilidade sob consulta</span>
            <span className="card__badge-short" aria-hidden="true">Sob consulta</span>
          </span>}
        {p.isDemo && <span className="demo-tag">Exemplo</span>}
      </div>
      <div className="card__body">
        <h3 className="card__name">
          <button ref={btnRef} type="button" className="card__link" onClick={open}>
            {p.name}
          </button>
        </h3>
        <p className="card__desc">{p.shortDescription}</p>
        <div className="card__foot">
          <p className="card__price">
            <small>a partir de</small> {formatBRL(p.basePrice)}
          </p>
          {quickAdd ? (
            <button type="button" className="btn btn--soft btn--sm" onClick={() => addToCart(p, defaults, 1)} aria-label={`Adicionar ${p.name} ao orçamento com opções padrão`}>
              Adicionar
            </button>
          ) : (
            <button type="button" className="btn btn--soft btn--sm" onClick={open} tabIndex={-1} aria-hidden="true">
              {openLabel}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
