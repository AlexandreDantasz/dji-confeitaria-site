import { useMemo, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { useStore, type OpenProductState } from '../../hooks/useStore';
import { initialSelections, isFieldVisible, quoteLine, validateSelections, type ValidationIssue } from '../../services/pricing-engine';
import { ProductService } from '../../services/product-service';
import { PlateTile } from './PlateTile';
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
  const { addToCart, updateLine, setOpenProduct, setDrawerOpen, items } = useStore();
  // quantas unidades deste produto já estão no orçamento (qualquer configuração) — estado persistente na barra
  const inCart = items.filter((i) => i.product.id === product.id).reduce((s, i) => s + i.line.quantity, 0);
  const [selections, setSelections] = useState<Selections>(() => state.selections ?? initialSelections(product));
  const [quantity, setQuantity] = useState(state.quantity ?? 1);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [added, setAdded] = useState(false);
  // "Desfazer" da última adição, mostrado na própria barra (sem aviso por cima das opções)
  const [undoLast, setUndoLast] = useState<(() => void) | null>(null);
  // a nota "Nada é cobrado aqui" acompanha só a chegada; some na primeira escolha (barra mais baixa no celular)
  const [touched, setTouched] = useState(false);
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
    setTouched(true);
    setUndoLast(null);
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
    const undo = addToCart(product, selections, quantity, { silent: true });
    setUndoLast(() => undo);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      busy.current = false;
    }, 1600);
  };

  // nome real do que fica sob consulta — inclusive um campo obrigatório que só tem valor sob consulta
  // (ex.: tema da festa) antes mesmo de ser preenchido, para o cliente não descobrir depois
  const missingRequired = product.customization.some((f) => f.required && isFieldVisible(f, selections) && !hasSelection(selections[f.id]));
  const upcoming = product.customization.filter((f) => f.required && f.onRequestWhenFilled && !String(selections[f.id] ?? '').trim());
  const pendingLabel =
    quote.onRequest.length === 1
      ? `+ ${quote.onRequest[0].label.toLowerCase()} sob consulta`
      : quote.onRequest.length > 1
        ? '+ personalizações sob consulta'
        : upcoming.length
          ? `+ ${upcoming[0].label.toLowerCase()} sob consulta`
          : null;

  return (
    <div className="details">
      <header className="details__head reveal" style={{ '--i': 0 } as React.CSSProperties}>
        <h2 id="xp-title" className="details__name">{product.name}</h2>
        <p className="details__headline">{product.headline}</p>
        <p className="details__kind">
          {category}
          {product.isDemo && <span className="demo-tag demo-tag--inline">Dados de exemplo</span>}
        </p>
      </header>

      <div className="details__story reveal" style={{ '--i': 1 } as React.CSSProperties}>
        {product.sensoryDescription.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
        {/* notas como texto corrido: informação, não opção — não podem parecer botões */}
        {product.flavorNotes.length + product.textureNotes.length > 0 && (
          <p className="details__notes">
            <span className="sr-only">Notas de sabor e textura: </span>
            {[...product.flavorNotes, ...product.textureNotes].join(' · ')}
          </p>
        )}
      </div>

      <div className="details__facts reveal" style={{ '--i': 2 } as React.CSSProperties}>
        <span className={`pill pill--${avail.tone}`}>{avail.label}</span>
        {product.servings && <span className="pill">{product.servings}</span>}
        <p className="details__lead">
          <Icon name="truck" size={18} />
          <span>{product.leadTime ?? `Peça com pelo menos ${siteConfig.minLeadDays} dias de antecedência. A data é confirmada no atendimento.`}</span>
        </p>
        {/* segurança alimentar à vista, antes de qualquer escolha */}
        <p className="details__lead details__allergens">
          <Icon name="info" size={18} />
          <span>
            <strong>Alergênicos:</strong> {product.allergens.length ? product.allergens.join('; ') : 'consulte o atendimento antes de pedir.'}
          </span>
        </p>
      </div>

      {canBuy && (
        <div className="reveal" style={{ '--i': 3 } as React.CSSProperties}>
          <ProductCustomization product={product} selections={selections} onChange={onChange} issues={issues} attempt={attempt} />
        </div>
      )}

      <section className="details__more reveal" style={{ '--i': 4 } as React.CSSProperties} aria-labelledby="about-product">
        <h3 id="about-product" className="customize__title details__more-title">Sobre o produto</h3>
        {/* informação curta não precisa de acordeão: uma linha cada, à vista */}
        {product.occasions.length > 0 && (
          <p className="details__line">
            <strong>Ideal para:</strong> {product.occasions.join(', ')}
          </p>
        )}
        {product.highlights.length > 0 && (
          <p className="details__line">
            <strong>Diferenciais:</strong> {product.highlights.join('; ')}
          </p>
        )}
        <InfoBlock title="Ingredientes" items={product.ingredients} empty="A confeitaria informará os ingredientes." />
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
      </section>

      {related.length > 0 && !editLineId && (
        <section className="related reveal" style={{ '--i': 5 } as React.CSSProperties} aria-labelledby="related-title">
          <h3 id="related-title" className="related__title">Combina com</h3>
          <ul className="related__list">
            {related.map((r) => (
              <li key={r.id}>
                <PlateTile
                  product={r}
                  size="sm"
                  onOpen={() => setOpenProduct({ product: r, origin: { container: null, image: null, returnFocus: state.origin.returnFocus } })}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Barra de compra: fixa no rodapé (mobile, zona do polegar) / ao fim da coluna (desktop) */}
      <div ref={buybarRef} className="buybar">
        <div className="buybar__price" aria-live="polite">
          <span className="buybar__label">
            {/* até o cliente fazer as escolhas obrigatórias, o valor é um piso, não uma estimativa do pedido */}
            {missingRequired ? 'A partir de' : quantity > 1 ? `${quantity} × ${formatBRL(quote.unitPrice)}` : 'Valor estimado'}
          </span>
          <strong key={quote.subtotal} className="buybar__total">{formatBRL(quote.subtotal)}</strong>
          {pendingLabel && <span className="buybar__pending">{pendingLabel}</span>}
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
          ) : inCart > 0 ? (
            'Adicionar outro'
          ) : (
            'Adicionar ao orçamento'
          )}
        </button>
        {/* estado que não some: o cliente sabe que já adicionou (evita mandar o dobro sem querer) */}
        {inCart > 0 && !editLineId && (
          <p className="buybar__incart">
            <Icon name="check" size={16} />
            <span>
              No orçamento: <strong>{inCart}</strong>
            </span>
            {undoLast && (
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  undoLast();
                  setUndoLast(null);
                }}
              >
                Desfazer
              </button>
            )}
            <button type="button" className="text-btn" onClick={() => setDrawerOpen(true)}>
              Ver orçamento
            </button>
          </p>
        )}
        {/* o que acontece depois, dito antes do clique — e o erro ocupa este mesmo lugar */}
        {inCart === 0 && !editLineId && canBuy && !touched && issues.length === 0 && (
          <p className="buybar__note">Você revisa tudo e envia pelo WhatsApp. Nada é cobrado aqui.</p>
        )}
        {issues.length > 0 && (
          <p id="buybar-err" className="buybar__err" role="alert">
            {issues.length === 1 ? issues[0].message : `Faltam ${issues.length} ajustes — veja os campos destacados.`}
          </p>
        )}
      </div>
    </div>
  );
}

function hasSelection(v: SelectionValue | undefined): boolean {
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'number') return true;
  return !!(typeof v === 'string' && v.trim());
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
