import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField, demoTopperField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (posts DgAIIFhRGTt e DgAIMS6xUEH).
 */
const product: Product = {
  id: 'produto-05',
  slug: 'bolo-coco-delicado',
  name: 'Coco & Creme Delicado',
  headline: 'Acabamento delicado com coco que dá pena de cortar.',
  subheadline: 'Laterais branquinhas espatuladas, coco ralado e finalização artesanal no topo.',
  categoryId: 'bolos',
  occasionIds: ['aniversario', 'casamento', 'presente'],
  collectionIds: ['assinatura'],
  shortDescription: 'Bolo decorado com acabamento espatulado branco, coco e creme no topo.',
  sensoryDescription: [
    'Um acabamento branco espatulado que recebe flocos de coco e rosetas delicadas ao redor do topo, convidando o olhar antes mesmo do primeiro corte.',
    'Pensado para quem prefere sabores suaves e uma apresentação serena que ilumina a mesa de aniversário ou comemoração em família.',
  ],
  flavorNotes: ['Coco', 'Creme suave', 'Doçura delicada'],
  textureNotes: ['Coco em flocos', 'Massa macia', 'Cobertura leve'],
  ingredients: ['[EXEMPLO] Massa branca a confirmar', '[EXEMPLO] Coco ralado', '[EXEMPLO] Recheio cremoso'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários', 'Celebrações em família', 'Presentes'],
  highlights: [],
  emotionalBenefits: ['Encantar pela delicadeza', 'Celebrar momentos especiais'],
  basePrice: 13000,
  customizationIntro: 'Personalize o tamanho e o recheio do seu bolo.',
  customization: [
    demoSizeField([0, 6000, 11500]),
    {
      id: 'combinacao',
      label: 'Recheio',
      helper: 'Escolha o acompanhamento para o creme de coco.',
      type: 'single',
      group: 'personalize',
      required: true,
      choices: [
        { id: 'coco-tradicional', label: 'Coco cremoso tradicional', isDefault: true },
        { id: 'coco-abacaxi', label: 'Coco com redução de abacaxi', priceDelta: 1000 },
        { id: 'coco-doce-leite', label: 'Coco com doce de leite', priceDelta: 1000 },
      ],
    },
    demoMessageField,
    demoTopperField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-05/main.webp',
    alt: 'Bolo redondo com cobertura branca espatulada em frisos horizontais, topo coberto com coco ralado, rosetas de creme e redução dourada no centro',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.55 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#F4EFE6', bgDeep: '#DFD4C0', ink: '#3B2B1A', accent: '#C28B2C' },
  availability: 'available',
  status: 'published',
  order: 4,
  featured: false,
  relatedIds: ['produto-01', 'produto-07', 'produto-03'],
  seo: {
    title: 'Bolo Decorado com Coco | DJI Confeitaria',
    description: 'Bolo artesanal com decoração delicada de coco e recheio cremoso. Monte seu orçamento e envie pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
