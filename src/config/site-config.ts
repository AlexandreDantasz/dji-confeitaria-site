/**
 * CONFIGURAÇÃO GLOBAL DO SITE
 * Itens marcados com [A DEFINIR] precisam de confirmação da confeitaria antes da publicação.
 */
import type { Cents } from '../types/product';

export interface OrderFee {
  id: string;
  label: string;
  amount: Cents;
}

export interface OrderDiscount {
  id: string;
  label: string;
  /** desconto real configurado, em centavos (positivo). */
  amount: Cents;
  /** subtotal mínimo para aplicar, em centavos. */
  minSubtotal?: Cents;
}

export const siteConfig = {
  /** [A DEFINIR] Nome comercial definitivo. */
  brandName: 'DJI Confeitaria',
  brandShort: 'DJI',
  /** Assinatura da marca (hero, rodapé e título da página). */
  tagline: 'Doce como a vida deve ser!',
  locale: 'pt-BR',
  currency: 'BRL',

  /** Antecedência mínima (dias) para a data desejada — [A DEFINIR]. */
  minLeadDays: 2,

  delivery: {
    /** null = taxa calculada pelo atendimento (exibida como "a combinar"). */
    fee: null as Cents | null,
    /** [A DEFINIR] Texto exibido na seção de entrega. */
    summary: 'Retirada no local ou entrega combinada pelo atendimento.',
    pickupAddress: null as string | null,
    regions: [] as string[],
  },

  /** Taxas fixas por pedido (ex.: embalagem de presente). Vazio = nenhuma. */
  orderFees: [] as OrderFee[],
  /** Descontos REAIS configurados. Nunca criar descontos fictícios. */
  discounts: [] as OrderDiscount[],

  occasionsForCheckout: ['Aniversário', 'Casamento', 'Chá de bebê', 'Corporativo', 'Presente', 'Outra'],

  /** Depoimentos LEGÍTIMOS e autorizados. Vazio = seção não é exibida. */
  testimonials: [] as { name: string; text: string; source?: string }[],

  social: {
    instagram: 'https://www.instagram.com/djiconfeitaria/' as string | null,
  },

  /** Persistência local. Incrementar a versão invalida carrinhos com formato antigo. */
  storage: {
    cartKey: 'dji.cart.v1',
    checkoutKey: 'dji.checkout.v1',
    /** último uso (ms) — base da expiração automática dos dados salvos no aparelho */
    lastUseKey: 'dji.lastUse.v1',
  },

  /**
   * PRIVACIDADE (LGPD). Itens [A DEFINIR] precisam ser preenchidos pela confeitaria antes de considerar
   * a política final. Nunca inventar CNPJ, endereço ou e-mail.
   */
  privacy: {
    /** Dados salvos só no navegador do cliente são apagados após este tempo sem uso. */
    localRetentionDays: 30,
    /** Razão social / nome empresarial do controlador. */
    controllerName: '[A DEFINIR] Razão social da confeitaria',
    controllerDocument: '[A DEFINIR] CNPJ ou CPF do responsável',
    controllerAddress: '[A DEFINIR] Endereço (cidade/UF basta, se não houver loja física)',
    /** canal para pedidos sobre dados pessoais (art. 18 e 41 da LGPD) */
    contactEmail: '[A DEFINIR] e-mail para assuntos de privacidade',
    /** encarregado (DPO); agentes de pequeno porte podem só indicar o canal de contato */
    dpoName: '[A DEFINIR] Nome do encarregado ou "não designado (agente de pequeno porte)"',
    /** por quanto tempo a confeitaria guarda conversas e dados do pedido */
    businessRetention: '[A DEFINIR] ex.: pelo tempo do atendimento e, depois, pelo prazo exigido pela legislação fiscal',
    /** data de vigência desta versão da política */
    effectiveDate: '[A DEFINIR] dd/mm/aaaa',
  },
} as const;
