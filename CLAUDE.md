# CLAUDE.md — DJI Confeitaria (site)

E-commerce estático de confeitaria: carrossel imersivo → experiência fullscreen do produto → personalização →
carrinho → orçamento enviado pelo WhatsApp. Sem backend, sem banco, sem IA em produção. Responda em pt-BR.

## Comandos
- `npm run dev` (porta 5173) · `npm test` (Vitest) · `npm run typecheck` · `npm run build` → `dist/`
- `npm run validate:assets [produto-XX]` — confere imagens/frames antes de cadastrar
- Validar sempre com: typecheck + `npm test` + build + olhar no navegador (Edge em
  `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` funciona com puppeteer-core fora do projeto).

## Repositório e deploy
- GitHub: `AlexandreDantasz/dji-confeitaria-site` (público). Push na `main` publica no GitHub Pages
  (https://alexandredantasz.github.io/dji-confeitaria-site/) via `.github/workflows/deploy.yml`, só se typecheck+testes+build passarem.
- Commit/push só quando o usuário pedir.

## Regras de negócio (não negociáveis)
- **Nunca inventar** preço, ingrediente, alergênico, peso, prazo, depoimento, avaliação ou desconto. Dado faltando = `[A DEFINIR]`/`[EXEMPLO]` ou perguntar.
- Produtos `produto-01..05` ainda são **demonstrativos** (`isDemo: true`): textos e preços são exemplo; só as mídias de 01 e 02 são reais.
- Dinheiro é **centavos inteiros**. Todo cálculo passa por `src/services/pricing-engine.ts` — UI, carrinho e mensagem do WhatsApp nunca calculam por conta própria.
- Opção sem preço definido = `priceMode: 'on-request'` ("sob consulta"), jamais exibida como grátis.
- Campo **obrigatório** (tamanho, sabor…) começa **sem escolha**: `initialSelections` ignora `isDefault` nele; o site nunca decide pelo cliente. Padrão de opcional (ex.: embalagem "Padrão") não aparece no orçamento nem na mensagem.
- WhatsApp `+55 85 8884-9937` (`558588849937`) **foi confirmado pelo dono** — 8 dígitos está correto, não questionar.
- Orçamento ≠ pedido confirmado. Não esvaziar carrinho ao abrir o WhatsApp; não simular pagamento.
- Tagline da marca: "Doce como a vida deve ser!" (`siteConfig.tagline`).

## Arquitetura
- Vite + React 19 + TS, `base: './'` (funciona em subpasta / FTP / cPanel). Rotas só por hash `#produto/<slug>`.
- Catálogo: 1 arquivo por produto em `src/data/products/<id>.ts` (registro automático por glob; `_*.ts` são auxiliares). Tipos em `src/types/product.ts`.
- Estado global: `src/hooks/useStore.tsx`. Carrinho guarda só `productId + selections + quantity`; preços sempre recalculados do catálogo.
- Modais usam `useModal` (pilha, `inert` com contagem de referência, foco preso/restaurado via `restoreFocus`).
- Sem GSAP, sem lib de carrossel, sem ícones externos. Animações: WAAPI + CSS (transform/opacity/clip-path).

## Cadastro de produtos
- Use o subagente `product-registration-agent` (`.claude/agents/`), que pré-carrega a skill obrigatória
  `sensory-product-copywriting`. Fluxo: validar → copywriting → estruturar → simular preços → **aprovação do usuário** → gravar → testar.
- Não sobrescrever produto existente sem autorização explícita.

## Mídia (vídeos → frames)
- Vídeos brutos ficam em `videos_brutos/` (não vão para o build). Receitas ffmpeg em `docs/asset-guidelines.md`.
- Produto com foto/vídeo **com fundo** usa `media.hasBackground: true` + `media.focus`:
  - carrossel: placa vertical 1200×1600 (`main.webp`) em `cover`; em painel mais largo que 4:5, vira `contain` com laterais lisas em `palette.bg` (sem espelho desfocado; container query);
  - expandido: frames em `cover` ocupando toda a área visual. **Nunca** usar máscara/feather para imitar o contorno do produto.
  - Fundo da placa = faixas do vídeo **sem o bolo** esticadas e desfocadas (o quadro inteiro desfocado gera "bolo fantasma").
- Frames: resolução cheia do vídeo, WebP q80, `fps` 15, `mode: 'once'` para narrativas (corte, vista explodida). Remover faixas pretas antes (`cropdetect`; atenção: vinheta escura ≠ faixa preta — use `limit=12`).
- O motor (`ProductFrameSequence`) pré-carrega no clique/hover, baixa em ordem no modo `once`, começa com ~30% e segura no último quadro se a rede atrasar, decodifica no tamanho da tela.
- Paleta do produto (`palette.bg/bgDeep/ink`) amostrada do fundo do vídeo; `ink` × `bg` ≥ 4.5:1.
- Próximos vídeos ideais: **4:5 vertical, 1440×1800+**, ação nos 70% centrais, câmera fixa, fundo liso, 1º quadro limpo, último quadro parado ~0,5 s.

## Design
- Rosa é a identidade; tokens em `src/styles/tokens.css`. CTA usa `--pink-600` (#D3094F), não #F91868 (contraste).
- Saída da experiência expandida = **cortina de marca** (`src/components/ui/curtain.ts`) com a logo; não voltar à animação inversa.
- Logo vetorial (fonte: `videos_brutos/dji-logo-vetor-fiel-transparente.svg`) recolorida nos tokens: `assets/brand/logo.svg` (completa, cortina), `logo-mark.svg` (só "Dji", header) e `favicon.svg`. "Dji" = `--pink-600`, "CONFEITARIA" = `--burgundy`.
- Seguir Nielsen, Fitts (alvos ≥ 44px, CTA 56px), Apple HIG e a skill `impeccable` (rodar `impeccable detect` nos arquivos de UI alterados).
- Acessibilidade WCAG 2.2 AA: foco visível, `prefers-reduced-motion` (sem cortina/animação de frames), nada comunicado só por cor.

## Pendências conhecidas
- Dados reais dos produtos (nomes, preços, ingredientes); itens `[A DEFINIR]` em `site-config.ts` e seção "Sobre".
- **LGPD:** preencher os itens `[A DEFINIR]` de `siteConfig.privacy` (razão social, CNPJ/CPF, endereço, e-mail, encarregado, retenção, vigência) — a política em `src/components/legal/PrivacyPolicy.tsx` lê dali; guardar autorização escrita do responsável para a foto/vídeo do bolo com nome de criança (produto-06). Site sem cookies/rastreamento: não incluir analytics/pixel sem atualizar a política.
- Lighthouse/LCP/INP/CLS ainda não medidos. Testes em iPhone/Android físicos e leitor de tela.
