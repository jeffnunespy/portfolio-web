import { expect, type Page } from "@playwright/test";

/**
 * O navegador de teste desenha WebGL na CPU, e o site recusa esse caso de
 * propósito. Aqui o nome do rasterizador é trocado; contexto, compilação de
 * shaders, laço e estados da cena são os reais.
 *
 * Por padrão as chamadas de desenho são contadas e descartadas: comportamento
 * não depende de pixels, e rasterizar a cena na CPU leva cerca de um minuto por
 * teste. `desenhar: true` mantém o desenho. Desempenho não se mede assim (ver
 * scripts/medir-desempenho.mjs).
 */
export async function aceitarRasterizadorDeTeste(page: Page, { desenhar = false } = {}) {
  await page.addInitScript((desenha) => {
    const prototipo = WebGL2RenderingContext.prototype;
    const getParameter = prototipo.getParameter;
    prototipo.getParameter = function (nome: number) {
      const valor: unknown = getParameter.call(this, nome);
      return nome === 37446 || nome === this.RENDERER ? "Rasterizador de teste" : valor;
    };
    let total = 0;
    Object.defineProperty(window, "__desenhos", { get: () => total });
    for (const chamada of ["drawElements", "drawArrays"] as const) {
      const original = prototipo[chamada] as (...args: number[]) => void;
      Reflect.set(prototipo, chamada, function (this: WebGL2RenderingContext, ...args: number[]) {
        total++;
        if (desenha) original.apply(this, args);
      });
    }
  }, desenhar);
}

/**
 * Navegador sem WebGL. O Chromium de teste já cai nesse caso; Firefox e WebKit
 * podem alcançar a GPU da máquina ou ocultar o rasterizador, e abririam a cena em
 * testes que tratam só do documento.
 */
export async function negarWebgl(page: Page) {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
}

export const contarDesenhos = (page: Page) =>
  page.evaluate(() => Reflect.get(window, "__desenhos") as number);

export async function esperarCena(page: Page) {
  await expect(page.locator('[data-cena="pronta"]')).toBeVisible({ timeout: 90_000 });
}

/** O botão da abertura ainda se apaga, já inerte, quando o da viagem aparece. */
export const botaoMovimento = (page: Page, acao: "Pausar" | "Retomar") =>
  page
    .getByRole("button", { name: `${acao} movimento` })
    .and(page.locator("button:not([inert] *)"));
