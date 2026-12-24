import type { Page } from "@playwright/test";

type Texto = {
  texto: string;
  cor: number[];
  opacidade: number;
  grande: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
};
export type Trecho = { texto: string; minimo: number; razao: number };

/**
 * Contraste dos textos visíveis contra os pixels de trás, para o que o axe declara
 * não avaliar (imagens e WebGL): esconde o preenchimento das letras, mantendo
 * sombra e véu, fotografa a janela e compara. Também usado por
 * scripts/medir-contraste.mjs.
 */
export async function medirContraste(pagina: Page): Promise<Trecho[]> {
  const textos = await pagina.evaluate(() => {
    const lista: Texto[] = [];
    const raiz = document.querySelector("[data-universo]") ?? document.body;
    const caminho = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let no = caminho.nextNode(); no; no = caminho.nextNode()) {
      const el = no.parentElement!;
      if (!(no as Text).data.trim() || !(raiz.contains(el) || el.closest("header"))) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      if (el.closest("[inert], .visually-hidden")) continue;
      const faixa = document.createRange();
      faixa.selectNodeContents(no);
      let opacidade = 1;
      for (let pai: Element | null = el; pai; pai = pai.parentElement)
        opacidade *= Number(getComputedStyle(pai).opacity);
      const { color, fontSize, fontWeight } = getComputedStyle(el);
      for (const r of faixa.getClientRects()) {
        const alvo = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        const coberto = alvo && alvo !== el && !alvo.contains(el) && alvo.tagName !== "CANVAS";
        // Trecho cortado pela borda entra na próxima parada da rolagem.
        if (r.width < 2 || r.top < 0 || r.bottom > innerHeight || r.right > innerWidth) continue;
        if (coberto && !el.closest("nav")) continue;
        lista.push({
          texto: (no as Text).data.trim().slice(0, 40),
          cor: color
            .match(/[\d.]+/g)!
            .slice(0, 3)
            .map(Number),
          opacidade,
          grande:
            parseFloat(fontSize) >= 24 ||
            (parseFloat(fontSize) >= 18.66 && Number(fontWeight) >= 700),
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
  // A decodificação é assíncrona: sem isto, a foto poderia sair antes do astro.
  await pagina.evaluate(() =>
    Promise.all(
      Array.from(document.images)
        .filter((imagem) => imagem.complete && imagem.naturalWidth > 0)
        .map((imagem) => imagem.decode()),
    ),
  );
  const foto = (await pagina.screenshot()).toString("base64");
  await estilo.evaluate((el) => (el as Element).remove());
  return pagina.evaluate(
    async ([dados, lista]: [string, Texto[]]) => {
      const imagem = new Image();
      imagem.src = `data:image/png;base64,${dados}`;
      await imagem.decode();
      const tela = new OffscreenCanvas(imagem.width, imagem.height);
      const contexto = tela.getContext("2d")!;
      contexto.drawImage(imagem, 0, 0);
      // A foto sai em pixels do aparelho; as caixas dos textos, em pixels CSS.
      const escala = imagem.width / innerWidth;
      const linear = (v: number) =>
        v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4;
      const luz = ([r, g, b]: number[]) =>
        0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      return lista.map((t) => {
        const [x, y, w, h] = [t.x, t.y, Math.max(1, t.w), Math.max(1, t.h)].map((v) => v * escala);
        const { data } = contexto.getImageData(x, y, w, h);
        const razoes: number[] = [];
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
    [foto, textos] as [string, Texto[]],
  );
}
