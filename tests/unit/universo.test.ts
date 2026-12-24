import { describe, expect, it } from "vitest";
import { getPerfil, getProjetos } from "../../lib/content";
import {
  descreverConstelacao,
  montarAstros,
  montarConstelacoes,
  normalizarTecnologia,
} from "../../lib/universo";

describe("universo (spec 002)", () => {
  const projetos = getProjetos();
  const astros = montarAstros(getPerfil(), projetos);

  it("representa projeto implementado como planeta e escopo planejado como nebulosa", () => {
    for (const projeto of projetos) {
      const astro = astros.find((item) => item.id === projeto.slug);
      expect(astro?.tipo).toBe(projeto.real ? "planeta" : "nebulosa");
    }
  });

  it("tem uma estrela, uma sonda e ids únicos", () => {
    expect(astros.filter((astro) => astro.tipo === "estrela")).toHaveLength(1);
    expect(astros.filter((astro) => astro.tipo === "sonda")).toHaveLength(1);
    expect(new Set(astros.map((astro) => astro.id)).size).toBe(astros.length);
  });

  it("ignora a versão e separa tecnologias declaradas juntas", () => {
    expect(normalizarTecnologia("Django 5.2 LTS")).toEqual(["Django"]);
    expect(normalizarTecnologia("PostgreSQL 18")).toEqual(["PostgreSQL"]);
    expect(normalizarTecnologia("Playwright e axe-core")).toEqual(["Playwright", "axe-core"]);
    expect(normalizarTecnologia("Next.js")).toEqual(["Next.js"]);
  });

  it("só liga projetos que de fato compartilham a tecnologia", () => {
    const constelacoes = montarConstelacoes(projetos);
    expect(constelacoes.length).toBeGreaterThan(0);
    for (const { tecnologia, membros } of constelacoes) {
      expect(membros.length).toBeGreaterThan(1);
      for (const id of membros) {
        const projeto = projetos.find((item) => item.slug === id)!;
        const declaradas = [...projeto.tecnologias, ...projeto.stack].flatMap(normalizarTecnologia);
        expect(declaradas).toContain(tecnologia);
      }
    }
  });

  it("FR-207 - a constelação conta implementados e futuros em separado", () => {
    for (const constelacao of montarConstelacoes(projetos)) {
      const reais = constelacao.membros.filter(
        (id) => projetos.find((projeto) => projeto.slug === id)!.real,
      );
      expect(constelacao.implementados).toBe(reais.length);
      expect(constelacao.futuros).toBe(constelacao.membros.length - reais.length);
    }
    const base = { tecnologia: "Astro", membros: [] };
    expect(descreverConstelacao({ ...base, implementados: 1, futuros: 1 })).toBe(
      "Astro: 1 projeto implementado e 1 futuro",
    );
    expect(descreverConstelacao({ ...base, implementados: 2, futuros: 0 })).toBe(
      "Astro: 2 projetos implementados",
    );
    expect(descreverConstelacao({ ...base, implementados: 0, futuros: 3 })).toBe(
      "Astro: 3 futuros",
    );
  });

  it("FR-004b - a nebulosa não leva ao navegador status, competências, repositório ou ficha", () => {
    for (const astro of astros.filter((item) => item.tipo === "nebulosa")) {
      expect(astro.legenda).toBe("Projeto futuro");
      expect(Object.keys(astro).sort()).toEqual(
        [
          "decisoesPrevistas",
          "id",
          "legenda",
          "nome",
          "problema",
          "resumo",
          "tecnologias",
          "tipo",
        ].sort(),
      );
    }
  });

  it("FR-206/FR-009a - o planeta informa classificação e estado real do código", () => {
    for (const projeto of projetos.filter((item) => item.real)) {
      const astro = astros.find((item) => item.id === projeto.slug);
      if (astro?.tipo !== "planeta") throw new Error(`${projeto.slug} deveria ser planeta`);
      expect(astro.classificacao).toHaveLength(3);
      // No mapa, o que existe se declara existente antes de dizer a situação.
      expect(astro.legenda).toBe(`Implementado · ${projeto.status.toLowerCase()}`);
      expect(astro.responsabilidade).toBe(projeto.responsabilidadeProprietario);
      expect(astro.limitacao).toBe(projeto.limitacoesConhecidas[0]);
      expect(astro.totalLimitacoes).toBe(projeto.limitacoesConhecidas.length);
      expect(astro.decisoes).toEqual(projeto.decisoesRelevantes);
      expect(astro.interface).toEqual(projeto.funcionalidadesPrincipais);
      const privado = projeto.linkRepositorio === "privado";
      expect(astro.repositorio).toBe(privado ? "privado" : "publico");
      expect(astro.linkRepositorio).toBe(privado ? undefined : projeto.linkRepositorio);
    }
  });
});
