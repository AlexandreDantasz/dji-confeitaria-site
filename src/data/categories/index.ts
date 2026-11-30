import type { Category, Occasion } from '../../types/product';

export const categories: Category[] = [
  { id: 'bolos', label: 'Bolos', order: 1 },
  { id: 'tortas', label: 'Tortas', order: 2 },
  { id: 'docinhos', label: 'Docinhos', order: 3 },
];

/** Ocasiões (coleções por momento). Descrições = copy de navegação, revisar com a skill de copywriting. */
export const occasions: Occasion[] = [
  { id: 'aniversario', label: 'Aniversários', description: 'Texto de exemplo.', order: 1 },
  { id: 'casamento', label: 'Casamentos', description: 'Texto de exemplo.', order: 2 },
  { id: 'presente', label: 'Para presentear', description: 'Texto de exemplo.', order: 3 },
  { id: 'corporativo', label: 'Corporativo', description: 'Texto de exemplo.', order: 4 },
];

export const collections = [
  { id: 'assinatura', label: 'Coleção Assinatura', description: 'Texto de exemplo.' },
];
