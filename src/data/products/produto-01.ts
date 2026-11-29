import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — nome, preços, ingredientes e textos são EXEMPLOS.
 * Substituir pelo product-registration-agent com dados reais (ver docs/product-registration.md).
 */
const product: Product = {
  id: 'produto-01',
  slug: 'bolo-morango-demo',
  name: 'Morango & Creme',
  headline: 'Uma doce lembrança em cada fatia.',
  subheadline: 'Camadas leves de creme e morango para reunir quem você ama.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'presente'],
  collectionIds: ['assinatura'],
  shortDescription: 'Massa delicada, creme suave e morangos em camadas.',
  sensoryDescription: [
    'Uma massa delicada que encontra a suavidade do creme e o sabor dos morangos em camadas que se complementam.',
    'Uma combinação que convida a reunir pessoas especiais e transformar uma celebração em uma lembrança ainda mais doce.',
  ],
  flavorNotes: ['Frutado', 'Levemente ácido', 'Cremoso'],
  textureNotes: ['Massa macia', 'Creme aveludado'],
  ingredients: ['[EXEMPLO] Massa branca', '[EXEMPLO] Creme', '[EXEMPLO] Morangos'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários', 'Presentes', 'Encontros em família'],
  highlights: ['[EXEMPLO] Diferencial a confirmar pela confeitaria'],
  emotionalBenefits: ['Celebrar juntos', 'Surpreender alguém especial'],
  basePrice: 12000,
  customizationIntro: 'Deixe esse momento ainda mais especial.',
  customization: [
    demoSizeField([0, 6000, 11000]),
    {
      id: 'cobertura',
      label: 'Finalização',
      helper: 'Escolha o acabamento que combina com a sua festa.',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'chantilly', label: 'Chantilly com morangos', isDefault: true },
        { id: 'drip', label: 'Drip de chocolate', priceDelta: 1500 },
        { id: 'flores', label: 'Flores comestíveis', priceMode: 'on-request', description: 'Sujeito à disponibilidade' },
      ],
    },
    {
      id: 'cores',
      label: 'Cores da decoração',
      helper: 'Até 2 cores.',
      type: 'multiple',
      group: 'personalize',
      max: 2,
      choices: [
        { id: 'rosa', label: 'Rosa', swatch: '#F99BBD' },
        { id: 'branco', label: 'Branco', swatch: '#FFFFFF' },
        { id: 'vermelho', label: 'Vermelho', swatch: '#C8102E' },
        { id: 'dourado', label: 'Dourado', swatch: '#C9A227' },
      ],
    },
    demoMessageField,
    {
      id: 'velas',
      label: 'Velas extras',
      type: 'number',
      group: 'extras',
      min: 0,
      max: 20,
      pricePerUnit: 200,
      helper: 'R$ 2,00 cada (valor de exemplo).',
    },
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-01/main.webp',
    alt: 'Bolo rosa coberto com corações em relevo e laços de fita, flutuando sobre fundo rosa',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.56, y: 0.5 }, // centro da ação do corte no vídeo
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: {
    basePath: 'assets/animations/produto-01',
    prefix: 'frame_',
    extension: 'webp',
    padLength: 4,
    // Gerado de videos_brutos/primeiro-bolo-full-rosa-v2.mp4 (corte revelando as camadas)
    frameCount: 29,
    startFrame: 1,
    fps: 15,
    mode: 'once', // toca uma vez e permanece no bolo cortado
    loop: false,
    poster: 'assets/animations/produto-01/poster.webp',
    recommendedResolution: '1920x1068',
  },
  palette: { bg: '#EFD5D3', bgDeep: '#E3BCC0', ink: '#65152F', accent: '#F91868' }, // tons amostrados do fundo do vídeo
  availability: 'available',
  status: 'published',
  order: 1,
  featured: true,
  relatedIds: ['produto-04', 'produto-02'],
  seo: {
    title: 'Bolo Morango & Creme (exemplo)',
    description: 'Bolo personalizado de morango e creme. Monte seu orçamento e envie pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
