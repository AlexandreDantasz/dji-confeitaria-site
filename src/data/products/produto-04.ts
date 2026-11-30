import type { Product } from '../../types/product';
import { demoNotesField, demoPackagingField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * Foto real extraída do Instagram @djiconfeitaria (post DWKy8U4DPFs — Kit Degustação).
 */
const product: Product = {
  id: 'produto-04',
  slug: 'kit-degustacao-doces',
  name: 'Kit Degustação',
  headline: 'Vários sabores na mesma caixa para provar e presentear.',
  subheadline: 'Uma seleção de recheios e texturas pensada para quem ama variedade.',
  categoryId: 'docinhos',
  occasionIds: ['presente', 'aniversario', 'corporativo'],
  collectionIds: ['assinatura'],
  shortDescription: 'Caixa com seleção variada de sabores e recheios cremosos.',
  sensoryDescription: [
    'Uma caixa pensada para quem quer experimentar um pouco de cada criação: chocolate com brownie, crocante de amendoim, creme com biscoito e docinhos.',
    'Na medida certa para presentear alguém especial ou descobrir o seu sabor favorito do cardápio antes da próxima encomenda.',
  ],
  flavorNotes: ['Chocolate', 'Brownie', 'Amendoim crocante', 'Creme suave'],
  textureNotes: ['Recheio cremoso', 'Cobertura crocante'],
  ingredients: ['[EXEMPLO] Ingredientes a confirmar pela confeitaria'],
  allergens: ['[EXEMPLO] Contém glúten, leite, ovos e amendoim/castanhas'],
  occasions: ['Presentes', 'Degustação', 'Mimosear alguém especial'],
  highlights: [],
  emotionalBenefits: ['Experimentar vários sabores', 'Presentear com carinho'],
  basePrice: 6500,
  servings: '6 unidades sortidas',
  customizationIntro: 'Personalize os detalhes da sua caixa.',
  customization: [
    {
      id: 'preferencia-sabores',
      label: 'Sabores',
      helper: 'Escolha até 3 sabores que não podem faltar na sua caixa.',
      type: 'multiple',
      group: 'essentials',
      required: true,
      min: 1,
      max: 3,
      choices: [
        { id: 'chocolate-brownie', label: 'Chocolate com Brownie' },
        { id: 'ferrero-crocante', label: 'Crocante com Amendoim' },
        { id: 'oreo-creme', label: 'Creme com Oreo' },
        { id: 'ninho-morango', label: 'Creme com Geleia & Docinho' },
        { id: 'kinder', label: 'Creme Avelã & Chocolate Branco' },
      ],
    },
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-04/main.webp',
    alt: 'Caixa hexagonal aberta com seis mini cascas recheadas em sabores variados: amendoim crocante, Oreo, brownie, chocolate com medalhão Dji Confeitaria e creme com docinho',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.5, y: 0.52 },
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: null,
  palette: { bg: '#F3DFC1', bgDeep: '#DFC196', ink: '#3D2111', accent: '#A85826' },
  availability: 'available',
  status: 'published',
  order: 7,
  featured: false,
  relatedIds: ['produto-11', 'produto-10', 'produto-01'],
  seo: {
    title: 'Kit Degustação Sortido | DJI Confeitaria',
    description: 'Caixa degustação com vários sabores do cardápio para provar ou presentear. Peça pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
