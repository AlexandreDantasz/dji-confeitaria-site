import type { Product } from '../../types/product';
import { demoNotesField } from './_demo-fields';

/** ⚠️ PRODUTO DEMONSTRATIVO (somente catálogo, fora do carrossel). */
const product: Product = {
  id: 'produto-04',
  slug: 'caixa-brigadeiros-demo',
  name: 'Caixa de Brigadeiros',
  headline: 'Pequenos gestos, grandes lembranças.',
  subheadline: 'Uma caixa para presentear ou completar a mesa.',
  categoryId: 'docinhos',
  occasionIds: ['presente', 'aniversario'],
  shortDescription: 'Brigadeiros sortidos em caixa para presente.',
  sensoryDescription: ['Doces de colher na medida de uma mordida, para acompanhar o bolo ou presentear.'],
  flavorNotes: ['Chocolate', 'Doce de leite'],
  textureNotes: ['Macio', 'Granulado crocante'],
  ingredients: ['[EXEMPLO] A confirmar'],
  allergens: ['[EXEMPLO] Contém leite'],
  occasions: ['Presentes', 'Complemento de festa'],
  highlights: [],
  emotionalBenefits: ['Carinho em formato pequeno'],
  basePrice: 4500,
  servings: '12 unidades',
  customization: [
    {
      id: 'sabores',
      label: 'Sabores',
      helper: 'Escolha até 3 sabores.',
      type: 'multiple',
      group: 'essentials',
      required: true,
      min: 1,
      max: 3,
      choices: [
        { id: 'tradicional', label: 'Tradicional', isDefault: true },
        { id: 'branco', label: 'Branco' },
        { id: 'pistache', label: 'Pistache', priceDelta: 600 },
        { id: 'morango', label: 'Morango' },
      ],
    },
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-04/main.svg',
    alt: 'Ilustração demonstrativa de caixa com brigadeiros',
    width: 800,
    height: 800,
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#F7D9C4', bgDeep: '#EBB99A', ink: '#4A2416', accent: '#B8673E' },
  availability: 'available',
  status: 'published',
  order: 4,
  featured: false,
  relatedIds: ['produto-01'],
  seo: { title: 'Caixa de Brigadeiros (exemplo)', description: 'Brigadeiros sortidos para presente.' },
  isDemo: true,
};

export default product;
