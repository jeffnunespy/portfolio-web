import { expect, test, type Page } from "@playwright/test";
import { getPerfil, getProjetosImplementados, getRoadmap } from "../../lib/content";
import { aceitarRasterizadorDeTeste, contarDesenhos, esperarCena, negarWebgl } from "./cena";

const perfil = getPerfil();
const planejado = getRoadmap()[0];
const nana = getProjetosImplementados().find((p) => p.slug === "nana-silva")!;
const plataforma = getProjetosImplementados().find((p) => p.slug === "plataforma-portfolio")!;

const painel = (page: Page) => page.locator("aside");
const mapa = (page: Page) => page.getByRole("navigation", { name: "Astros" });
const rotulo = (page: Page, nome: string) =>
  mapa(page).getByRole("button", { name: new RegExp(`^${nome}`) });
const esperarHash = (page: Page, hash: string) =>
  expect(page).toHaveURL((url) => url.pathname === "/" && url.hash === hash);

test.describe("com a cena 3D", () => {
  // Movimento reduzido desenha sob demanda: o percurso não depende da taxa de quadros.
  test.use({ contextOptions: { reducedMotion: "reduce" }, viewport: { width: 1024, height: 640 } });
  test.beforeEach(async ({ page }) => aceitarRasterizadorDeTeste(page));

  test("US2/US3 - percurso por teclado: mapa, planeta, camadas, histórico e ficha", async ({
    page,
  }) => {
    const erros: string[] = [];
    page.on("pageerror", (erro) => erros.push(erro.message));
    await page.goto("/");
    await esperarCena(page);

    await page.getByRole("button", { name: "Iniciar a viagem" }).focus();
    await page.keyboard.press("Enter");
    await expect(rotulo(page, plataforma.titulo)).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: perfil.nome })).toHaveCount(1);
    // FR-204: as cinco rotas continuam disponíveis durante a viagem.
    await expect(
      page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link"),
    ).toHaveCount(5);

    await rotulo(page, nana.titulo).focus();
    await page.keyboard.press("Enter");
    await esperarHash(page, "#nana-silva");
    await expect(painel(page).getByRole("heading", { level: 2, name: nana.titulo })).toBeFocused();
    await expect(painel(page).getByText(nana.problemaTratado)).toBeVisible();
    await expect(
      painel(page).getByRole("list", { name: "Classificação do projeto" }).getByRole("listitem"),
    ).toHaveText([nana.status, nana.categoria, "Profissional"]);
    await expect(painel(page).getByText(/^Código privado/)).toBeVisible();
    await expect(
      painel(page).getByRole("link", { name: "Solicitar acesso ao código" }),
    ).toHaveAttribute("href", /^mailto:/);
    await expect(painel(page).getByRole("link", { name: "Ver código-fonte" })).toHaveCount(0);

    await painel(page)
      .getByRole("tab", { name: /Problema/ })
      .focus();
    await page.keyboard.press("ArrowRight");
    await expect(painel(page).getByRole("tab", { name: /Decisões/ })).toBeFocused();
    await expect(painel(page).getByText(nana.decisoesRelevantes[0].descricao)).toBeVisible();
    await esperarHash(page, "#nana-silva");

    // Escape fecha e devolve o foco ao astro de origem (FR-208).
    await page.keyboard.press("Escape");
    await esperarHash(page, "");
    await expect(rotulo(page, nana.titulo)).toBeFocused();

    await page.goBack();
    await esperarHash(page, "#nana-silva");
    await expect(painel(page).getByRole("heading", { name: nana.titulo })).toBeFocused();

    await painel(page).getByRole("link", { name: "Ler o estudo de caso" }).click();
    await expect(page).toHaveURL(/\/projetos\/nana-silva$/);
    await expect(page.getByRole("heading", { level: 1, name: nana.titulo })).toBeVisible();
    await page.goBack();
    await esperarHash(page, "#nana-silva");
    await expect(painel(page).getByRole("heading", { name: nana.titulo })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole("heading", { level: 1, name: nana.titulo })).toBeVisible();
    expect(erros).toEqual([]);
  });

  test("US3 - endereço direto, Início e catálogo preservam o ponto da viagem", async ({ page }) => {
    await page.goto(`/#${planejado.slug}`);
    // O texto não espera pela cena.
    await expect(painel(page).getByRole("heading", { name: planejado.titulo })).toBeVisible();
    await expect(painel(page).getByText("Projeto futuro, em escopo planejado")).toBeVisible();
    await expect(painel(page).getByRole("link", { name: /estudo de caso|código/i })).toHaveCount(0);
    await esperarCena(page);

    await page.getByRole("button", { name: "Ler em texto" }).click();
    await esperarHash(page, "#catalogo");
    await expect(page.getByRole("heading", { name: "Catálogo de projetos" })).toBeFocused();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await page.keyboard.press("Escape");
    await esperarHash(page, `#${planejado.slug}`);
    await expect(painel(page).getByRole("heading", { name: planejado.titulo })).toBeFocused();

    await page.getByRole("banner").getByRole("link", { name: "Início", exact: true }).click();
    await esperarHash(page, "");
    await expect(rotulo(page, planejado.titulo)).toBeVisible();
    await expect(painel(page)).toHaveCount(0);
  });

  test("FR-207 - constelação separa projetos implementados de futuros", async ({ page }) => {
    await page.goto("/");
    await esperarCena(page);
    await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
    const grupo = page.getByRole("group", { name: "Destacar projetos por tecnologia" });
    const typescript = grupo.getByRole("button", { name: "TypeScript", exact: true });
    await typescript.click();
    await expect(typescript).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByText("TypeScript: 2 projetos implementados", { exact: true }),
    ).toBeVisible();
    await grupo.getByRole("button", { name: "Astro", exact: true }).click();
    await expect(
      page.getByText("Astro: 1 projeto implementado e 1 futuro", { exact: true }),
    ).toBeVisible();
  });

  test("perda de contexto refaz a cena uma vez e depois entrega o catálogo", async ({ page }) => {
    await page.goto("/#nana-silva");
    const derrubar = () =>
      page.locator("canvas").evaluate((tela) => {
        const gl = (tela as HTMLCanvasElement).getContext("webgl2")!;
        gl.getExtension("WEBGL_lose_context")!.loseContext();
      });
    await esperarCena(page);
    await derrubar();
    await expect(page.locator('[data-cena="aguardando"]')).toBeVisible();
    await expect(painel(page).getByRole("heading", { name: nana.titulo })).toBeVisible();
    await esperarCena(page);
    await derrubar();
    await expect(page.locator('[data-cena="indisponivel"]')).toBeVisible();
    await expect(page.getByRole("link", { name: "Ver detalhes de Nana Silva" })).toBeInViewport();
    await expect(page.locator("canvas")).toHaveCount(0);
  });

  test("sair da home descarta a cena e voltar cria uma só", async ({ page }) => {
    await page.goto("/");
    await esperarCena(page);
    await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.getByRole("banner").getByRole("link", { name: "Início", exact: true }).click();
    await esperarCena(page);
    await expect(page.locator("canvas")).toHaveCount(1);
  });

  // O reflexo da sonda compila primeiro; o passe da tela é o último, já com o preparo à espera de todos.
  for (const etapa of ["reflexo", "astros"])
    test(`FR-210 - sair na compilação (${etapa}) devolve a GPU sem esperar os shaders`, async ({
      page,
    }) => {
      // A compilação da etapa nunca termina: só a saída da página pode encerrar o preparo.
      await page.addInitScript((alvo) => {
        const prototipo = WebGL2RenderingContext.prototype;
        const { getExtension, getProgramParameter } = prototipo;
        const COMPLETION_STATUS_KHR = 0x91b1;
        Object.assign(window, { retida: false, devolvida: false });
        prototipo.getProgramParameter = function (programa: WebGLProgram, nome: number) {
          if (nome !== COMPLETION_STATUS_KHR) return getProgramParameter.call(this, programa, nome);
          const ultimo = this.getAttachedShaders(programa)?.some((s) =>
            this.getShaderSource(s)?.includes("uniform sampler2D mapa,brilho"),
          );
          if (alvo === "astros" && !ultimo) return true;
          Reflect.set(window, "retida", true);
          return false;
        };
        Reflect.set(
          prototipo,
          "getExtension",
          function (this: WebGL2RenderingContext, nome: string) {
            const extensao: unknown = getExtension.call(this, nome as "OCULUS_multiview");
            if (nome === "KHR_parallel_shader_compile") return extensao ?? {};
            if (nome === "WEBGL_lose_context")
              return { loseContext: () => Reflect.set(window, "devolvida", true) };
            return extensao;
          },
        );
      }, etapa);
      const estado = (nome: string) =>
        page.evaluate((n) => Reflect.get(window, n) as boolean, nome);
      await page.goto("/");
      await expect.poll(() => estado("retida"), { timeout: 30_000 }).toBe(true);
      await expect(page.locator("canvas")).toHaveCount(1);
      expect(await estado("devolvida")).toBe(false);
      await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
      await expect.poll(() => estado("devolvida")).toBe(true);
    });

  test("FR-211 - nenhum quadro é desenhado com o catálogo aberto ou sem mudança", async ({
    page,
  }) => {
    const desenhos = () => contarDesenhos(page);
    const parado = async () => {
      await page.waitForTimeout(1500);
      const antes = await desenhos();
      await page.waitForTimeout(1000);
      expect(await desenhos()).toBe(antes);
    };
    await page.goto("/");
    await esperarCena(page);
    expect(await desenhos()).toBeGreaterThan(0);
    // Movimento reduzido: parada enquanto nada muda (FR-209).
    await parado();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const antes = await desenhos();
    await expect.poll(desenhos).toBeGreaterThan(antes);
    // Com movimento, a cena só para ao sair de vista.
    await page.getByRole("link", { name: "Ler em texto" }).click();
    await page.evaluate(() => document.querySelector("footer")!.scrollIntoView());
    await parado();
  });

  test("girar o celular com movimento leva a câmera direto ao novo enquadramento", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto("/#nana-silva");
    await esperarCena(page);
    await expect(painel(page).getByRole("heading", { level: 2, name: nana.titulo })).toBeFocused();
    // Em média, os nomes das luas ficam em torno do planeta. O intervalo é curto de
    // propósito: a viagem comum da câmera ainda estaria no começo.
    const centroDasLuas = (largura: number) =>
      page.evaluate(
        async ({ quantas, largura }) => {
          const quadro = () => new Promise((ok) => requestAnimationFrame(ok));
          while (document.querySelector("canvas")!.clientWidth !== largura) await quadro();
          for (let i = 0; i < 3; i++) await quadro();
          const nomes = [...document.querySelectorAll('[class*="nomesLuas"] > span')];
          const caixas = nomes.slice(0, quantas).map((el) => el.getBoundingClientRect());
          const media = (valores: number[]) => valores.reduce((a, b) => a + b, 0) / valores.length;
          return {
            x: media(caixas.map((c) => c.x + c.width / 2)),
            y: media(caixas.map((c) => c.y + c.height / 2)),
          };
        },
        { quantas: nana.tecnologias.length, largura },
      );
    await page.setViewportSize({ width: 844, height: 390 });
    const deitado = await centroDasLuas(844);
    expect(Math.abs(deitado.x - 220)).toBeLessThan(90);
    expect(Math.abs(deitado.y - 239)).toBeLessThan(70);
    await page.setViewportSize({ width: 390, height: 700 });
    const empe = await centroDasLuas(390);
    expect(Math.abs(empe.x - 195)).toBeLessThan(90);
    expect(Math.abs(empe.y - 216)).toBeLessThan(70);
  });

  for (const [width, height] of [
    [683, 325],
    [844, 390],
  ])
    for (const reducedMotion of ["reduce", "no-preference"] as const)
      test(`FR-208 - fechar o astro na horizontal devolve o foco ao nome em ${width}x${height} (${reducedMotion})`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion });
        await page.setViewportSize({ width, height });
        await page.goto("/");
        await esperarCena(page);
        await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
        await rotulo(page, nana.titulo).press("Enter");
        await expect(
          painel(page).getByRole("heading", { level: 2, name: nana.titulo }),
        ).toBeFocused();
        // A câmera precisa ter chegado: é de perto que o nome fica fora da tela.
        await page.waitForTimeout(1500);
        await page.keyboard.press("Escape");
        await expect(rotulo(page, nana.titulo)).toBeFocused();
        if (height > 352) return;
        // Na lista, o último astro fica abaixo da dobra e precisa voltar à vista.
        await rotulo(page, "Contato").press("Enter");
        await expect(painel(page).getByRole("heading", { name: "Contato" })).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(rotulo(page, "Contato")).toBeFocused();
        await expect(rotulo(page, "Contato")).toBeInViewport({ ratio: 0.99 });
      });

  test("toque: a abertura rola a página e a ação principal ocupa a coluna em 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    await esperarCena(page);
    expect(await page.locator("canvas").evaluate((el) => getComputedStyle(el).touchAction)).toBe(
      "auto",
    );
    const acao = page.getByRole("button", { name: "Iniciar a viagem" });
    const caixa = (await acao.boundingBox())!;
    expect(caixa.width).toBeGreaterThanOrEqual(320 - 2 * 20 - 1);
    expect(caixa.height).toBeGreaterThanOrEqual(44);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
});

test("a cena desenha o céu e os astros de verdade", async ({ page }) => {
  test.setTimeout(180_000);
  await aceitarRasterizadorDeTeste(page, { desenhar: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 640, height: 480 });
  await page.goto("/");
  await esperarCena(page);
  await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
  await expect(rotulo(page, nana.titulo)).toBeVisible();
  // Lê o que a página mostra: um quadro vazio seria uniforme.
  const imagem = (await page.locator("canvas").screenshot()).toString("base64");
  const claros = await page.evaluate(async (dados) => {
    const figura = new Image();
    figura.src = `data:image/png;base64,${dados}`;
    await figura.decode();
    const tela = new OffscreenCanvas(figura.width, figura.height);
    const contexto = tela.getContext("2d")!;
    contexto.drawImage(figura, 0, 0);
    // Centro do sistema, onde fica a estrela, contra um canto do céu.
    const media = (x: number, y: number) => {
      const { data } = contexto.getImageData(x, y, 24, 24);
      return data.reduce((soma, valor) => soma + valor, 0) / data.length;
    };
    const { width, height } = tela;
    return { estrela: media(width / 2 - 12, height * 0.46), canto: media(4, height - 30) };
  }, imagem);
  expect(claros.estrela).toBeGreaterThan(claros.canto + 40);
});

test("celular: todo astro selecionado aparece acima da leitura, mesmo com a página rolada no preparo", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await aceitarRasterizadorDeTeste(page, { desenhar: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  // Quem começa pelo texto deixa a página rolada enquanto a cena é medida.
  await page.getByRole("link", { name: "Ler em texto" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await esperarCena(page);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Explorar em 3D" }).click();
  await expect(rotulo(page, nana.titulo)).toBeVisible();

  const nomes = await mapa(page)
    .getByRole("button")
    .evaluateAll((botoes) => botoes.map((botao) => botao.firstChild!.textContent!));
  expect(nomes.length).toBeGreaterThan(getProjetosImplementados().length);
  const apagados: string[] = [];
  for (const nome of nomes) {
    await rotulo(page, nome).press("Enter");
    await expect(painel(page).getByRole("heading", { level: 2, name: nome })).toBeFocused();
    const brilho = await brilhoDoAstro(page);
    if (brilho < 70) apagados.push(`${nome}: ${brilho.toFixed(0)}`);
    await page.keyboard.press("Escape");
    await expect(rotulo(page, nome)).toBeVisible();
  }
  expect(apagados).toEqual([]);
});

test("celular: girar o aparelho mantém o astro visível, com a leitura ao lado na horizontal", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await aceitarRasterizadorDeTeste(page, { desenhar: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/#nana-silva");
  await esperarCena(page);
  const titulo = (nome: string) => painel(page).getByRole("heading", { level: 2, name: nome });
  await expect(titulo(nana.titulo)).toBeFocused();
  expect(await brilhoDoAstro(page)).toBeGreaterThan(70);
  expect((await painel(page).boundingBox())!.x).toBe(0);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(titulo(nana.titulo)).toBeFocused();
  expect(await brilhoDoAstro(page)).toBeGreaterThan(70);
  expect((await painel(page).boundingBox())!.x).toBeGreaterThan(844 * 0.45);

  // Com a barra do navegador, o mapa vira lista; o astro escolhido nela continua em 3D.
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 667, height: 331 });
  await expect(page.locator("canvas")).toBeHidden();
  await rotulo(page, plataforma.titulo).press("Enter");
  await expect(titulo(plataforma.titulo)).toBeFocused();
  expect(await brilhoDoAstro(page)).toBeGreaterThan(70);
  expect((await painel(page).boundingBox())!.x).toBeGreaterThan(667 * 0.45);

  await page.setViewportSize({ width: 390, height: 700 });
  await expect(titulo(plataforma.titulo)).toBeFocused();
  expect(await brilhoDoAstro(page)).toBeGreaterThan(70);
  expect((await painel(page).boundingBox())!.x).toBe(0);
});

/** Luminosidade média no centro da área livre do cabeçalho e da leitura, onde fica o astro. */
async function brilhoDoAstro(page: Page) {
  // Movimento reduzido desenha até quatro quadros e esmaece por 320 ms. Em máquina
  // lenta o quadro novo pode demorar: a medida se repete antes de valer como falha.
  let brilho = 0;
  for (let i = 0; i < 6 && brilho <= 70; i++) {
    await page.waitForTimeout(900);
    brilho = await medirBrilho(page);
  }
  return brilho;
}

async function medirBrilho(page: Page) {
  const cabecalho = (await page.getByRole("banner").boundingBox())!;
  const leitura = (await painel(page).boundingBox())!;
  const { width, height } = page.viewportSize()!;
  const aoLado = leitura.x > 0;
  const x = (aoLado ? leitura.x : width) / 2;
  const y = (cabecalho.y + cabecalho.height + (aoLado ? height : leitura.y)) / 2;
  const clip = { x: x - 24, y: y - 24, width: 48, height: 48 };
  const imagem = (await page.screenshot({ clip })).toString("base64");
  return page.evaluate(async (dados) => {
    const figura = new Image();
    figura.src = `data:image/png;base64,${dados}`;
    await figura.decode();
    const contexto = new OffscreenCanvas(figura.width, figura.height).getContext("2d")!;
    contexto.drawImage(figura, 0, 0);
    const { data } = contexto.getImageData(0, 0, figura.width, figura.height);
    let soma = 0;
    for (let i = 0; i < data.length; i += 4) soma += data[i] + data[i + 1] + data[i + 2];
    return soma / (data.length / 4) / 3;
  }, imagem);
}

for (const width of [390, 1280])
  test(`US1 - sem WebGL utilizável, a página avisa, não baixa a cena e mantém tudo em texto em ${width}px`, async ({
    page,
    browserName,
  }) => {
    // No Chromium vale a recusa real do rasterizador de CPU.
    if (browserName !== "chromium") await negarWebgl(page);
    await page.setViewportSize({ width, height: 844 });
    const scripts: string[] = [];
    page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
    await page.goto("/");
    await expect(page.getByText(/cena 3D não abriu/)).toBeVisible();
    // SC-205: o aviso entra no lugar das ações, sem empurrar a leitura.
    const deslocamento = await page.evaluate(
      () =>
        new Promise<number>((ok) => {
          let soma = 0;
          new PerformanceObserver((lista) => {
            for (const e of lista.getEntries()) soma += Reflect.get(e, "value") as number;
          }).observe({ type: "layout-shift", buffered: true });
          setTimeout(() => ok(soma), 300);
        }),
    );
    expect(deslocamento).toBeLessThanOrEqual(0.02);
    const iniciais = scripts.length;
    await expect(page.getByRole("button", { name: /viagem|mapa|3D/ })).toHaveCount(0);
    await page.waitForTimeout(1000);
    expect(scripts).toHaveLength(iniciais);
    await page.goto("/#nana-silva");
    await expect(page.getByRole("link", { name: "Ver detalhes de Nana Silva" })).toBeInViewport();
  });

test("US1 - com os scripts bloqueados, 'Ler em texto' leva ao catálogo", async ({ page }) => {
  await page.route("**/*.js", (rota) => rota.abort());
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Iniciar a viagem" })).toBeHidden();
  await page.getByRole("link", { name: "Ler em texto" }).click();
  await expect(page.locator("h2#catalogo")).toBeFocused();
  await expect(page.getByRole("link", { name: "Ver detalhes de Nana Silva" })).toBeVisible();
});

test("falha ao baixar o pacote 3D mantém a página e avisa", async ({ page }) => {
  await aceitarRasterizadorDeTeste(page);
  await page.goto("/", { waitUntil: "commit" });
  await page.waitForLoadState("load");
  await page.context().setOffline(true);
  await expect(page.getByText(/cena 3D não abriu/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ler em texto" })).toBeVisible();
});

test("economia de dados: a cena só é pedida pelo visitante", async ({ page }) => {
  await aceitarRasterizadorDeTeste(page);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", { value: { saveData: true } }),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-cena="sob-pedido"]')).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
  await expect(rotulo(page, nana.titulo)).toBeVisible({ timeout: 60_000 });
});

test("SC-204 - nenhuma rota interna baixa a cena", async ({ page }) => {
  await aceitarRasterizadorDeTeste(page);
  for (const rota of ["/projetos", "/projetos/nana-silva", "/roadmap", "/sobre", "/curriculo"]) {
    const corpos: Promise<string>[] = [];
    page.on("response", (r) => {
      if (r.request().resourceType() === "script") corpos.push(r.text().catch(() => ""));
    });
    await page.goto(rota);
    await page.waitForLoadState("networkidle");
    expect(corpos.length).toBeGreaterThan(0);
    for (const corpo of await Promise.all(corpos))
      expect(corpo, rota).not.toContain("WebGLRenderer");
    page.removeAllListeners("response");
  }
});
