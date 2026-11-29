import { ProductService } from '../../services/product-service';

export function CategoryFilter({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const cats = ProductService.categories();
  const options = [{ id: null as string | null, label: 'Todos' }, ...cats];
  return (
    <div className="filters" role="group" aria-label="Filtrar por categoria">
      {options.map((c) => (
        <button key={c.id ?? 'all'} type="button" className="filter" aria-pressed={value === c.id} onClick={() => onChange(c.id)}>
          {c.label}
        </button>
      ))}
    </div>
  );
}
