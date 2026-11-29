# Checklists

Legenda: ✔ implementado e verificado no navegador (Edge headless, 320/375/1440px) · ◐ implementado, não verificado ponta a ponta · ☐ pendente

## Usabilidade — Nielsen
| # | Heurística | Aplicação | |
|---|---|---|---|
| 1 | Visibilidade do estado | preço ao vivo, toasts, badge do carrinho, "Adicionado ✓", progresso de frames, dots | ✔ |
| 2 | Mundo real | "Pedir agora", "Valor estimado", "sob consulta", "a combinar", fatias/kg | ✔ |
| 3 | Controle e liberdade | Voltar/Esc/botão voltar do navegador, desfazer remoção, editar item, carrinho preservado após WhatsApp | ✔ |
| 4 | Consistência | tokens únicos, mesma hierarquia de botões, mesma descrição de escolhas no carrinho e na mensagem | ✔ |
| 5 | Prevenção de erros | stepper limitado, máx. de seleção desabilita opções, data mínima, anti duplo clique, carrinho revalidado | ✔ |
| 6 | Reconhecimento | escolhas resumidas nos grupos recolhidos, preço junto do CTA, opções com preço visível | ✔ |
| 7 | Flexibilidade | toque, mouse, trackpad, teclado (setas/Home/End), adição rápida no card, link direto | ✔ |
| 8 | Minimalismo | progressive disclosure (extras/detalhes recolhidos, ingredientes em acordeões) | ✔ |
| 9 | Recuperar de erros | mensagem por campo + resumo no CTA + foco no 1º erro | ✔ |
| 10 | Ajuda | "Como funciona o pedido", FAQ, regras comerciais no carrinho | ✔ |

## Fitts / HIG
- [x] Alvos ≥ 44px (verificado: nenhum controle visível < 40px nos 3 tamanhos)
- [x] CTA principal 56px, largo, fixo no rodapé no mobile (zona do polegar)
- [x] Carrinho em bottom sheet no mobile, drawer lateral no desktop
- [x] Primário x secundário visualmente distintos
- [x] Animações comunicam relação espacial (o slide vira a página do produto)
- [x] Movimento reduzido respeitado (verificado: frames desligados)

## Acessibilidade — WCAG 2.2 AA
- [x] HTML semântico, landmarks, skip link
- [x] Contraste validado nos pares de tokens (ver design-system.md)
- [x] Foco visível em todos os controles
- [x] Navegação por teclado no carrossel (verificado)
- [x] Diálogos com `aria-modal`, foco preso, `Esc`, fundo `inert`, foco restaurado (verificado)
- [x] Live regions: slide atual, preço, toasts
- [x] Erros com `role=alert`, `aria-invalid`, `aria-describedby`
- [x] Estados não dependem só de cor (ícone ✓, texto "obrigatório", "Indisponível")
- [x] Alternativas aos gestos (setas, dots, teclado)
- [x] Alt em todas as imagens (verificado)
- ☐ Teste com leitor de tela real (NVDA/VoiceOver)
- ☐ Lighthouse Accessibility ≥ 95 (não executado)
- ☐ Teste em iPhone/Safari e Android/Chrome físicos

## Testes automatizados
`npm test` — 52 testes (pricing-engine, carrinho, mensagem do WhatsApp com codificação e paridade de valores,
física do carrossel, carregador de frames, integridade do catálogo).
Os testes de navegador usados nesta entrega rodaram com puppeteer-core fora do projeto (não versionados).
