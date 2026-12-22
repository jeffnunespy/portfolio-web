export interface TelaWebgl {
  tela: HTMLCanvasElement;
  contexto: WebGL2RenderingContext;
}

/**
 * Abre o contexto antes de baixar a cena: sem GPU utilizável, o visitante não
 * paga pelo pacote 3D. Renderização por software conta como indisponível, porque
 * entregaria poucos quadros por segundo no lugar de um texto pronto.
 */
export function abrirTela(): TelaWebgl | null {
  const tela = document.createElement("canvas");
  tela.setAttribute("aria-hidden", "true");
  const contexto = tela.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  if (!contexto || porSoftware(contexto)) return null;
  return { tela, contexto };
}

function porSoftware(contexto: WebGL2RenderingContext): boolean {
  // Nem todo navegador recusa o rasterizador de CPU pela opção acima.
  const detalhe = contexto.getExtension("WEBGL_debug_renderer_info");
  const nome = contexto.getParameter(detalhe?.UNMASKED_RENDERER_WEBGL ?? contexto.RENDERER);
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(nome));
}

/** Depois da carga e com a página ociosa: a cena nunca disputa a primeira leitura. */
export function aposCarga(sinal: AbortSignal): Promise<void> {
  return new Promise((ok) => {
    const ocioso = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => ok(), { timeout: 1500 })
        : setTimeout(ok, 200);
    if (document.readyState === "complete") ocioso();
    else window.addEventListener("load", ocioso, { once: true, signal: sinal });
  });
}

/** O visitante pediu economia de dados: a cena só é baixada se ele quiser. */
export function economizaDados(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}
