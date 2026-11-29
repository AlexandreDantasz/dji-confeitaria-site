# Design system

Fonte única: `src/styles/tokens.css`. Para mudar a identidade, altere os tokens — os componentes só os consomem.

## Cor
| Token | Valor | Uso |
|---|---|---|
| `--pink-500` | #F91868 | rosa protagonista: formas, ícones, textos ≥ 24px |
| `--pink-600` | #D3094F | fundo de CTA (branco sobre ele 5.4:1 ✔) |
| `--pink-300` | #F99BBD | arco e formas |
| `--pink-100` | #FFD5E3 | superfícies |
| `--pink-50` | #FFF7FA | fundo base |
| `--burgundy` | #65152F | títulos, texto de marca |
| `--ink` | #171217 | texto |

**Decisão de acessibilidade:** o #F91868 com texto branco tem contraste 3.9:1 (reprova AA para texto normal);
por isso os botões usam a variação #D3094F. O verde do WhatsApp também foi escurecido (#146C43) pelo mesmo motivo.

Paletas por sabor ficam em cada produto (`palette`) e colorem painel, fundo da expansão e tint do hero;
a marca continua rosa (header, CTA, arco, tipografia de destaque).

## Tipografia
- Display: **Sora** variável (800 nos títulos, caixa alta e tracking negativo no carrossel).
- Texto: **Manrope** variável.
- Uma família variável de cada (WOFF2 local, `font-display: swap`, subsets por `unicode-range`).
- Escala fluida `--fs-xs` … `--fs-hero` (clamp de 320px a 1440px).

## Espaço, raio, sombra, motion
- Espaços base 4px (`--space-1..9`), `--gutter` fluido, `--section-y`.
- Raios `--radius-sm/md/lg/xl/pill`.
- Sombras difusas tintadas de burgundy (`--shadow-sm/md/lg/cta`).
- Easing principal `--ease-out: cubic-bezier(0.22,1,0.36,1)` (sem easing elástico); durações `--dur-fast/base/slow/expand` (zeradas com movimento reduzido).
- Alvos de toque: `--tap-min: 44px`, `--tap-cta: 56px`.

## Breakpoints (mobile first, `min-width`)
480 · 768 (nav desktop, drawer lateral) · 1024 (experiência 58/42) · 1280.

## Componentes
Botões: `btn--primary` (1 por contexto) > `btn--whatsapp` (conclusão) > `btn--soft` > `btn--ghost` > `text-btn`.
Formulário: `.field`, `.input`, `.chips` (rádio/checkbox nativos), `.stepper`, `.segmented`, `.disclosure`.
Comerciais: `.pill` (disponibilidade), `.buybar`, `.summary`, `.cart-item`, `.card`, `.demo-tag`.
