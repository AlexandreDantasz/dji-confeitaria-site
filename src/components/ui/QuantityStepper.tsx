import { MAX_QUANTITY, MIN_QUANTITY } from '../../services/pricing-engine';
import { Icon } from './Icon';

interface Props {
  value: number;
  onChange: (v: number) => void;
  label: string;
  size?: 'md' | 'sm';
}

/** Stepper com limites do pricing-engine (prevenção de erros: impossível sair do intervalo). */
export function QuantityStepper({ value, onChange, label, size = 'md' }: Props) {
  return (
    <div className={`stepper stepper--${size}`} role="group" aria-label={label}>
      <button type="button" className="stepper__btn" onClick={() => onChange(value - 1)} disabled={value <= MIN_QUANTITY} aria-label="Diminuir quantidade">
        <Icon name="minus" size={18} />
      </button>
      <output className="stepper__value" aria-live="polite" aria-label={`Quantidade: ${value}`}>
        {value}
      </output>
      <button type="button" className="stepper__btn" onClick={() => onChange(value + 1)} disabled={value >= MAX_QUANTITY} aria-label="Aumentar quantidade">
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}
