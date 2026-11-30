import { useEffect, useRef } from 'react';
import { restoreFocus, useModal } from '../../hooks/a11y';
import { useStore } from '../../hooks/useStore';
import { CheckoutForm } from '../checkout/CheckoutForm';
import { CheckoutFooter, CheckoutRules, MessagePreview } from '../checkout/WhatsAppCheckout';
import { Icon } from '../ui/Icon';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, items, count } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setDrawerOpen(false);
    // volta para a sacola que abriu: a da experiência do produto, se aberta; senão a do cabeçalho
    restoreFocus(document.querySelector<HTMLElement>('.xp__cart') ?? document.querySelector<HTMLElement>('.cart-btn'));
  };
  useModal(ref, drawerOpen, close);

  useEffect(() => {
    if (drawerOpen) closeRef.current?.focus();
  }, [drawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div className="drawer-wrap">
      <div className="drawer-scrim" onClick={close} aria-hidden="true" />
      <div ref={ref} className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header className="drawer__head">
          <h2 id="drawer-title" className="drawer__title">
            Seu orçamento {count > 0 && <span className="drawer__count">({count} {count === 1 ? 'item' : 'itens'})</span>}
          </h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label="Fechar orçamento">
            <Icon name="close" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <p className="drawer__empty-title">Seu orçamento está vazio.</p>
            <p>Escolha um produto, personalize do seu jeito e envie tudo pelo WhatsApp.</p>
            <a href="#catalogo" className="btn btn--primary" onClick={() => setDrawerOpen(false)}>
              Explorar produtos
            </a>
          </div>
        ) : (
          <>
            <div className="drawer__body">
              <ul className="drawer__list" aria-label="Itens do orçamento">
                {items.map((i) => (
                  <CartItem key={i.line.lineId} item={i} />
                ))}
              </ul>
              <button type="button" className="text-btn drawer__continue" onClick={close}>
                <Icon name="arrow-left" size={16} /> Continuar escolhendo
              </button>
              <CartSummary />
              <CheckoutForm />
              <CheckoutRules />
              <MessagePreview />
            </div>
            <CheckoutFooter />
          </>
        )}
      </div>
    </div>
  );
}
