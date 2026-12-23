import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ESTRELA,
  imagemNebulosa,
  imagemPlaneta,
  SONDA,
  type Camada,
  type ImagemAstro,
} from "../../lib/astros";
import { getProjetosImplementados, getRoadmap } from "../../lib/content";

const CAMADAS: Camada[] = ["nucleo", "manto", "crosta"];

/** Dimensões do bloco VP8X, presente em todo WebP com transparência. */
function medidas(arquivo: string) {
  const dados = readFileSync(arquivo);
  expect(dados.toString("latin1", 12, 16), arquivo).toBe("VP8X");
  return { largura: dados.readUIntLE(24, 3) + 1, altura: dados.readUIntLE(27, 3) + 1 };
}

function conferir({ nome, largura, altura }: ImagemAstro) {
  const base = `public/images/universo/${nome}`;
  expect(medidas(`${base}.webp`), nome).toEqual({ largura, altura });
  expect(medidas(`${base}-640.webp`).largura, nome).toBe(640);
}

// Projeto novo pode não ter ilustração: aparece só com texto (plano, D5).
describe("ilustrações dos astros (spec 002)", () => {
  it("planeta ilustra só projeto implementado, com as três camadas e o cartão", () => {
    const ilustrados = getProjetosImplementados().filter(({ slug }) => imagemPlaneta(slug));
    expect(ilustrados.map(({ slug }) => slug)).toEqual(
      expect.arrayContaining(["nana-silva", "plataforma-portfolio"]),
    );
    for (const { slug } of ilustrados) {
      for (const camada of CAMADAS) conferir(imagemPlaneta(slug, camada)!);
      expect(existsSync(`assets/og/${slug}.jpg`), slug).toBe(true);
    }
    for (const { slug } of getProjetosImplementados()) expect(imagemNebulosa(slug)).toBeNull();
  });

  it("escopo planejado é nebulosa, nunca planeta", () => {
    const ilustrados = getRoadmap().flatMap(({ slug }) => imagemNebulosa(slug) ?? []);
    expect(ilustrados.length).toBeGreaterThan(0);
    ilustrados.forEach(conferir);
    for (const { slug } of getRoadmap()) expect(imagemPlaneta(slug)).toBeNull();
  });

  it("estrela e sonda têm as medidas declaradas", () => {
    conferir(ESTRELA);
    conferir(SONDA);
  });

  it("slug desconhecido não herda nada do objeto", () => {
    expect(imagemPlaneta("constructor")).toBeNull();
    expect(imagemNebulosa("projeto-novo")).toBeNull();
  });
});
