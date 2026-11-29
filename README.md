# DJI Confeitaria — e-commerce imersivo (static first)

Site estático (Vite + React + TypeScript) com carrossel imersivo, expansão fullscreen por shared element,
motor de frames WebP, catálogo orientado a dados, personalização dinâmica, `pricing-engine`, carrinho persistente
e orçamento finalizado pelo **WhatsApp** (Click to Chat). Nenhum servidor, banco de dados ou IA em produção.

> ⚠️ **Estado atual:** os 5 produtos e as imagens são **demonstrativos** (marcados "Exemplo" na interface).
> Preços, ingredientes e textos não são informações reais. O número do WhatsApp precisa de validação (ver abaixo).

## Comandos

| Ação | Comando |
|---|---|
| Instalar | `npm install` (Node 20+) |
| Desenvolvimento | `npm run dev` → http://localhost:5173 |
| Testes | `npm test` |
| Checagem de tipos | `npm run typecheck` |
| Validar assets | `npm run validate:assets [produto-01]` |
| Build de produção | `npm run build` → pasta `dist/` |
| Pré-visualizar build | `npm run preview` |

## Arquitetura em 1 minuto

```
src/
  config/        site-config.ts (marca, entrega, taxas, descontos) · whatsapp-config.ts (número)
  data/products/ 1 arquivo por produto, registrado automaticamente (sem tocar em componentes)
  services/      pricing-engine · cart-service · whatsapp-message-builder · product-service
  components/    carousel · products · animations (ProductFrameSequence) · customization · cart · checkout · layout · sections · ui
  hooks/         useStore (estado global) · a11y (modais, foco, movimento reduzido)
  styles/        tokens.css (design system) + estilos por área
public/assets/   products/<id>/main.* · animations/<id>/poster.webp + frame_0001.webp…
.claude/         agente de cadastro + skill de copywriting (fora do build)
scripts/         validate-assets.mjs (dev only)
tests/           Vitest (preço, carrinho, mensagem, carrossel, frames, catálogo)
```

**Uma única fonte de cálculo:** UI, carrinho e mensagem do WhatsApp usam `services/pricing-engine.ts`.
O carrinho guarda só produto + escolhas + quantidade; preços são sempre recalculados do catálogo.

**Decisões técnicas:** sem GSAP (FLIP com Web Animations API + `clip-path`), sem biblioteca de carrossel
(Pointer Events + rAF escrevendo direto no DOM), ícones SVG inline, fontes variáveis WOFF2 locais (Sora + Manrope).
React se justifica pelo estado compartilhado entre personalização, preço ao vivo, carrinho e diálogos.

## Documentação

- [docs/deployment.md](docs/deployment.md) — publicar em cPanel/FTP/Apache/Nginx
- [docs/product-registration.md](docs/product-registration.md) — cadastrar/substituir produtos, preços, personalizações, agente
- [docs/product-briefing-template.md](docs/product-briefing-template.md) — briefing para preencher
- [docs/sensory-copywriting.md](docs/sensory-copywriting.md) — como a skill é usada
- [docs/asset-guidelines.md](docs/asset-guidelines.md) — imagens e frames WebP
- [docs/design-system.md](docs/design-system.md) — identidade visual e tokens
- [docs/performance.md](docs/performance.md) — orçamento de performance e medições
- [docs/checklists.md](docs/checklists.md) — usabilidade (Nielsen/Fitts/HIG) e acessibilidade (WCAG 2.2 AA)

## Pendências antes de publicar

1. ~~WhatsApp~~ — número confirmado pela confeitaria (29/11/2026).
2. Substituir produtos demonstrativos pelos reais (agente de cadastro).
3. Preencher itens `[A DEFINIR]` em `site-config.ts` e na seção "Sobre" (nome comercial, entrega, antecedência, história).
4. Depoimentos só entram se forem reais e autorizados (`siteConfig.testimonials`). Vazio = seção oculta.
