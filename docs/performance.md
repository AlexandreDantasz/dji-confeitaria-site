# Performance

## Medido (build de 2026-11-29, Vite 8)
| Item | Valor | Meta |
|---|---|---|
| JS inicial | 299 KB bruto / **93 KB gzip** | ≤ 150 KB gzip ✔ |
| CSS | 39 KB / 8.8 KB gzip | — |
| Fontes efetivamente baixadas (latim) | Sora 34 KB + Manrope 25 KB | — |
| Imagens do hero (SVG demo) | < 3 KB cada | — |
| Frames na abertura do site | **0 requisições** (verificado no navegador) | 0 ✔ |
| Concorrência de download de frames | máx. 4 (verificado) | limitado ✔ |

Transferência inicial estimada: ~180 KB comprimidos (fica bem abaixo de 1 MB). Com fotos reais, o hero vai somar
~3 × 150 KB.

## NÃO medido ainda
LCP, INP, CLS e notas Lighthouse **não foram medidos** (sem Lighthouse neste ambiente). Para medir:
```
npm run build && npm run preview
npx lighthouse http://localhost:4173 --preset=perf --form-factor=mobile --throttling-method=simulate
```
Pontos de atenção prováveis:
- **LCP**: a imagem do slide ativo é `eager` + `fetchpriority=high`. Com fotos reais, mantenha ≤ 150 KB.
- **CLS**: imagens com `width/height`/`aspect-ratio`; fontes com `swap` podem gerar pequeno deslocamento no título.
- **INP**: o arrasto do carrossel escreve direto no DOM (sem re-render por frame).
- **Budget de JS**: React é ~60 KB do total. Code-splitting da experiência expandida/carrinho é a próxima alavanca se necessário.

## Estratégias aplicadas
Animações com transform/opacity/clip-path; `will-change` só em elementos animados; um único `backdrop-filter`
(header após rolagem); frames com `createImageBitmap` (decodificação fora da thread principal), DPR do canvas
limitado a 2, pausa com aba oculta e fora da tela, `ImageBitmap.close()` ao fechar; fallback estático para
movimento reduzido, Save-Data, 2G e `deviceMemory < 2`; prefetch apenas do 1º frame ao passar o mouse/focar o CTA.
