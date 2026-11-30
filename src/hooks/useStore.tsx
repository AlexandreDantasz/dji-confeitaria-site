import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { siteConfig } from '../config/site-config';
import {
  addLine,
  isStale,
  lineIdFor,
  loadJSON,
  removeKeys,
  removeLine,
  replaceLine,
  restoreCart,
  saveJSON,
  setQuantity,
  type CartLine,
} from '../services/cart-service';
import { normalizeSelections, quoteCart, quoteLine, type CartQuote } from '../services/pricing-engine';
import { ProductService } from '../services/product-service';
import type { CheckoutInfo, MessageItem } from '../services/whatsapp-message-builder';
import type { Product, Selections } from '../types/product';

export interface Toast {
  id: number;
  message: string;
  tone?: 'success' | 'info' | 'warning';
  action?: { label: string; run: () => void };
  /** 'cart' = aviso de item adicionado; some quando o orçamento é aberto */
  kind?: 'cart';
}

export interface ProductOrigin {
  /** elemento de onde a expansão parte (painel do slide ou card) */
  container: HTMLElement | null;
  image: HTMLImageElement | null;
  /** elemento que recebe o foco ao fechar */
  returnFocus: HTMLElement | null;
}

export interface OpenProductState {
  product: Product;
  origin: ProductOrigin;
  editLineId?: string;
  selections?: Selections;
  quantity?: number;
}

interface StoreValue {
  items: MessageItem[];
  cart: CartQuote;
  count: number;
  /** adiciona e devolve a função que desfaz esta adição. `silent`: sem aviso (a tela já mostra o estado). */
  addToCart: (p: Product, s: Selections, qty: number, opts?: { silent?: boolean }) => () => void;
  updateLine: (lineId: string, p: Product, s: Selections, qty: number) => void;
  changeQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  checkout: CheckoutInfo;
  setCheckout: (patch: Partial<CheckoutInfo>) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  openProduct: OpenProductState | null;
  setOpenProduct: (s: OpenProductState | null) => void;
  toasts: Toast[];
  notify: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: number) => void;
  bump: number;
  /** apaga orçamento e dados de contato deste aparelho (direito de eliminação, LGPD art. 18, VI) */
  clearSavedData: () => void;
}

const StoreCtx = createContext<StoreValue | null>(null);

const STORAGE_KEYS = [siteConfig.storage.cartKey, siteConfig.storage.checkoutKey, siteConfig.storage.lastUseKey];

/** Antes de restaurar: dados salvos há mais tempo que o prazo de retenção são apagados do aparelho. */
function expireStaleData() {
  if (isStale(loadJSON<number>(siteConfig.storage.lastUseKey), Date.now(), siteConfig.privacy.localRetentionDays)) removeKeys(STORAGE_KEYS);
}

export function StoreProvider({ children }: { children: ReactNode }) {
  useState(expireStaleData); // roda uma vez, antes da restauração abaixo
  const restored = useRef(restoreCart(loadJSON(siteConfig.storage.cartKey), ProductService.byId));
  const [lines, setLines] = useState<CartLine[]>(restored.current.lines);
  const [checkout, setCheckoutState] = useState<CheckoutInfo>(() => loadJSON<CheckoutInfo>(siteConfig.storage.checkoutKey) ?? {});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openProduct, setOpenProduct] = useState<OpenProductState | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bump, setBump] = useState(0);
  const toastId = useRef(0);

  // só grava quando há algo a guardar: visita sem orçamento não deixa dado nenhum no aparelho
  const hasData = lines.length > 0 || Object.values(checkout).some((v) => v !== undefined && v !== '');
  useEffect(() => {
    if (!hasData) return removeKeys(STORAGE_KEYS);
    saveJSON(siteConfig.storage.cartKey, lines);
    saveJSON(siteConfig.storage.checkoutKey, checkout);
    saveJSON(siteConfig.storage.lastUseKey, Date.now());
  }, [lines, checkout, hasData]);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const notify = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = ++toastId.current;
      setToasts((list) => [...list.filter((x) => x.message !== t.message).slice(-2), { ...t, id }]);
      window.setTimeout(() => dismiss(id), t.action ? 7000 : 4000);
    },
    [dismiss],
  );

  // abrir o orçamento torna o aviso "adicionado" redundante — some para não cobrir o envio
  useEffect(() => {
    if (drawerOpen) setToasts((t) => t.filter((x) => x.kind !== 'cart'));
  }, [drawerOpen]);

  // avisos de revalidação do carrinho restaurado
  useEffect(() => {
    restored.current.notices.forEach((message) => notify({ message, tone: 'warning' }));
  }, [notify]);

  const items: MessageItem[] = useMemo(
    () =>
      lines.flatMap((line) => {
        const product = ProductService.byId(line.productId);
        return product ? [{ product, line, quote: quoteLine(product, line.selections, line.quantity) }] : [];
      }),
    [lines],
  );

  const cart = useMemo(
    () =>
      quoteCart(
        items.map((i) => i.quote),
        {
          fulfillment: checkout.fulfillment ?? null,
          deliveryFee: siteConfig.delivery.fee,
          fees: siteConfig.orderFees,
          discounts: siteConfig.discounts,
        },
      ),
    [items, checkout.fulfillment],
  );

  const value: StoreValue = {
    items,
    cart,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    addToCart: (p, s, qty, opts) => {
      setLines((l) => addLine(l, p, s, qty));
      setBump((b) => b + 1);
      const lineId = lineIdFor(p, normalizeSelections(p, s));
      const undo = () =>
        setLines((l) => {
          const line = l.find((x) => x.lineId === lineId);
          if (!line) return l;
          return line.quantity > qty ? setQuantity(l, lineId, line.quantity - qty) : removeLine(l, lineId);
        });
      // Nielsen #3: sempre há como desfazer — no aviso, ou na própria tela quando ela já mostra o estado
      if (!opts?.silent) {
        notify({ message: `${p.name} adicionado ao orçamento.`, tone: 'success', kind: 'cart', action: { label: 'Desfazer', run: undo } });
      }
      return undo;
    },
    updateLine: (lineId, p, s, qty) => {
      setLines((l) => replaceLine(l, lineId, p, s, qty));
      notify({ message: `${p.name} atualizado.`, tone: 'success' });
    },
    changeQty: (lineId, qty) => setLines((l) => setQuantity(l, lineId, qty)),
    remove: (lineId) => {
      const snapshot = lines;
      const removed = lines.find((l) => l.lineId === lineId);
      setLines((l) => removeLine(l, lineId));
      notify({
        message: `${removed?.snapshotName ?? 'Item'} removido.`,
        tone: 'info',
        action: { label: 'Desfazer', run: () => setLines(snapshot) },
      });
    },
    checkout,
    setCheckout: (patch) => setCheckoutState((c) => ({ ...c, ...patch })),
    drawerOpen,
    setDrawerOpen,
    openProduct,
    setOpenProduct,
    toasts,
    notify,
    dismiss,
    bump,
    clearSavedData: () => {
      setLines([]);
      setCheckoutState({});
      removeKeys(STORAGE_KEYS);
      notify({ message: 'Seus dados foram apagados deste aparelho.', tone: 'success' });
    },
  };

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreCtx);
  if (!v) throw new Error('useStore fora do StoreProvider');
  return v;
}
