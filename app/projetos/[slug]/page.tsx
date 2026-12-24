import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AtalhosFicha from "../../../components/project/AtalhosFicha";
import EvidenceLink from "../../../components/project/EvidenceLink";
import PlanetaFicha from "../../../components/project/PlanetaFicha";
import ProjectImage from "../../../components/project/ProjectImage";
import ProjectRecordFooter from "../../../components/project/ProjectRecordFooter";
import ProjectStatusBadge from "../../../components/project/ProjectStatusBadge";
import { getPerfil, getProjetosImplementados } from "../../../lib/content";
import { NATUREZA_LABEL } from "../../../lib/labels";

interface ProjectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// O catálogo é fechado e versionado: ficha nova exige novo build. Slug fora dele
// vai direto à 404 genérica, cuja UI já vem no HTML (o `notFound()` dentro de
// uma página dinâmica entrega um shell sem corpo, útil só com JavaScript).
export const dynamicParams = false;

export function generateStaticParams() {
  return getProjetosImplementados().map((projeto) => ({ slug: projeto.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const projeto = getProjetosImplementados().find((item) => item.slug === slug);

  if (!projeto) {
    return {
      title: "Projeto não encontrado",
      description: "O projeto solicitado não está disponível.",
      robots: { index: false, follow: true },
    };
  }

  return {
    title: projeto.titulo,
    description: projeto.resumo,
    alternates: { canonical: `/projetos/${projeto.slug}` },
    openGraph: {
      type: "article",
      title: projeto.titulo,
      description: projeto.resumo,
      url: `/projetos/${projeto.slug}`,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  // Só ficha de projeto implementado é estudo de caso; escopo planejado tem
  // superfície própria em /roadmap e nunca resolve como ficha aqui.
  const projetos = getProjetosImplementados();
  const projeto = projetos.find((item) => item.slug === slug);

  if (!projeto) {
    notFound();
  }

  const perfil = getPerfil();

  return (
    <article className="project-detail">
      <div className="project-detail__palco">
        <PlanetaFicha slug={projeto.slug} />
        <div className="project-detail__leitura">
          <header className="project-detail__hero">
            <h1>{projeto.titulo}</h1>
            <p className="page-intro__meta">Ficha · {projeto.slug}</p>
            <div className="project-card__meta" role="group" aria-label="Classificação do projeto">
              <ProjectStatusBadge status={projeto.status} />
              <span className="tag">{projeto.categoria}</span>
              <span className="tag">{NATUREZA_LABEL[projeto.natureza]}</span>
              {projeto.slug === "nana-silva" ? <span>Em validação</span> : null}
            </div>
            <p className="project-detail__lead">{projeto.resumo}</p>
            <AtalhosFicha />
          </header>

          <section
            className={`project-detail__visual-index${projeto.slug === "nana-silva" ? " project-detail__visual-index--textual" : ""}`}
            aria-labelledby="visual-index-title"
          >
            <h2 id="visual-index-title">Apresentação e fontes</h2>
            {projeto.slug !== "nana-silva" ? (
              <ProjectImage
                src={projeto.imagemApresentacao}
                descriptionHref="#contexto"
                descriptionLabel={`Ler descrição de ${projeto.titulo}`}
              />
            ) : null}
            <div className="project-detail__visual-index-sources">
              <p className="muted-label">Fonte e verificação</p>
              <EvidenceLink
                contatoEmail={perfil.contato.valor}
                linkDemonstracao={projeto.linkDemonstracao}
                linkRepositorio={projeto.linkRepositorio}
                linkGithub={perfil.linkGithub}
              />
            </div>
          </section>

          {/* A ordem segue as camadas do planeta: núcleo, manto e crosta. */}
          <div className="project-detail__content">
            <section>
              <h2 id="contexto" tabIndex={-1}>
                Contexto
              </h2>
              <p className="project-detail__problem">
                <strong>Problema tratado:</strong> {projeto.problemaTratado}
              </p>
              <p>{projeto.contexto}</p>
            </section>

            <section className="project-detail__sub">
              <h2>Objetivo</h2>
              <p>{projeto.objetivo}</p>
            </section>

            <section className="project-detail__sub">
              <h2 id="minha-responsabilidade" tabIndex={-1}>
                Minha responsabilidade
              </h2>
              <p>{projeto.responsabilidadeProprietario}</p>
            </section>

            <section>
              <h2 id="decisoes" tabIndex={-1}>
                Decisões relevantes
              </h2>
              <div className="decision-grid">
                {projeto.decisoesRelevantes.map((decisao) => (
                  <article
                    className="decision-card"
                    data-testid="decision-card"
                    key={decisao.titulo}
                  >
                    <h3>{decisao.titulo}</h3>
                    <p>{decisao.descricao}</p>
                  </article>
                ))}
              </div>
            </section>

            <section>
              <h2 id="entrega" tabIndex={-1}>
                Funcionalidades principais
              </h2>
              <ul role="list">
                {projeto.funcionalidadesPrincipais.map((funcionalidade) => (
                  <li key={funcionalidade}>{funcionalidade}</li>
                ))}
              </ul>
            </section>

            <section className="project-detail__sub">
              <h2>Stack</h2>
              <ul role="list" className="chip-list">
                {projeto.stack.map((tecnologia) => (
                  <li key={tecnologia}>{tecnologia}</li>
                ))}
              </ul>
            </section>

            <section>
              <h2 id="limitacoes" tabIndex={-1}>
                Limitações conhecidas
              </h2>
              <ul role="list">
                {projeto.limitacoesConhecidas.map((limitacao) => (
                  <li key={limitacao}>{limitacao}</li>
                ))}
              </ul>
            </section>

            <section className="project-detail__sub">
              <h2>Próximos passos</h2>
              <ul role="list">
                {projeto.proximosPassos.map((passo) => (
                  <li key={passo}>{passo}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <ProjectRecordFooter projeto={projeto} projetos={projetos} />
    </article>
  );
}
