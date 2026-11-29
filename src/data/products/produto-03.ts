import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/** ⚠️ PRODUTO DEMONSTRATIVO — dados de exemplo. */
const product: Product = {
  id: 'produto-03',
  slug: 'bolo-pistache-demo',
  name: 'Pistache',
  headline: 'Delicado na cor, marcante no sabor.',
  subheadline: 'Um bolo sereno, para celebrações que pedem elegância.',
  categoryId: 'bolos',
  occasionIds: ['casamento', 'presente'],
  collectionIds: ['assinatura'],
  shortDescription: 'Creme de pistache entre camadas leves.',
  sensoryDescription: [
    'O verde suave anuncia um sabor que se revela devagar: amendoado, cremoso, sem pressa.',
    'Feito para mesas bonitas e momentos em que cada detalhe importa.',
  ],
  flavorNotes: ['Amendoado', 'Suave', 'Levemente salgado'],
  textureNotes: ['Creme denso', 'Massa leve'],
  ingredients: ['[EXEMPLO] Massa clara', '[EXEMPLO] Creme de pistache'],
  allergens: ['[EXEMPLO] Contém glúten, leite, ovos e castanhas'],
  occasions: ['Casamentos', 'Presentes', 'Datas especiais'],
  highlights: ['[EXEMPLO] Diferencial a confirmar pela confeitaria'],
  emotionalBenefits: ['Sofisticação', 'Presentear com cuidado'],
  basePrice: 15500,
  customizationIntro: 'Escolha os detalhes desse momento.',
  customization: [
    demoSizeField([0, 7500, 14000]),
    {
      id: 'decoracao',
      label: 'Decoração',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'minimalista', label: 'Minimalista', isDefault: true },
        { id: 'pistache-triturado', label: 'Pistache triturado nas laterais', priceDelta: 2500 },
        { id: 'tematica', label: 'Temática', priceMode: 'on-request', description: 'Descreva o tema nas observações' },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-03/main.svg',
    alt: 'Ilustração demonstrativa de bolo de pistache com creme verde suave',
    width: 800,
    height: 800,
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
  palette: { bg: '#CFE0BE', bgDeep: '#A9C493', ink: '#24391A', accent: '#6E9A4F' },
  availability: 'available',
  status: 'published',
  order: 3,
  featured: false, // volta ao carrossel quando houver vídeo/foto real
  relatedIds: ['produto-04'],
  seo: {
    title: 'Bolo de Pistache (exemplo)',
    description: 'Bolo de pistache personalizado. Monte seu orçamento e envie pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
