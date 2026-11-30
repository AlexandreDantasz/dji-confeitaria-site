import type { Category, Occasion } from '../../types/product';

export const categories: Category[] = [
  { id: 'bolos', label: 'Bolos & Fatias', order: 1 },
  { id: 'docinhos', label: 'Doces & Presentes', order: 2 },
];

/** Ocasiões (coleções por momento). Descrições = copy de navegação, revisar com a skill de copywriting. */
export const occasions: Occasion[] = [
  { id: 'aniversario', label: 'Aniversários', description: 'Bolos personalizados e recheios generosos para a hora do parabéns.', order: 1 },
  { id: 'presente', label: 'Para presentear', description: 'Caixas degustação, duetos e doces prontos para encantar quem você ama.', order: 2 },
  { id: 'casamento', label: 'Celebrações', description: 'Acabamentos delicados para datas especiais e encontros em família.', order: 3 },
  { id: 'corporativo', label: 'Confraternizações', description: 'Bolos, fatias e doces para dividir momentos doces com a equipe.', order: 4 },
];

export const collections = [
  { id: 'assinatura', label: 'Destaques do Cardápio', description: 'Os sabores mais pedidos da Dji Confeitaria.' },
];
