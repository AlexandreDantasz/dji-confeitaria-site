import { describe, expect, it } from 'vitest';
import { initialSelections, normalizeSelections, quoteCart, quoteLine, validateSelections } from '../src/services/pricing-engine';
import { formatBRL } from '../src/utils/format';
import { cake } from './fixtures';

describe('pricing-engine: quoteLine', () => {
  it('usa preço base com opções padrão', () => {
    const q = quoteLine(cake, initialSelections(cake), 1);
    expect(q.unitPrice).toBe(10000);
    expect(q.subtotal).toBe(10000);
  });

  it('soma tamanho e adicionais por unidade e multiplica pela quantidade', () => {
    const q = quoteLine(cake, { tamanho: 'g', add: ['a'] }, 3);
    expect(q.unitPrice).toBe(10000 + 5000 + 1500);
    expect(q.subtotal).toBe(16500 * 3);
  });

  it('adicional por item (line) não multiplica pela quantidade', () => {
    const q = quoteLine(cake, { tamanho: 'p', add: ['c'], cor: 'rosa' }, 4);
    expect(q.unitPrice).toBe(10000);
    expect(q.lineAdditions).toBe(1800);
    expect(q.subtotal).toBe(10000 * 4 + 1800);
  });

  it('valores sob consulta não somam e não são tratados como grátis', () => {
    const q = quoteLine(cake, { tamanho: 'p', add: ['b'], topo: 'Unicórnio' }, 1);
    expect(q.subtotal).toBe(10000);
    expect(q.onRequest.map((o) => o.label)).toEqual(['Macarons', 'Topo personalizado']);
  });

  it('texto com preço fixo e campo numérico com preço por unidade', () => {
    const q = quoteLine(cake, { tamanho: 'p', msg: 'Oi Ana', velas: 3 }, 2);
    expect(q.unitPrice).toBe(10000 + 1000 + 600);
    expect(q.subtotal).toBe(11600 * 2);
  });

  it('texto vazio (só espaços) não gera cobrança', () => {
    expect(quoteLine(cake, { tamanho: 'p', msg: '   ' }, 1).subtotal).toBe(10000);
  });

  it('campo dependente invisível não é cobrado', () => {
    const q = quoteLine(cake, { tamanho: 'p', add: ['a'], cor: 'rosa' }, 1);
    expect(q.components.some((c) => c.fieldId === 'cor')).toBe(false);
  });

  it('quantidade inválida é limitada ao intervalo permitido', () => {
    expect(quoteLine(cake, { tamanho: 'p' }, 0).quantity).toBe(1);
    expect(quoteLine(cake, { tamanho: 'p' }, 999).quantity).toBe(20);
  });

  it('sem erros de ponto flutuante (centavos inteiros)', () => {
    const q = quoteLine({ ...cake, basePrice: 10 }, { tamanho: 'p', velas: 1 }, 3);
    expect(Number.isInteger(q.subtotal)).toBe(true);
    expect(q.subtotal).toBe((10 + 200) * 3);
  });
});

describe('pricing-engine: validação', () => {
  it('exige campos obrigatórios', () => {
    expect(validateSelections(cake, {}, 1).map((i) => i.fieldId)).toContain('tamanho');
  });
  it('bloqueia opção indisponível', () => {
    expect(validateSelections(cake, { tamanho: 'x' }, 1)[0].fieldId).toBe('tamanho');
  });
  it('respeita máximo de seleção múltipla', () => {
    expect(validateSelections(cake, { tamanho: 'p', add: ['a', 'b', 'c'], cor: 'rosa' }, 1).some((i) => i.fieldId === 'add')).toBe(true);
  });
  it('valida dependência obrigatória somente quando visível', () => {
    expect(validateSelections(cake, { tamanho: 'p', add: ['c'] }, 1).some((i) => i.fieldId === 'cor')).toBe(true);
    expect(validateSelections(cake, { tamanho: 'p', add: ['a'] }, 1).some((i) => i.fieldId === 'cor')).toBe(false);
  });
  it('limita tamanho do texto e intervalo numérico', () => {
    const issues = validateSelections(cake, { tamanho: 'p', msg: 'texto longo demais', velas: 9 }, 1);
    expect(issues.map((i) => i.fieldId).sort()).toEqual(['msg', 'velas']);
  });
  it('valida quantidade', () => {
    expect(validateSelections(cake, { tamanho: 'p' }, 0).some((i) => i.fieldId === '_quantity')).toBe(true);
  });
  it('produto indisponível não pode ser adicionado', () => {
    expect(validateSelections({ ...cake, availability: 'unavailable' }, { tamanho: 'p' }, 1).some((i) => i.fieldId === '_product')).toBe(true);
  });
  it('normaliza removendo opções inexistentes e campos invisíveis', () => {
    expect(normalizeSelections(cake, { tamanho: 'zzz', add: ['a', 'nope'], cor: 'rosa', msg: '  ' })).toEqual({ add: ['a'] });
  });
});

describe('pricing-engine: quoteCart', () => {
  const l1 = quoteLine(cake, { tamanho: 'g' }, 1); // 15000
  const l2 = quoteLine(cake, { tamanho: 'p', add: ['b'] }, 2); // 20000 + sob consulta

  it('soma itens e sinaliza sob consulta', () => {
    const c = quoteCart([l1, l2], { fulfillment: null, deliveryFee: null });
    expect(c.itemsSubtotal).toBe(35000);
    expect(c.total).toBe(35000);
    expect(c.hasOnRequest).toBe(true);
  });
  it('entrega sem taxa definida fica pendente (a combinar)', () => {
    const c = quoteCart([l1], { fulfillment: 'entrega', deliveryFee: null });
    expect(c.deliveryPending).toBe(true);
    expect(c.total).toBe(15000);
  });
  it('entrega com taxa conhecida entra no total', () => {
    expect(quoteCart([l1], { fulfillment: 'entrega', deliveryFee: 1200 }).total).toBe(16200);
  });
  it('aplica apenas descontos reais configurados e respeita mínimo', () => {
    const d = [{ id: 'x', label: 'Cupom', amount: 1000, minSubtotal: 20000 }];
    expect(quoteCart([l1], { fulfillment: null, deliveryFee: null, discounts: d }).total).toBe(15000);
    expect(quoteCart([l1, l2], { fulfillment: null, deliveryFee: null, discounts: d }).total).toBe(34000);
  });
  it('formata em BRL', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
  });
});
