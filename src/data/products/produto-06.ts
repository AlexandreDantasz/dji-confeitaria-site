import type { Product } from '../../types/product';
import { demoMessageField, demoNotesField, demoPackagingField, demoSizeField } from './_demo-fields';

/**
 * ⚠️ PRODUTO DEMONSTRATIVO — preços, ingredientes e alergênicos são EXEMPLOS.
 * A mídia é real (videos_brutos/terceiro-video-bolo-tematico.mp4). Textos descrevem apenas o que o vídeo mostra;
 * sabor, recheio e textura não foram informados e por isso não aparecem no texto.
 * Substituir pelo product-registration-agent com dados reais (ver docs/product-registration.md).
 */
const product: Product = {
  id: 'produto-06',
  slug: 'bolo-tematico-demo',
  name: 'Bolo Temático',
  headline: 'Uma festa inteira em cima da mesa.',
  subheadline: 'Céu, nuvens e arco-íris: um exemplo do que nasce a partir do seu tema.',
  categoryId: 'bolos',
  occasionIds: ['aniversario'],
  shortDescription: 'Decoração montada a partir do tema, das cores e da idade.',
  sensoryDescription: [
    'Um céu em degradê, do azul claro ao azul profundo, com nuvens brancas no topo e um arco-íris em camadas onde o sol sorri.',
    'Balão de ar quente, cata-ventos coloridos e o número da idade em destaque: cada detalhe parte do tema que você contar.',
    'Um bolo pensado para a hora do parabéns, quando todo mundo se junta em volta da mesa.',
  ],
  // Sabor e textura não informados: listas vazias ocultam a seção em vez de afirmar algo sem lastro.
  flavorNotes: [],
  textureNotes: [],
  ingredients: ['[EXEMPLO] Massa a definir', '[EXEMPLO] Recheio a definir'],
  allergens: ['[EXEMPLO] Contém glúten, leite e ovos'],
  occasions: ['Aniversários infantis', 'Festas temáticas'],
  highlights: ['[EXEMPLO] Diferencial a confirmar pela confeitaria'],
  emotionalBenefits: ['Encantar os pequenos', 'Celebrar em família'],
  basePrice: 15000,
  customizationIntro: 'Conte o tema da festa e nós cuidamos dos detalhes.',
  customization: [
    demoSizeField([0, 7000, 13000]),
    {
      id: 'tema',
      label: 'Tema da festa',
      helper: 'Tema, cores, nome e idade, e as referências que você tiver.',
      type: 'textarea',
      group: 'essentials',
      required: true,
      maxLength: 300,
      placeholder: 'Ex.: céu com arco-íris, tons de azul, nome e idade, links de referência…',
      // A decoração depende do tema: o valor é avaliado pelo atendimento (sob consulta), nunca exibido como grátis.
      onRequestWhenFilled: true,
    },
    demoMessageField,
    demoPackagingField,
    demoNotesField,
  ],
  media: {
    main: 'assets/products/produto-06/main.webp',
    alt: 'Bolo de um andar com cobertura em degradê de azul claro a azul escuro, nuvens brancas, arco-íris com sol sorridente, número 2 laranja, balão de ar quente, cata-ventos e topo decorativo de papel, sobre fundo claro',
    width: 1200,
    height: 1600,
    hasBackground: true,
    focus: { x: 0.46, y: 0.5 }, // centro do bolo no vídeo
    fallback: 'assets/brand/fallback-product.svg',
  },
  animation: {
    basePath: 'assets/animations/produto-06',
    prefix: 'frame_',
    extension: 'webp',
    padLength: 4,
    // Gerado de videos_brutos/terceiro-video-bolo-tematico.mp4 (câmera orbitando o bolo, 1,9 s)
    frameCount: 29,
    startFrame: 1,
    fps: 15,
    mode: 'once',
    loop: false,
    poster: 'assets/animations/produto-06/poster.webp',
    recommendedResolution: '1920x1080',
  },
  // Tons amostrados do fundo do vídeo. ink × bg = 10,9:1; ink × bgDeep = 8,0:1.
  palette: { bg: '#ECEDEC', bgDeep: '#D7CFC6', ink: '#1D3557', accent: '#2B7BC0' },
  availability: 'available',
  status: 'published',
  order: 6,
  featured: true,
  relatedIds: ['produto-01', 'produto-04'],
  seo: {
    title: 'Bolo Temático infantil (exemplo)',
    description: 'Bolo de aniversário decorado a partir do tema da festa. Monte seu orçamento e envie pelo WhatsApp.',
  },
  isDemo: true,
};

export default product;
