import Link from "next/link";
import { ETAPAS_INTEGRACAO_CONTINUA } from "../../lib/ci";
import type { PerfilProfissional, Projeto, ProjetoImplementado } from "../../lib/types";
import { ID_ESTRELA } from "../../lib/universo";
import BuildEvidence from "../home/BuildEvidence";
import ProjectCard from "../project/ProjectCard";
import estilos from "./universo.module.css";

interface Props {
  perfil: PerfilProfissional;
  implementados: ProjetoImplementado[];
  destaques: ProjetoImplementado[];
  planejados: Projeto[];
}

/**
 * O universo inteiro em HTML, renderizado no servidor (FR-201). É a página que
 * se lê sem JavaScript, sem WebGL ou por escolha; a cena 3D é um acréscimo.
 */
export default function Catalogo({ perfil, implementados, destaques, planejados }: Props) {
  const competencias = new Set(perfil.competenciasPorArea.flatMap((area) => area.competencias));
  const projetosComEvidencia = implementados
    .filter((p) => p.competenciasDemonstradas.some((c) => competencias.has(c)))
    .map((p) => p.titulo);

  return (
    <>
      <section id={ID_ESTRELA} className={estilos.perfil} aria-labelledby="competencies-title">
        <p className={estilos.apresentacao}>{perfil.descricaoPosicionamento}</p>
        <div>
          <h3 id="competencies-title">Competências comprovadas em projetos</h3>
          <div className="competency-grid">
            {perfil.competenciasPorArea.map((area) => (
              <section className="competency-card" key={area.area}>
                <h4>{area.area}</h4>
                <ul role="list">
                  {area.competencias.map((competencia) => (
                    <li key={competencia}>{competencia}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <p className="competency-roadmap-note">
            O <Link href="/roadmap">roadmap</Link> registra o escopo previsto para backend com
            Python e Django.
          </p>
        </div>
      </section>

      <section className="station" aria-labelledby="projects-title">
        <div className="station__head">
          <h2 id="projects-title" tabIndex={-1}>
            Trabalho em prática.
          </h2>
          <p>
            {implementados.length} projetos implementados, com suas decisões e limitações.{" "}
            <Link className="text-link" href="/projetos">
              Ver todas as fichas
            </Link>
          </p>
        </div>
        {destaques.length === 0 ? (
          <div className="empty-state">
            <p>Nenhum projeto em destaque no momento.</p>
            <Link className="text-link" href="/projetos">
              Consultar todos os projetos
            </Link>
          </div>
        ) : (
          <div className="project-grid">
            {destaques.map((projeto) => (
              <ProjectCard
                key={projeto.slug}
                projeto={projeto}
                headingLevel={3}
                contatoEmail={perfil.contato.valor}
                competenciasPorArea={perfil.competenciasPorArea}
              >
                <Camadas projeto={projeto} />
              </ProjectCard>
            ))}
          </div>
        )}
      </section>

      <section className="station" aria-labelledby="build-title">
        <div className="station__head">
          <h2 id="build-title">Da fonte à página.</h2>
          <p>
            Testes E2E com Playwright e verificações WCAG 2.1 A/AA com axe-core, executados
            separadamente na integração contínua.
          </p>
        </div>
        <BuildEvidence>
          <h3>O que sustenta esta plataforma</h3>
          <dl className="structure-notes__list">
            <div>
              <dt>Conteúdo rastreável</dt>
              <dd>
                Nome, posicionamento e competências vêm de <code>content/profile.json</code>; cada
                projeto, de um arquivo em <code>content/projects/</code>. Não há CMS nem banco.
              </dd>
            </div>
            <div>
              <dt>Validação antes de publicar</dt>
              <dd>
                <code>lib/content.ts</code> verifica o conteúdo em tempo de build. Campo obrigatório
                ausente, link em formato inválido ou imagem inexistente interrompe a publicação. Os
                testes de validação ficam em <code>tests/unit/content.test.ts</code>.
              </dd>
            </div>
            <div>
              <dt>Competências com evidência</dt>
              <dd>
                As {competencias.size} competências declaradas no perfil aparecem em trabalho
                implementado: {projetosComEvidencia.join(", ")}. Projetos apenas planejados não
                contam como evidência.
              </dd>
            </div>
          </dl>
        </BuildEvidence>
        <div className="ci-record">
          <h3>Integração contínua desta plataforma</h3>
          <ol className="pipeline" role="list" aria-label="Etapas da integração contínua, em ordem">
            {ETAPAS_INTEGRACAO_CONTINUA.map((etapa) => (
              <li key={etapa.rotulo}>{etapa.rotulo}</li>
            ))}
          </ol>
          <p>
            Ordem configurada em <code>.github/workflows/ci.yml</code>. Este registro descreve o
            fluxo; não representa uma execução ao vivo.
          </p>
        </div>
      </section>

      {planejados.length > 0 ? (
        <section className="station" aria-labelledby="planned-title">
          <div className="station__head">
            <h2 id="planned-title">Projetos futuros.</h2>
            <p>
              {planejados.length === 1
                ? "1 projeto registrado como escopo planejado."
                : `${planejados.length} projetos registrados como escopo planejado.`}{" "}
              <Link className="text-link" href="/roadmap">
                Consultar o roadmap
              </Link>
            </p>
          </div>
          <ul role="list" className={estilos.futuros}>
            {planejados.map((projeto) => (
              <li key={projeto.slug} id={projeto.slug}>
                <p className="muted-label">Projeto futuro</p>
                <h3>{projeto.titulo}</h3>
                <p>
                  <strong>Problema que pretende tratar:</strong> {projeto.problemaTratado}
                </p>
                <p>
                  <strong>Objetivo:</strong> {projeto.objetivo}
                </p>
                <p>
                  <strong>Tecnologias previstas:</strong> {projeto.tecnologias.join(", ")}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

/** As mesmas camadas que o planeta revela em 3D, abertas de uma vez. */
function Camadas({ projeto }: { projeto: ProjetoImplementado }) {
  return (
    <div className={estilos.camadasEmTexto}>
      <section>
        <h4>Decisões</h4>
        <dl>
          {projeto.decisoesRelevantes.map(({ titulo, descricao }) => (
            <div key={titulo}>
              <dt>{titulo}</dt>
              <dd>{descricao}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h4>Interface</h4>
        <ul>
          {projeto.funcionalidadesPrincipais.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h4>Limitações conhecidas</h4>
        <p>{projeto.limitacoesConhecidas[0]}</p>
      </section>
    </div>
  );
}
