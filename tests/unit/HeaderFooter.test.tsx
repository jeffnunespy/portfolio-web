import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Footer from "../../components/layout/Footer";
import Header from "../../components/layout/Header";

let rota = "/";
vi.mock("next/navigation", () => ({ usePathname: () => rota }));

describe("Header", () => {
  it("mantém a navegação principal na ordem pública definida", () => {
    render(<Header nome="Pessoa Exemplo" />);

    expect(screen.getByRole("link", { name: "Pessoa Exemplo — Início" })).toHaveAttribute(
      "href",
      "/",
    );

    const navigation = screen.getByRole("navigation", { name: "Navegação principal" });
    expect(
      within(navigation)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Início", "Projetos", "Roadmap", "Sobre", "Currículo"]);
  });
});

describe("Footer", () => {
  it("FR-021 - a ordem do rodapé muda no documento sem recriar os links", () => {
    const rodape = () => (
      <Footer
        nome="Pessoa"
        contatoEmail="a@portfolio.dev"
        linkGithub="https://github.com/pessoa"
        linkLinkedin="https://linkedin.com/in/pessoa"
      />
    );
    const ordem = () => screen.getAllByRole("link").map((link) => link.textContent);
    rota = "/";
    const { rerender } = render(rodape());
    const sobre = screen.getByRole("link", { name: "Sobre" });
    expect(ordem().indexOf("Sobre")).toBeLessThan(ordem().indexOf("Enviar e-mail"));
    rota = "/sobre";
    rerender(rodape());
    expect(ordem().indexOf("Sobre")).toBeGreaterThan(ordem().indexOf("Enviar e-mail"));
    expect(screen.getByRole("link", { name: "Sobre" })).toBe(sobre);
  });

  it("oferece currículo, perfis e contato direto", () => {
    render(
      <Footer
        nome="Pessoa Exemplo"
        contatoEmail="contato@portfolio.dev"
        linkGithub="https://github.com/portfolio"
        linkLinkedin="https://linkedin.com/in/portfolio"
      />,
    );

    const navigation = screen.getByRole("navigation", { name: "Links secundários" });
    expect(within(navigation).getByRole("link", { name: "Currículo" })).toHaveAttribute(
      "href",
      "/curriculo",
    );
    expect(within(navigation).getByRole("link", { name: "Privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
    const contact = screen.getByRole("region", { name: "Vamos conversar." });
    expect(within(contact).getByRole("link", { name: "Ver GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/portfolio",
    );
    expect(within(contact).getByRole("link", { name: "Falar pelo LinkedIn" })).toHaveAttribute(
      "href",
      "https://linkedin.com/in/portfolio",
    );
    expect(within(contact).getByRole("link", { name: "Enviar e-mail" })).toHaveAttribute(
      "href",
      "mailto:contato@portfolio.dev",
    );
  });
});
