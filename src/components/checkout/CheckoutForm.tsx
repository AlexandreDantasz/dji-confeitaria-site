import { siteConfig } from '../../config/site-config';
import { useStore } from '../../hooks/useStore';
import { todayPlusDays } from '../../utils/format';
import { Icon } from '../ui/Icon';

/**
 * Dados do pedido em dois blocos curtos: o essencial para a confeitaria responder
 * ("Quando e como?") e o restante recolhido. Tudo opcional, nenhum cadastro.
 */
export function CheckoutForm() {
  const { checkout, setCheckout } = useStore();
  const minDate = todayPlusDays(siteConfig.minLeadDays);
  const dateTooSoon = !!checkout.date && checkout.date < minDate;
  const extras = [checkout.name, checkout.occasion, checkout.notes].filter((v) => v && v.trim()).length;

  return (
    <div className="checkout">
      <section className="checkout__block" aria-labelledby="co-when">
        <h3 id="co-when" className="checkout__title">Quando e como?</h3>

        <div className="checkout__row">
          <div className="field">
            <label className="field__label" htmlFor="co-date">Data desejada</label>
            <input
              id="co-date"
              className="input"
              type="date"
              min={minDate}
              value={checkout.date ?? ''}
              aria-invalid={dateTooSoon}
              aria-describedby="co-date-help"
              onChange={(e) => setCheckout({ date: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="co-time">Horário</label>
            <input id="co-time" className="input" type="time" value={checkout.time ?? ''} onChange={(e) => setCheckout({ time: e.target.value })} />
          </div>
        </div>
        <p id="co-date-help" className={dateTooSoon ? 'field__error' : 'field__help'}>
          {dateTooSoon && <Icon name="info" size={16} />}
          {dateTooSoon
            ? `Precisamos de pelo menos ${siteConfig.minLeadDays} dias de antecedência. Escolha outra data ou fale com o atendimento.`
            : `Pedidos com pelo menos ${siteConfig.minLeadDays} dias de antecedência. A data é confirmada no atendimento.`}
        </p>

        <fieldset className="field">
          <legend className="field__label">Recebimento</legend>
          <div className="segmented">
            {(['retirada', 'entrega'] as const).map((v) => (
              <label key={v} className={`segmented__opt ${checkout.fulfillment === v ? 'is-checked' : ''}`}>
                <input type="radio" name="co-fulfillment" checked={checkout.fulfillment === v} onChange={() => setCheckout({ fulfillment: v })} />
                {v === 'retirada' ? 'Retirada' : 'Entrega'}
              </label>
            ))}
          </div>
          {checkout.fulfillment === 'entrega' && siteConfig.delivery.fee === null && (
            <p className="field__help">A taxa de entrega é calculada pelo atendimento.</p>
          )}
        </fieldset>

        {checkout.fulfillment === 'entrega' && (
          <div className="field">
            <label className="field__label" htmlFor="co-hood">Bairro ou região</label>
            <input id="co-hood" className="input" autoComplete="address-level3" maxLength={80} value={checkout.neighborhood ?? ''} onChange={(e) => setCheckout({ neighborhood: e.target.value })} />
          </div>
        )}
      </section>

      <details className="disclosure checkout__more" open={extras > 0}>
        <summary>
          <span>
            Mais detalhes <span className="muted">(opcional)</span>
          </span>
          <span className="checkout__count">{extras ? `${extras} preenchido${extras > 1 ? 's' : ''}` : 'nome, ocasião, observações'}</span>
          <Icon name="chevron" size={18} />
        </summary>
        <div className="checkout__grid">
          <div className="field">
            <label className="field__label" htmlFor="co-name">Seu nome</label>
            <input id="co-name" className="input" autoComplete="given-name" maxLength={80} value={checkout.name ?? ''} onChange={(e) => setCheckout({ name: e.target.value })} />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="co-occasion">Ocasião</label>
            <select id="co-occasion" className="input" value={checkout.occasion ?? ''} onChange={(e) => setCheckout({ occasion: e.target.value })}>
              <option value="">Selecione</option>
              {siteConfig.occasionsForCheckout.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="co-notes">Observações gerais</label>
            <textarea id="co-notes" className="input" rows={2} maxLength={500} value={checkout.notes ?? ''} onChange={(e) => setCheckout({ notes: e.target.value })} />
          </div>
        </div>
      </details>
    </div>
  );
}
