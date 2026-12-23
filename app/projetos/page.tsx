import type { Metadata } from "next";
import Link from "next/link";
import Astro from "../../components/layout/Astro";
import ProjectCard from "../../components/project/ProjectCard";
import { imagemNebulosa, imagemPlaneta } from "../../lib/astros";
import { getPerfil, getProjetosImplementados, getRoadmap } from "../../lib/content";

const descricao =
  "Estudos de caso com contexto, decisões técnicas, responsabilidades e limitações.";

export const metadata: Metadata = {
  title: "Projetos",
  description: descricao,
  alternates: { canonical: "/projetos" },
  openGraph: {
    type: "website",
    title: "Projetos",
    description: descricao,
    url: "/projetos",
  },
};

export default function ProjectsPage() {
  const projetos = getProjetosImplementados();
  const perfil = getPerfil();
  const planejados = getRoadmap();

  return (
    <section className="page-section page-intro" aria-labelledby="projects-title">
      <h1 id="projects-title">Projetos</h1>
      {/*
        A contagem carrega o acervo inteiro, não só esta rota. "1 ficha"
        sozinho lê como acervo vazio; o par implementado/planejado é dado
        real e anuncia a existência do roadmap acima da dobra, sem precisar
        de um segundo CTA.
      */}
      <p className="page-intro__meta">
        {projetos.length} {projetos.length === 1 ? "implementado" : "implementados"}
        {planejados.length > 0 ? ` · ${planejados.length} planejados` : ""}
      </p>
      <p className="page-intro__lead">
        Decisões, responsabilidades e aprendizados apresentados com contexto e limitações. As fichas
        são de software implementado; o que ainda é plano aparece ao final, identificado.
      </p>

      {projetos.length > 0 ? (
        <ul role="list" className="planetas">
          {projetos.map((projeto, indice) => {
            const imagem = imagemPlaneta(projeto.slug);
            return (
              <li key={projeto.slug} className="planeta">
                {imagem ? (
                  <Astro
                    imagem={imagem}
                    sizes="(max-width: 800px) 112vw, 62vw"
                    imediata={indice === 0}
                  />
                ) : null}
                <ProjectCard
                  projeto={projeto}
                  contatoEmail={perfil.contato.valor}
                  competenciasPorArea={perfil.competenciasPorArea}
                  astroAbre
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-state">Nenhuma ficha de projeto implementado publicada até aqui.</p>
      )}

      {planejados.length > 0 ? (
        <section className="em-formacao" aria-labelledby="em-formacao-title">
          <h2 id="em-formacao-title">Ainda em formação</h2>
          <p className="page-intro__aside">
            Há {planejados.length} projetos registrados como escopo planejado.{" "}
            <Link className="text-link" href="/roadmap">
              Consultar o roadmap
            </Link>
          </p>
          <ul role="list">
            {planejados.map((projeto) => {
              const imagem = imagemNebulosa(projeto.slug);
              return (
                <li key={projeto.slug}>
                  {imagem ? (
                    <Astro
                      imagem={imagem}
                      className="astro--nebulosa"
                      sizes="(max-width: 800px) 45vw, 22vw"
                    />
                  ) : null}
                  <p>
                    {projeto.titulo}
                    <span className="muted-label">Projeto futuro</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </section>
  );
}
