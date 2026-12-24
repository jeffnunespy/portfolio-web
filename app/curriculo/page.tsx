import type { Metadata } from "next";
import Link from "next/link";
import Astro from "../../components/layout/Astro";
import { ESTRELA } from "../../lib/astros";
import { getPerfil, getProjetosImplementados } from "../../lib/content";
import { curriculoConfigurado, emailConfigurado } from "../../lib/labels";

// O currículo aponta ao endereço público estável também em builds de Preview.
const PORTFOLIO_PUBLICADO = "https://portfolio-web-three-zeta.vercel.app";

export function generateMetadata(): Metadata {
  const perfil = getPerfil();

  const descricao = `Currículo de ${perfil.nome}: formação, trajetória, competências e perfis profissionais.`;

  return {
    title: `${perfil.nome} — Currículo`,
    description: descricao,
    alternates: { canonical: "/curriculo" },
    openGraph: {
      type: "website",
      title: `${perfil.nome} — Currículo`,
      description: descricao,
      url: "/curriculo",
    },
  };
}

export default function ResumePage() {
  const perfil = getPerfil();
  const projetos = getProjetosImplementados();
  const podeContatar = emailConfigurado(perfil.contato.valor);
  const temPdf = curriculoConfigurado(perfil.linkCurriculo);

  return (
    <article className="resume-page">
      <Astro
        imagem={ESTRELA}
        className="estrela"
        sizes="(max-width: 800px) 22rem, 42rem"
        imediata
      />
      <header className="resume-page__header">
        <div>
          <h1>{perfil.nome}</h1>
          <p className="resume-page__role">{perfil.tituloPosicionamento}</p>
        </div>
        {temPdf ? (
          <a className="button button--primary button--solid" href={perfil.linkCurriculo} download>
            Baixar currículo em PDF
          </a>
        ) : (
          /*
            Afirma o que esta página é, em vez de anunciar a falta de um
            arquivo. O currículo está inteiro abaixo: o PDF seria uma cópia,
            e uma cópia desatualizada é pior que nenhuma.
          */
          <p className="availability-note">
            PDF final ainda não disponível. O currículo completo pode ser consultado nesta página.
          </p>
        )}
      </header>

      <section aria-labelledby="resume-summary">
        <h2 id="resume-summary">Perfil profissional</h2>
        <p className="resume-page__statement">{perfil.descricaoPosicionamento}</p>
        <p>{perfil.biografiaSobre}</p>
      </section>

      <section aria-labelledby="resume-projects">
        <h2 id="resume-projects">Projetos</h2>
        <ul className="resume-timeline" role="list">
          {projetos.map((projeto) => (
            <li key={projeto.slug}>
              <div>
                <h3>
                  <Link className="text-link" href={`/projetos/${projeto.slug}`}>
                    {projeto.titulo}
                  </Link>
                </h3>
                <p>{projeto.resumo}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="resume-education">
        <h2 id="resume-education">Formação</h2>
        <ol className="resume-timeline" role="list">
          {perfil.formacao.map((item) => (
            <li key={`${item.periodo}-${item.titulo}`}>
              <p className="resume-timeline__period">{item.periodo}</p>
              <div>
                <h3>{item.titulo}</h3>
                <p>{item.descricao}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="resume-path">
        <h2 id="resume-path">Trajetória técnica</h2>
        <ol className="resume-timeline" role="list">
          {perfil.trajetoria.map((item) => (
            <li key={`${item.periodo}-${item.titulo}`}>
              <p className="resume-timeline__period">{item.periodo}</p>
              <div>
                <h3>{item.titulo}</h3>
                <p>{item.descricao}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="resume-skills">
        <h2 id="resume-skills">Competências técnicas</h2>
        <div className="resume-skills">
          {perfil.competenciasPorArea.map((area) => (
            <div key={area.area}>
              <h3>{area.area}</h3>
              <ul role="list">
                {area.competencias.map((competencia) => (
                  <li key={competencia}>{competencia}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="resume-links">
        <h2 id="resume-links">Contato e perfis</h2>
        <p>
          {podeContatar
            ? "Contato por e-mail ou pelo LinkedIn. No GitHub, você encontra meu perfil."
            : "Contato pelo LinkedIn. No GitHub, você encontra meu perfil."}
        </p>
        {/*
          Os destinos que existem vêm primeiro; a ausência de e-mail fecha a
          lista em vez de abri-la. Liderar por "Contato em configuração" põe uma
          falta antes de dois perfis reais — mesma ordem corrigida em
          EvidenceLink: primeiro o que se pode abrir, depois a ressalva.
        */}
        <ul role="list" className="resume-contact">
          {podeContatar ? (
            <li>
              <a href={`mailto:${perfil.contato.valor}`}>{perfil.contato.valor}</a>
            </li>
          ) : null}
          <li>
            <a href={perfil.linkLinkedin} target="_blank" rel="noopener noreferrer">
              Falar pelo LinkedIn
            </a>
          </li>
          <li>
            <a href={perfil.linkGithub} target="_blank" rel="noopener noreferrer">
              Ver GitHub
            </a>
          </li>
          <li>
            <a href={PORTFOLIO_PUBLICADO} target="_blank" rel="noopener noreferrer">
              Portfólio publicado
            </a>
          </li>
          {podeContatar ? null : (
            <li>
              <span className="muted-label">E-mail em configuração</span>
            </li>
          )}
        </ul>
      </section>
    </article>
  );
}
