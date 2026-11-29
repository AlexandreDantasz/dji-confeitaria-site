#!/usr/bin/env node
/**
 * AssetValidator — verifica imagens e sequências de frames antes do cadastro.
 * Uso: npm run validate:assets            (todos)
 *      npm run validate:assets produto-01 (um produto)
 * Somente leitura: não altera nenhum arquivo.
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const ANIM = join(ROOT, 'public/assets/animations');
const PRODUCTS = join(ROOT, 'public/assets/products');
const DATA = join(ROOT, 'src/data/products');
const FRAME_RE = /^frame_(\d{4})\.webp$/;
const MAX_FRAME_KB = 120;     // peso recomendado por frame
const MAX_SEQUENCE_MB = 4;    // peso total recomendado por sequência

const only = process.argv[2];
let problems = 0;
const warn = (m) => { problems++; console.log(`  ⚠ ${m}`); };
const info = (m) => console.log(`  • ${m}`);

function configuredFrameCount(id) {
  const file = join(DATA, `${id}.ts`);
  if (!existsSync(file)) return null;
  const m = readFileSync(file, 'utf8').match(/frameCount:\s*(\d+)/);
  return m ? Number(m[1]) : null;
}

/** Lê largura/altura de um WebP (VP8, VP8L, VP8X) sem dependências. */
function webpSize(path) {
  const b = readFileSync(path);
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = b.toString('ascii', 12, 16);
  if (chunk === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff, alpha: false };
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1, alpha: !!((bits >> 28) & 1) };
  }
  if (chunk === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3), alpha: !!(b[20] & 0x10) };
  return null;
}

const ids = new Set([
  ...(existsSync(ANIM) ? readdirSync(ANIM) : []),
  ...(existsSync(PRODUCTS) ? readdirSync(PRODUCTS) : []),
].filter((d) => !d.startsWith('.') && (!only || d === only)));

for (const id of [...ids].sort()) {
  console.log(`\n■ ${id}`);
  const pdir = join(PRODUCTS, id);
  if (existsSync(pdir)) {
    const imgs = readdirSync(pdir).filter((f) => /\.(webp|avif|png|svg|jpe?g)$/i.test(f));
    info(`imagens do produto: ${imgs.join(', ') || 'nenhuma'}`);
    if (!imgs.some((f) => f.startsWith('main.'))) warn('imagem principal "main.<ext>" ausente');
  } else warn(`pasta public/assets/products/${id} ausente`);

  const adir = join(ANIM, id);
  if (!existsSync(adir)) { info('sem pasta de animação (usará imagem estática)'); continue; }
  const files = readdirSync(adir).filter((f) => !f.startsWith('.'));
  const frames = files.filter((f) => FRAME_RE.test(f)).sort();
  const others = files.filter((f) => !FRAME_RE.test(f) && f !== 'poster.webp');
  if (others.length) warn(`arquivos fora do padrão: ${others.join(', ')} (esperado frame_0001.webp …)`);
  if (!frames.length) { info('nenhum frame ainda — ok, o site usa a imagem estática'); continue; }
  if (!files.includes('poster.webp')) warn('poster.webp ausente (recomendado)');

  const nums = frames.map((f) => Number(f.match(FRAME_RE)[1]));
  const gaps = [];
  for (let n = nums[0]; n <= nums[nums.length - 1]; n++) if (!nums.includes(n)) gaps.push(n);
  if (nums[0] !== 1) warn(`sequência começa em ${nums[0]} (ajuste startFrame ou renomeie)`);
  if (gaps.length) warn(`frames faltando: ${gaps.slice(0, 20).join(', ')}${gaps.length > 20 ? '…' : ''}`);

  let total = 0;
  const sizes = new Map();
  for (const f of frames) {
    const p = join(adir, f);
    const kb = statSync(p).size / 1024;
    total += kb;
    if (kb > MAX_FRAME_KB) warn(`${f} pesa ${kb.toFixed(0)} KB (recomendado ≤ ${MAX_FRAME_KB} KB)`);
    const s = webpSize(p);
    if (!s) warn(`${f} não é um WebP válido`);
    else sizes.set(`${s.w}x${s.h}${s.alpha ? '+alpha' : ''}`, (sizes.get(`${s.w}x${s.h}${s.alpha ? '+alpha' : ''}`) ?? 0) + 1);
  }
  info(`${frames.length} frames · ${(total / 1024).toFixed(2)} MB · dimensões: ${[...sizes.keys()].join(', ')}`);
  if (sizes.size > 1) warn('frames com dimensões diferentes — exporte todos no mesmo tamanho');
  if (total / 1024 > MAX_SEQUENCE_MB) warn(`sequência acima de ${MAX_SEQUENCE_MB} MB — reduza resolução, qualidade ou quantidade`);
  const [dims] = sizes.keys();
  if (dims) {
    const [w, h] = dims.split('+')[0].split('x').map(Number);
    info(`memória decodificada estimada: ${((w * h * 4 * frames.length) / 1024 / 1024).toFixed(0)} MB`);
  }
  const cfg = configuredFrameCount(id);
  if (cfg === null) warn(`src/data/products/${id}.ts não encontrado ou sem frameCount`);
  else if (cfg !== frames.length) warn(`frameCount configurado = ${cfg}, encontrados = ${frames.length}`);
}

console.log(problems ? `\n${problems} ponto(s) de atenção.` : '\nTudo certo.');
process.exitCode = problems ? 1 : 0;
