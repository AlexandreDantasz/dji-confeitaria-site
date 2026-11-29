/**
 * Campos de personalização DEMONSTRATIVOS reutilizados pelos produtos de exemplo.
 * Produtos reais podem (e devem) declarar seus próprios campos — não há estrutura obrigatória.
 */
import type { CustomizationField } from '../../types/product';

export const demoSizeField = (prices: [number, number, number]): CustomizationField => ({
  id: 'tamanho',
  label: 'Tamanho',
  helper: 'Escolha o tamanho ideal para a sua celebração.',
  type: 'single',
  group: 'essentials',
  role: 'size',
  required: true,
  choices: [
    { id: 'p', label: 'Pequeno', priceDelta: prices[0], meta: { weight: '≈ 1 kg', servings: '8–10 fatias' }, isDefault: true },
    { id: 'm', label: 'Médio', priceDelta: prices[1], meta: { weight: '≈ 1,8 kg', servings: '15–18 fatias' } },
    { id: 'g', label: 'Grande', priceDelta: prices[2], meta: { weight: '≈ 2,5 kg', servings: '22–25 fatias' } },
  ],
});

export const demoMessageField: CustomizationField = {
  id: 'mensagem',
  label: 'Mensagem no bolo',
  helper: 'Uma mensagem para quem você ama.',
  type: 'text',
  group: 'personalize',
  role: 'message',
  maxLength: 40,
  placeholder: 'Ex.: Feliz aniversário, Ana!',
  priceWhenFilled: 1000,
};

export const demoTopperField: CustomizationField = {
  id: 'topo',
  label: 'Topo personalizado',
  helper: 'Conte como você imagina o topo — nossa equipe avalia e confirma o valor.',
  type: 'textarea',
  group: 'extras',
  maxLength: 200,
  placeholder: 'Tema, nomes, cores, referências…',
  onRequestWhenFilled: true,
};

export const demoPackagingField: CustomizationField = {
  id: 'embalagem',
  label: 'Embalagem especial',
  helper: 'Para chegar como presente.',
  type: 'single',
  group: 'extras',
  choices: [
    { id: 'padrao', label: 'Padrão', priceDelta: 0, isDefault: true },
    { id: 'presente', label: 'Caixa presente com laço', priceDelta: 1800, priceScope: 'line' },
  ],
};

export const demoNotesField: CustomizationField = {
  id: 'observacoes',
  label: 'Observações',
  helper: 'Conte-nos como você imagina esse momento.',
  type: 'textarea',
  group: 'details',
  role: 'notes',
  maxLength: 300,
  placeholder: 'Restrições, preferências, detalhes da entrega…',
};
