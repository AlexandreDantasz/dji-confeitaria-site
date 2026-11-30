import type { Product } from '../../types/product';
import { demoNotesField, demoPackagingField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DgARy_YpdqQ & reel DgAHsWkMANE — Show de Fatias).
 */
const product: Product = {
  id: 'produto-09',
  slug: 'show-de-fatias-supreme',
  name: 'Show de Fatias',
  headline: 'Camadas altas, massa fofinha e recheio generoso.',
  subheadline: 'A experiência dos bolos da Dji em fatias fartas para adoçar o seu dia.',
  categoryId: 'bolos',
  occasionIds: ['presente', 'corporativo', 'aniversario'],
  collectionIds: ['assinatura'],
  shortDescription: 'Fatia alta de bolo em camadas com duplo recheio cremoso e docinho.',
  sensoryDescription: [
    'Três camadas de massa escura e fofinha intercaladas com duas camadas fartas de creme aveludado e cobertura com docinho no topo.',
    'Perfeita para matar a vontade de um bolo bem recheado a qualquer hora ou montar um combo de fatias para dividir no trabalho e em família.',
  ],
  flavorNotes: ['Cacau', 'Creme aveludado', 'Doçura equilibrada'],
  textureNotes: ['Massa fofinha', 'Duplo recheio', 'Camadas altas'],
  ingredients: ['[EXEMPLO] Massa de chocolate', '[EXEMPLO] Recheio cremoso artesanal'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Pausa doce do dia', 'Presente rápido', 'Confraternização'],
  highlights: [],
  emotionalBenefits: ['Adoçar o dia sem esperar festa', 'Provar diferentes sabores'],
  basePrice: 1800,
  servings: '1 fatia generosa (≈ 220 g)',
  customizationIntro: 'Escolha o sabor da sua fatia.',
  customization: [
    {
      id: 'sabor-fatia',
      label: 'Sabor',
      helper: 'Consulte os sabores do dia preparados na vitrine.',
      type: 'single',
      group: 'essentials',
      required: true,
      choices: [
        { id: 'choc-creme', label: 'Chocolate com Creme & Docinho', isDefault: true },
        { id: 'choc-brownie-morango', label: 'Chocolate com Brownie & Morango', priceDelta: 200 },
        { id: 'morango-chantilly', label: 'Rosa com Morango & Calda' },
        { id: 'crocante', label: 'Crocante com Brigadeiro' },
        { id: 'coco', label: 'Coco & Creme Delicado' },
      ],
    },
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-09/main.webp',
    alt: 'Fatia alta de bolo de chocolate servida na espátula, exibindo três camadas de massa escura, duas camadas generosas de recheio cremoso amarelo-claro e um docinho no topo',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.48, y: 0.5 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#3B2316', bgDeep: '#1D1009', ink: '#FFF4E4', accent: '#E09F3E' },
  availability: 'available',
  status: 'published',
  order: 9,
  featured: false,
  relatedIds: ['produto-03', 'produto-08', 'produto-07'],
  seo: {
    title: 'Show de Fatias — Fatia de Bolo Recheada | DJI Confeitaria',
    description: 'Fatias altas de bolo artesanal com massa fofinha e recheio generoso. Escolha seu sabor e peça pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
