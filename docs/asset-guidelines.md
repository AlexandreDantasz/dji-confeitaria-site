# Produção de assets

## Imagem principal (obrigatória)
- Arquivo: `public/assets/products/<id>/main.webp` (WebP com alfa; AVIF opcional no futuro).
- **Proporção 1:1**, 1200×1200 px, produto centralizado ocupando ~80% da largura, base do produto a ~85% da altura.
- Fundo **transparente**, sem sombra no arquivo (a sombra é desenhada pelo site).
- Peso alvo: ≤ 150 KB. Atualize `media.main`, `media.width`, `media.height` no produto.
- Ângulo de câmera e iluminação **iguais entre produtos** (luz suave vinda da esquerda/cima) — o carrossel compara lado a lado.

## Poster (recomendado quando houver frames)
`public/assets/animations/<id>/poster.webp` — igual ao primeiro frame. Exibido enquanto a sequência carrega
e quando a animação é desligada (movimento reduzido, economia de dados, rede 2G, pouca memória).
Configure `animation.poster: 'assets/animations/<id>/poster.webp'`.

## Sequência de frames
```
public/assets/animations/produto-01/
  poster.webp
  frame_0001.webp
  frame_0002.webp
  …
```
- Nomenclatura: `frame_` + 4 dígitos + `.webp`, começando em `0001`, **sem lacunas**.
- Quantidade: livre; referência 24–48. Informe em `animation.frameCount`.
- Resolução: **1080×1080** (máx.). Todos os frames com a mesma dimensão, mesmo enquadramento e mesma iluminação.
- Peso: ≤ 80–120 KB por frame, ≤ 4 MB por sequência (WebP qualidade 70–80, com alfa).
- Memória: cada frame decodificado ocupa largura×altura×4 bytes. 48 frames de 1080² ≈ 213 MB — por isso use
  1080 no máximo e prefira 24–36 frames ou 800×800 em animações longas. O validador mostra a estimativa.
- `fps`: 24 é o padrão. `mode`: `loop`, `once` ou `pingpong`.
- Tipos de animação adequados: rotação, exploded view, camadas se separando, revelação do recheio, ingredientes.

## Validar
```
npm run validate:assets produto-01
```
Aponta: arquivos fora do padrão, frames faltando, pesos acima do recomendado, dimensões divergentes,
WebP inválido, `frameCount` diferente do encontrado e memória estimada.

## Como o site carrega
Nenhum frame é baixado na abertura do site. Ao abrir um produto: primeiro frame → frames espaçados → restantes
(4 downloads simultâneos), início da reprodução com 50% carregado, pausa fora da tela/aba oculta, memória liberada
ao fechar. Ausência de frames = imagem estática, sem requisições.

## Vídeos com fundo (modo cover)
Produtos com `media.hasBackground: true` não usam recorte nem máscara:
- **Carrossel:** a imagem principal (placa vertical 3:4, 900×1200) preenche o painel inteiro.
- **Experiência expandida:** os frames preenchem toda a área visual (`cover`), centrados em `media.focus`.
- Remova faixas pretas do vídeo antes (`ffmpeg -vf cropdetect`).

## Briefing para gerar os próximos vídeos
- **Proporção 4:5 vertical (1080×1350)**: serve ao carrossel e ao celular quase sem corte. No desktop, a coluna do vídeo recorta só um pouco em cima e embaixo.
- **Toda a ação dentro da área segura central:** bolo e fatia aberta dentro dos 70% centrais de largura e entre 22% e 78% da altura. O topo fica para o nome e a base para preço e botão.
- **Câmera travada**, bolo centralizado e na mesma escala em todos os vídeos (consistência do carrossel).
- **Fundo liso e uniforme**, sem objetos desfocados nas bordas. Informe o tom de fundo para `palette.bg`.
- **Primeiro quadro limpo** (sem faca/mão): ele é a foto do carrossel.
- **Último quadro estável por cerca de 0,5 s**: é onde a animação para (`mode: 'once'`).
- **Duração de 2 a 3 s**, 24–30 fps, exportação em alta qualidade e sem bordas pretas.
- **Resolução:** no desktop a coluna do vídeo tem cerca de 1670×1800 px reais (tela retina). Um vídeo 1080p
  fica ampliado ~1,7×. Gere em **1440×1800 (4:5) ou maior**, se a ferramenta permitir.

**Qualidade x carregamento:** os quadros ficam na resolução do vídeo (WebP q80). O site decodifica cada quadro
só no tamanho que a tela precisa (economia de memória no celular), baixa em ordem, começa a tocar com ~30% pronto
e segura no último quadro disponível se a rede atrasar. O pré-carregamento começa ao passar o mouse/tocar em "Pedir agora".

## Converter um vídeo bruto em frames (ffmpeg)
Receita usada no produto-01 (`videos_brutos/primeiro-bolo-full-rosa-v2.mp4`, 16:9, 1,9 s, faixas pretas de 4 px):
```bash
V=videos_brutos/<video>.mp4; ID=produto-01; C="crop=1920:1068:0:6"   # sem faixas pretas
ffmpeg -i $V -an -vf "$C,fps=15" -c:v libwebp -quality 80 -compression_level 6 -preset photo -start_number 1 public/assets/animations/$ID/frame_%04d.webp
ffmpeg -i $V -an -vf "select=eq(n\,0),$C" -frames:v 1 -c:v libwebp -quality 86 public/assets/animations/$ID/poster.webp
# placa vertical do carrossel: quadro nítido sobre o próprio fundo ampliado e desfocado
ffmpeg -i $V -an -filter_complex "[0:v]select=eq(n\,0),$C,split[a][b];[a]scale=-2:1600,crop=1200:1600,gblur=sigma=50[bg];[b]scale=1734:-2,crop=1334:964:200:0,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(min(min(X,W-X)/(0.16*W),min(Y,H-Y)/(0.16*H)),0,1)'[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,format=yuv420p" -frames:v 1 -c:v libwebp -quality 86 public/assets/products/$ID/main.webp
npm run validate:assets $ID
```
Com um vídeo 4:5, a placa é desnecessária: o primeiro quadro em 900×1125 já serve como `main`.
