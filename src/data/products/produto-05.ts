import type { Product } from '../../types/product';
import { demoNotesField } from './_demo-fields';

/** ⚠️ PRODUTO DEMONSTRATIVO (somente catálogo, disponibilidade sob consulta). */
const product: Product = {
  id: 'produto-05',
  slug: 'torta-limao-demo',
  name: 'Torta de Limão',
  headline: 'O frescor que equilibra a festa.',
  subheadline: 'Ácida, leve e delicadamente doce.',
  categoryId: 'tortas',
  occasionIds: ['corporativo', 'aniversario'],
  shortDescription: 'Base crocante, creme de limão e merengue.',
  sensoryDescription: ['Crocância na base, frescor no creme e a leveza do merengue no final.'],
  flavorNotes: ['Cítrico', 'Doce leve'],
  textureNotes: ['Base crocante', 'Merengue aerado'],
  ingredients: ['[EXEMPLO] A confirmar'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Sobremesa', 'Confraternizações'],
  highlights: [],
  emotionalBenefits: ['Leveza'],
  basePrice: 9800,
  servings: '10–12 fatias',
  customization: [demoNotesField],
  media: {
    main: 'assets/products/produto-05/main.svg',
    alt: 'Ilustração demonstrativa de torta de limão com merengue',
    width: 800,
    height: 800,
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#F4EFC4', bgDeep: '#E2D98E', ink: '#3B3608', accent: '#A69A1F' },
  availability: 'on-request',
  status: 'published',
  order: 5,
  featured: false,
  seo: { title: 'Torta de Limão (exemplo)', description: 'Torta de limão com merengue.' },
  isDemo: true,
};

export default product;
