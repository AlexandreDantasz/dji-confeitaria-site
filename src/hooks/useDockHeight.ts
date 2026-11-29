import { useEffect, type RefObject } from 'react';

/**
 * Publica a altura de uma barra fixa (barra de compra, rodapé do orçamento) numa variável CSS global,
 * para que avisos flutuantes se posicionem ACIMA dela e nunca cubram o botão principal.
 */
export function useDockHeight(ref: RefObject<HTMLElement | null>, cssVar: string, active = true) {
  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!el || !active) return;
    const set = () => root.style.setProperty(cssVar, `${Math.ceil(el.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty(cssVar);
    };
  }, [ref, cssVar, active]);
}
