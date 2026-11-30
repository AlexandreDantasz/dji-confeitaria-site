import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../../config/site-config';
import { useDockHeight } from '../../hooks/useDockHeight';
import { useStore } from '../../hooks/useStore';
import { lineNeedsReview } from '../../services/cart-service';
import { buildWhatsAppMessage, buildWhatsAppUrl, isMessageTooLong } from '../../services/whatsapp-message-builder';
import { formatBRL, todayPlusDays } from '../../utils/format';
import { Icon } from '../ui/Icon';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/** "sábado, 12/12" a partir de yyyy-mm-dd */
function friendlyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }).format(new Date(y, m - 1, d));
}

function useCheckout() {
  const { items, cart, checkout } = useStore();
  const message = useMemo(() => buildWhatsAppMessage(items, cart, checkout), [items, cart, checkout]);
  const url = buildWhatsAppUrl(message);
  const needsReview = items.some((i) => lineNeedsReview(i.line, i.product));
  const dateTooSoon = !!checkout.date && checkout.date < todayPlusDays(siteConfig.minLeadDays);
  return { items, cart, checkout, message, url, tooLong: isMessageTooLong(url), needsReview, dateTooSoon, blocked: needsReview || dateTooSoon || !items.length };
}

/** Regras comerciais curtas, logo após o resumo de valores. */
export function CheckoutRules() {
  return (
    <ul className="wa__rules">
      <li>É um orçamento: o pedido é confirmado pelo atendimento.</li>
      <li>Data, disponibilidade e taxas pendentes são combinadas no WhatsApp.</li>
      <li>O pagamento é combinado direto com a confeitaria.</li>
    </ul>
  );
}

/** Pré-visualização da mensagem (transparência total do que será enviado). */
export function MessagePreview() {
  const { message } = useCheckout();
  return (
    <details className="disclosure">
      <summary>
        Pré-visualizar mensagem <Icon name="chevron" size={18} />
      </summary>
      <pre className="wa__preview">{message}</pre>
    </details>
  );
}

/**
 * Rodapé fixo do orçamento: resumo do pedido + total + envio. O botão principal está sempre
 * visível (zona do polegar), e o fim da jornada vira um cartão de confirmação, não um link solto.
 */
export function CheckoutFooter() {
  const { items, cart, checkout, message, url, tooLong, needsReview, blocked } = useCheckout();
  const { notify } = useStore();
  const [opened, setOpened] = useState(false);
  const footRef = useRef<HTMLDivElement>(null);
  useDockHeight(footRef, '--drawer-foot-h');

  // qualquer mudança no orçamento volta ao estado "pronto para enviar"
  useEffect(() => setOpened(false), [message]);

  // diz o MOTIVO real do que falta somar (dados do motor, nenhum cálculo aqui); retirada = nada pendente de entrega
  const pendingNotes = [
    cart.hasOnRequest && 'personalizações sob consulta',
    cart.deliveryPending && 'entrega a combinar',
    !checkout.fulfillment && 'entrega, se houver',
  ].filter(Boolean) as string[];
  const units = items.reduce((s, i) => s + i.quote.quantity, 0);
  const summary = [
    items.length === 1 ? items[0].product.name : `${units} itens`,
    checkout.date ? `${friendlyDate(checkout.date)}${checkout.time ? ` às ${checkout.time}` : ''}` : null,
    checkout.fulfillment ? (checkout.fulfillment === 'entrega' ? 'Entrega' : 'Retirada') : null,
  ].filter(Boolean).join(' · ');

  const fix = () => {
    const target = needsReview ? document.querySelector<HTMLElement>('.cart-item__flag--warn') : document.getElementById('co-date');
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (target instanceof HTMLInputElement) target.focus({ preventScroll: true });
  };

  const copy = async () => {
    const ok = await copyText(message);
    notify({ message: ok ? 'Orçamento copiado. Cole na conversa do WhatsApp.' : 'Não foi possível copiar. Use a pré-visualização da mensagem.', tone: ok ? 'success' : 'warning' });
  };

  return (
    <div ref={footRef} className="drawer__foot">
      {opened ? (
        <div className="wa__done" role="status">
          <span className="wa__done-icon" aria-hidden="true">
            <Icon name="check" size={20} />
          </span>
          <div>
            <p className="wa__done-title">Seu orçamento está no WhatsApp</p>
            <p className="wa__done-text">
              {summary}. <strong>Confirme o envio por lá</strong> — tudo continua salvo aqui se quiser ajustar.
            </p>
            <a className="text-btn" href={url} target="_blank" rel="noopener noreferrer">
              Abrir o WhatsApp de novo
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="drawer__total">
            <div>
              <p className="drawer__summary">{summary}</p>
              <p className="drawer__total-label">Total estimado</p>
            </div>
            <p className="drawer__total-value" aria-live="polite">
              {formatBRL(cart.total)}
            </p>
            {/* linha própria, largura inteira: o motivo do pendente nunca empurra o total para fora da tela */}
            {pendingNotes.length > 0 && <p className="drawer__pending">+ {pendingNotes.join(' · ')}</p>}
          </div>

          {blocked && items.length > 0 && (
            <button type="button" className="wa__fix" onClick={fix}>
              <Icon name="info" size={16} />
              {needsReview ? 'Revise os itens destacados antes de enviar' : 'Ajuste a data desejada antes de enviar'}
              <span aria-hidden="true">→</span>
            </button>
          )}

          <a
            className={`btn btn--whatsapp btn--lg btn--block ${blocked ? 'is-disabled' : ''}`}
            href={blocked ? undefined : url}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={blocked}
            onClick={(e) => {
              if (blocked) {
                e.preventDefault();
                fix();
                return;
              }
              setOpened(true);
            }}
          >
            <Icon name="whatsapp" /> Enviar orçamento pelo WhatsApp
          </a>
          <div className="drawer__secondary">
            <button type="button" className="text-btn" onClick={copy} disabled={blocked}>
              <Icon name="copy" size={16} /> Copiar orçamento
            </button>
            {tooLong && <span className="field__help">Mensagem longa: se não aparecer completa, copie e cole.</span>}
          </div>
        </>
      )}
    </div>
  );
}
