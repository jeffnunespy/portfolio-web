import { test, expect } from "@playwright/test";
import {
  esperarHistoricoFragmentos,
  observarHistoricoFragmentos,
} from "./helpers/fragment-history";

test.beforeEach(async ({ page }) => {
  await observarHistoricoFragmentos(page);
});

for (const entrada of ["direta", "query direta", "query alterada"]) {
  test(`issue #45 - ${entrada}: Tab após skip da 404 preserva foco sob latência RSC`, async ({
    page,
  }) => {
    const respostas: number[] = [];
    await page.route("**/rota-inexistente?*", async (rota) => {
      if (!rota.request().headers().rsc) return rota.continue();
      const resposta = await rota.fetch();
      await new Promise((resolve) => setTimeout(resolve, 300));
      respostas.push(resposta.status());
      await rota.fulfill({ response: resposta });
    });
    const resposta = await page.goto(
      "/rota-inexistente" + (entrada === "query direta" ? "?q=2" : ""),
    );
    expect(resposta?.status()).toBe(404);
    await page.waitForFunction(() => {
      const marca = document.querySelector("header a");
      return (
        history.state !== null &&
        !!marca &&
        Object.keys(marca).some((chave) => chave.startsWith("__reactFiber"))
      );
    });
    await esperarHistoricoFragmentos(page);
    await page.waitForLoadState("networkidle");
    if (entrada === "query alterada") {
      await page.evaluate(() => history.pushState(null, "", "?q=2"));
      await page.waitForTimeout(100);
    }
    const entradas = await page.evaluate(() => history.length);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await page.waitForTimeout(150);
    await page.keyboard.press("Tab");
    const voltar = page.getByRole("link", { name: "Voltar para a página inicial" });
    await expect(voltar).toBeFocused();
    // Detecta inclusive uma perda transitória de foco depois do Tab.
    await page.evaluate(() => {
      document.addEventListener(
        "focusin",
        () => {
          document.documentElement.dataset.focoDeslocado = "true";
        },
        { once: true },
      );
    });
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);
    await test.info().attach("respostas-rsc", {
      body: JSON.stringify(respostas),
      contentType: "application/json",
    });
    await expect(voltar).toBeFocused();
    await expect(page.locator("html")).not.toHaveAttribute("data-foco-deslocado", "true");
    await expect(page).toHaveURL(/\/rota-inexistente(?:\?q=2)?#main-content$/);
    await expect(page.locator("h1")).toHaveText("Página não encontrada");
    expect(await page.evaluate(() => history.length)).toBe(entradas + 1);
    expect(respostas).toEqual([]);
  });
}

// T231: sair da 404 é navegação de documento, e quem decide se o fragmento cancela
// uma carga pendente é o navegador. O skip link precisa funcionar durante a espera.
test("issue #45 - skip da 404 com Sobre pendente move o foco e respeita o navegador", async ({
  page,
  browserName,
}) => {
  let liberar!: () => void;
  const portao = new Promise<void>((resolve) => (liberar = resolve));
  let documentoRetido = false;
  await page.route(
    (url) => url.pathname === "/sobre",
    async (rota) => {
      if (rota.request().resourceType() === "document") documentoRetido = true;
      await portao;
      await rota.continue().catch(() => {});
    },
  );
  await page.goto("/rota-inexistente");
  await esperarHistoricoFragmentos(page);
  // O Playwright bloqueia comandos com um documento pendente: a própria página
  // aciona os links e guarda o que o visitante veria durante a espera.
  await page.evaluate(() => {
    const sobre = document.querySelector<HTMLAnchorElement>('nav a[href="/sobre"]')!;
    const skip = document.querySelector<HTMLAnchorElement>("a.skip-link")!;
    setTimeout(() => sobre.click(), 50);
    setTimeout(() => {
      skip.focus();
      skip.click();
    }, 800);
    setTimeout(() => {
      sessionStorage.setItem(
        "espera",
        JSON.stringify({
          url: location.pathname + location.hash,
          h1: document.querySelector("h1")?.textContent,
          foco: document.activeElement?.id,
        }),
      );
    }, 1300);
  });
  await expect.poll(() => documentoRetido).toBe(true);
  await page.waitForTimeout(2000);
  liberar();

  const naPagina404 = async () => {
    await expect(page).toHaveURL(/\/rota-inexistente#main-content$/);
    await expect(page.locator("h1")).toHaveText("Página não encontrada");
  };
  if (browserName === "webkit") {
    await page.waitForTimeout(1000);
    await naPagina404();
  } else {
    await expect(page).toHaveURL(/\/sobre$/);
    await expect(page.locator("h1")).toHaveText("Sobre");
  }
  expect(
    JSON.parse((await page.evaluate(() => sessionStorage.getItem("espera"))) ?? "null"),
  ).toEqual({
    url: "/rota-inexistente#main-content",
    h1: "Página não encontrada",
    foco: "main-content",
  });
  if (browserName === "webkit") {
    // A carga cancelada não inutiliza o link nem a ordem do teclado.
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Voltar para a página inicial" })).toBeFocused();
    await page
      .getByRole("navigation", { name: "Navegação principal" })
      .getByRole("link", { name: "Sobre", exact: true })
      .click();
    await expect(page).toHaveURL(/\/sobre$/);
    await expect(page.locator("h1")).toHaveText("Sobre");
  }
  await page.goBack();
  await naPagina404();
  await page.goForward();
  await expect(page).toHaveURL(/\/sobre$/);
  await expect(page.locator("h1")).toHaveText("Sobre");
});

// O App Router guarda o destino de uma saída por documento e não o limpa se a
// carga for interrompida (Next.js 16.5.3): o segundo clique não fazia nada.
for (const rota404 of ["/rota-inexistente", "/projetos/slug-inexistente"]) {
  test(`T231 - ${rota404}: saída interrompida funciona no segundo clique`, async ({ page }) => {
    let reter = true;
    let documentos = 0;
    let arvoreRecebida = false;
    page.on("requestfinished", (requisicao) => {
      if (
        new URL(requisicao.url()).pathname === "/sobre" &&
        requisicao.headers()["next-router-segment-prefetch"] === "/_tree"
      ) {
        arvoreRecebida = true;
      }
    });
    await page.route(
      (url) => url.pathname === "/sobre",
      async (rota) => {
        if (rota.request().resourceType() !== "document") return rota.continue();
        documentos++;
        // Sem resposta: só a interrupção encerra a primeira carga.
        if (!reter) await rota.continue();
      },
    );
    expect((await page.goto(rota404))?.status()).toBe(404);
    await esperarHistoricoFragmentos(page);
    // Com o destino pré-carregado, o router também sairia por documento.
    await expect.poll(() => arvoreRecebida).toBe(true);
    await page.waitForLoadState("networkidle");
    // A própria página interrompe, como o Esc: o Playwright bloqueia comandos
    // enquanto há um documento pendente.
    await page.evaluate(() => {
      setTimeout(() => document.querySelector<HTMLElement>('nav a[href="/sobre"]')!.click(), 50);
      setTimeout(() => window.stop(), 1000);
    });
    await expect.poll(() => documentos).toBe(1);
    await page.waitForTimeout(1500);
    await expect(page.locator("h1")).toHaveText("Página não encontrada");
    reter = false;
    await page
      .getByRole("navigation", { name: "Navegação principal" })
      .getByRole("link", { name: "Sobre", exact: true })
      .click();
    await expect(page).toHaveURL(/\/sobre$/);
    await expect(page.locator("h1")).toHaveText("Sobre");
    expect(documentos).toBe(2);
  });
}
