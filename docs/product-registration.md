# Cadastro e manutenção de produtos

## Opção A — com o agente (recomendado)

1. Coloque os assets:
   - `public/assets/products/<id>/main.webp` (imagem principal recortada, fundo transparente)
   - `public/assets/animations/<id>/poster.webp` + `frame_0001.webp` … (opcional)
2. Preencha o [briefing](product-briefing-template.md).
3. No Claude Code, peça: *"Use o product-registration-agent para cadastrar o produto-04 com este briefing: …"*
4. O agente valida assets (`npm run validate:assets`), aciona a skill `sensory-product-copywriting`
   (pré-carregada via `skills:` no frontmatter do agente), monta o arquivo, simula preços e **para para sua aprovação**.
5. Responda "aprovado" (ou peça ajustes). Ele grava, roda testes e build e relata o que validou.

**Lote:** envie vários briefings de uma vez; o agente apresenta um resumo consolidado e aceita aprovação parcial.

Fluxo: Receber → Validar → Skill → Copywriting → Estruturar → Personalizações → Preços → **Aprovação** → Cadastrar → Testar.

Configuração: `.claude/agents/product-registration-agent.md` e `.claude/skills/sensory-product-copywriting/SKILL.md`.
O campo `skills:` do subagente é o mecanismo documentado pelo Claude Code para pré-carregar skills
(verificado na documentação oficial). A execução ponta a ponta do agente com um produto real ainda não foi testada.

## Opção B — manual

Copie `src/data/products/produto-01.ts` para `src/data/products/<novo-id>.ts` e edite. O arquivo é registrado
automaticamente — não é preciso alterar nenhum componente. Rode `npm test` (o teste de catálogo valida IDs, slugs e preços).

### Campos principais
| Campo | Observação |
|---|---|
| `id` | igual ao nome da pasta de assets |
| `slug` | único, minúsculas, hífens (vira `#produto/<slug>`) |
| `basePrice` | **centavos inteiros**: R$ 129,90 → `12990` |
| `status` | `published` aparece no site; `draft` fica oculto |
| `featured` / `order` | entra no carrossel / posição |
| `availability` | `available`, `on-request`, `unavailable` |
| `palette` | cores do painel; `ink` deve ter contraste ≥ 4.5:1 com `bg` |
| `animation.frameCount` | nº de frames entregues; `0` = só imagem estática |
| `isDemo` | **remova** em produtos reais |

### Tamanhos e variações
Campo `type: 'single'`, `role: 'size'`, `group: 'essentials'`, com `choices` contendo `priceDelta`
(diferença sobre o preço base) e `meta: { weight, servings }`.

### Personalizações (cada produto define as suas)
| type | Uso |
|---|---|
| `single` | massa, recheio, cobertura, embalagem |
| `multiple` | adicionais, cores (`min`/`max`) |
| `text` / `textarea` | mensagem no bolo, topo, observações (`maxLength`) |
| `number` | velas, unidades extras (`min`, `max`, `pricePerUnit`) |
| `date` | data desejada (respeita `minLeadDays`) |

Opções de preço:
- `priceDelta: 1500` → + R$ 15,00 por unidade
- `priceScope: 'line'` → cobrado uma vez por item do carrinho (ex.: caixa presente)
- `priceMode: 'on-request'` → **sob consulta**: não soma ao total e aparece como "a confirmar" (nunca como grátis)
- `priceWhenFilled` / `onRequestWhenFilled` → para campos de texto
- `available: false` → aparece desabilitada
- `dependsOn: { fieldId, values }` → só aparece quando outra opção estiver escolhida
- `group` → etapa visual: `essentials` e `personalize` abertas; `extras` e `details` recolhidas

### Alterar preços, taxas, descontos, entrega
- Preços: no arquivo do produto.
- Taxas por pedido, descontos reais, taxa de entrega, antecedência: `src/config/site-config.ts`.

### Alterar o número do WhatsApp
`src/config/whatsapp-config.ts` → `phone` (só dígitos: 55 + DDD + número).

## Testar orçamento e mensagem
- Automático: `npm test` (`tests/pricing-engine.test.ts`, `tests/whatsapp-message-builder.test.ts`).
- Manual: `npm run dev`, adicione itens, abra o carrinho → "Pré-visualizar mensagem". O total exibido e o da mensagem
  vêm da mesma função.

## Substituir os produtos demonstrativos
Edite (ou deixe o agente editar) `produto-01..03` mantendo os `id`s, troque `media.main` para a imagem real,
remova `isDemo`. Exclua `produto-04/05` se não forem usados (e suas pastas em `public/assets/products/`).
Carrinhos antigos de clientes são revalidados automaticamente contra o catálogo novo.
