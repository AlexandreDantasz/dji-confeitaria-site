import { useEffect, useMemo, useRef } from 'react';
import { siteConfig } from '../../config/site-config';
import { choicePriceLabel, initialSelections, isFieldVisible, type ValidationIssue } from '../../services/pricing-engine';
import type { CustomizationField, FieldGroup, Product, Selections, SelectionValue } from '../../types/product';
import { formatBRL, todayPlusDays } from '../../utils/format';
import { Icon } from '../ui/Icon';

interface Props {
  product: Product;
  selections: Selections;
  onChange: (fieldId: string, value: SelectionValue) => void;
  issues: ValidationIssue[];
  /** incrementa a cada tentativa de envio inválida — abre grupos com erro */
  attempt: number;
}

const GROUPS: { id: FieldGroup; title: string; defaultOpen: boolean }[] = [
  { id: 'essentials', title: 'Escolha o essencial', defaultOpen: true },
  { id: 'personalize', title: 'Personalize do seu jeito', defaultOpen: true },
  { id: 'extras', title: 'Toques especiais', defaultOpen: false },
  { id: 'details', title: 'Detalhes do pedido', defaultOpen: false },
];

export function ProductCustomization({ product, selections, onChange, issues, attempt }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const issueFor = (id: string) => issues.find((i) => i.fieldId === id)?.message;
  const defaults = useMemo(() => initialSelections(product), [product]);

  // Após tentativa inválida: abre grupos com erro e foca o primeiro campo inválido (Nielsen #9)
  useEffect(() => {
    if (!attempt || !rootRef.current) return;
    rootRef.current.querySelectorAll<HTMLDetailsElement>('details[data-has-error="true"]').forEach((d) => (d.open = true));
    const first = rootRef.current.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [attempt]);

  return (
    <div ref={rootRef} className="customize">
      {GROUPS.map((g) => {
        // todo obrigatório sobe para o 1º bloco: "Personalize"/extras ficam só com o que pode ser pulado
        const groupOf = (f: CustomizationField) => (f.required ? 'essentials' : f.group);
        const fields = product.customization.filter((f) => groupOf(f) === g.id && isFieldVisible(f, selections));
        if (!fields.length) return null;
        const hasError = fields.some((f) => issueFor(f.id));
        // só conta o que o cliente mudou: um padrão automático (ex.: embalagem "Padrão") não é escolha dele
        const filled = fields.filter((f) => hasValue(selections[f.id]) && !sameValue(selections[f.id], defaults[f.id])).length;
        // a introdução do produto vira o título do 1º grupo — exceto se repetir o título de outro grupo
        const norm = (s: string) => s.trim().replace(/[.!]+$/, '').toLowerCase();
        const intro = product.customizationIntro;
        const introRepeats = !!intro && GROUPS.some((o) => o.id !== g.id && norm(o.title) === norm(intro));
        const title = g.id === 'essentials' && intro && !introRepeats ? intro : g.title;
        const body = (
          <div className="customize__fields">
            {fields.map((f) => (
              <Field key={f.id} field={f} value={selections[f.id]} onChange={(v) => onChange(f.id, v)} error={issueFor(f.id)} />
            ))}
          </div>
        );
        if (g.defaultOpen) {
          return (
            <section key={g.id} className="customize__group" aria-labelledby={`grp-${g.id}`}>
              <h3 id={`grp-${g.id}`} className="customize__title">{title}</h3>
              {body}
            </section>
          );
        }
        return (
          <details key={g.id} className="customize__group customize__group--collapsible" data-has-error={hasError}>
            <summary className="customize__summary">
              <span className="customize__heading">
                <span className="customize__title">{title}</span>
                {/* o que tem dentro, sem precisar abrir */}
                <span className="customize__contents">{fields.map((f) => f.label).join(', ')}</span>
              </span>
              <span className="customize__count">{filled ? `${filled} escolhido${filled > 1 ? 's' : ''}` : 'opcional'}</span>
              <Icon name="chevron" size={18} className="customize__chev" />
            </summary>
            {body}
          </details>
        );
      })}
    </div>
  );
}

function sameValue(a: SelectionValue, b: SelectionValue): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    const x = Array.isArray(a) ? a : [];
    const y = Array.isArray(b) ? b : [];
    return x.length === y.length && x.every((v) => y.includes(v));
  }
  return a === b;
}

function hasValue(v: SelectionValue): boolean {
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'number') return v > 0;
  return !!(typeof v === 'string' && v.trim());
}

function Field({ field: f, value, onChange, error }: { field: CustomizationField; value: SelectionValue; onChange: (v: SelectionValue) => void; error?: string }) {
  const id = `f-${f.id}`;
  const helpId = `${id}-help`;
  const errId = `${id}-err`;
  const describedBy = [f.helper ? helpId : '', error ? errId : ''].filter(Boolean).join(' ') || undefined;
  const label = (
    <>
      {f.label}
      {f.required ? <span className="req"> (obrigatório)</span> : null}
    </>
  );

  const helper = f.helper ? <p id={helpId} className="field__help">{f.helper}{priceHint(f)}</p> : priceHint(f) ? <p id={helpId} className="field__help">{priceHint(f)}</p> : null;
  const errorEl = error ? (
    <p id={errId} className="field__error" role="alert">
      <Icon name="info" size={16} /> {error}
    </p>
  ) : null;

  if (f.type === 'single' || f.type === 'multiple') {
    const multi = f.type === 'multiple';
    const selected = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
    const atMax = multi && f.max !== undefined && selected.length >= f.max;
    return (
      <fieldset className="field" aria-invalid={!!error} aria-describedby={describedBy} tabIndex={-1}>
        <legend className="field__label">{label}</legend>
        {helper}
        <div className={`chips ${f.choices?.some((c) => c.meta) ? 'chips--cards' : ''} ${f.choices?.length === 3 ? 'chips--3' : ''}`}>
          {f.choices?.map((c) => {
            const checked = selected.includes(c.id);
            const disabled = c.available === false || (!checked && atMax);
            // quando as vizinhas têm acréscimo, a opção sem acréscimo diz isso (cartões com a mesma altura e leitura)
            const siblingsPriced = f.choices?.some((o) => o !== c && choicePriceLabel(o, formatBRL));
            const price = choicePriceLabel(c, formatBRL) ?? (siblingsPriced && c.priceMode !== 'on-request' ? 'sem acréscimo' : null);
            return (
              <label key={c.id} className={`chip ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}`}>
                <input
                  type={multi ? 'checkbox' : 'radio'}
                  name={id}
                  value={c.id}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => {
                    if (!multi) return onChange(c.id);
                    onChange(checked ? selected.filter((s) => s !== c.id) : [...selected, c.id]);
                  }}
                />
                {c.swatch && <span className="chip__swatch" style={{ background: c.swatch }} aria-hidden="true" />}
                <span className="chip__body">
                  <span className="chip__label">{c.label}</span>
                  {c.meta && <span className="chip__meta">{[c.meta.weight, c.meta.servings].filter(Boolean).join(' · ')}</span>}
                  {c.description && <span className="chip__meta">{c.description}</span>}
                  {c.available === false && <span className="chip__meta">Indisponível</span>}
                </span>
                {price && <span className={`chip__price ${c.priceMode === 'on-request' ? 'is-request' : ''}`}>{price}</span>}
                <span className="chip__check" aria-hidden="true"><Icon name="check" size={14} /></span>
              </label>
            );
          })}
        </div>
        {multi && f.max !== undefined && <p className="field__count">{selected.length} de {f.max} escolhidos</p>}
        {errorEl}
      </fieldset>
    );
  }

  if (f.type === 'number') {
    const n = typeof value === 'number' ? value : 0;
    const min = f.min ?? 0;
    const max = f.max ?? 99;
    return (
      <div className="field">
        <label htmlFor={id} className="field__label">{label}</label>
        {helper}
        <div className="stepper">
          <button type="button" className="stepper__btn" aria-label={`Diminuir ${f.label}`} disabled={n <= min} onClick={() => onChange(Math.max(min, n - 1))}>
            <Icon name="minus" size={18} />
          </button>
          <input
            id={id}
            className="stepper__value stepper__input"
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={n}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            onChange={(e) => {
              const v = Math.trunc(Number(e.target.value));
              onChange(Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min);
            }}
          />
          <button type="button" className="stepper__btn" aria-label={`Aumentar ${f.label}`} disabled={n >= max} onClick={() => onChange(Math.min(max, n + 1))}>
            <Icon name="plus" size={18} />
          </button>
        </div>
        {errorEl}
      </div>
    );
  }

  if (f.type === 'date') {
    return (
      <div className="field">
        <label htmlFor={id} className="field__label">{label}</label>
        {helper}
        <input
          id={id}
          className="input"
          type="date"
          min={todayPlusDays(siteConfig.minLeadDays)}
          value={typeof value === 'string' ? value : ''}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          onChange={(e) => onChange(e.target.value)}
        />
        {errorEl}
      </div>
    );
  }

  const text = typeof value === 'string' ? value : '';
  const Tag = f.type === 'textarea' ? 'textarea' : 'input';
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">{label}</label>
      {helper}
      <Tag
        id={id}
        className="input"
        value={text}
        maxLength={f.maxLength}
        placeholder={f.placeholder}
        rows={f.type === 'textarea' ? 3 : undefined}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
      />
      {f.maxLength && (
        <p className="field__count" aria-live="off">
          {text.length}/{f.maxLength}
        </p>
      )}
      {errorEl}
    </div>
  );
}

function priceHint(f: CustomizationField): string {
  if (f.onRequestWhenFilled) return ' Valor sob consulta.';
  if (f.priceWhenFilled) return ` + ${formatBRL(f.priceWhenFilled)} se preenchido.`;
  return '';
}
