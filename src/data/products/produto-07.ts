import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DfZdalpRmAF).
 */
const product: Product = {
  id: 'produto-07',
  slug: 'bolo-festival-de-morango',
  name: 'Festival de Morango',
  headline: 'Vestido de rosa, coroado com morangos e calda brilhante.',
  subheadline: 'Laterais texturizadas em rosa suave e topo repleto de morangos e redução.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'presente', 'casamento'],
  collectionIds: ['assinatura'],
  shortDescription: 'Bolo espatulado em rosa com calda e morangos partidos no topo.',
  sensoryDescription: [
    'As laterais em rosa texturizado anunciam a delicadeza do bolo antes mesmo da primeira fatia.',
    'No topo, uma coroa de morangos partidos envolve o centro de calda vermelha brilhante e rosetas cremosas — feito para conquistar primeiro pelos olhos e depois pelo paladar.',
  ],
  flavorNotes: ['Morango', 'Calda frutada', 'Creme suave'],
  textureNotes: ['Massa fofinha', 'Recheio cremoso', 'Redução de morango'],
  ingredients: ['[EXEMPLO] Massa branca a confirmar', '[EXEMPLO] Recheio cremoso', '[EXEMPLO] Morangos e calda'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários', 'Comemorações especiais', 'Presentes'],
  highlights: [],
  emotionalBenefits: ['Encantar à primeira vista', 'Tornar o parabéns inesquecível'],
  basePrice: 13800,
  customizationIntro: 'Escolha o tamanho e personalize cada detalhe.',
  customization: [
    demoSizeField([0, 6200, 11800]),
    {
      id: 'recheio',
      label: 'Recheio',
      helper: 'Escolha o creme que acompanha os morangos.',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'creme-branco', label: 'Creme branco suave com morangos', isDefault: true },
        { id: 'ninho', label: 'Mousse cremoso com geleia de morango', priceDelta: 1200 },
        { id: 'chocolate-branco', label: 'Ganache de chocolate branco', priceDelta: 1800 },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-07/main.webp',
    alt: 'Bolo redondo com cobertura espatulada rosa em frisos, decorado no topo com rosetas de creme, morangos cortados ao meio e redução brilhante de morango no centro',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.48, y: 0.55 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#FAD9E4', bgDeep: '#F2B6CA', ink: '#5D102B', accent: '#D3094F' },
  availability: 'available',
  status: 'published',
  order: 5,
  featured: false,
  relatedIds: ['produto-01', 'produto-05', 'produto-03'],
  seo: {
    title: 'Bolo Festival de Morango | DJI Confeitaria',
    description: 'Bolo decorado em rosa com calda e morangos no topo. Monte seu orçamento e encomende pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
