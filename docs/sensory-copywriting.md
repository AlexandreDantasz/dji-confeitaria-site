# Skill de copywriting sensorial

Arquivo: `.claude/skills/sensory-product-copywriting/SKILL.md`

## Quando é usada
- **Obrigatoriamente** pelo `product-registration-agent` antes de qualquer cadastro com `status: 'published'`
  (pré-carregada pelo campo `skills:` do agente; o agente também tem a ferramenta `Skill` para invocá-la).
- Diretamente por você: *"Use a skill sensory-product-copywriting para reescrever a descrição do produto-02"*.

## O que entrega
JSON com: nome sugerido, headline, subheadline, descrição curta (card), descrição sensorial, notas de sabor e textura,
diferenciais, benefícios emocionais, ocasiões, microcopy de personalização, sugestões de CTA, meta title/description,
alt text, perguntas pendentes e `afirmacoes_usadas` (a lista de fatos em que cada texto se apoia — para auditoria).

## Onde cada texto aparece no site
| Campo | Local |
|---|---|
| `name`, `headline` | carrossel e topo da experiência do produto |
| `shortDescription` | card do catálogo |
| `sensoryDescription`, notas | experiência do produto |
| `customizationIntro`, `helper` dos campos | etapas de personalização |
| `seo` | metadados (reservado para páginas futuras) |
| `alt` | `media.alt` |

## Garantias
A skill proíbe afirmar ingredientes importados, frescor, "premium", "artesanal", receitas exclusivas, informações
nutricionais, escassez ou urgência sem confirmação no briefing. Itens faltantes viram `perguntas_pendentes`.
