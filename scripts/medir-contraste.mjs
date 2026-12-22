// Contraste dos textos sobre a cena 3D, que o axe não avalia: esconde o
// preenchimento das letras (mantendo sombra e véu), fotografa e compara a cor do
// texto com os pixels de trás. Uso: node scripts/medir-contraste.mjs <origem>
import { chromium } from "@playwright/test";

const [origem] = process.argv.slice(2);
if (!origem) {
  console.error("Uso: node scripts/medir-contraste.mjs <origem>");
  process.exit(1);
}
const navegador = await chromium.launch({
  args: ["--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist"],
});
let reprovados = 0;

async function medir(pagina, estado) {
  const textos = await pagina.evaluate(() => {
    const lista = [];
    const raiz = document.querySelector("[data-universo]");
    const caminho = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no = caminho.nextNode(); no; no = caminho.nextNode()) {
      const el = no.parentElement;
      if (!no.data.trim() || !(raiz.contains(el) || el.closest("header"))) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      if (el.closest("[inert], .visually-hidden")) continue;
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      let opacidade = 1;
      for (let pai = el; pai; pai = pai.parentElement) opacidade *= getComputedStyle(pai).opacity;
      const { color, fontSize, fontWeight } = getComputedStyle(el);
      for (const r of faixa.getClientRects()) {
        const alvo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const coberto = alvo && alvo !== el && !alvo.contains(el) && alvo.tagName !== "CANVAS";
        if (r.width < 2 || r.bottom < 0 || r.top > innerHeight || r.right > innerWidth) continue;
        if (coberto && !el.closest("nav")) continue;
        lista.push({
          texto: no.data.trim().slice(0, 40),
          cor: color
            .match(/[\d.]+/g)
            .slice(0, 3)
            .map(Number),
          opacidade,
          grande:
            parseFloat(fontSize) >= 24 || (parseFloat(fontSize) >= 18.66 && fontWeight >= 700),
          x: r.x,
          y: r.y,
          w: r.width,
          h: r.height,
        });
      }
    }
    return lista;
  });
  const estilo = await pagina.addStyleTag({
    content:
      "* { -webkit-text-fill-color: transparent !important; text-decoration: none !important }",
  });
  const foto = (await pagina.screenshot()).toString("base64");
  await estilo.evaluate((el) => el.remove());
  const resultados = await pagina.evaluate(
    async ([dados, lista]) => {
      const imagem = new Image();
      imagem.src = `data:image/png;base64,${dados}`;
      await imagem.decode();
      const tela = new OffscreenCanvas(imagem.width, imagem.height);
      const contexto = tela.getContext("2d");
      contexto.drawImage(imagem, 0, 0);
      const linear = (v) => (v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      const luz = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      return lista.map((t) => {
        const { data } = contexto.getImageData(t.x, t.y, Math.max(1, t.w), Math.max(1, t.h));
        const razoes = [];
        for (let i = 0; i < data.length; i += 4) {
          const fundo = [data[i], data[i + 1], data[i + 2]];
          const texto = t.cor.map((c, k) => c * t.opacidade + fundo[k] * (1 - t.opacidade));
          const [a, b] = [luz(texto), luz(fundo)].sort((x, y) => y - x);
          razoes.push((a + 0.05) / (b + 0.05));
        }
        razoes.sort((x, y) => x - y);
        // O percentil 2 descarta estrelas isoladas de um pixel, não áreas claras.
        return {
          texto: t.texto,
          minimo: t.grande ? 3 : 4.5,
          razao: razoes[(razoes.length * 0.02) | 0],
        };
      });
    },
    [foto, textos],
  );
  const ruins = resultados.filter((r) => r.razao < r.minimo);
  const pior = Math.min(...resultados.map((r) => r.razao));
  reprovados += ruins.length;
  console.log(`${estado}: ${resultados.length} trechos, pior ${pior.toFixed(2)}:1`);
  for (const r of ruins) console.log(`  ABAIXO ${r.razao.toFixed(2)}:1 (${r.minimo}) “${r.texto}”`);
}

for (const [width, height] of [
  [390, 844],
  [1280, 800],
]) {
  const pagina = await navegador.newPage({ viewport: { width, height } });
  await pagina.goto(origem);
  await pagina.waitForSelector('[data-cena="pronta"]', { timeout: 60_000 });
  await pagina.waitForTimeout(1500);
  await medir(pagina, `${width} abertura`);
  await pagina.getByRole("button", { name: "Ir direto ao mapa" }).click();
  await pagina.waitForTimeout(3500);
  await medir(pagina, `${width} mapa`);
  const ids = [
    "perfil",
    "nana-silva",
    "plataforma-portfolio",
    "hayyanu",
    "sistema-helpdesk",
    "contato",
  ];
  for (const id of ids) {
    await pagina.evaluate((destino) => (location.hash = destino), id);
    await pagina.waitForTimeout(3500);
    await medir(pagina, `${width} ${id}`);
  }
  await pagina.close();
}
await navegador.close();
process.exitCode = reprovados ? 1 : 0;
