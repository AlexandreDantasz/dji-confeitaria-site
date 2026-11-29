import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/** ⚠️ PRODUTO DEMONSTRATIVO — dados de exemplo. */
const product: Product = {
  id: 'produto-02',
  slug: 'bolo-chocolate-demo',
  name: 'Chocolate Intenso',
  headline: 'Para quem celebra sem pressa.',
  subheadline: 'Camadas escuras e cremosas que pedem uma segunda fatia.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'corporativo'],
  collectionIds: ['assinatura'],
  shortDescription: 'Massa de chocolate, recheio cremoso e cobertura brilhante.',
  sensoryDescription: [
    'O primeiro corte revela camadas escuras que se alternam entre massa macia e recheio cremoso.',
    'Um bolo para dividir à mesa, entre conversas longas e risadas que ficam na memória.',
  ],
  flavorNotes: ['Cacau', 'Notas tostadas', 'Doçura equilibrada'],
  textureNotes: ['Massa úmida', 'Recheio cremoso', 'Cobertura lisa'],
  ingredients: ['[EXEMPLO] Massa de chocolate', '[EXEMPLO] Recheio de chocolate'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários', 'Confraternizações'],
  highlights: ['[EXEMPLO] Diferencial a confirmar pela confeitaria'],
  emotionalBenefits: ['Conforto', 'Celebrar em grupo'],
  basePrice: 13500,
  customizationIntro: 'Personalize do seu jeito.',
  customization: [
    demoSizeField([0, 6500, 12000]),
    {
      id: 'recheio',
      label: 'Recheio',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'trufado', label: 'Trufado', isDefault: true },
        { id: 'brigadeiro', label: 'Brigadeiro cremoso' },
        { id: 'frutas-vermelhas', label: 'Chocolate com frutas vermelhas', priceDelta: 2000 },
      ],
    },
    {
      id: 'adicionais',
      label: 'Adicionais',
      helper: 'Adicione um toque especial.',
      type: 'multiple',
      group: 'extras',
      choices: [
        { id: 'raspas', label: 'Raspas de chocolate', priceDelta: 800 },
        { id: 'morangos', label: 'Morangos no topo', priceDelta: 1500 },
        { id: 'macarons', label: 'Macarons decorativos', priceMode: 'on-request' },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-02/main.webp',
    alt: 'Fatia de bolo de chocolate em camadas com calda escorrendo, sobre fundo marrom escuro',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.48, y: 0.5 }, // centro da fatia no vídeo
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: {
    basePath: 'assets/animations/produto-02',
    prefix: 'frame_',
    extension: 'webp',
    padLength: 4,
    // Gerado de videos_brutos/segundo-bolo-fatia-chocolate.mp4 (camadas se separando — vista explodida)
    frameCount: 30,
    startFrame: 1,
    fps: 15,
    mode: 'once', // toca uma vez e permanece com as camadas abertas
    loop: false,
    poster: 'assets/animations/produto-02/poster.webp',
    recommendedResolution: '1920x1080',
  },
  palette: { bg: '#4F2E25', bgDeep: '#210B08', ink: '#FFF1E6', accent: '#C98A5E' }, // tons amostrados do vídeo
  availability: 'available',
  status: 'published',
  order: 2,
  featured: true,
  relatedIds: ['produto-05', 'produto-01'],
  seo: {
    title: 'Bolo Chocolate Intenso (exemplo)',
    description: 'Bolo de chocolate personalizado. Monte seu orçamento e envie pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
