// Contraste dos textos sobre a cena 3D e sobre os astros das rotas internas, que o
// axe não avalia: esconde o preenchimento das letras (mantendo sombra e véu),
// fotografa e compara a cor do texto com os pixels de trás.
// Uso: node scripts/medir-contraste.mjs <origem> [rotas internas separadas por vírgula]
// Com rotas, mede só elas, rolando a página inteira.
import { chromium } from "@playwright/test";
import { medirContraste } from "../tests/e2e/contraste.ts";

const [origem, rotas] = process.argv.slice(2);
if (!origem) {
  console.error("Uso: node scripts/medir-contraste.mjs <origem> [rotas]");
  process.exit(1);
}
const navegador = await chromium.launch({
  args: ["--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist"],
});
let reprovados = 0;

async function medir(pagina, estado) {
  const resultados = await medirContraste(pagina);
  const ruins = resultados.filter((r) => r.razao < r.minimo);
  const pior = Math.min(...resultados.map((r) => r.razao));
  reprovados += ruins.length;
  console.log(`${estado}: ${resultados.length} trechos, pior ${pior.toFixed(2)}:1`);
  for (const r of ruins) console.log(`  ABAIXO ${r.razao.toFixed(2)}:1 (${r.minimo}) “${r.texto}”`);
}

if (rotas)
  for (const [width, height] of [
    [320, 844],
    [390, 844],
    [768, 900],
    [1280, 800],
    [1920, 1080],
  ]) {
    const pagina = await navegador.newPage({ viewport: { width, height } });
    for (const rota of rotas.split(",")) {
      await pagina.goto(new URL(rota, origem).href);
      const altura = await pagina.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < altura; y += height - 120) {
        await pagina.evaluate((topo) => scrollTo(0, topo), y);
        await pagina.waitForLoadState("networkidle");
        // Espera o esmaecimento entre as camadas do planeta.
        await pagina.waitForTimeout(rota.startsWith("/projetos/") && width > 800 ? 1500 : 150);
        await medir(pagina, `${width} ${rota} @${y}`);
      }
    }
    await pagina.close();
  }
else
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
