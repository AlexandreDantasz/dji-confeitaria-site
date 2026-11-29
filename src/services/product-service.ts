import { allProducts } from '../data/products';
import { categories, occasions } from '../data/categories';
import type { Product } from '../types/product';

/** Somente produtos publicados chegam à vitrine; rascunhos ficam invisíveis. */
const published = allProducts.filter((p) => p.status === 'published');

export const ProductService = {
  all: (): Product[] => published,
  featured: (): Product[] => published.filter((p) => p.featured),
  byId: (id: string): Product | undefined => published.find((p) => p.id === id),
  bySlug: (slug: string): Product | undefined => published.find((p) => p.slug === slug),
  byCategory: (categoryId: string | null): Product[] =>
    categoryId ? published.filter((p) => p.categoryId === categoryId) : published,
  byOccasion: (occasionId: string): Product[] => published.filter((p) => p.occasionIds.includes(occasionId)),
  related: (product: Product, limit = 3): Product[] =>
    (product.relatedIds ?? [])
      .map((id) => published.find((p) => p.id === id))
      .filter((p): p is Product => !!p && p.availability !== 'unavailable')
      .slice(0, limit),
  categories: () => categories.filter((c) => published.some((p) => p.categoryId === c.id)),
  occasions: () => occasions,
};

/** Resolve caminhos de assets relativos ao base do build (funciona em subdiretórios). */
export function assetUrl(path: string): string {
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
