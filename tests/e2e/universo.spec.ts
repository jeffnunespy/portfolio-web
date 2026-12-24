import { expect, test, type Page } from "@playwright/test";
import { getPerfil, getProjetos, getProjetosImplementados, getRoadmap } from "../../lib/content";
import {
  aceitarRasterizadorDeTeste,
  botaoMovimento,
  contarDesenhos,
  esperarCena,
  negarWebgl,
} from "./cena";
import { montarConstelacoes } from "../../lib/universo";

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

/** Nomes do mapa ocultos, cortados, sobrepostos ou sob o cabeçalho e a barra. */
const falhasDosNomes = (page: Page) =>
  page.evaluate(() => {
    const caixa = (el: Element) => el.getBoundingClientRect();
    const botoes = [...document.querySelectorAll('nav[aria-label="Astros"] button')];
    const vistos = botoes.filter((el) => getComputedStyle(el).visibility === "visible");
    const topo = caixa(document.querySelector(".site-header")!).bottom;
    const base = caixa(document.querySelector("#constelacoes-titulo")!).top;
    const falhas = botoes.length === vistos.length ? [] : ["nome oculto"];
    for (const [i, el] of vistos.entries()) {
      const a = caixa(el);
      if (a.top < topo - 1 || a.bottom > base || a.left < 0 || a.right > innerWidth)
        falhas.push(`fora: ${el.textContent}`);
      for (const outro of vistos.slice(i + 1)) {
        const b = caixa(outro);
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (x > 1 && y > 1) falhas.push(`${el.textContent} × ${outro.textContent}`);
      }
    }
    return falhas;
  });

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

  test("mapa: todo nome aparece inteiro, sem cobrir outro, o cabeçalho ou a barra", async ({
    page,
  }) => {
    await page.goto("/");
    await esperarCena(page);
    await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
    const total = getProjetos().length + 2;
    for (const [width, height] of [
      [740, 360],
      [667, 375],
      [844, 390],
      [932, 430],
      [640, 480],
      [320, 568],
      [360, 640],
      [390, 844],
      [768, 1024],
      [1024, 640],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height });
      const nomes = mapa(page).getByRole("button");
      const lista = await nomes
        .first()
        .evaluate((el) => getComputedStyle(el).position === "static");
      // Em tela baixa demais para a cena, os mesmos astros viram uma lista rolável.
      expect(lista, `${width}x${height}`).toBe(height < 380);
      if (lista) {
        for (const nome of await nomes.all()) {
          await nome.scrollIntoViewIfNeeded();
          await expect(nome).toBeInViewport({ ratio: 0.99 });
        }
        continue;
      }
      await expect.poll(() => falhasDosNomes(page), { message: `${width}x${height}` }).toEqual([]);
      await expect(nomes).toHaveCount(total);
    }
  });

  test("toda tecnologia em comum é alcançável, sem rolagem oculta, em qualquer tela", async ({
    page,
  }) => {
    const tecnologias = montarConstelacoes(getProjetos()).map((item) => item.tecnologia);
    await page.goto("/");
    await esperarCena(page);
    await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
    const grupo = page.getByRole("group", { name: "Destacar projetos por tecnologia" });
    const abrir = page.getByRole("button", { name: `${tecnologias.length} tecnologias` });
    for (const [width, height, recolhida] of [
      [320, 568, true],
      [390, 844, true],
      [844, 390, true],
      [667, 375, false],
      [768, 1024, false],
      [1280, 720, false],
      [1440, 900, false],
    ] as const) {
      await page.setViewportSize({ width, height });
      await expect(abrir).toBeVisible({ visible: recolhida });
      if (recolhida) {
        await expect(grupo).toBeHidden();
        await expect(abrir).toHaveAttribute("aria-expanded", "false");
        await abrir.press("Enter");
        await expect(abrir).toHaveAttribute("aria-expanded", "true");
      }
      await expect(grupo.getByRole("button")).toHaveText(tecnologias);
      for (const botao of await grupo.getByRole("button").all()) {
        await botao.scrollIntoViewIfNeeded();
        await expect(botao).toBeInViewport({ ratio: 0.99 });
      }
      expect(await grupo.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      if (!recolhida) continue;
      // Escolher mostra o resultado no mapa e devolve o foco a quem abriu a lista.
      await grupo.getByRole("button", { name: "Docker", exact: true }).press("Enter");
      await expect(grupo).toBeHidden();
      await expect(abrir).toBeFocused();
      await expect(page.getByText(/^Docker: \d+ futuros$/)).toBeVisible();
      await abrir.press("Enter");
      await page.keyboard.press("Escape");
      await expect(grupo).toBeHidden();
      await expect(abrir).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(page.getByText("Tecnologias que ligam projetos")).toBeVisible();
    }
  });

  test("painel do planeta mostra demonstração, responsabilidade e limitação sem trocar de aba", async ({
    page,
  }) => {
    for (const projeto of getProjetosImplementados()) {
      await page.goto("about:blank");
      await page.goto(`/#${projeto.slug}`);
      await expect(painel(page).getByRole("heading", { name: projeto.titulo })).toBeVisible();
      await expect(painel(page).getByRole("tab", { name: /Problema/ })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      const demonstracao = painel(page).getByRole("link", { name: "Ver demonstração" });
      if (projeto.linkDemonstracao) {
        await expect(demonstracao).toHaveAttribute("href", projeto.linkDemonstracao);
        await expect(demonstracao).toBeInViewport({ ratio: 0.99 });
      } else await expect(demonstracao).toHaveCount(0);
      await expect(painel(page).getByText(projeto.responsabilidadeProprietario)).toBeVisible();
      await expect(painel(page).getByText(projeto.limitacoesConhecidas[0])).toBeVisible();
      await expect(painel(page).getByRole("link", { name: /limitações$/ })).toHaveAttribute(
        "href",
        `/projetos/${projeto.slug}#limitacoes`,
      );
    }
  });

  for (const [width, height] of [
    [844, 390],
    [667, 375],
  ])
    test(`celular deitado: as ações da abertura cabem na primeira tela em ${width}x${height}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await esperarCena(page);
      for (const acao of [
        page.getByRole("button", { name: "Iniciar a viagem" }),
        page.getByRole("button", { name: "Ir direto ao mapa" }),
        page.getByRole("link", { name: "Ler em texto" }),
      ])
        await expect(acao).toBeInViewport({ ratio: 0.99 });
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

  test("mapa: a frase da constelação em duas linhas não cobre nomes", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto("/");
    await esperarCena(page);
    await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
    await expect.poll(() => falhasDosNomes(page)).toEqual([]);
    const barra = page.locator("section", { has: page.locator("#constelacoes-titulo") });
    const antes = (await barra.boundingBox())!.height;
    await page.getByRole("button", { name: /^\d+ tecnologias$/ }).click();
    await page.getByRole("button", { name: "Node.js", exact: true }).click();
    // Sem a quebra de linha, este teste não provaria nada.
    expect((await barra.boundingBox())!.height).toBeGreaterThan(antes + 10);
    await page.waitForTimeout(800);
    expect(await falhasDosNomes(page)).toEqual([]);
  });

  test.describe("FR-214 - pausar o movimento (WCAG 2.2.2)", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });
    const pausar = (page: Page) => botaoMovimento(page, "Pausar");
    const retomar = (page: Page) => botaoMovimento(page, "Retomar");
    const guardado = (page: Page) => page.evaluate(() => ({ ...localStorage }));
    /** Sem prazo fixo para parar: compara dois instantes até a contagem ficar igual. */
    const esperarParada = (page: Page) =>
      expect
        .poll(
          async () => {
            const antes = await contarDesenhos(page);
            await page.waitForTimeout(600);
            return (await contarDesenhos(page)) - antes;
          },
          { timeout: 15_000 },
        )
        .toBe(0);
    const esperarMovimento = async (page: Page) => {
      const antes = await contarDesenhos(page);
      await expect.poll(() => contarDesenhos(page)).toBeGreaterThan(antes + 20);
    };

    test("alterna pelo teclado, avisa o leitor de tela e vale na visita seguinte", async ({
      page,
    }) => {
      await page.goto("/");
      await esperarCena(page);
      await esperarMovimento(page);
      expect(await guardado(page)).toEqual({});

      await page.getByRole("link", { name: "Ler em texto" }).focus();
      await page.keyboard.press("Tab");
      await expect(pausar(page)).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(retomar(page)).toBeFocused();
      await expect(page.getByRole("status").getByText("Movimento pausado")).toHaveCount(1);
      await esperarParada(page);

      await page.reload();
      await esperarCena(page);
      await expect(retomar(page)).toBeVisible();
      await expect(page.getByText("Movimento pausado")).toHaveCount(0);
      await esperarParada(page);

      await retomar(page).focus();
      await page.keyboard.press("Space");
      await expect(pausar(page)).toBeFocused();
      await expect(page.getByRole("status").getByText("Movimento retomado")).toHaveCount(1);
      await esperarMovimento(page);
      expect(await guardado(page)).toEqual({});
    });

    test("pausada, a viagem continua: mapa, planeta e volta respondem sem animar", async ({
      page,
    }) => {
      await page.goto("/");
      await esperarCena(page);
      await page.getByRole("button", { name: "Iniciar a viagem" }).click();
      // Pausar no meio da formação leva direto ao mapa formado.
      await expect(page.locator('[data-fase="formando"]')).toBeVisible();
      await pausar(page).click();
      await expect(page.locator('[data-fase="mapa"]')).toBeVisible({ timeout: 2000 });
      await expect(rotulo(page, "Nana Silva")).toBeVisible();
      await esperarParada(page);

      await rotulo(page, "Nana Silva").press("Enter");
      await expect(painel(page).getByRole("heading", { name: nana.titulo })).toBeFocused();
      await expect(retomar(page)).toBeVisible();
      await esperarParada(page);
      await page.keyboard.press("Escape");
      await expect(rotulo(page, "Nana Silva")).toBeFocused();
      await esperarParada(page);
    });

    test("pausar o mapa congela os nomes onde estão", async ({ page }) => {
      await page.goto("/");
      await esperarCena(page);
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      const nome = rotulo(page, "HAYYANU");
      await expect(nome).toBeVisible();
      // Tempo para a câmera acumular deriva: é ela que não pode voltar ao zero.
      await page.waitForTimeout(8000);
      const antes = (await nome.boundingBox())!;
      await pausar(page).click();
      await esperarParada(page);
      const depois = (await nome.boundingBox())!;
      expect(Math.hypot(depois.x - antes.x, depois.y - antes.y)).toBeLessThan(5);
    });

    test("o movimento reduzido do sistema prevalece e dispensa o botão", async ({ page }) => {
      await page.goto("/");
      await esperarCena(page);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(pausar(page)).toHaveCount(0);
      await esperarParada(page);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await pausar(page).click();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      // Mudar o sistema não desfaz a escolha do visitante.
      await expect(retomar(page)).toBeVisible();
      await esperarParada(page);
    });

    test("a escolha feita em outra aba vale ao voltar para a home", async ({ page, context }) => {
      await page.goto("/");
      await esperarCena(page);
      await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
      const outra = await context.newPage();
      await outra.goto("/sobre");
      await outra.evaluate(() => localStorage.setItem("universo-movimento", "pausado"));
      await page.getByRole("banner").getByRole("link", { name: "Início", exact: true }).click();
      await esperarCena(page);
      await expect(retomar(page)).toBeVisible();
      await esperarParada(page);
      // Com a home aberta, a mudança chega na hora.
      await outra.evaluate(() => localStorage.removeItem("universo-movimento"));
      await expect(pausar(page)).toBeVisible();
      await esperarMovimento(page);
    });

    test("sem espaço para gravar, a escolha sobrevive à troca de página", async ({ page }) => {
      await page.addInitScript(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException("cheio", "QuotaExceededError");
        };
      });
      await page.goto("/");
      await esperarCena(page);
      await pausar(page).click();
      await page.getByRole("banner").getByRole("link", { name: "Sobre" }).click();
      await expect(page.getByRole("heading", { level: 1, name: "Sobre" })).toBeVisible();
      await page.getByRole("banner").getByRole("link", { name: "Início", exact: true }).click();
      await esperarCena(page);
      await expect(retomar(page)).toBeVisible();
      await esperarParada(page);
    });

    test("com o mapa girado, escolher uma tecnologia não gira a câmera de volta", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 568 });
      await page.goto("/");
      await esperarCena(page);
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      await expect(rotulo(page, "Contato")).toBeVisible();
      // Todos os nomes: um só pode estar encostado na borda e não se mover.
      const nomes = () =>
        mapa(page)
          .getByRole("button")
          .evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect()).map(({ x, y }) => [x, y]),
          );
      const distancia = (a: number[][], b: number[][]) =>
        a.reduce((soma, [x, y], i) => soma + Math.hypot(x - b[i][0], y - b[i][1]), 0) / a.length;
      const inicial = await nomes();
      // Cerca de 330 graus, em arrastes sobre o céu: a volta mais próxima deixa de ser a zero.
      for (let i = 0; i < 4; i++) {
        await page.mouse.move(20, 300);
        await page.mouse.down();
        await page.mouse.move(300, 300, { steps: 8 });
        await page.mouse.up();
        // Meia volta tem de aparecer: sem isso o arraste não valeu e o teste não prova nada.
        if (i === 1) {
          await page.waitForTimeout(1500);
          expect(distancia(await nomes(), inicial)).toBeGreaterThan(50);
        }
      }
      await page.waitForTimeout(2000);
      const girado = await nomes();
      await page.getByRole("button", { name: /^\d+ tecnologias$/ }).click();
      await page.getByRole("button", { name: "Node.js", exact: true }).click();
      let desvio = 0;
      for (let i = 0; i < 20; i++) {
        desvio = Math.max(desvio, distancia(await nomes(), girado));
        await page.waitForTimeout(100);
      }
      // O reenquadramento da barra move os nomes até uns 50px; a volta inteira, mais de 200.
      expect(desvio).toBeLessThan(100);
    });

    test("com texto a 200%, o botão não cobre o cabeçalho", async ({ page }) => {
      await page.goto("/#nana-silva");
      await esperarCena(page);
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      for (const [width, height] of [
        [768, 1024],
        [1280, 800],
        [1920, 1080],
      ]) {
        await page.setViewportSize({ width, height });
        await expect(pausar(page)).toBeInViewport({ ratio: 0.99 });
        const cobertos = await page.evaluate(() => {
          const caixas = (seletor: string) =>
            [...document.querySelectorAll(seletor)].map((el) => el.getBoundingClientRect());
          return caixas('[class*="controles"] button').flatMap((a) =>
            caixas(".site-header a").filter(
              (b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom,
            ),
          ).length;
        });
        expect(cobertos, `${width}x${height}`).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
      }
    });

    test("com o armazenamento bloqueado, o botão funciona nesta visita", async ({ page }) => {
      const erros: string[] = [];
      page.on("pageerror", (erro) => erros.push(erro.message));
      await page.addInitScript(() =>
        Object.defineProperty(window, "localStorage", {
          get: () => {
            throw new DOMException("bloqueado", "SecurityError");
          },
        }),
      );
      await page.goto("/");
      await esperarCena(page);
      await pausar(page).click();
      await expect(retomar(page)).toBeVisible();
      await esperarParada(page);
      await retomar(page).click();
      await esperarMovimento(page);
      expect(erros).toEqual([]);
    });

    test("cabe na abertura e no mapa, sem cobrir outra ação", async ({ page }) => {
      await page.goto("/");
      await esperarCena(page);
      const cabe = async (acoes: string, tela: string) => {
        const caixas = await page.locator(acoes).evaluateAll((els) =>
          els
            .filter((el) => getComputedStyle(el).visibility === "visible")
            .map((el) => el.getBoundingClientRect())
            .map(({ left, top, right, bottom }) => ({ left, top, right, bottom })),
        );
        const botao = (await pausar(page).boundingBox())!;
        // O Firefox mede 43,99998 em um alvo de 44.
        expect(Math.round(Math.min(botao.width, botao.height)), tela).toBeGreaterThanOrEqual(44);
        await expect(pausar(page), tela).toBeInViewport({ ratio: 0.99 });
        caixas.forEach((a, i) =>
          caixas.slice(i + 1).forEach((b) => {
            const cobre =
              a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            expect(cobre, tela).toBe(false);
          }),
        );
      };
      const TELAS = [
        [320, 640],
        [390, 844],
        [640, 480],
        [768, 1024],
        [844, 390],
        [1100, 700],
        [1440, 900],
      ];
      for (const [width, height] of [...TELAS, [667, 375]]) {
        await page.setViewportSize({ width, height });
        await cabe('[class*="partida"] :is(a, button)', `abertura ${width}x${height}`);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.getByRole("button", { name: "Ir direto ao mapa" }).click();
      await expect(rotulo(page, "Nana Silva")).toBeVisible();
      for (const [width, height] of TELAS) {
        await page.setViewportSize({ width, height });
        await cabe('.site-header a, [class*="controles"] button', `mapa ${width}x${height}`);
      }
    });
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
