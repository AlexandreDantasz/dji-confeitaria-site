import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

export const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Pilha de modais: só o do topo responde a Escape/Tab. */
const modalStack: symbol[] = [];

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Prende o foco dentro de um diálogo, fecha com Escape e torna o restante da página `inert`
 * (impede interação acidental com conteúdo visualmente indisponível).
 */
export function useModal(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void, inertTargets: string[] = ['#app-main', '#app-header', '#app-footer']) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // layout effect: o cleanup (remoção de `inert`) roda de forma síncrona no commit,
  // permitindo restaurar o foco logo após o fechamento.
  useLayoutEffect(() => {
    if (!active) return;
    const token = Symbol('modal');
    modalStack.push(token);
    const els = inertTargets.map((s) => document.querySelector<HTMLElement>(s)).filter((e): e is HTMLElement => !!e && !e.contains(ref.current));
    els.forEach((e) => {
      e.dataset.inertCount = String(Number(e.dataset.inertCount ?? 0) + 1);
      e.setAttribute('inert', '');
    });
    document.documentElement.classList.add('scroll-locked');

    const onKey = (e: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1] !== token) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !ref.current) return;
      const list = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      modalStack.splice(modalStack.indexOf(token), 1);
      els.forEach((e) => {
        const c = Number(e.dataset.inertCount ?? 1) - 1;
        e.dataset.inertCount = String(c);
        if (c <= 0) e.removeAttribute('inert');
      });
      if (!modalStack.length) document.documentElement.classList.remove('scroll-locked');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}

/**
 * Registra como a pessoa está navegando (toque/mouse x teclado) em <html data-modality>.
 * O CSS só desenha o anel de foco no modo teclado — inclusive quando o foco é movido por código.
 */
export function initInputModality() {
  const root = document.documentElement;
  const set = (m: 'pointer' | 'keyboard') => {
    if (root.dataset.modality !== m) root.dataset.modality = m;
  };
  window.addEventListener('pointerdown', () => set('pointer'), { capture: true, passive: true });
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' ', 'Escape'].includes(e.key)) set('keyboard');
    },
    { capture: true },
  );
}

/** Restaura o foco quando o elemento voltar a ser focável (após remoção de inert/animações). */
export function restoreFocus(el: HTMLElement | null | undefined, tries = 12) {
  if (!el) return;
  const attempt = (n: number) => {
    if (!el.isConnected) return;
    el.focus({ preventScroll: true });
    if (document.activeElement !== el && n > 0) requestAnimationFrame(() => attempt(n - 1));
  };
  requestAnimationFrame(() => attempt(tries));
}
