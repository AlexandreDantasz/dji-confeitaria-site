import type { Product } from '../../types/product';
import { demoNotesField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DWRKMnbDsIq — Dueto Perfeito).
 */
const product: Product = {
  id: 'produto-11',
  slug: 'dueto-perfeito-presente',
  name: 'Dueto Perfeito',
  headline: 'Dois sabores lado a lado, prontos para presentear.',
  subheadline: 'Caixa presenteável com duas metades recheadas à sua escolha e colher.',
  categoryId: 'docinhos',
  occasionIds: ['presente', 'aniversario'],
  collectionIds: ['assinatura'],
  shortDescription: 'Caixa com dupla de cascas recheadas em sabores à sua escolha.',
  sensoryDescription: [
    'Para quem nunca consegue escolher um sabor só: duas metades generosamente recheadas lado a lado na mesma caixa de presente.',
    'Você escolhe a combinação de sabores — do creme com Oreo ao crocante dourado — e recebe tudo pronto para encantar quem você ama.',
  ],
  flavorNotes: ['Oreo & Creme', 'Crocante de amendoim', 'Chocolate'],
  textureNotes: ['Dupla de texturas', 'Recheio de colher', 'Topo decorado'],
  ingredients: ['[EXEMPLO] Chocolate, creme artesanal, biscoito Oreo e crocante'],
  allergens: ['[EXEMPLO] Contém glúten, leite, ovos, soja e amendoim/castanhas'],
  occasions: ['Presentes', 'Datas especiais', 'Para dividir a dois'],
  highlights: ['Acompanha sacola presente'],
  emotionalBenefits: ['Presente pronto para encantar', 'Dois sabores na mesma experiência'],
  basePrice: 8900,
  customizationIntro: 'Escolha os dois sabores do seu Dueto.',
  customization: [
    {
      id: 'sabores-dueto',
      label: 'Sabores',
      helper: 'Selecione os 2 sabores que vão compor a sua caixa.',
      type: 'multiple',
      group: 'essentials',
      required: true,
      min: 2,
      max: 2,
      choices: [
        { id: 'oreo', label: 'Creme com Biscoito Oreo' },
        { id: 'ferrero-crocante', label: 'Crocante com Amendoim & Brigadeiro' },
        { id: 'brownie-chocolate', label: 'Brownie com Brigadeiro Cremoso' },
        { id: 'ninho-geleia', label: 'Creme Suave com Geleia de Morango' },
      ],
    },
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-11/main.webp',
    alt: 'Caixa de presente aberta com duas metades recheadas de colher: uma de creme branco com biscoitos Oreo e selo Dji Confeitaria, e outra coberta com crocante e docinhos',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.5 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#EFE7DC', bgDeep: '#D6C4AE', ink: '#332014', accent: '#A85F2A' },
  availability: 'available',
  status: 'published',
  order: 11,
  featured: false,
  relatedIds: ['produto-04', 'produto-10', 'produto-12'],
  seo: {
    title: 'Dueto Perfeito para Presente | DJI Confeitaria',
    description: 'Caixa presente com dois sabores recheados de colher à sua escolha e sacola presente. Encomende pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
