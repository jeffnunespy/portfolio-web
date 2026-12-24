import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { aceitarRasterizadorDeTeste, botaoMovimento, esperarCena } from "./cena";
import { medirContraste } from "./contraste";

const REGRAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

async function auditar(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(REGRAS).analyze();
  expect(violations).toEqual([]);
}

test.describe("cena 3D", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  for (const [width, height] of [
    [390, 844],
    [740, 340],
    [1280, 800],
  ]) {
    test(`@a11y SC-209 - abertura, mapa, painéis e catálogo sem violações em ${width}px`, async ({
      page,
    }) => {
      // Sete auditorias completas em sequência, no mesmo percurso.
      test.slow();
      await page.setViewportSize({ width, height });
      await aceitarRasterizadorDeTeste(page);
      await page.goto("/");
      await esperarCena(page);
      await auditar(page);
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      const astros = page.getByRole("navigation", { name: "Astros" }).getByRole("button");
      await expect(astros.first()).toBeVisible();
      await auditar(page);

      // Todo astro é alcançável no enquadramento inicial, com alvo de 24px (2.5.8) ou mais.
      for (const astro of await astros.all()) {
        await expect(astro).toBeVisible();
        const caixa = (await astro.boundingBox())!;
        expect(Math.min(caixa.width, caixa.height)).toBeGreaterThanOrEqual(24);
      }
      for (const destino of ["perfil", "plataforma-portfolio", "hayyanu", "contato", "catalogo"]) {
        await page.evaluate((id) => (location.hash = id), destino);
        await expect(
          destino === "catalogo" ? page.locator("h2#catalogo") : page.locator("#astro-titulo"),
        ).toBeFocused();
        await auditar(page);
      }
    });
  }

  for (const width of [390, 1280])
    test(`@a11y FR-214 - controle de movimento sem violações em ${width}px`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width, height: 800 });
      await aceitarRasterizadorDeTeste(page);
      await page.goto("/");
      await esperarCena(page);
      await auditar(page);
      await botaoMovimento(page, "Pausar").click();
      await auditar(page);
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      await expect(botaoMovimento(page, "Retomar")).toBeVisible();
      await auditar(page);
    });

  for (const [width, height] of [
    [320, 640],
    [844, 390],
    [1280, 800],
  ]) {
    test(`@a11y FR-212 - viagem com texto a 200% continua legível em ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await aceitarRasterizadorDeTeste(page);
      await page.goto("/#plataforma-portfolio");
      await esperarCena(page);
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      const cabecalho = (await page.getByRole("banner").boundingBox())!;
      const leitura = page.locator("aside");
      const titulo = leitura.getByRole("heading", { level: 2 });
      expect((await titulo.boundingBox())!.y).toBeGreaterThanOrEqual(cabecalho.height - 1);
      // Título, última ação e saída precisam ser alcançáveis inteiros, por rolagem se preciso.
      for (const item of [
        titulo,
        page.getByRole("link", { name: "Ver código-fonte" }),
        page.getByRole("button", { name: "Voltar ao mapa" }),
        page.getByRole("button", { name: "Próximo astro" }),
        page.getByRole("button", { name: "Ler em texto" }),
      ]) {
        await item.scrollIntoViewIfNeeded();
        await expect(item).toBeInViewport({ ratio: 0.99 });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      expect(await leitura.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

      await page.keyboard.press("Escape");
      const astros = page.getByRole("navigation", { name: "Astros" }).getByRole("button");
      for (const astro of await astros.all()) {
        await astro.scrollIntoViewIfNeeded();
        await expect(astro).toBeInViewport({ ratio: 0.99 });
        expect((await astro.boundingBox())!.y).toBeGreaterThanOrEqual(cabecalho.height - 1);
      }
    });
  }

  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ])
    test(`@a11y nomes do mapa contrastam com a cena, também fora da constelação, em ${width}x${height}`, async ({
      page,
    }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height });
      await aceitarRasterizadorDeTeste(page, { desenhar: true });
      await page.goto("/");
      await esperarCena(page);
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      const abrir = page.getByRole("button", { name: /^\d+ tecnologias$/ });
      for (const tecnologia of [null, "TypeScript", "Python"]) {
        if (tecnologia) {
          await abrir.click();
          await page.getByRole("button", { name: tecnologia, exact: true }).click();
          await expect(page.locator('[data-apagado="true"]').first()).toBeVisible();
        }
        // Movimento reduzido: poucos quadros e um esmaecimento de 320 ms.
        await page.waitForTimeout(1500);
        const trechos = await medirContraste(page);
        expect(trechos.length).toBeGreaterThan(16);
        expect(
          trechos.filter((trecho) => trecho.razao < trecho.minimo),
          tecnologia ?? "mapa",
        ).toEqual([]);
      }
    });
});
