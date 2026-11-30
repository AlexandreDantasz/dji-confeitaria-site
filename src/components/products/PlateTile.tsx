import { assetUrl } from '../../services/product-service';
import type { Product } from '../../types/product';
import { formatBRL } from '../../utils/format';

/**
 * Placa em miniatura — a mesma linguagem do carrossel (cor do produto, foto em placa, nome em display)
 * para listas secundárias: Ocasiões e "Combina com". Botão inteiro, alvo grande.
 */
export function PlateTile({ product: p, onOpen, size = 'md' }: { product: Product; onOpen: (el: HTMLButtonElement) => void; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      className={`plate-tile plate-tile--${size} ${p.media.hasBackground ? 'plate-tile--photo' : ''}`}
      style={{ '--p-bg': p.palette.bg, '--p-deep': p.palette.bgDeep, '--p-ink': p.palette.ink } as React.CSSProperties}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <img src={assetUrl(p.media.main)} alt="" width={p.media.width} height={p.media.height} loading="lazy" decoding="async" />
      <span className="plate-tile__name">{p.name}</span>
      <span className="plate-tile__price">
        a partir de <span className="nowrap">{formatBRL(p.basePrice)}</span>
      </span>
    </button>
  );
}
