import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { negarWebgl } from "./cena";
import { medirContraste } from "./contraste";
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

    const axe = () =>
      new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
        .analyze();
    expect((await axe()).violations).toEqual([]);

    // O axe não calcula contraste sobre imagem e devolve "incomplete" para todo texto
    // diante do céu. Sem a decoração ele precisa concluir tudo; com ela, quem mede é
    // o teste de pixels abaixo.
    await page.addStyleTag({ content: ".ceu, .astro { display: none !important }" });
    const semDecoracao = await axe();
    expect(semDecoracao.violations).toEqual([]);
    expect(semDecoracao.incomplete.filter((item) => item.id === "color-contrast")).toEqual([]);
  });
}

async function conferirContraste(page: Page, rotas: string[], tamanhoTexto = "100%") {
  const { height } = page.viewportSize()!;
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of rotas) {
    await page.goto(route);
    await page.evaluate((valor) => (document.documentElement.style.fontSize = valor), tamanhoTexto);
    await page.evaluate(() => document.fonts.ready);
    const altura = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < altura; y += Math.max(height - 150, height * 0.6)) {
      await page.evaluate((topo) => scrollTo(0, topo), y);
      // Só vale medir com os astros da janela já desenhados.
      await expect
        .poll(() =>
          page.evaluate(() =>
            Array.from(document.images)
              .filter((imagem) => {
                const caixa = imagem.getBoundingClientRect();
                return caixa.height > 0 && caixa.bottom > 0 && caixa.top < innerHeight;
              })
              .every((imagem) => imagem.complete && imagem.naturalWidth > 0),
          ),
        )
        .toBe(true);
      const trechos = await medirContraste(page);
      expect(trechos.length, `${route} @${y}`).toBeGreaterThan(0);
      expect(
        trechos.filter((trecho) => trecho.razao < trecho.minimo),
        `${route} @${y}`,
      ).toEqual([]);
    }
  }
}

for (const [width, height] of [
  [320, 900],
  [390, 900],
  [768, 900],
  [844, 390],
  [1280, 900],
]) {
  test(`@a11y textos das rotas internas contrastam com o céu e os astros em ${width}x${height}`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height });
    await conferirContraste(
      page,
      publicRoutes.filter((rota) => rota !== "/"),
    );
  });
}

// A estrela e os planetas não podem alcançar a leitura quando o texto cresce.
for (const [width, height] of [
  [390, 844],
  [820, 1180],
  [1280, 800],
]) {
  test(`@a11y texto a 200% continua contrastando com os astros em ${width}x${height}`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize({ width, height });
    await conferirContraste(
      page,
      ["/sobre", "/curriculo", "/projetos/nana-silva", "/projetos/plataforma-portfolio"],
      "200%",
    );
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
  // Um Tab e duas leituras por controle, em todas as rotas: no WebKit passa de 20 s sem carga.
  test.slow();
  const seletorInterativo = [
    "a[href]",
    "summary",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(", ");

  await negarWebgl(page);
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
