# Publicação

## GitHub Pages (automático)
Todo push na `main` dispara `.github/workflows/deploy.yml`: `npm ci` → typecheck → testes → build → publica `dist/`.
Se algum teste falhar, nada é publicado. Endereço: https://alexandredantasz.github.io/dji-confeitaria-site/
Acompanhe em *Actions* no GitHub (ou `gh run list`). Também dá para rodar manualmente (*Run workflow*).

# Publicação em hospedagem convencional

O build é 100% estático. Node.js só é necessário na sua máquina para gerar a pasta `dist/`.

## Passo a passo (cPanel / FTP)

1. `npm install` (uma vez) e `npm run build`.
2. Envie **o conteúdo** de `dist/` (não a pasta em si) para `public_html/` — ou para uma subpasta, ex.: `public_html/loja/`.
3. Pronto. Acesse o domínio (ou `/loja/`).

`dist/` contém `index.html`, `assets/` (JS/CSS/fontes com hash no nome) e as imagens de `public/`.

## Subdiretórios
O build usa caminhos relativos (`base: './'` em `vite.config.ts`), então funciona na raiz ou em qualquer subpasta
sem reconfigurar.

## Rotas
Não há rotas de servidor. O produto aberto usa hash (`#produto/<slug>`), que funciona em qualquer hospedagem
estática **sem regras de redirecionamento**. Links diretos para produtos funcionam.

## Cache e compressão (opcional)
`public/.htaccess` (copiado para `dist/`) ativa cache longo para arquivos com hash e compressão no Apache.
Se o servidor não suportar algum módulo, ele é ignorado (`<IfModule>`).

Nginx equivalente:
```nginx
location ~* \.(js|css|woff2)$ { expires 1y; add_header Cache-Control "public, immutable"; }
location ~* \.(webp|svg|png|avif)$ { expires 30d; }
location = /index.html { add_header Cache-Control "no-cache"; }
gzip on; gzip_types text/css application/javascript image/svg+xml;
```

## O que NÃO vai para produção
`.claude/` (agente, skill), `docs/`, `scripts/`, `tests/`, `src/` — nada disso entra em `dist/`.
Não há chaves de API nem chamadas a modelos de IA no site.

## Atualizações
Altere dados/arquivos → `npm test` → `npm run build` → reenvie `dist/`. Arquivos antigos de `assets/` com hash
podem ser apagados com segurança após o envio.
