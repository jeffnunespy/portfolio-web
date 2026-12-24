import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FragmentHistory from "../../components/layout/FragmentHistory";

let rota = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => rota,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

/** O Next.js troca a URL e avisa por popstate; a rota monta depois. */
function voltarPara(url: string) {
  history.replaceState({ __NA: true }, "", url);
  act(() => void dispatchEvent(new PopStateEvent("popstate", { state: history.state })));
}

function pagina(destino: string) {
  rota = destino;
  return (
    <>
      <FragmentHistory />
      <a href="/sobre">Cabeçalho</a>
      <h2 id="contexto" tabIndex={-1}>
        {destino}
      </h2>
    </>
  );
}

// O Chromium, único motor do CI, devolve o foco sozinho: só aqui a regressão aparece.
describe("FragmentHistory: foco ao voltar para uma entrada com fragmento", () => {
  beforeEach(() => history.replaceState(null, "", "/curriculo"));
  afterEach(() => (document.activeElement as HTMLElement | null)?.blur());

  it("devolve o foco perdido ao destino do fragmento", () => {
    const { rerender } = render(pagina("/curriculo"));
    voltarPara("/projetos/a#contexto");
    expect(document.body).toHaveFocus();
    rerender(pagina("/projetos/a"));
    expect(screen.getByRole("heading")).toHaveFocus();
  });

  it("mantém um foco que continua válido", () => {
    const { rerender } = render(pagina("/curriculo"));
    screen.getByRole("link").focus();
    voltarPara("/projetos/a#contexto");
    rerender(pagina("/projetos/a"));
    expect(screen.getByRole("link")).toHaveFocus();
  });

  it("não age sem fragmento nem com fragmento malformado", () => {
    for (const url of ["/projetos/a", "/projetos/a#%E0%A4%A"]) {
      history.replaceState(null, "", "/curriculo");
      const { rerender, unmount } = render(pagina("/curriculo"));
      voltarPara(url);
      rerender(pagina(new URL(url, "https://exemplo.test").pathname));
      expect(document.body, url).toHaveFocus();
      unmount();
    }
  });

  it("um retorno na mesma rota não deixa foco agendado para a próxima visita", () => {
    const { rerender } = render(pagina("/curriculo"));
    voltarPara("/curriculo#contexto");
    history.pushState(null, "", "/sobre");
    rerender(pagina("/sobre"));
    history.pushState(null, "", "/curriculo#contexto");
    rerender(pagina("/curriculo"));
    expect(document.body).toHaveFocus();
  });

  it("dois retornos seguidos: só a última rota recebe o foco", () => {
    const { rerender } = render(pagina("/curriculo"));
    voltarPara("/projetos/b#contexto");
    voltarPara("/projetos/a#contexto");
    rerender(pagina("/projetos/b"));
    expect(document.body).toHaveFocus();
    rerender(pagina("/projetos/a"));
    expect(screen.getByRole("heading", { name: "/projetos/a" })).toHaveFocus();
  });
});
