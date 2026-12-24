/**
 * Gera as imagens publicadas dos astros a partir das matrizes das maquetes
 * aprovadas, que são quadros da própria cena 3D. Rode ao trocar uma matriz:
 *
 *   node scripts/preparar-astros.mjs
 *
 * `sharp` vem com o Next.js; nenhuma dependência é acrescentada. Ao incluir um
 * astro, registre suas dimensões em `lib/astros.ts`.
 */
import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const MATRIZES = "docs/referencias-visuais/universo-rotas/img";
const PUBLICAS = "public/images/universo";
// Os cartões Open Graph são compostos no build e não leem WebP.
const CARTOES = "assets/og";
const ESPACO = "#050706";

await mkdir(PUBLICAS, { recursive: true });
await mkdir(CARTOES, { recursive: true });
await copyFile(`${MATRIZES}/estrelas.png`, `${PUBLICAS}/ceu.png`);

const matrizes = (await readdir(MATRIZES)).filter((arquivo) => arquivo.endsWith(".webp"));
await Promise.all(
  matrizes.map(async (arquivo) => {
    const nome = path.basename(arquivo, ".webp");
    const origem = `${MATRIZES}/${arquivo}`;
    for (const [sufixo, width] of [
      ["", 1280],
      ["-640", 640],
    ]) {
      const { width: w, height: h } = await sharp(origem)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 74, alphaQuality: 80, effort: 6 })
        .toFile(`${PUBLICAS}/${nome}${sufixo}.webp`);
      console.log(`${nome}${sufixo}: ${w} × ${h}`);
    }
    if (/-(nucleo|manto)$/.test(nome)) return;
    const cartao = await sharp(origem)
      .resize({ height: 630 })
      .flatten({ background: ESPACO })
      .toBuffer({ resolveWithObject: true });
    // A coroa da estrela ocupa o quadro todo: sem isto, o cartão mostra a borda.
    const { width, height } = cartao.info;
    const esmaecer = Buffer.from(
      `<svg width="${width}" height="${height}"><linearGradient id="g"><stop stop-color="${ESPACO}"/><stop offset=".3" stop-color="${ESPACO}" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
    );
    await sharp(cartao.data)
      .composite([{ input: esmaecer }])
      .jpeg({ quality: 82 })
      .toFile(`${CARTOES}/${nome.replace(/-crosta$/, "")}.jpg`);
  }),
);
