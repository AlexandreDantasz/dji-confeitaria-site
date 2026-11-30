/**
 * WHATSAPP MESSAGE BUILDER — monta o orçamento usando os valores do pricing-engine.
 * Nenhum cálculo novo acontece aqui: só formatação.
 */
import { whatsappBaseUrl, whatsappConfig } from '../config/whatsapp-config';
import type { Product } from '../types/product';
import { formatBRL, formatDateBR } from '../utils/format';
import { describeSelections, type CartLine } from './cart-service';
import type { CartQuote, Fulfillment, LineQuote } from './pricing-engine';

export interface CheckoutInfo {
  name?: string;
  date?: string;      // yyyy-mm-dd
  time?: string;      // hh:mm
  occasion?: string;
  fulfillment?: Fulfillment;
  neighborhood?: string;
  notes?: string;
}

export interface MessageItem {
  product: Product;
  line: CartLine;
  quote: LineQuote;
}

const SEP = '--------------------';

/** Remove caracteres de controle e normaliza quebras; evita que o texto do cliente quebre a formatação. */
export function sanitize(text: string | undefined, maxLength = 500): string {
  if (!text) return '';
  return text
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[*_~`]/g, (m) => `​${m}`) // neutraliza marcação acidental do WhatsApp
    .trim()
    .slice(0, maxLength);
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export function buildWhatsAppMessage(items: MessageItem[], cart: CartQuote, info: CheckoutInfo = {}): string {
  const out: string[] = [];
  const push = (...l: string[]) => out.push(...l);

  push(whatsappConfig.greeting, '', '*MEU PEDIDO*');
  if (sanitize(info.name)) push(`Cliente: ${sanitize(info.name, 80)}`);
  if (info.date) push(`Data desejada: ${formatDateBR(info.date)}${info.time ? ` às ${info.time}` : ''}`);
  else if (info.time) push(`Horário desejado: ${info.time}`);
  if (sanitize(info.occasion)) push(`Ocasião: ${sanitize(info.occasion, 60)}`);

  items.forEach(({ product, line, quote }, i) => {
    const desc = describeSelections(product, line.selections);
    const size = desc.find((d) => d.role === 'size');
    const notes = desc.filter((d) => d.role === 'notes');
    const variations = desc.filter((d) => !d.role && (d.group === 'essentials' || d.group === 'personalize') && product.customization.find((f) => f.id === d.fieldId && (f.type === 'single' || f.type === 'multiple')));
    const custom = desc.filter((d) => d.role !== 'size' && d.role !== 'notes' && !variations.includes(d));
    const priced = quote.components.filter((c) => c.kind === 'fixed');

    push('', SEP, '', `*PRODUTO ${pad2(i + 1)}*`, `Nome: ${product.name}`);
    if (size) push(`Tamanho: ${size.value}`);
    else if (product.servings || product.weight) push(`Tamanho: ${[product.weight, product.servings].filter(Boolean).join(' · ')}`);
    push(`Quantidade: ${quote.quantity}`);
    // "Valor base" só quando difere do unitário (sem adicionais as duas linhas repetiam o mesmo número)
    if (quote.basePrice !== quote.unitPrice) push(`Valor base: ${formatBRL(quote.basePrice)}`);

    if (variations.length) push('', 'Variações:', ...variations.map((d) => `- ${d.label}: ${sanitize(d.value, 200)}`));
    if (priced.length) {
      push('', 'Adicionais:', ...priced.map((c) => `- ${c.label}: ${formatBRL(c.amount)}${c.scope === 'line' ? ' (por item)' : quote.quantity > 1 ? ' (por unidade)' : ''}`));
    }
    if (custom.length) push('', 'Personalizações:', ...custom.map((d) => `- ${d.label}: ${sanitize(d.value, 300)}`));
    if (quote.onRequest.length) push('', 'Sob consulta (valor a confirmar):', ...quote.onRequest.map((c) => `- ${c.label}`));
    if (notes.length) push('', 'Observações:', ...notes.map((n) => sanitize(n.value, 300)));
    push('', `Valor unitário: ${formatBRL(quote.unitPrice)}`, `*Subtotal: ${formatBRL(quote.subtotal)}*`);
  });

  push('', SEP, '', '*RESUMO DO ORÇAMENTO*', `Subtotal dos produtos: ${formatBRL(cart.itemsSubtotal)}`);
  if (cart.discountTotal > 0) push(`Descontos: - ${formatBRL(cart.discountTotal)}`);
  cart.fees.forEach((f) => push(`${f.label}: ${formatBRL(f.amount)}`));
  if (info.fulfillment === 'entrega') {
    push(`Entrega: ${cart.deliveryPending ? 'a combinar' : formatBRL(cart.deliveryFee ?? 0)}`);
  }
  if (cart.hasOnRequest) push(`Personalizações sob consulta: ${cart.onRequestCount} ${cart.onRequestCount === 1 ? 'item' : 'itens'} (valor a confirmar)`);
  const pending = cart.hasOnRequest || cart.deliveryPending;
  push('', `*TOTAL ESTIMADO: ${formatBRL(cart.total)}*${pending ? ' + valores a confirmar' : ''}`);

  if (info.fulfillment) {
    push('', `Forma de recebimento: ${info.fulfillment === 'entrega' ? 'Entrega' : 'Retirada'}`);
    if (info.fulfillment === 'entrega' && sanitize(info.neighborhood)) push(`Bairro/região: ${sanitize(info.neighborhood, 80)}`);
  }
  if (sanitize(info.notes)) push('', 'Observações gerais:', sanitize(info.notes, 500));

  push('', whatsappConfig.closing);
  return out.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `${whatsappBaseUrl()}?text=${encodeURIComponent(message)}`;
}

export function isMessageTooLong(url: string): boolean {
  return url.length > whatsappConfig.maxUrlLength;
}
