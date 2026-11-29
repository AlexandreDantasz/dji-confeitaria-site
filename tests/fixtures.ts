import type { Product } from '../src/types/product';

/** Produto de teste independente do catálogo demonstrativo. */
export const cake: Product = {
  id: 't-cake', slug: 't-cake', name: 'Bolo Teste', headline: '', subheadline: '', categoryId: 'bolos', occasionIds: [],
  shortDescription: '', sensoryDescription: [], flavorNotes: [], textureNotes: [], ingredients: [], allergens: [], occasions: [],
  highlights: [], emotionalBenefits: [], basePrice: 10000,
  customization: [
    { id: 'tamanho', label: 'Tamanho', type: 'single', group: 'essentials', role: 'size', required: true, choices: [
      { id: 'p', label: 'Pequeno', isDefault: true, meta: { servings: '10 fatias' } },
      { id: 'g', label: 'Grande', priceDelta: 5000 },
      { id: 'x', label: 'Gigante', priceDelta: 9000, available: false },
    ] },
    { id: 'add', label: 'Adicionais', type: 'multiple', group: 'extras', max: 2, choices: [
      { id: 'a', label: 'Morangos', priceDelta: 1500 },
      { id: 'b', label: 'Macarons', priceMode: 'on-request' },
      { id: 'c', label: 'Caixa presente', priceDelta: 1800, priceScope: 'line' },
    ] },
    { id: 'msg', label: 'Mensagem', type: 'text', group: 'personalize', maxLength: 10, priceWhenFilled: 1000, role: 'message' },
    { id: 'topo', label: 'Topo personalizado', type: 'textarea', group: 'extras', onRequestWhenFilled: true },
    { id: 'velas', label: 'Velas', type: 'number', group: 'extras', min: 0, max: 5, pricePerUnit: 200 },
    { id: 'cor', label: 'Cor do laço', type: 'single', group: 'extras', dependsOn: { fieldId: 'add', values: ['c'] }, required: true, choices: [
      { id: 'rosa', label: 'Rosa' },
    ] },
    { id: 'obs', label: 'Observações', type: 'textarea', group: 'details', role: 'notes' },
  ],
  media: { main: 'x.svg', alt: '', width: 1, height: 1 }, animation: null,
  palette: { bg: '#fff', bgDeep: '#fff', ink: '#000', accent: '#000' },
  availability: 'available', status: 'published', order: 1, featured: false, seo: { title: '', description: '' },
};
