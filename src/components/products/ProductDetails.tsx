import { useMemo, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { useStore, type OpenProductState } from '../../hooks/useStore';
import { initialSelections, quoteLine, validateSelections, type ValidationIssue } from '../../services/pricing-engine';
import { ProductService, assetUrl } from '../../services/product-service';
import { categories } from '../../data/categories';
import type { Selections, SelectionValue } from '../../types/product';
import { formatBRL } from '../../utils/format';
import { ProductCustomization } from '../customization/ProductCustomization';
import { Icon } from '../ui/Icon';
import { QuantityStepper } from '../ui/QuantityStepper';
import { useDockHeight } from '../../hooks/useDockHeight';

const AVAILABILITY: Record<string, { label: string; tone: string }> = {
  available: { label: 'Feito sob encomenda', tone: 'ok' },
  'on-request': { label: 'Disponibilidade sob consulta', tone: 'warn' },
  unavailable: { label: 'Indisponível no momento', tone: 'off' },
};

export function ProductDetails({ state, onDone }: { state: OpenProductState; onDone: () => void }) {
  const { product, editLineId } = state;
  const { addToCart, updateLine, setOpenProduct, setDrawerOpen } = useStore();
  const [selections, setSelections] = useState<Selections>(() => state.selections ?? initialSelections(product));
  const [quantity, setQuantity] = useState(state.quantity ?? 1);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [added, setAdded] = useState(false);
  const busy = useRef(false);
  const buybarRef = useRef<HTMLDivElement>(null);
  useDockHeight(buybarRef, '--buybar-h');

  const quote = useMemo(() => quoteLine(product, selections, quantity), [product, selections, quantity]);
  const related = ProductService.related(product);
  const category = categories.find((c) => c.id === product.categoryId)?.label;
  const avail = AVAILABILITY[product.availability];
  const canBuy = product.availability !== 'unavailable';

  const onChange = (fieldId: string, value: SelectionValue) => {
    const next = { ...selections, [fieldId]: value };
    setSelections(next);
    // revalida ao vivo somente campos que já mostravam erro (sem punir enquanto o cliente escolhe)
    if (issues.length) setIssues(validateSelections(product, next, quantity).filter((i) => issues.some((o) => o.fieldId === i.fieldId)));
  };

  const submit = () => {
    if (busy.current) return; // evita duplo clique
    const found = validateSelections(product, selections, quantity);
    setIssues(found);
    if (found.length) {
      setAttempt((a) => a + 1);
      return;
    }
    busy.current = true;
    if (editLineId) {
      updateLine(editLineId, product, selections, quantity);
      onDone();
      window.setTimeout(() => setDrawerOpen(true), 400);
      return;
    }
    addToCart(product, selections, quantity);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      busy.current = false;
    }, 1600);
  };

  const pending = quote.onRequest.length > 0;

  return (
    <div className="details">
      <header className="details__head reveal" style={{ '--i': 0 } as React.CSSProperties}>
        <p className="details__eyebrow">
          {category}
          {product.isDemo && <span className="demo-tag demo-tag--inline">Dados de exemplo</span>}
        </p>
        <h2 id="xp-title" className="details__name">{product.name}</h2>
        <p className="details__headline">{product.headline}</p>
      </header>

      <div className="details__story reveal" style={{ '--i': 1 } as React.CSSProperties}>
        {product.sensoryDescription.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
        {product.flavorNotes.length > 0 && (
          <ul className="notes" aria-label="Notas de sabor e textura">
            {[...product.flavorNotes, ...product.textureNotes].map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="details__facts reveal" style={{ '--i': 2 } as React.CSSProperties}>
        <span className={`pill pill--${avail.tone}`}>{avail.label}</span>
        {product.servings && <span className="pill">{product.servings}</span>}
        <p className="details__lead">
          <Icon name="truck" size={18} />
          {product.leadTime ?? `Peça com pelo menos ${siteConfig.minLeadDays} dias de antecedência. A data é confirmada no atendimento.`}
        </p>
      </div>

      {canBuy && (
        <div className="reveal" style={{ '--i': 3 } as React.CSSProperties}>
          <ProductCustomization product={product} selections={selections} onChange={onChange} issues={issues} attempt={attempt} />
        </div>
      )}

      <div className="details__more reveal" style={{ '--i': 4 } as React.CSSProperties}>
        <InfoBlock title="Ingredientes" items={product.ingredients} empty="A confeitaria informará os ingredientes." />
        <InfoBlock title="Alergênicos" items={product.allergens} empty="Consulte o atendimento sobre alergênicos." />
        <InfoBlock title="Ideal para" items={product.occasions} />
        {product.highlights.length > 0 && <InfoBlock title="Diferenciais" items={product.highlights} />}
        <details className="disclosure">
          <summary>Como funciona o pedido <Icon name="chevron" size={18} /></summary>
          <ul className="disclosure__list">
            <li>Você monta o orçamento aqui e envia pelo WhatsApp.</li>
            <li>A disponibilidade e a data são confirmadas pelo atendimento.</li>
            <li>Personalizações especiais podem exigir avaliação.</li>
            <li>{siteConfig.delivery.fee === null ? 'A taxa de entrega é informada pelo atendimento.' : `Entrega: ${formatBRL(siteConfig.delivery.fee)}.`}</li>
            <li>O pagamento é combinado no atendimento.</li>
          </ul>
        </details>
      </div>

      {related.length > 0 && !editLineId && (
        <section className="related reveal" style={{ '--i': 5 } as React.CSSProperties} aria-labelledby="related-title">
          <h3 id="related-title" className="related__title">Combina com</h3>
          <ul className="related__list">
            {related.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className="related__item"
                  onClick={() => setOpenProduct({ product: r, origin: { container: null, image: null, returnFocus: state.origin.returnFocus } })}
                >
                  <img src={assetUrl(r.media.main)} alt="" width={64} height={64} loading="lazy" />
                  <span>
                    <strong>{r.name}</strong>
                    <small>a partir de {formatBRL(r.basePrice)}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Barra de compra: fixa no rodapé (mobile, zona do polegar) / ao fim da coluna (desktop) */}
      <div ref={buybarRef} className="buybar">
        <div className="buybar__price" aria-live="polite">
          <span className="buybar__label">{quantity > 1 ? `${quantity} × ${formatBRL(quote.unitPrice)}` : 'Valor estimado'}</span>
          <strong key={quote.subtotal} className="buybar__total">{formatBRL(quote.subtotal)}</strong>
          {pending && <span className="buybar__pending">+ itens sob consulta</span>}
        </div>
        {canBuy && <QuantityStepper value={quantity} onChange={setQuantity} label="Quantidade" size="sm" />}
        <button
          type="button"
          className={`btn btn--primary btn--lg buybar__cta ${added ? 'is-done' : ''}`}
          onClick={submit}
          disabled={!canBuy}
          aria-describedby={issues.length ? 'buybar-err' : undefined}
        >
          {added ? (
            <>
              <Icon name="check" size={20} /> Adicionado
            </>
          ) : editLineId ? (
            'Salvar alterações'
          ) : (
            'Adicionar ao orçamento'
          )}
        </button>
        {issues.length > 0 && (
          <p id="buybar-err" className="buybar__err" role="alert">
            {issues.length === 1 ? issues[0].message : `Faltam ${issues.length} ajustes — veja os campos destacados.`}
          </p>
        )}
      </div>
    </div>
  );
}

function InfoBlock({ title, items, empty }: { title: string; items: string[]; empty?: string }) {
  if (!items.length && !empty) return null;
  return (
    <details className="disclosure">
      <summary>{title} <Icon name="chevron" size={18} /></summary>
      {items.length ? (
        <ul className="disclosure__list">
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      ) : (
        <p className="disclosure__empty">{empty}</p>
      )}
    </details>
  );
}
