import { useStore } from '../../hooks/useStore';
import { formatBRL } from '../../utils/format';

/**
 * Composição transparente do valor: só soma o que é conhecido e declara o que falta confirmar.
 * O total estimado fica no rodapé fixo do orçamento, junto do botão de envio.
 */
export function CartSummary() {
  const { cart, checkout } = useStore();
  return (
    <dl className="summary">
      <div className="summary__row">
        <dt>Subtotal dos produtos</dt>
        <dd>{formatBRL(cart.itemsSubtotal)}</dd>
      </div>
      {cart.discounts.map((d) => (
        <div key={d.label} className="summary__row summary__row--discount">
          <dt>{d.label}</dt>
          <dd>− {formatBRL(d.amount)}</dd>
        </div>
      ))}
      {cart.fees.map((f) => (
        <div key={f.label} className="summary__row">
          <dt>{f.label}</dt>
          <dd>{formatBRL(f.amount)}</dd>
        </div>
      ))}
      <div className="summary__row">
        <dt>Entrega</dt>
        <dd>{checkout.fulfillment === 'retirada' ? 'Retirada' : cart.deliveryFee !== null && checkout.fulfillment === 'entrega' ? formatBRL(cart.deliveryFee) : 'a combinar'}</dd>
      </div>
      {cart.hasOnRequest && (
        <div className="summary__row summary__row--request">
          <dt>Personalizações sob consulta</dt>
          <dd>sob consulta</dd>
        </div>
      )}
    </dl>
  );
}
