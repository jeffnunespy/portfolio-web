/**
 * Ilustrações dos astros nas rotas internas: quadros da cena 3D da home, sem o
 * pacote 3D (SC-204). São decorativas — repetem a classificação escrita ao lado
 * e não substituem `imagemApresentacao` (FR-006a).
 *
 * Projeto sem ilustração registrada aparece só com o texto. Os arquivos saem de
 * `scripts/preparar-astros.mjs`.
 */
export interface ImagemAstro {
  nome: string;
  largura: number;
  altura: number;
}

export type Camada = "nucleo" | "manto" | "crosta";

const PLANETAS: Record<string, { largura: number; altura: number }> = {
  "nana-silva": { largura: 1280, altura: 960 },
  "plataforma-portfolio": { largura: 1280, altura: 1038 },
};

const NEBULOSAS = [
  "gerenciamento-filas",
  "hayyanu",
  "sistema-helpdesk",
  "transcricao-audio",
] as const;

export const ESTRELA: ImagemAstro = { nome: "estrela", largura: 1280, altura: 1341 };
export const SONDA: ImagemAstro = { nome: "sonda", largura: 900, altura: 725 };

export function imagemPlaneta(slug: string, camada: Camada = "crosta"): ImagemAstro | null {
  const medidas = Object.hasOwn(PLANETAS, slug) ? PLANETAS[slug] : null;
  return medidas && { nome: `${slug}-${camada}`, ...medidas };
}

export function imagemNebulosa(slug: string): ImagemAstro | null {
  return NEBULOSAS.some((nome) => nome === slug)
    ? { nome: slug, largura: 1000, altura: 1048 }
    : null;
}
