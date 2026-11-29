/**
 * CORTINA DE MARCA — transição de saída da experiência do produto.
 * Uma faixa rosa de bordas curvas atravessa a tela da esquerda para a direita levando a logo,
 * que para centralizada enquanto a tela está coberta. Nesse instante a troca de estado acontece
 * (onCovered), escondendo qualquer reorganização de layout. Imperativa (fora do React) para
 * sobreviver à desmontagem do componente que a disparou. Só usa transform (composição na GPU).
 */
import { assetUrl } from '../../services/product-service';

const EASE_IN = 'cubic-bezier(0.65, 0, 0.35, 1)';
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
const COVER_MS = 560;
const HOLD_MS = 240;
const REVEAL_MS = 640;

export const LOGO_SRC = 'assets/brand/logo.webp';
/** Símbolo "Dji" sem a assinatura — para tamanhos pequenos (header). */
export const LOGO_MARK_SRC = 'assets/brand/logo-mark.webp';

/** Pré-carrega a logo para a cortina nunca aparecer vazia. */
export function preloadCurtain() {
  const img = new Image();
  img.decoding = 'async';
  img.src = assetUrl(LOGO_SRC);
  img.decode?.().catch(() => {});
}

let running = false;

export function playCurtain(onCovered: () => void): Promise<void> {
  if (running) {
    onCovered();
    return Promise.resolve();
  }
  running = true;

  const root = document.createElement('div');
  root.className = 'curtain';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = `<div class="curtain__panel"><img class="curtain__logo" alt="" src="${assetUrl(LOGO_SRC)}" /></div>`;
  document.body.appendChild(root);
  const panel = root.firstElementChild as HTMLElement;
  const logo = panel.firstElementChild as HTMLElement;

  return new Promise((resolve) => {
    // a faixa é mais larga que a tela (as curvas ficam fora); percorre: fora à esquerda → cobre → fora à direita
    const w = panel.getBoundingClientRect().width;
    const enter = panel.animate([{ transform: `translateX(${-w}px)` }, { transform: 'translateX(0)' }], {
      duration: COVER_MS,
      easing: EASE_IN,
      fill: 'forwards',
    });
    // a logo "assenta" com um leve atraso em relação à faixa
    logo.animate(
      [
        { transform: 'translate(calc(-50% - 60px), -50%)', opacity: 0.4 },
        { transform: 'translate(-50%, -50%)', opacity: 1 },
      ],
      { duration: COVER_MS + 160, easing: EASE_OUT, fill: 'forwards' },
    );

    enter.onfinish = () => {
      try {
        onCovered();
      } catch {
        /* a cortina sempre sai, mesmo se a troca falhar */
      }
      window.setTimeout(() => {
        const leave = panel.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${w}px)` }], {
          duration: REVEAL_MS,
          easing: EASE_IN,
          fill: 'forwards',
        });
        leave.onfinish = () => {
          root.remove();
          running = false;
          resolve();
        };
      }, HOLD_MS);
    };
  });
}
