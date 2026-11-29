/**
 * MODELO DE DADOS DO CATÁLOGO
 * Todo valor monetário é um inteiro em CENTAVOS (ex.: R$ 129,90 => 12990).
 * Ver docs/product-registration.md para o guia de preenchimento.
 */

export type Cents = number;

/** 'fixed' soma ao orçamento; 'on-request' exige avaliação do atendimento (nunca é tratado como grátis). */
export type PriceMode = 'fixed' | 'on-request';

/** Onde o acréscimo incide: por unidade (× quantidade) ou uma vez por item do carrinho. */
export type PriceScope = 'unit' | 'line';

export interface OptionChoice {
  id: string;
  label: string;
  description?: string;
  /** Acréscimo em centavos. Ausente/0 = sem custo adicional (somente se priceMode for 'fixed'). */
  priceDelta?: Cents;
  priceMode?: PriceMode;
  priceScope?: PriceScope;
  available?: boolean;
  isDefault?: boolean;
  /** Cor para amostras visuais (ex.: seleção de cores). */
  swatch?: string;
  /** Metadados exibidos (ex.: peso, porções) — usados em tamanhos. */
  meta?: { weight?: string; servings?: string };
}

export type FieldType = 'single' | 'multiple' | 'text' | 'textarea' | 'number' | 'date';

/** Agrupamento visual em etapas (progressive disclosure). */
export type FieldGroup = 'essentials' | 'personalize' | 'extras' | 'details';

export interface FieldDependency {
  fieldId: string;
  /** O campo só aparece se o campo referenciado tiver um destes valores. */
  values: string[];
}

export interface CustomizationField {
  id: string;
  label: string;
  /** Microcopy emocional que aparece sob o rótulo (produzido pela skill de copywriting). */
  helper?: string;
  type: FieldType;
  group: FieldGroup;
  required?: boolean;
  /** Papel semântico — 'size' alimenta peso/porções no carrinho e na mensagem. */
  role?: 'size' | 'message' | 'notes';
  choices?: OptionChoice[];
  /** multiple: mínimo/máximo de seleções. number: valor mínimo/máximo. */
  min?: number;
  max?: number;
  /** text/textarea */
  maxLength?: number;
  placeholder?: string;
  /** number: preço por unidade informada (ex.: velas extras). */
  pricePerUnit?: Cents;
  /** text/textarea: quando preenchido, gera custo SOB CONSULTA (ex.: topo personalizado). */
  onRequestWhenFilled?: boolean;
  /** Para campos de preço fixo de texto (ex.: mensagem escrita = + R$ 10). */
  priceWhenFilled?: Cents;
  dependsOn?: FieldDependency;
}

export type PlaybackMode = 'loop' | 'once' | 'pingpong';

/** Configuração individual da sequência de frames WebP. frameCount 0 => usa somente imagem estática. */
export interface FrameSequenceConfig {
  /** Pasta relativa à raiz pública, ex.: 'assets/animations/produto-01' */
  basePath: string;
  prefix: string;        // 'frame_'
  extension: string;     // 'webp'
  padLength: number;     // 4 => frame_0001.webp
  frameCount: number;    // 0 = ainda não fornecido
  startFrame: number;    // 1-based
  endFrame?: number;     // padrão = startFrame + frameCount - 1
  fps: number;
  mode: PlaybackMode;
  loop: boolean;
  /** Poster exibido antes/sem a animação. null = usa a imagem principal. */
  poster: string | null;
  /** Resolução recomendada dos frames, informativa (ex.: 1080x1080). */
  recommendedResolution?: string;
}

export interface FlavorPalette {
  /** fundo do painel do produto */
  bg: string;
  /** tom mais profundo para gradiente */
  bgDeep: string;
  /** texto sobre o painel (validar contraste ≥ 4.5:1 com bg) */
  ink: string;
  /** cor de destaque (formas/arco) */
  accent: string;
}

export type Availability = 'available' | 'on-request' | 'unavailable';
export type PublishStatus = 'published' | 'draft';

export interface ProductMedia {
  main: string;
  alt: string;
  width: number;
  height: number;
  gallery?: { src: string; alt: string }[];
  fallback?: string;
  /**
   * true = foto/vídeo com fundo (não recortado). A imagem principal ocupa o painel inteiro (cover)
   * e a animação ocupa toda a área visual da experiência expandida.
   */
  hasBackground?: boolean;
  /** Ponto focal do vídeo em modo cover (0–1). Padrão: centro. */
  focus?: { x: number; y: number };
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  headline: string;
  subheadline: string;
  categoryId: string;
  occasionIds: string[];
  collectionIds?: string[];
  shortDescription: string;
  sensoryDescription: string[];
  flavorNotes: string[];
  textureNotes: string[];
  ingredients: string[];
  allergens: string[];
  occasions: string[];
  highlights: string[];
  emotionalBenefits: string[];
  basePrice: Cents;
  /** Peso/porções do tamanho padrão quando não há campo de tamanho. */
  weight?: string;
  servings?: string;
  leadTime?: string;
  customizationIntro?: string;
  customization: CustomizationField[];
  media: ProductMedia;
  animation: FrameSequenceConfig | null;
  palette: FlavorPalette;
  availability: Availability;
  status: PublishStatus;
  order: number;
  featured: boolean;
  /** IDs de produtos complementares (cross-sell). */
  relatedIds?: string[];
  ctaLabel?: string;
  seo: { title: string; description: string };
  /** true = dados demonstrativos, NÃO são informações reais da confeitaria. */
  isDemo?: boolean;
}

export interface Category {
  id: string;
  label: string;
  order: number;
}

export interface Occasion {
  id: string;
  label: string;
  description: string;
  order: number;
}

/** Valor selecionado em um campo. */
export type SelectionValue = string | string[] | number | undefined;
export type Selections = Record<string, SelectionValue>;
