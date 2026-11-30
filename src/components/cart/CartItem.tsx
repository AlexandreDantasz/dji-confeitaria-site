import { useStore } from '../../hooks/useStore';
import { describeSelections, lineNeedsReview } from '../../services/cart-service';
import { assetUrl } from '../../services/product-service';
import type { MessageItem } from '../../services/whatsapp-message-builder';
import { formatBRL } from '../../utils/format';
import { Icon } from '../ui/Icon';
import { QuantityStepper } from '../ui/QuantityStepper';

export function CartItem({ item }: { item: MessageItem }) {
  const { product, line, quote } = item;
  const { changeQty, remove, setDrawerOpen, setOpenProduct } = useStore();
  const desc = describeSelections(product, line.selections).filter((d) => d.role !== 'notes');
  const review = lineNeedsReview(line, product);

  const edit = () => {
    setDrawerOpen(false);
    setOpenProduct({
      product,
      origin: { container: null, image: null, returnFocus: document.querySelector<HTMLElement>('.cart-btn') },
      editLineId: line.lineId,
      selections: line.selections,
      quantity: line.quantity,
    });
  };

  return (
    <li className="cart-item">
      <img className="cart-item__img" src={assetUrl(product.media.main)} alt="" width={72} height={72} style={{ background: product.palette.bg }} />
      <div className="cart-item__body">
        <div className="cart-item__top">
          <h3 className="cart-item__name">{product.name}</h3>
          <strong className="cart-item__subtotal">{formatBRL(quote.subtotal)}</strong>
        </div>
        {desc.length > 0 && (
          <ul className="cart-item__opts">
            {desc.map((d) => (
              <li key={d.fieldId}>
                <span>{d.label}:</span> {d.value}
              </li>
            ))}
          </ul>
        )}
        {quote.onRequest.length > 0 && (
          <p className="cart-item__flag">
            <Icon name="info" size={14} /> Sob consulta: {quote.onRequest.map((o) => o.label).join(', ')}
          </p>
        )}
        {review && (
          <p className="cart-item__flag cart-item__flag--warn" role="alert">
            Algumas opções mudaram. Edite este item antes de enviar.
          </p>
        )}
        <p className="cart-item__unit">
          {formatBRL(quote.unitPrice)} / un.{quote.lineAdditions > 0 && ` + ${formatBRL(quote.lineAdditions)} por item`}
        </p>
        <div className="cart-item__actions">
          <QuantityStepper value={line.quantity} onChange={(q) => changeQty(line.lineId, q)} label={`Quantidade de ${product.name}`} size="sm" />
          {/* Editar e Remover andam juntos: se faltar largura, descem como par, nunca um sozinho */}
          <span className="cart-item__links">
            <button type="button" className="text-btn" onClick={edit} aria-label={`Editar ${product.name}`}>
              <Icon name="edit" size={16} /> Editar
            </button>
            <button type="button" className="text-btn text-btn--danger" onClick={() => remove(line.lineId)} aria-label={`Remover ${product.name}`}>
              <Icon name="trash" size={16} /> Remover
            </button>
          </span>
        </div>
      </div>
    </li>
  );
}
