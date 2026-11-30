import type { Product } from '../../types/product';
import { demoNotesField, demoPackagingField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (posts DV8fsAljW6m e DVx79Xxjkwc — Casca Suspiro & Balinha de Brigadeiro).
 */
const product: Product = {
  id: 'produto-12',
  slug: 'casca-suspiro-recheada',
  name: 'Casca Suspiro & Brigadeiro',
  headline: 'Sequinha e super crocante por fora, muito recheio por dentro.',
  subheadline: 'Casca artesanal de suspiro com camada farta de recheio cremoso e balinhas de brigadeiro.',
  categoryId: 'docinhos',
  occasionIds: ['presente', 'aniversario'],
  collectionIds: ['assinatura'],
  shortDescription: 'Casca crocante de suspiro com recheio generoso de colher e brigadeiro.',
  sensoryDescription: [
    'Uma combinação que surpreende na primeira colherada: a leveza da casca de suspiro sequinha e crocante encontra uma camada generosa de recheio cremoso.',
    'Finalizada com balinhas macias de brigadeiro no topo, une crocância e cremosidade em um doce delicado para presentear ou se presentear.',
  ],
  flavorNotes: ['Suspiro delicado', 'Brigadeiro cremoso', 'Creme branco'],
  textureNotes: ['Suspiro sequinho e crocante', 'Recheio denso de colher', 'Balinha macia'],
  ingredients: ['[EXEMPLO] Suspiro artesanal', '[EXEMPLO] Recheio cremoso de brigadeiro', '[EXEMPLO] Balinhas de brigadeiro'],
  allergens: ['[EXEMPLO] Contém leite, ovos e glúten'],
  occasions: ['Presentes delicados', 'Datas especiais', 'Sobremesa'],
  highlights: [],
  emotionalBenefits: ['Surpreender com uma textura diferente', 'Presentear com delicadeza'],
  basePrice: 7400,
  customizationIntro: 'Escolha o recheio da sua Casca Suspiro.',
  customization: [
    {
      id: 'recheio-suspiro',
      label: 'Recheio',
      helper: 'Escolha o recheio cremoso que preenche a casca de suspiro.',
      type: 'single',
      group: 'essentials',
      required: true,
      choices: [
        { id: 'duo-brigadeiro', label: 'Duo Brigadeiro Branco & Tradicional com Balinhas', isDefault: true },
        { id: 'ninho-morango', label: 'Creme Suave com Geleia de Morango', priceDelta: 400 },
        { id: 'chocolate-intenso', label: 'Brigadeiro Meio Amargo Cremoso' },
      ],
    },
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-12/main.webp',
    alt: 'Casca de suspiro recheada com creme branco e brigadeiro escuro, finalizada com balinhas de brigadeiro e uma colher dourada erguendo uma porção generosa',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.5 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#F7EFE6', bgDeep: '#E5D3BE', ink: '#3F271B', accent: '#C87D55' },
  availability: 'on-request',
  status: 'published',
  order: 12,
  featured: false,
  relatedIds: ['produto-10', 'produto-11', 'produto-04'],
  seo: {
    title: 'Casca Suspiro Recheada com Brigadeiro | DJI Confeitaria',
    description: 'Casca de suspiro sequinha e crocante com camada generosa de recheio cremoso. Consulte e encomende pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
