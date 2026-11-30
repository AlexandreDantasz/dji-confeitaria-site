import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DgAH-_tRWoh).
 */
const product: Product = {
  id: 'produto-03',
  slug: 'bolo-chocolate-brownie-morango',
  name: 'Chocolate, Brownie & Morango',
  headline: 'Cobertura de chocolate, pedaços de brownie e morangos.',
  subheadline: 'Camadas intensas de chocolate com brownie macio e o frescor do morango no topo.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'presente', 'corporativo'],
  collectionIds: ['assinatura'],
  shortDescription: 'Bolo com cobertura generosa de chocolate, brownie e morangos.',
  sensoryDescription: [
    'Uma cobertura generosa de chocolate brilhante que escorre delicadamente pelas laterais espatuladas e abraça pedaços macios de brownie.',
    'No centro, morangos partidos trazem frescor e contraste para equilibrar a intensidade do cacau em cada fatia.',
  ],
  flavorNotes: ['Chocolate intenso', 'Brownie', 'Morango'],
  textureNotes: ['Cobertura cremosa', 'Pedaços de brownie', 'Massa macia'],
  ingredients: ['[EXEMPLO] Massa a confirmar', '[EXEMPLO] Cobertura de chocolate', '[EXEMPLO] Brownie e morangos'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários', 'Comemorações', 'Presentes especiais'],
  highlights: [],
  emotionalBenefits: ['Celebrar com quem você ama', 'Protagonista da mesa'],
  basePrice: 14500,
  customizationIntro: 'Escolha o tamanho e os detalhes para a sua comemoração.',
  customization: [
    demoSizeField([0, 6500, 12000]),
    {
      id: 'recheio',
      label: 'Recheio',
      helper: 'Escolha a combinação interna do seu bolo.',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'brigadeiro', label: 'Brigadeiro cremoso', isDefault: true },
        { id: 'ninho-morango', label: 'Creme com morangos', priceDelta: 1500 },
        { id: 'duo', label: 'Duo chocolate & creme branco', priceDelta: 1500 },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-03/main.webp',
    alt: 'Bolo redondo espatulado em branco com cobertura drip de chocolate escuro, decorado com rosetas, pedaços de brownie e morangos no topo',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.48 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: {
    basePath: 'assets/animations/produto-03',
    prefix: 'frame_',
    extension: 'webp',
    padLength: 4,
    frameCount: 0,
    startFrame: 1,
    fps: 24,
    mode: 'loop',
    loop: true,
    poster: null,
    recommendedResolution: '1080x1080',
  },
  palette: { bg: '#3E2219', bgDeep: '#1F0F0A', ink: '#FFF3EB', accent: '#D3094F' },
  availability: 'available',
  status: 'published',
  order: 3,
  featured: true,
  relatedIds: ['produto-07', 'produto-08', 'produto-04'],
  seo: {
    title: 'Bolo de Chocolate com Brownie e Morangos | DJI Confeitaria',
    description: 'Bolo personalizado com cobertura de chocolate, pedaços de brownie e morangos. Monte seu orçamento e peça pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
