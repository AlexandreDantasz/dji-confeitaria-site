import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DgSGVRWJQwt).
 */
const product: Product = {
  id: 'produto-08',
  slug: 'bolo-crocante-castanha-chocolate',
  name: 'Crocante & Brigadeiro',
  headline: 'Coberto de crocante por fora, pura cremosidade por dentro.',
  subheadline: 'Laterais inteiramente envolvidas em xerém crocante com docinhos e ganache no topo.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'corporativo', 'presente'],
  collectionIds: ['assinatura'],
  shortDescription: 'Bolo revestido com crocante, ganache de chocolate e brigadeiros no topo.',
  sensoryDescription: [
    'Uma camada generosa de crocante dourado envolve todo o bolo, criando o contraste ideal com a cobertura escura de chocolate e os docinhos finalizados um a um no topo.',
    'A primeira fatia já revela o equilíbrio entre a textura tostada por fora e as camadas macias e bem recheadas por dentro.',
  ],
  flavorNotes: ['Chocolate', 'Castanha tostada', 'Brigadeiro'],
  textureNotes: ['Crosta crocante', 'Recheio generoso', 'Massa fofinha'],
  ingredients: ['[EXEMPLO] Massa a confirmar', '[EXEMPLO] Cobertura de chocolate', '[EXEMPLO] Crocante de castanha/amendoim'],
  allergens: ['[EXEMPLO] Contém glúten, leite, ovos, amendoim e castanhas'],
  occasions: ['Aniversários', 'Confraternizações', 'Encontros de família'],
  highlights: [],
  emotionalBenefits: ['Sabor que dá vontade de repetir', 'Dividir momentos à mesa'],
  basePrice: 14200,
  customizationIntro: 'Escolha o tamanho e o recheio do seu bolo crocante.',
  customization: [
    demoSizeField([0, 6500, 12000]),
    {
      id: 'recheio',
      label: 'Recheio',
      helper: 'Escolha o recheio que acompanha a cobertura crocante.',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'brigadeiro-crocante', label: 'Brigadeiro cremoso com crocante', isDefault: true },
        { id: 'doce-leite-ameixa', label: 'Doce de leite cremoso', priceDelta: 1000 },
        { id: 'casadinho', label: 'Duo brigadeiro escuro e branco', priceDelta: 1200 },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-08/main.webp',
    alt: 'Bolo redondo inteiramente coberto por xerém crocante nas laterais e no topo, coroado com docinhos enrolados no crocante e pitangas de chocolate, com uma fatia já servida',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.5 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#EFE1CC', bgDeep: '#D8BE98', ink: '#3A2312', accent: '#9E5A24' },
  availability: 'available',
  status: 'published',
  order: 8,
  featured: false,
  relatedIds: ['produto-02', 'produto-03', 'produto-09'],
  seo: {
    title: 'Bolo Crocante com Brigadeiro | DJI Confeitaria',
    description: 'Bolo artesanal coberto com crocante, ganache de chocolate e docinhos. Monte seu orçamento pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
