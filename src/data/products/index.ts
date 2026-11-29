/**
 * Registro automático do catálogo: qualquer arquivo `src/data/products/<id>.ts`
 * com `export default` de um Product é incluído — sem alterar componentes.
 * Arquivos iniciados por "_" são auxiliares e ignorados.
 */
import type { Product } from '../../types/product';

const modules = import.meta.glob<{ default: Product }>(['./*.ts', '!./index.ts', '!./_*.ts'], { eager: true });

export const allProducts: Product[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);
