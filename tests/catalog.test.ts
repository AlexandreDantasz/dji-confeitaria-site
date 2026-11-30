import { describe, expect, it } from 'vitest';
import { allProducts } from '../src/data/products';
import { initialSelections, quoteLine, validateSelections } from '../src/services/pricing-engine';

/** Integridade do catálogo — também protege produtos reais cadastrados pelo agente. */
describe('catálogo', () => {
  it('IDs e slugs únicos', () => {
    expect(new Set(allProducts.map((p) => p.id)).size).toBe(allProducts.length);
    expect(new Set(allProducts.map((p) => p.slug)).size).toBe(allProducts.length);
  });

  it.each(allProducts.map((p) => [p.id, p] as const))('%s: centavos inteiros e opções coerentes', (_id, p) => {
    expect(Number.isInteger(p.basePrice) && p.basePrice > 0).toBe(true);
    for (const f of p.customization) {
      const ids = (f.choices ?? []).map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const c of f.choices ?? []) {
        if (c.priceDelta !== undefined) expect(Number.isInteger(c.priceDelta)).toBe(true);
      }
      if (f.dependsOn) expect(p.customization.some((x) => x.id === f.dependsOn!.fieldId)).toBe(true);
    }
    expect(quoteLine(p, initialSelections(p), 1).subtotal).toBeGreaterThan(0);
  });

  it('há ao menos 1 produto publicado em destaque para o carrossel', () => {
    expect(allProducts.filter((p) => p.featured && p.status === 'published').length).toBeGreaterThanOrEqual(1);
  });

  it('padrões só geram erro em campos obrigatórios (que começam sem escolha)', () => {
    for (const p of allProducts) {
      const required = p.customization.filter((f) => f.required).map((f) => f.id);
      validateSelections(p, initialSelections(p), 1).forEach((i) => expect(required).toContain(i.fieldId));
    }
  });

  it('o site nunca pré-escolhe uma opção obrigatória', () => {
    for (const p of allProducts) {
      const s = initialSelections(p);
      p.customization.filter((f) => f.required && (f.type === 'single' || f.type === 'multiple')).forEach((f) => expect(s[f.id]).toBeUndefined());
    }
  });
});
