/**
 * WHATSAPP — Click to Chat (https://wa.me/), sem API paga.
 *
 * Número confirmado pela confeitaria em 2026-11-29 (8 dígitos após o DDD — correto, não alterar).
 */
export const whatsappConfig = {
  /** Somente dígitos: país + DDD + número. */
  phone: '558588849937',
  displayPhone: '+55 85 8884-9937',
  /** URLs muito longas podem falhar em alguns aparelhos; acima disso sugerimos "Copiar orçamento". */
  maxUrlLength: 4000,
  greeting: 'Olá! Gostaria de solicitar um orçamento.',
  closing: 'Gostaria de confirmar a disponibilidade e combinar os detalhes do meu pedido.',
  /** Confirmado pela confeitaria em 2026-11-29. */
  numberValidated: true,
} as const;

export function whatsappBaseUrl(): string {
  return `https://wa.me/${whatsappConfig.phone}`;
}
