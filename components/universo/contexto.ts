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

const CHAVE_MOVIMENTO = "universo-movimento";
const ouvintes = new Set<() => void>();
/** Vale nesta visita mesmo quando o navegador bloqueia o armazenamento. */
let pausado: boolean | undefined;
/** A última escolha não coube no armazenamento: o que está lá é antigo. */
let semGravar = false;

/** `undefined` quando o navegador não deixa ler ou o valor lido seria antigo. */
function lerPreferencia(): boolean | undefined {
  if (semGravar) return undefined;
  try {
    return localStorage.getItem(CHAVE_MOVIMENTO) === "pausado";
  } catch {
    return undefined;
  }
}

/** O visitante pausou a cena, nesta visita ou em uma anterior. */
export function movimentoPausado(): boolean {
  return (pausado ??= lerPreferencia() ?? false);
}

/** Só a pausa fica gravada; retomar devolve o navegador ao estado original. */
export function pausarMovimento(novo: boolean) {
  pausado = novo;
  semGravar = false;
  try {
    if (novo) localStorage.setItem(CHAVE_MOVIMENTO, "pausado");
    else localStorage.removeItem(CHAVE_MOVIMENTO);
  } catch {
    // Sem armazenamento, a escolha dura até a página fechar.
    semGravar = true;
  }
  ouvintes.forEach((avisar) => avisar());
}

/** Avisa também quando a escolha muda em outra aba. */
export function observarMovimento(avisar: () => void): () => void {
  function aoArmazenar({ key }: StorageEvent) {
    if (key !== null && key !== CHAVE_MOVIMENTO) return;
    pausado = lerPreferencia() ?? pausado;
    avisar();
  }
  // Outra aba pode ter mudado a escolha enquanto a home não estava aberta nesta.
  pausado = lerPreferencia() ?? pausado;
  ouvintes.add(avisar);
  window.addEventListener("storage", aoArmazenar);
  return () => {
    ouvintes.delete(avisar);
    window.removeEventListener("storage", aoArmazenar);
  };
}

/** O visitante pediu economia de dados: a cena só é baixada se ele quiser. */
export function economizaDados(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}
