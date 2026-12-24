import {
  NATUREZA_LABEL,
  emailConfigurado,
  estadoRepositorio,
  type EstadoRepositorio,
} from "./labels";
import type { CompetenciaPorArea, DecisaoRelevante, PerfilProfissional, Projeto } from "./types";

/**
 * Traduz o conteúdo do portfólio para o vocabulário do universo (spec 002).
 * Planeta é software que existe (`real: true`); nebulosa é escopo planejado.
 *
 * Estes tipos atravessam para o navegador: carregam só os campos que o painel
 * mostra. O estudo de caso completo continua nas rotas de projeto.
 */
export interface AstroEstrela {
  tipo: "estrela";
  id: string;
  nome: string;
  legenda: string;
  descricao: string;
  competenciasPorArea: CompetenciaPorArea[];
  linkCurriculo: string;
}

export interface AstroPlaneta {
  tipo: "planeta";
  id: string;
  nome: string;
  legenda: string;
  classificacao: string[];
  resumo: string;
  problema: string;
  decisoes: DecisaoRelevante[];
  interface: string[];
  tecnologias: string[];
  responsabilidade: string;
  /** A primeira limitação registrada; a ficha traz todas. */
  limitacao: string;
  totalLimitacoes: number;
  linkDemonstracao?: string;
  repositorio: EstadoRepositorio;
  linkRepositorio?: string;
}

export interface AstroNebulosa {
  tipo: "nebulosa";
  id: string;
  nome: string;
  legenda: string;
  resumo: string;
  problema: string;
  decisoesPrevistas: string[];
  tecnologias: string[];
}

export interface AstroSonda {
  tipo: "sonda";
  id: string;
  nome: string;
  legenda: string;
  /** null enquanto o perfil tiver o e-mail de template. */
  email: string | null;
  linkLinkedin: string;
  linkGithub: string;
}

export type Astro = AstroEstrela | AstroPlaneta | AstroNebulosa | AstroSonda;
export type TipoAstro = Astro["tipo"];

export interface Constelacao {
  tecnologia: string;
  /** Ids dos projetos que compartilham a tecnologia, na ordem dos astros. */
  membros: string[];
  implementados: number;
  futuros: number;
}

export const ID_ESTRELA = "perfil";
export const ID_SONDA = "contato";
export const ID_CATALOGO = "catalogo";

/** "Django 5.2 LTS" e "Django" são a mesma tecnologia; "A e B" são duas. */
export function normalizarTecnologia(tecnologia: string): string[] {
  return tecnologia
    .split(" e ")
    .map((parte) => parte.replace(/\s+v?\d[\d.]*(\s+LTS)?$/i, "").trim())
    .filter(Boolean);
}

export function tecnologiasDoProjeto(projeto: Pick<Projeto, "tecnologias" | "stack">): string[] {
  return [...new Set([...projeto.tecnologias, ...projeto.stack].flatMap(normalizarTecnologia))];
}

export function montarAstros(perfil: PerfilProfissional, projetos: Projeto[]): Astro[] {
  return [
    {
      tipo: "estrela",
      id: ID_ESTRELA,
      nome: perfil.nome,
      legenda: perfil.tituloPosicionamento,
      descricao: perfil.descricaoPosicionamento,
      competenciasPorArea: perfil.competenciasPorArea,
      linkCurriculo: perfil.linkCurriculo,
    },
    ...projetos.filter((projeto) => projeto.real).map(montarPlaneta),
    ...projetos.filter((projeto) => !projeto.real).map(montarNebulosa),
    {
      tipo: "sonda",
      id: ID_SONDA,
      nome: "Contato",
      legenda: "Sonda em escuta",
      email: emailConfigurado(perfil.contato.valor) ? perfil.contato.valor : null,
      linkLinkedin: perfil.linkLinkedin,
      linkGithub: perfil.linkGithub,
    },
  ];
}

function montarPlaneta(projeto: Projeto): AstroPlaneta {
  const repositorio = estadoRepositorio(projeto.linkRepositorio);
  return {
    tipo: "planeta",
    id: projeto.slug,
    nome: projeto.titulo,
    legenda: `Implementado · ${projeto.status.toLowerCase()}`,
    classificacao: [projeto.status, projeto.categoria, NATUREZA_LABEL[projeto.natureza]],
    resumo: projeto.resumo,
    problema: projeto.problemaTratado,
    decisoes: projeto.decisoesRelevantes,
    interface: projeto.funcionalidadesPrincipais,
    tecnologias: projeto.tecnologias,
    responsabilidade: projeto.responsabilidadeProprietario,
    limitacao: projeto.limitacoesConhecidas[0],
    totalLimitacoes: projeto.limitacoesConhecidas.length,
    linkDemonstracao: projeto.linkDemonstracao,
    repositorio,
    linkRepositorio: repositorio === "publico" ? projeto.linkRepositorio : undefined,
  };
}

function montarNebulosa(projeto: Projeto): AstroNebulosa {
  return {
    tipo: "nebulosa",
    id: projeto.slug,
    nome: projeto.titulo,
    legenda: "Projeto futuro",
    resumo: projeto.resumo,
    problema: projeto.problemaTratado,
    decisoesPrevistas: projeto.decisoesRelevantes.map(({ titulo }) => titulo),
    tecnologias: projeto.tecnologias,
  };
}

/** Somente tecnologias presentes em dois ou mais projetos formam constelação. */
export function montarConstelacoes(projetos: Projeto[]): Constelacao[] {
  const porTecnologia = new Map<string, Projeto[]>();
  const emOrdem = [...projetos.filter((p) => p.real), ...projetos.filter((p) => !p.real)];

  for (const projeto of emOrdem) {
    for (const tecnologia of tecnologiasDoProjeto(projeto)) {
      porTecnologia.set(tecnologia, [...(porTecnologia.get(tecnologia) ?? []), projeto]);
    }
  }

  return [...porTecnologia]
    .filter(([, membros]) => membros.length > 1)
    .map(([tecnologia, membros]) => {
      const implementados = membros.filter((projeto) => projeto.real).length;
      return {
        tecnologia,
        membros: membros.map((projeto) => projeto.slug),
        implementados,
        futuros: membros.length - implementados,
      };
    });
}

const contar = (n: number, singular: string, plural: string) =>
  n ? [`${n} ${n === 1 ? singular : plural}`] : [];

/** Nunca soma o que existe ao que está planejado (FR-207). */
export function descreverConstelacao({ tecnologia, implementados, futuros }: Constelacao): string {
  const partes = [
    ...contar(implementados, "projeto implementado", "projetos implementados"),
    ...contar(futuros, "futuro", "futuros"),
  ];
  return `${tecnologia}: ${partes.join(" e ")}`;
}
