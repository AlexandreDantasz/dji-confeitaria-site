/**
 * CART SERVICE — operações puras sobre o carrinho + persistência local tolerante a falhas.
 * O carrinho guarda o mínimo necessário (produto, seleções, quantidade). Preços, nomes e imagens
 * são SEMPRE derivados do catálogo atual via pricing-engine — impossível divergir entre telas.
 */
import type { Product, SelectionValue, Selections } from '../types/product';
import { MAX_QUANTITY, MIN_QUANTITY, initialSelections, isFieldVisible, normalizeSelections, validateSelections } from './pricing-engine';

export interface CartLine {
  lineId: string;
  productId: string;
  selections: Selections;
  quantity: number;
  /** nome no momento da adição — usado só para avisar se o produto sair do catálogo */
  snapshotName: string;
  addedAt: number;
}

function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
}

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Mesma personalização => mesmo ID; personalizações diferentes => itens separados. */
export function lineIdFor(product: Product, selections: Selections): string {
  return `${product.id}-${hash(stableStringify(normalizeSelections(product, selections)))}`;
}

const clampQty = (q: number) => Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(q) || MIN_QUANTITY));

export function addLine(lines: CartLine[], product: Product, selections: Selections, quantity: number, now = Date.now()): CartLine[] {
  const normalized = normalizeSelections(product, selections);
  const lineId = lineIdFor(product, normalized);
  const existing = lines.find((l) => l.lineId === lineId);
  if (existing) {
    return lines.map((l) => (l.lineId === lineId ? { ...l, quantity: clampQty(l.quantity + quantity) } : l));
  }
  return [...lines, { lineId, productId: product.id, selections: normalized, quantity: clampQty(quantity), snapshotName: product.name, addedAt: now }];
}

/** Edita um item. Se a nova personalização for igual à de outro item, os dois são unificados. */
export function replaceLine(lines: CartLine[], lineId: string, product: Product, selections: Selections, quantity: number): CartLine[] {
  const idx = lines.findIndex((l) => l.lineId === lineId);
  if (idx < 0) return addLine(lines, product, selections, quantity);
  const normalized = normalizeSelections(product, selections);
  const newId = lineIdFor(product, normalized);
  const twin = lines.find((l) => l.lineId === newId && l.lineId !== lineId);
  if (twin) {
    return lines
      .filter((l) => l.lineId !== lineId)
      .map((l) => (l.lineId === newId ? { ...l, quantity: clampQty(l.quantity + quantity) } : l));
  }
  const next = [...lines];
  next[idx] = { ...lines[idx], lineId: newId, selections: normalized, quantity: clampQty(quantity), snapshotName: product.name };
  return next;
}

export function setQuantity(lines: CartLine[], lineId: string, quantity: number): CartLine[] {
  return lines.map((l) => (l.lineId === lineId ? { ...l, quantity: clampQty(quantity) } : l));
}

export function removeLine(lines: CartLine[], lineId: string): CartLine[] {
  return lines.filter((l) => l.lineId !== lineId);
}

export interface RestoreResult {
  lines: CartLine[];
  notices: string[];
}

/**
 * Revalida um carrinho salvo contra o catálogo ATUAL:
 * produtos removidos/indisponíveis saem; opções inexistentes são descartadas e o cliente é avisado.
 */
export function restoreCart(raw: unknown, findProduct: (id: string) => Product | undefined): RestoreResult {
  const notices: string[] = [];
  if (!Array.isArray(raw)) return { lines: [], notices };
  let lines: CartLine[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Partial<CartLine>;
    if (typeof r.productId !== 'string') continue;
    const product = findProduct(r.productId);
    const name = typeof r.snapshotName === 'string' ? r.snapshotName : 'Um produto';
    if (!product || product.availability === 'unavailable') {
      notices.push(`${name} não está mais disponível e foi retirado do seu orçamento.`);
      continue;
    }
    const sel = r.selections && typeof r.selections === 'object' ? (r.selections as Selections) : {};
    const normalized = normalizeSelections(product, sel);
    const qty = typeof r.quantity === 'number' ? r.quantity : 1;
    const issues = validateSelections(product, normalized, clampQty(qty));
    if (stableStringify(normalized) !== stableStringify(sel) || issues.length) {
      notices.push(`Algumas opções de ${product.name} mudaram. Revise o item antes de enviar.`);
    }
    lines = addLine(lines, product, normalized, qty, typeof r.addedAt === 'number' ? r.addedAt : Date.now());
  }
  return { lines, notices };
}

/** Itens que precisam de revisão (seleção inválida após mudança de catálogo). */
export function lineNeedsReview(line: CartLine, product: Product): boolean {
  return validateSelections(product, line.selections, line.quantity).length > 0;
}

// ---------------------------------------------------------------- persistence

/** Dados guardados no aparelho expiram após `days` sem uso (minimização — LGPD art. 6º, III). */
export function isStale(lastUse: number | null | undefined, now: number, days: number): boolean {
  if (typeof lastUse !== 'number' || !Number.isFinite(lastUse)) return false; // sem registro: dado anterior ao controle, não apaga às cegas
  return now - lastUse > days * 24 * 60 * 60 * 1000;
}

export function removeKeys(keys: string[]): void {
  try {
    keys.forEach((k) => globalThis.localStorage?.removeItem(k));
  } catch {
    /* storage bloqueado: nada salvo, nada a apagar */
  }
}

export function loadJSON<T>(key: string): T | null {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveJSON(key: string, value: unknown): boolean {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // modo privado, cota cheia ou storage bloqueado — o carrinho segue em memória
  }
}

// ---------------------------------------------------------------- description (UI + WhatsApp)

export interface SelectionLine {
  fieldId: string;
  label: string;
  value: string;
  role?: string;
  group: string;
}

function sameSelection(a: SelectionValue | undefined, b: SelectionValue | undefined): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    const x = Array.isArray(a) ? a : [];
    const y = Array.isArray(b) ? b : [];
    return x.length === y.length && x.every((v) => y.includes(v));
  }
  return a === b;
}

/**
 * Descreve as escolhas do cliente em linguagem natural — mesma fonte para carrinho e mensagem.
 * Opcional que ficou no padrão (ex.: embalagem "Padrão") não aparece: não foi escolha do cliente.
 */
export function describeSelections(product: Product, selections: Selections): SelectionLine[] {
  const out: SelectionLine[] = [];
  const defaults = initialSelections(product);
  for (const f of product.customization) {
    if (!isFieldVisible(f, selections)) continue;
    const v = selections[f.id];
    if (!f.required && defaults[f.id] !== undefined && sameSelection(v, defaults[f.id])) continue;
    let value = '';
    if (f.type === 'single' || f.type === 'multiple') {
      const ids = Array.isArray(v) ? v : typeof v === 'string' ? [v] : [];
      value = ids.map((id) => f.choices?.find((c) => c.id === id)?.label).filter(Boolean).join(', ');
      if (f.role === 'size' && ids[0]) {
        const meta = f.choices?.find((c) => c.id === ids[0])?.meta;
        const extra = [meta?.weight, meta?.servings].filter(Boolean).join(' · ');
        if (extra) value += ` (${extra})`;
      }
    } else if (f.type === 'number') {
      if (typeof v === 'number' && v > 0) value = String(v);
    } else if (f.type === 'date') {
      if (typeof v === 'string' && v) value = v.split('-').reverse().join('/');
    } else if (typeof v === 'string') {
      value = v.trim();
    }
    if (value) out.push({ fieldId: f.id, label: f.label, value, role: f.role, group: f.group });
  }
  return out;
}
