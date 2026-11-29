import { useStore } from '../../hooks/useStore';
import { Icon } from './Icon';

/**
 * Feedback acessível (aria-live). Nunca cobre o botão principal:
 * com o orçamento aberto fica acima do rodapé dele (e ao lado do painel no desktop);
 * na página do produto fica acima da barra de compra.
 */
export function Toaster() {
  const { toasts, dismiss, drawerOpen, openProduct } = useStore();
  const placement = drawerOpen ? 'toaster--over-drawer' : openProduct ? 'toaster--over-buybar' : '';
  return (
    <div className={`toaster ${placement}`} role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.tone ?? 'info'}`}>
          {t.tone === 'success' && <Icon name="check" size={18} />}
          <span className="toast__msg">{t.message}</span>
          {t.action && !(drawerOpen && t.kind === 'cart') && (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                t.action!.run();
                dismiss(t.id);
              }}
            >
              {t.action.label}
            </button>
          )}
          <button type="button" className="toast__close" aria-label="Fechar aviso" onClick={() => dismiss(t.id)}>
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
