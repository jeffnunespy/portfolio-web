import Link from "next/link";
import type { KeyboardEvent, ReactNode } from "react";
import type {
  Astro,
  AstroEstrela,
  AstroNebulosa,
  AstroPlaneta,
  AstroSonda,
} from "../../lib/universo";
import type { Camada } from "./cena/motor";
import estilos from "./universo.module.css";

const CAMADAS: { id: Camada; nome: string; parte: string }[] = [
  { id: "problema", nome: "Problema", parte: "núcleo" },
  { id: "decisoes", nome: "Decisões", parte: "manto" },
  { id: "interface", nome: "Interface", parte: "crosta" },
];

interface Props {
  astro: Astro;
  emailContato: string | null;
  camada: Camada;
  estrato: number;
  aoMudarCamada: (camada: Camada) => void;
  aoMudarEstrato: (indice: number) => void;
  aoRealcarLua: (tecnologia: string | null) => void;
  aoLigarTecnologia: (tecnologia: string) => void;
  temConstelacao: (tecnologia: string) => boolean;
  aoReverAbertura: () => void;
}

export default function Painel(props: Props) {
  const { astro } = props;
  switch (astro.tipo) {
    case "estrela":
      return <Estrela astro={astro} aoReverAbertura={props.aoReverAbertura} />;
    case "sonda":
      return <Sonda astro={astro} />;
    case "nebulosa":
      return <Nebulosa astro={astro} />;
    case "planeta":
      return <Planeta {...props} astro={astro} />;
  }
}

/** Destinos externos abrem em nova aba sem expor a página de origem. */
const EXTERNO = { target: "_blank", rel: "noopener noreferrer" } as const;

function Estrela({ astro, aoReverAbertura }: { astro: AstroEstrela; aoReverAbertura: () => void }) {
  return (
    <>
      <p className={estilos.lead}>{astro.legenda}</p>
      <p>{astro.descricao}</p>
      <dl className={estilos.areas}>
        {astro.competenciasPorArea.map(({ area, competencias }) => (
          <div key={area}>
            <dt>{area}</dt>
            <dd>{competencias.join(", ")}</dd>
          </div>
        ))}
      </dl>
      <p className={estilos.acoes}>
        <Link href="/curriculo">Ver o currículo</Link>
        <a href={astro.linkCurriculo} download>
          Baixar em PDF
        </a>
        <button type="button" onClick={aoReverAbertura}>
          Rever a abertura
        </button>
      </p>
    </>
  );
}

function Sonda({ astro }: { astro: AstroSonda }) {
  return (
    <>
      <p>Para conversar sobre uma vaga, um projeto ou o código deste portfólio.</p>
      <ul className={estilos.sinais}>
        {astro.email ? (
          <li>
            <a href={`mailto:${astro.email}`}>
              <span>E-mail</span>
              {astro.email}
            </a>
          </li>
        ) : null}
        <li>
          <a href={astro.linkLinkedin} {...EXTERNO}>
            <span>LinkedIn</span>
            Falar pelo LinkedIn
          </a>
        </li>
        <li>
          <a href={astro.linkGithub} {...EXTERNO}>
            <span>GitHub</span>
            {astro.linkGithub.split("/").pop()}
          </a>
        </li>
      </ul>
    </>
  );
}

function Nebulosa({ astro }: { astro: AstroNebulosa }) {
  return (
    <>
      <p className={estilos.apoio}>Projeto futuro, em escopo planejado</p>
      <p>{astro.resumo}</p>
      <h3>Problema que pretende tratar</h3>
      <p>{astro.problema}</p>
      <h3>Decisões previstas</h3>
      <ul>
        {astro.decisoesPrevistas.map((titulo) => (
          <li key={titulo}>{titulo}</li>
        ))}
      </ul>
      <h3>Tecnologias previstas</h3>
      <p>{astro.tecnologias.join(", ")}</p>
      <p className={estilos.acoes}>
        <Link href="/roadmap">Ver no roadmap</Link>
      </p>
    </>
  );
}

function Planeta({
  astro,
  emailContato,
  camada,
  estrato,
  aoMudarCamada,
  aoMudarEstrato,
  aoRealcarLua,
  aoLigarTecnologia,
  temConstelacao,
}: Props & { astro: AstroPlaneta }) {
  const conteudo: Record<Camada, ReactNode> = {
    problema: <p className={estilos.lead}>{astro.problema}</p>,
    decisoes: (
      <ol className={estilos.estratos}>
        {astro.decisoes.map(({ titulo, descricao }, i) => (
          <li key={titulo}>
            <button
              type="button"
              aria-expanded={estrato === i}
              aria-controls={`decisao-${i}`}
              onClick={() => aoMudarEstrato(estrato === i ? -1 : i)}
            >
              {titulo}
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <p id={`decisao-${i}`} hidden={estrato !== i}>
              {descricao}
            </p>
          </li>
        ))}
      </ol>
    ),
    interface: (
      <ul>
        {astro.interface.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    ),
  };

  function navegarAbas(evento: KeyboardEvent<HTMLDivElement>) {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!passo) return;
    evento.preventDefault();
    evento.stopPropagation();
    const atual = CAMADAS.findIndex(({ id }) => id === camada);
    const proxima = CAMADAS[(atual + passo + CAMADAS.length) % CAMADAS.length].id;
    aoMudarCamada(proxima);
    document.getElementById(`aba-${proxima}`)?.focus();
  }

  return (
    <>
      <ul role="list" className={estilos.classificacao} aria-label="Classificação do projeto">
        {astro.classificacao.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className={estilos.resumo}>{astro.resumo}</p>
      {/* A prova vem antes da explicação: nenhum destino fica atrás de uma aba. */}
      <p className={`${estilos.acoes} ${estilos.provas}`}>
        {astro.linkDemonstracao ? (
          <a href={astro.linkDemonstracao} {...EXTERNO}>
            Ver demonstração
          </a>
        ) : null}
        {astro.linkRepositorio ? (
          <a href={astro.linkRepositorio} {...EXTERNO}>
            Ver código-fonte
          </a>
        ) : null}
        <Link href={`/projetos/${astro.id}`}>Ler o estudo de caso</Link>
      </p>
      <div
        role="tablist"
        aria-label="Camadas do planeta"
        className={estilos.camadas}
        onKeyDown={navegarAbas}
      >
        {CAMADAS.map(({ id, nome, parte }) => (
          <button
            key={id}
            id={`aba-${id}`}
            type="button"
            role="tab"
            aria-selected={camada === id}
            aria-controls="camada"
            tabIndex={camada === id ? 0 : -1}
            onClick={() => aoMudarCamada(id)}
          >
            {nome}
            <span>{parte}</span>
          </button>
        ))}
      </div>
      <div
        id="camada"
        role="tabpanel"
        aria-labelledby={`aba-${camada}`}
        className={estilos.camada}
        key={camada}
      >
        {conteudo[camada]}
      </div>
      <h3>Minha responsabilidade</h3>
      <p className={estilos.apoio}>{astro.responsabilidade}</p>
      <h3>Limitações conhecidas</h3>
      <p className={estilos.apoio}>{astro.limitacao}</p>
      {astro.totalLimitacoes > 1 ? (
        <p className={estilos.acoes}>
          <Link href={`/projetos/${astro.id}#limitacoes`}>
            Ver as {astro.totalLimitacoes} limitações
          </Link>
        </p>
      ) : null}
      <h3>Tecnologias em órbita</h3>
      <ul className={estilos.luas}>
        {astro.tecnologias.map((tecnologia) => (
          <li key={tecnologia}>
            {temConstelacao(tecnologia) ? (
              <button
                type="button"
                title={`Ver projetos que também usam ${tecnologia}`}
                onClick={() => aoLigarTecnologia(tecnologia)}
                onPointerEnter={() => aoRealcarLua(tecnologia)}
                onPointerLeave={() => aoRealcarLua(null)}
              >
                {tecnologia}
              </button>
            ) : (
              <span
                onPointerEnter={() => aoRealcarLua(tecnologia)}
                onPointerLeave={() => aoRealcarLua(null)}
              >
                {tecnologia}
              </span>
            )}
          </li>
        ))}
      </ul>
      {astro.repositorio === "publico" ? null : (
        <p className={`${estilos.apoio} ${estilos.codigo}`}>
          {astro.repositorio === "privado"
            ? "Código privado, disponível mediante solicitação."
            : "Código não disponível publicamente."}
        </p>
      )}
      {astro.repositorio === "privado" && emailContato ? (
        <p className={estilos.acoes}>
          <a href={`mailto:${emailContato}?subject=Acesso ao código do projeto`}>
            Solicitar acesso ao código
          </a>
        </p>
      ) : null}
    </>
  );
}
