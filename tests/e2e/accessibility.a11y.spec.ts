import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getProjetosImplementados } from "../../lib/content";

const publicRoutes = [
  "/",
  "/projetos",
  ...getProjetosImplementados().map((projeto) => `/projetos/${projeto.slug}`),
  "/roadmap",
  "/sobre",
  "/curriculo",
  "/privacidade",
  "/rota-inexistente",
  "/projetos/slug-inexistente",
];

for (const route of publicRoutes) {
  test(`@a11y ${route} não possui violações automáticas WCAG 2.2 A/AA`, async ({ page }) => {
    await page.goto(route);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(results.incomplete.filter((item) => item.id === "color-contrast")).toEqual([]);
  });
}

for (const width of [320, 1280]) {
  test(`@a11y nomes da navegação correspondem aos rótulos visíveis em ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const links = page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link");
    await expect(links).toHaveCount(5);
    for (const link of await links.all()) {
      await expect(link).toBeVisible();
      const rotuloVisivel = (await link.innerText()).trim();
      expect(rotuloVisivel).not.toBe("");
      await expect(link).toHaveAccessibleName(rotuloVisivel);
    }
  });
}

test("@a11y primeiro Tab alcança o skip link e segue a ordem visual da navegação", async ({
  page,
}) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo principal" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();

  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /— Início$/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Início", exact: true }).first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Projetos" }).first()).toBeFocused();
});

test("@a11y todas as rotas permitem percorrer os controles por teclado sem armadilha", async ({
  page,
}) => {
  const seletorInterativo = [
    "a[href]",
    "summary",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(", ");

  for (const route of publicRoutes) {
    await page.goto(route);
    // O portal de ferramentas do Next.js é injetado fora da aplicação e entra
    // na tabulação sem oferecer um controle do produto para o visitante.
    await page
      .locator("nextjs-portal")
      .evaluateAll((portals) => portals.forEach((portal) => portal.remove()));

    // A verificação de GPU termina após a carga e retira as ações do 3D quando
    // ele não existe; a contagem só vale com a página assentada.
    await expect(page.locator('[data-cena="aguardando"]')).toHaveCount(0);

    const interativos = page.locator(`:is(${seletorInterativo}):visible`);
    const total = await interativos.count();
    expect(total, `controles interativos em ${route}`).toBeGreaterThan(0);

    for (let index = 0; index < total; index += 1) {
      await page.keyboard.press("Tab");

      const recebeuFoco = await interativos
        .nth(index)
        .evaluate((element) => element === document.activeElement);
      expect(recebeuFoco, `ordem de foco em ${route}, item ${index + 1}/${total}`).toBe(true);

      const focoVisivel = await interativos.nth(index).evaluate((element) => {
        const style = window.getComputedStyle(element);
        return style.outlineStyle !== "none" && Number.parseFloat(style.outlineWidth) >= 2;
      });
      expect(focoVisivel, `indicador de foco em ${route}, item ${index + 1}/${total}`).toBe(true);
    }
  }
});

for (const width of [320, 1280]) {
  test(`@a11y detalhes abertos preservam semântica e contraste em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page
      .locator("details")
      .evaluateAll((elements) => elements.forEach((el) => el.setAttribute("open", "")));
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(results.incomplete.filter((item) => item.id === "color-contrast")).toEqual([]);
  });
}
