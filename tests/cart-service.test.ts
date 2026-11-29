import { describe, expect, it } from 'vitest';
import { addLine, describeSelections, lineIdFor, removeLine, replaceLine, restoreCart, setQuantity } from '../src/services/cart-service';
import { cake } from './fixtures';

describe('cart-service', () => {
  it('mesma personalização soma quantidade; diferente vira item separado', () => {
    let lines = addLine([], cake, { tamanho: 'p' }, 1);
    lines = addLine(lines, cake, { tamanho: 'p' }, 2);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(3);
    lines = addLine(lines, cake, { tamanho: 'p', msg: 'Ana' }, 1);
    expect(lines).toHaveLength(2);
  });

  it('ordem de seleção múltipla não altera a identidade do item', () => {
    expect(lineIdFor(cake, { tamanho: 'p', add: ['a', 'b'] })).toBe(lineIdFor(cake, { tamanho: 'p', add: ['b', 'a'] }));
  });

  it('editar item para personalização igual à de outro unifica os dois', () => {
    let lines = addLine([], cake, { tamanho: 'p' }, 1);
    lines = addLine(lines, cake, { tamanho: 'g' }, 1);
    lines = replaceLine(lines, lines[1].lineId, cake, { tamanho: 'p' }, 2);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(3);
  });

  it('editar preserva a posição do item', () => {
    let lines = addLine([], cake, { tamanho: 'p' }, 1);
    lines = addLine(lines, cake, { tamanho: 'g' }, 1);
    lines = replaceLine(lines, lines[0].lineId, cake, { tamanho: 'p', msg: 'Oi' }, 1);
    expect(lines[0].selections.msg).toBe('Oi');
  });

  it('altera quantidade dentro dos limites e remove', () => {
    let lines = addLine([], cake, { tamanho: 'p' }, 1);
    lines = setQuantity(lines, lines[0].lineId, 50);
    expect(lines[0].quantity).toBe(20);
    expect(removeLine(lines, lines[0].lineId)).toHaveLength(0);
  });

  it('restaura carrinho revalidando contra o catálogo', () => {
    const saved = [
      { productId: 't-cake', selections: { tamanho: 'g' }, quantity: 2, snapshotName: 'Bolo Teste' },
      { productId: 'sumiu', selections: {}, quantity: 1, snapshotName: 'Produto Antigo' },
      { productId: 't-cake', selections: { tamanho: 'removida' }, quantity: 1, snapshotName: 'Bolo Teste' },
      'lixo',
    ];
    const r = restoreCart(saved, (id) => (id === 't-cake' ? cake : undefined));
    expect(r.lines).toHaveLength(2);
    expect(r.notices.some((n) => n.includes('Produto Antigo'))).toBe(true);
    expect(r.notices.some((n) => n.includes('mudaram'))).toBe(true);
  });

  it('restaura com segurança dados corrompidos', () => {
    expect(restoreCart(null, () => cake).lines).toEqual([]);
    expect(restoreCart({ a: 1 }, () => cake).lines).toEqual([]);
  });

  it('descreve seleções em linguagem natural com metadados de tamanho', () => {
    const d = describeSelections(cake, { tamanho: 'p', add: ['a', 'c'], cor: 'rosa' });
    expect(d.find((x) => x.fieldId === 'tamanho')?.value).toBe('Pequeno (10 fatias)');
    expect(d.find((x) => x.fieldId === 'add')?.value).toBe('Morangos, Caixa presente');
  });
});
