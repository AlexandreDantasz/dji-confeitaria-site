/**
 * PRICING ENGINE — única fonte de cálculo comercial.
 * Interface, carrinho e mensagem do WhatsApp consomem APENAS estas funções.
 * Todos os valores são inteiros em centavos. Funções puras (testadas em tests/pricing-engine.test.ts).
 */
import type { Cents, CustomizationField, OptionChoice, Product, Selections, SelectionValue } from '../types/product';

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 20;

export type PriceKind = 'fixed' | 'on-request';

export interface PriceComponent {
  fieldId: string;
  fieldLabel: string;
  label: string;
  /** valor do componente (por unidade se scope='unit') */
  amount: Cents;
  scope: 'unit' | 'line';
  kind: PriceKind;
}

export interface LineQuote {
  productId: string;
  basePrice: Cents;
  /** soma dos acréscimos que se multiplicam pela quantidade */
  unitAdditions: Cents;
  /** soma dos acréscimos cobrados uma vez por item do carrinho */
  lineAdditions: Cents;
  unitPrice: Cents;
  quantity: number;
  subtotal: Cents;
  components: PriceComponent[];
  /** itens que dependem de avaliação — NÃO somados ao total */
  onRequest: PriceComponent[];
}

export interface ValidationIssue {
  fieldId: string;
  message: string;
}

export interface QuoteContext {
  /** data de referência para validar a data desejada */
  now?: Date;
  minLeadDays?: number;
}

// ---------------------------------------------------------------- helpers

function asArray(v: SelectionValue): string[] {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v) return [v];
  return [];
}

function asText(v: SelectionValue): string {
  return typeof v === 'string' ? v.trim() : '';
}

function findChoice(field: CustomizationField, id: string): OptionChoice | undefined {
  return field.choices?.find((c) => c.id === id);
}

export function isFieldVisible(field: CustomizationField, selections: Selections): boolean {
  if (!field.dependsOn) return true;
  const current = asArray(selections[field.dependsOn.fieldId]);
  return current.some((v) => field.dependsOn!.values.includes(v));
}

/** Seleções iniciais a partir dos valores padrão configurados. */
export function initialSelections(product: Product): Selections {
  const s: Selections = {};
  for (const f of product.customization) {
    // Escolha obrigatória começa vazia: o site nunca decide tamanho/sabor pelo cliente
    // (isDefault vale só para opcionais, ex.: embalagem "Padrão").
    if (f.required && (f.type === 'single' || f.type === 'multiple')) continue;
    if (f.type === 'single') {
      const def = f.choices?.find((c) => c.isDefault && c.available !== false);
      if (def) s[f.id] = def.id;
    } else if (f.type === 'multiple') {
      const defs = f.choices?.filter((c) => c.isDefault && c.available !== false).map((c) => c.id) ?? [];
      if (defs.length) s[f.id] = defs;
    } else if (f.type === 'number' && typeof f.min === 'number') {
      s[f.id] = f.min;
    }
  }
  return s;
}

/**
 * Remove campos invisíveis, opções inexistentes e textos vazios.
 * Usado antes de salvar no carrinho e ao restaurar carrinhos antigos.
 */
export function normalizeSelections(product: Product, selections: Selections): Selections {
  const out: Selections = {};
  for (const f of product.customization) {
    if (!isFieldVisible(f, selections)) continue;
    const v = selections[f.id];
    switch (f.type) {
      case 'single': {
        const id = typeof v === 'string' ? v : undefined;
        if (id && findChoice(f, id)) out[f.id] = id;
        break;
      }
      case 'multiple': {
        const ids = [...new Set(asArray(v).filter((id) => findChoice(f, id)))].sort();
        if (ids.length) out[f.id] = ids;
        break;
      }
      case 'number': {
        const n = typeof v === 'number' ? v : Number(v);
        if (Number.isFinite(n) && n !== 0) out[f.id] = Math.trunc(n);
        break;
      }
      default: {
        const t = asText(v);
        if (t) out[f.id] = t;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- validation

export function validateSelections(
  product: Product,
  selections: Selections,
  quantity: number,
  ctx: QuoteContext = {},
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (product.availability === 'unavailable') {
    issues.push({ fieldId: '_product', message: 'Este produto está indisponível no momento.' });
  }
  if (!Number.isInteger(quantity) || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    issues.push({ fieldId: '_quantity', message: `Escolha uma quantidade entre ${MIN_QUANTITY} e ${MAX_QUANTITY}.` });
  }

  for (const f of product.customization) {
    if (!isFieldVisible(f, selections)) continue;
    const v = selections[f.id];

    if (f.type === 'single') {
      const id = typeof v === 'string' ? v : '';
      if (!id) {
        if (f.required) issues.push({ fieldId: f.id, message: `Escolha uma opção de ${f.label.toLowerCase()}.` });
        continue;
      }
      const c = findChoice(f, id);
      if (!c) issues.push({ fieldId: f.id, message: `A opção escolhida em ${f.label.toLowerCase()} não existe mais. Escolha outra.` });
      else if (c.available === false) issues.push({ fieldId: f.id, message: `“${c.label}” está indisponível. Escolha outra opção.` });
    } else if (f.type === 'multiple') {
      const ids = asArray(v);
      const min = f.min ?? (f.required ? 1 : 0);
      if (ids.length < min) {
        issues.push({ fieldId: f.id, message: min === 1 ? `Escolha ao menos uma opção de ${f.label.toLowerCase()}.` : `Escolha ao menos ${min} opções de ${f.label.toLowerCase()}.` });
      }
      if (f.max !== undefined && ids.length > f.max) {
        issues.push({ fieldId: f.id, message: `Escolha no máximo ${f.max} opções de ${f.label.toLowerCase()}.` });
      }
      for (const id of ids) {
        const c = findChoice(f, id);
        if (!c || c.available === false) {
          issues.push({ fieldId: f.id, message: `Uma das opções de ${f.label.toLowerCase()} está indisponível. Revise a seleção.` });
          break;
        }
      }
    } else if (f.type === 'number') {
      if (v === undefined || v === '') {
        if (f.required) issues.push({ fieldId: f.id, message: `Informe ${f.label.toLowerCase()}.` });
        continue;
      }
      const n = Number(v);
      if (!Number.isInteger(n)) issues.push({ fieldId: f.id, message: `Use um número inteiro em ${f.label.toLowerCase()}.` });
      else if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) {
        issues.push({ fieldId: f.id, message: `${f.label}: escolha um valor entre ${f.min ?? 0} e ${f.max ?? '∞'}.` });
      }
    } else if (f.type === 'date') {
      const t = asText(v);
      if (!t) {
        if (f.required) issues.push({ fieldId: f.id, message: `Informe a ${f.label.toLowerCase()}.` });
        continue;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) {
        issues.push({ fieldId: f.id, message: 'Data inválida. Use o seletor de data.' });
      } else if (ctx.now && ctx.minLeadDays !== undefined) {
        const min = new Date(ctx.now.getFullYear(), ctx.now.getMonth(), ctx.now.getDate() + ctx.minLeadDays);
        const [y, m, d] = t.split('-').map(Number);
        if (new Date(y, m - 1, d) < min) {
          issues.push({ fieldId: f.id, message: `Precisamos de pelo menos ${ctx.minLeadDays} dias de antecedência.` });
        }
      }
    } else {
      const t = asText(v);
      if (!t && f.required) issues.push({ fieldId: f.id, message: `Preencha ${f.label.toLowerCase()}.` });
      if (f.maxLength && t.length > f.maxLength) {
        issues.push({ fieldId: f.id, message: `${f.label}: use até ${f.maxLength} caracteres (atual: ${t.length}).` });
      }
    }
  }
  return issues;
}

// ---------------------------------------------------------------- quoting

/** Calcula o orçamento de um item. Assume seleções já validadas; ignora valores inválidos com segurança. */
export function quoteLine(product: Product, selections: Selections, quantity: number): LineQuote {
  const qty = Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(quantity) || MIN_QUANTITY));
  const components: PriceComponent[] = [];

  const pushChoice = (f: CustomizationField, c: OptionChoice) => {
    const kind: PriceKind = c.priceMode === 'on-request' ? 'on-request' : 'fixed';
    const amount = kind === 'fixed' ? Math.trunc(c.priceDelta ?? 0) : 0;
    if (kind === 'fixed' && amount === 0) return;
    components.push({ fieldId: f.id, fieldLabel: f.label, label: c.label, amount, scope: c.priceScope ?? 'unit', kind });
  };

  for (const f of product.customization) {
    if (!isFieldVisible(f, selections)) continue;
    const v = selections[f.id];
    if (f.type === 'single' || f.type === 'multiple') {
      for (const id of asArray(v)) {
        const c = findChoice(f, id);
        if (c && c.available !== false) pushChoice(f, c);
      }
    } else if (f.type === 'number') {
      const n = Math.trunc(Number(v));
      if (f.pricePerUnit && Number.isFinite(n) && n > 0) {
        components.push({ fieldId: f.id, fieldLabel: f.label, label: `${f.label} (${n})`, amount: f.pricePerUnit * n, scope: 'unit', kind: 'fixed' });
      }
    } else if (f.type === 'text' || f.type === 'textarea') {
      if (!asText(v)) continue;
      if (f.onRequestWhenFilled) {
        components.push({ fieldId: f.id, fieldLabel: f.label, label: f.label, amount: 0, scope: 'line', kind: 'on-request' });
      } else if (f.priceWhenFilled) {
        components.push({ fieldId: f.id, fieldLabel: f.label, label: f.label, amount: f.priceWhenFilled, scope: 'unit', kind: 'fixed' });
      }
    }
  }

  const fixed = components.filter((c) => c.kind === 'fixed');
  const unitAdditions = fixed.filter((c) => c.scope === 'unit').reduce((s, c) => s + c.amount, 0);
  const lineAdditions = fixed.filter((c) => c.scope === 'line').reduce((s, c) => s + c.amount, 0);
  const unitPrice = product.basePrice + unitAdditions;

  return {
    productId: product.id,
    basePrice: product.basePrice,
    unitAdditions,
    lineAdditions,
    unitPrice,
    quantity: qty,
    subtotal: unitPrice * qty + lineAdditions,
    components,
    onRequest: components.filter((c) => c.kind === 'on-request'),
  };
}

// ---------------------------------------------------------------- cart

export type Fulfillment = 'retirada' | 'entrega' | null;

export interface CartQuoteOptions {
  fulfillment: Fulfillment;
  /** null = taxa definida pelo atendimento */
  deliveryFee: Cents | null;
  fees?: { id: string; label: string; amount: Cents }[];
  discounts?: { id: string; label: string; amount: Cents; minSubtotal?: Cents }[];
}

export interface CartQuote {
  itemsSubtotal: Cents;
  discounts: { label: string; amount: Cents }[];
  discountTotal: Cents;
  fees: { label: string; amount: Cents }[];
  feeTotal: Cents;
  deliveryFee: Cents | null;
  /** entrega escolhida mas sem taxa conhecida */
  deliveryPending: boolean;
  /** total dos valores CONHECIDOS */
  total: Cents;
  hasOnRequest: boolean;
  onRequestCount: number;
}

export function quoteCart(lines: LineQuote[], opts: CartQuoteOptions): CartQuote {
  const itemsSubtotal = lines.reduce((s, l) => s + l.subtotal, 0);
  const discounts = (opts.discounts ?? [])
    .filter((d) => d.amount > 0 && itemsSubtotal >= (d.minSubtotal ?? 0))
    .map((d) => ({ label: d.label, amount: d.amount }));
  const discountTotal = Math.min(itemsSubtotal, discounts.reduce((s, d) => s + d.amount, 0));
  const fees = lines.length ? (opts.fees ?? []).map((f) => ({ label: f.label, amount: f.amount })) : [];
  const feeTotal = fees.reduce((s, f) => s + f.amount, 0);

  let deliveryFee: Cents | null = null;
  let deliveryPending = false;
  if (opts.fulfillment === 'entrega') {
    if (opts.deliveryFee === null) deliveryPending = true;
    else deliveryFee = opts.deliveryFee;
  } else if (opts.fulfillment === 'retirada') {
    deliveryFee = 0;
  }

  const onRequestCount = lines.reduce((s, l) => s + l.onRequest.length, 0);
  return {
    itemsSubtotal,
    discounts,
    discountTotal,
    fees,
    feeTotal,
    deliveryFee,
    deliveryPending,
    total: Math.max(0, itemsSubtotal - discountTotal + feeTotal + (deliveryFee ?? 0)),
    hasOnRequest: onRequestCount > 0,
    onRequestCount,
  };
}

/** Rótulo de preço de uma opção para a UI (mesma regra do cálculo). */
export function choicePriceLabel(c: OptionChoice, format: (c: Cents) => string): string | null {
  if (c.priceMode === 'on-request') return 'sob consulta';
  if (c.priceDelta && c.priceDelta > 0) return `+ ${format(c.priceDelta)}${c.priceScope === 'line' ? ' por item' : ''}`;
  return null;
}
