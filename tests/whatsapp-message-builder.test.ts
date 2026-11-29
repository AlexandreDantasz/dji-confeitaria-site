import { describe, expect, it } from 'vitest';
import { addLine } from '../src/services/cart-service';
import { quoteCart, quoteLine, type Fulfillment } from '../src/services/pricing-engine';
import { buildWhatsAppMessage, buildWhatsAppUrl, sanitize, type CheckoutInfo } from '../src/services/whatsapp-message-builder';
import { formatBRL } from '../src/utils/format';
import { cake } from './fixtures';

function setup(info: CheckoutInfo = {}, fulfillment: Fulfillment = null) {
  let lines = addLine([], cake, { tamanho: 'g', add: ['a', 'b', 'c'], cor: 'rosa', msg: 'Te amo', obs: 'Sem lactose?' }, 2);
  lines = addLine(lines, cake, { tamanho: 'p' }, 1);
  const items = lines.map((line) => ({ product: cake, line, quote: quoteLine(cake, line.selections, line.quantity) }));
  const cart = quoteCart(items.map((i) => i.quote), { fulfillment, deliveryFee: null });
  return { items, cart, msg: buildWhatsAppMessage(items, cart, { fulfillment, ...info }) };
}

describe('whatsapp-message-builder', () => {
  it('valores da mensagem são exatamente os do pricing-engine', () => {
    const { items, cart, msg } = setup();
    items.forEach((i) => expect(msg).toContain(`*Subtotal: ${formatBRL(i.quote.subtotal)}*`));
    expect(msg).toContain(`Subtotal dos produtos: ${formatBRL(cart.itemsSubtotal)}`);
    expect(msg).toContain(`*TOTAL ESTIMADO: ${formatBRL(cart.total)}*`);
  });

  it('inclui estrutura, personalizações, sob consulta e observações', () => {
    const { msg } = setup({ name: 'Maria', date: '2026-12-24', time: '15:00', occasion: 'Natal' }, 'entrega');
    expect(msg).toMatch(/^Olá! Gostaria de solicitar um orçamento\./);
    expect(msg).toContain('Cliente: Maria');
    expect(msg).toContain('Data desejada: 24/12/2026 às 15:00');
    expect(msg).toContain('*PRODUTO 01*');
    expect(msg).toContain('*PRODUTO 02*');
    expect(msg).toContain('Tamanho: Grande');
    expect(msg).toContain('- Mensagem: Te amo');
    expect(msg).toContain('Sob consulta (valor a confirmar):');
    expect(msg).toContain('- Macarons');
    expect(msg).toContain('Observações:\nSem lactose?');
    expect(msg).toContain('Entrega: a combinar');
    expect(msg).toContain('+ valores a confirmar');
    expect(msg).toContain('Forma de recebimento: Entrega');
  });

  it('omite campos vazios', () => {
    const { msg } = setup();
    expect(msg).not.toContain('Cliente:');
    expect(msg).not.toContain('Data desejada:');
    expect(msg).not.toContain('Forma de recebimento');
    expect(msg).not.toContain('undefined');
    expect(msg).not.toContain('null');
  });

  it('codifica caracteres especiais e quebras de linha na URL', () => {
    const text = 'Olá & ção\n#1 ?x=1 \u{1F600}';
    const url = buildWhatsAppUrl(text);
    expect(url.startsWith('https://wa.me/558588849937?text=')).toBe(true);
    const encoded = url.split('?text=')[1];
    expect(encoded).not.toMatch(/[\s&#?]/);
    expect(decodeURIComponent(encoded)).toBe(text);
  });

  it('neutraliza marcação e caracteres de controle digitados pelo cliente', () => {
    const s = sanitize('*negrito*\u0007 linha\r\n\n\n\nfim');
    expect(s).not.toContain('\u0007');
    expect(s).not.toContain('\r');
    expect(s).not.toMatch(/\n{3}/);
    expect(s).toContain('​*');
  });
});
