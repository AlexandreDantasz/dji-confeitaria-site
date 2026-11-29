import type { Category, Occasion } from '../../types/product';

export const categories: Category[] = [
  { id: 'bolos', label: 'Bolos', order: 1 },
  { id: 'tortas', label: 'Tortas', order: 2 },
  { id: 'docinhos', label: 'Docinhos', order: 3 },
];

/** Ocasiões (coleções por momento). Descrições = copy de navegação, revisar com a skill de copywriting. */
export const occasions: Occasion[] = [
  { id: 'aniversario', label: 'Aniversários', description: 'Para o momento das velas e do parabéns.', order: 1 },
  { id: 'casamento', label: 'Casamentos', description: 'Detalhes que acompanham o dia mais esperado.', order: 2 },
  { id: 'presente', label: 'Para presentear', description: 'Um gesto que chega antes das palavras.', order: 3 },
  { id: 'corporativo', label: 'Corporativo', description: 'Para celebrar conquistas em equipe.', order: 4 },
];

export const collections = [
  { id: 'assinatura', label: 'Coleção Assinatura', description: 'Os bolos que apresentam a nossa confeitaria.' },
];
