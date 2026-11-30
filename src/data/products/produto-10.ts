import type { Product } from '../../types/product';
import { demoNotesField, demoPackagingField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DWBhlGbDv89 — Casca Brownie Ferrero Rocher).
 */
const product: Product = {
  id: 'produto-10',
  slug: 'casca-brownie-ferrero',
  name: 'Casca Brownie Ferrero',
  headline: 'Casca de brownie macia transbordando chocolate e avelã.',
  subheadline: 'Recheio ultra cremoso no sabor Ferrero Rocher com crocante e medalhão dourado.',
  categoryId: 'docinhos',
  occasionIds: ['presente', 'aniversario'],
  collectionIds: ['assinatura'],
  shortDescription: 'Casca de brownie recheada no sabor Ferrero Rocher com crocante.',
  sensoryDescription: [
    'No lugar da casca tradicional, uma base densa e úmida de brownie envolve uma camada farta de creme de chocolate com avelã que escorre a cada colherada.',
    'Finalizada com castanhas trituradas, docinhos crocantes e o selo dourado da Dji Confeitaria — um presente pensado para quem é apaixonado por chocolate.',
  ],
  flavorNotes: ['Brownie intenso', 'Chocolate com avelã', 'Castanha tostada'],
  textureNotes: ['Recheio ultra cremoso', 'Base macia de brownie', 'Finalização crocante'],
  ingredients: ['[EXEMPLO] Brownie de chocolate', '[EXEMPLO] Creme de chocolate e avelã', '[EXEMPLO] Xerém crocante'],
  allergens: ['[EXEMPLO] Contém glúten, leite, ovos, avelã e amendoim/castanhas'],
  occasions: ['Presentes especiais', 'Datas comemorativas', 'Para amantes de chocolate'],
  highlights: [],
  emotionalBenefits: ['Surpreender no presente', 'Indulgência a cada colherada'],
  basePrice: 7800,
  customizationIntro: 'Personalize a apresentação do seu pedido.',
  customization: [
    {
      id: 'acabamento',
      label: 'Sabor',
      helper: 'Escolha a versão do recheio na casca de brownie.',
      type: 'single',
      group: 'essentials',
      required: true,
      choices: [
        { id: 'ferrero', label: 'Ferrero Rocher (chocolate, avelã e crocante)', isDefault: true },
        { id: 'brigadeiro-brownie', label: 'Brigadeiro Intenso com Pedaços de Brownie' },
        { id: 'duo-ninho-nutella', label: 'Duo Creme Branco & Avelã', priceDelta: 500 },
      ],
    },
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-10/main.webp',
    alt: 'Casca de brownie recheada com creme escuro de chocolate e avelã escorrendo entre duas metades, coberta com crocante, docinhos Ferrero e selo dourado Dji Confeitaria',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.52 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#3A1F14', bgDeep: '#1B0D07', ink: '#FCEEE4', accent: '#C9933B' },
  availability: 'on-request',
  status: 'published',
  order: 10,
  featured: false,
  relatedIds: ['produto-11', 'produto-12', 'produto-04'],
  seo: {
    title: 'Casca Brownie Ferrero Rocher | DJI Confeitaria',
    description: 'Casca de brownie artesanal recheada no sabor Ferrero Rocher. Consulte disponibilidade e peça pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
