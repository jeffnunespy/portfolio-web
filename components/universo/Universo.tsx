"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  ID_CATALOGO,
  descreverConstelacao,
  type Astro,
  type Constelacao,
} from "../../lib/universo";
import type { Camada, Motor } from "./cena/motor";
import {
  abrirTela,
  aposCarga,
  economizaDados,
  movimentoPausado,
  observarMovimento,
  pausarMovimento,
} from "./contexto";
import Painel from "./Painel";
import estilos from "./universo.module.css";

type Fase = "abertura" | "formando" | "mapa";
/** `sob-pedido`: economia de dados ativa; a cena espera o visitante. */
type Cena = "aguardando" | "sob-pedido" | "pronta" | "indisponivel";

interface Props {
  nome: string;
  posicionamento: string;
  astros: Astro[];
  constelacoes: Constelacao[];
  /** Catálogo renderizado no servidor. */
  children: ReactNode;
}

const semAssinatura = () => () => {};
const noServidor = () => false;

/** O nome diz a ação disponível; em tela estreita só o ícone aparece. */
function BotaoMovimento({ pausado, aoAlternar }: { pausado: boolean; aoAlternar: () => void }) {
  return (
    <button type="button" className={estilos.movimento} onClick={aoAlternar}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={pausado ? "M5 3l8 5-8 5z" : "M5 3v10M11 3v10"} stroke="currentColor" />
      </svg>
      <span>{pausado ? "Retomar movimento" : "Pausar movimento"}</span>
    </button>
  );
}

/** Altura da barra de constelações antes de ela existir, e a folga acima dela, em pixels. */
const ALTURA_BARRA = 64;
const RESPIRO_BARRA = 10;

/** Fragmento da URL, se for um destino do universo; `undefined` para os demais. */
function lerDestino(astros: Astro[]): string | null | undefined {
  let id: string;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return undefined;
  }
  if (!id) return null;
  return id === ID_CATALOGO || astros.some((astro) => astro.id === id) ? id : undefined;
}

/**
 * Escreve o destino no histórico pela integração do App Router com `pushState`.
 * Só atua na home: durante uma troca de rota a URL já é de outra página.
 */
function gravarDestino(id: string | null) {
  const { pathname, search, hash } = window.location;
  const novo = id ? `#${id}` : "";
  if (pathname !== "/" || hash === novo) return;
  window.history.pushState(null, "", `${pathname}${search}${novo}`);
}

/**
 * A home é um documento comum — abertura, catálogo e rodapé — e a viagem 3D é um
 * modo sobre ele. Antes da hidratação, sem script ou sem WebGL, resta o documento.
 */
export default function Universo({ nome, posicionamento, astros, constelacoes, children }: Props) {
  const hidratado = useSyncExternalStore(semAssinatura, () => true, noServidor);
  const pausado = useSyncExternalStore(observarMovimento, movimentoPausado, noServidor);
  /** Dito ao leitor de tela só depois da ação: o nome do botão muda sob o foco. */
  const [avisoMovimento, setAvisoMovimento] = useState("");
  const [fase, setFase] = useState<Fase>("abertura");
  const [cena, setCena] = useState<Cena>("aguardando");
  const [partida, setPartida] = useState<"formando" | "mapa" | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [destino, setDestino] = useState<string | null>(null);
  const [camada, setCamada] = useState<Camada>("problema");
  const [estrato, setEstrato] = useState(-1);
  const [tecnologia, setTecnologia] = useState<string | null>(null);
  /** Em tela pequena a lista de tecnologias só ocupa o mapa quando pedida. */
  const [listaAberta, setListaAberta] = useState(false);

  const motor = useRef<Motor | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const cenario = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const camadaLuas = useRef<HTMLDivElement>(null);
  const rotulos = useRef(new Map<string, HTMLElement>());
  const listaAstros = useRef<HTMLElement>(null);
  const barra = useRef<HTMLElement>(null);
  const botaoLista = useRef<HTMLButtonElement>(null);
  const ponto = useRef<HTMLSpanElement>(null);
  const painel = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const tituloAbertura = useRef<HTMLHeadingElement>(null);
  const tituloCatalogo = useRef<HTMLHeadingElement>(null);
  const botaoCatalogo = useRef<HTMLButtonElement>(null);
  const focoAnterior = useRef<string | null>(null);
  const antesDoCatalogo = useRef<string | null>(null);

  const pronta = cena === "pronta";
  const catalogoPedido = destino === ID_CATALOGO;
  const modo =
    fase === "abertura" || cena === "indisponivel"
      ? "pagina"
      : catalogoPedido
        ? "catalogo"
        : "viagem";
  const astro = modo === "viagem" ? astros.find((item) => item.id === destino) : undefined;
  const foco = astro?.id ?? null;
  const contato = astros.find((item) => item.tipo === "sonda");
  const selecionada = constelacoes.find((item) => item.tecnologia === tecnologia);
  const [primeiroNome, ...restoDoNome] = nome.split(" ");

  /** Leva o estado a um destino já presente na URL. */
  const chegar = useCallback((id: string | null) => {
    setTecnologia(null);
    setListaAberta(false);
    setCamada("problema");
    setEstrato(-1);
    setDestino(id);
    if (id && id !== ID_CATALOGO) setFase("mapa");
  }, []);

  const viajar = useCallback(
    (id: string | null) => {
      gravarDestino(id);
      chegar(id);
    },
    [chegar],
  );

  const ligarTecnologia = useCallback(
    (nomeTecnologia: string) => {
      if (!constelacoes.some((item) => item.tecnologia === nomeTecnologia)) return;
      gravarDestino(null);
      setDestino(null);
      setTecnologia((atual) => (atual === nomeTecnologia ? null : nomeTecnologia));
    },
    [constelacoes],
  );

  const partir = useCallback(
    (como: "formando" | "mapa") => {
      if (pronta) {
        gravarDestino(null);
        setDestino(null);
        setFase(como);
      } else {
        setPartida(como);
        setCena((atual) => (atual === "sob-pedido" ? "aguardando" : atual));
      }
    },
    [pronta],
  );

  // O motor vive mais que um render: lê sempre as ações correntes por aqui.
  const acoes = useRef({ viajar, ligarTecnologia, partida, tentativa });
  useLayoutEffect(() => {
    acoes.current = { viajar, ligarTecnologia, partida, tentativa };
  });

  /* Endereço: na chegada e a cada Voltar/Avançar, a URL decide o destino. */
  useEffect(() => {
    function lerEndereco() {
      if (window.location.pathname !== "/") return;
      const id = lerDestino(astros);
      // Com economia de dados o fragmento é uma âncora do catálogo, já visível.
      if (id !== undefined && !(economizaDados() && !motor.current)) chegar(id);
    }
    // Ao percorrer o histórico, o navegador trata o fragmento depois do `popstate`
    // e retira o foco de onde estiver: a leitura espera essa etapa terminar.
    let agendada = setTimeout(lerEndereco);
    function agendar() {
      clearTimeout(agendada);
      agendada = setTimeout(lerEndereco);
    }
    window.addEventListener("popstate", agendar);
    return () => {
      clearTimeout(agendada);
      window.removeEventListener("popstate", agendar);
    };
  }, [astros, chegar]);

  /* O cabeçalho paira sobre a home e quebra em linhas com texto ampliado. */
  useEffect(() => {
    const cabecalho = document.querySelector(".site-header");
    if (!cabecalho || !("ResizeObserver" in window)) return;
    const observador = new ResizeObserver(() =>
      raiz.current?.style.setProperty("--topo", `${cabecalho.getBoundingClientRect().height}px`),
    );
    observador.observe(cabecalho);
    return () => observador.disconnect();
  }, []);

  /* A cena chega em pacote próprio, depois da carga: quem lê não espera por ela. */
  const carregar = cena !== "sob-pedido" && cena !== "indisponivel";
  useEffect(() => {
    if (!carregar) return;
    const controle = new AbortController();

    async function montar() {
      await aposCarga(controle.signal);
      if (controle.signal.aborted) return;
      if (economizaDados() && !acoes.current.partida) return setCena("sob-pedido");
      const aberta = abrirTela();
      if (!aberta) return setCena("indisponivel");
      try {
        const [{ criarMotor }] = await Promise.all([import("./cena/motor"), document.fonts.ready]);
        controle.signal.throwIfAborted();
        const novo = await criarMotor({
          ...aberta,
          sinal: controle.signal,
          palco: palco.current!,
          camadaLuas: camadaLuas.current!,
          rotulos: rotulos.current,
          constelacoes,
          astros: astros.map((item) => ({
            id: item.id,
            tipo: item.tipo,
            luas: item.tipo === "planeta" ? item.tecnologias : [],
            decisoes: item.tipo === "planeta" ? item.decisoes.length : 0,
          })),
          ponto: () => ponto.current,
          painel: () => painel.current,
          // Relativo ao palco: a medida também acontece com a página rolada.
          topo: () =>
            (document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0) -
            palco.current!.getBoundingClientRect().top,
          base: () => {
            const secao = barra.current;
            // O respiro superior da barra é só o esmaecimento do fundo.
            return secao
              ? secao.clientHeight - parseFloat(getComputedStyle(secao).paddingTop) + RESPIRO_BARRA
              : ALTURA_BARRA;
          },
          aoSelecionar: (id) => acoes.current.viajar(id),
          aoTocarLua: (nomeLua) => acoes.current.ligarTecnologia(nomeLua),
          aoFormar: () => setFase("mapa"),
          aoPerderContexto: () => {
            if (acoes.current.tentativa > 0) return setCena("indisponivel");
            setCena("aguardando");
            setTentativa(1);
          },
        });
        if (controle.signal.aborted) return novo.descartar();
        motor.current = novo;
        setCena("pronta");
        if (acoes.current.partida) setFase(acoes.current.partida);
        setPartida(null);
      } catch (erro) {
        aberta.contexto.getExtension("WEBGL_lose_context")?.loseContext();
        if (controle.signal.aborted) return;
        console.warn("Universo: a cena 3D não pôde ser criada.", erro);
        setCena("indisponivel");
      }
    }
    void montar();

    return () => {
      controle.abort();
      motor.current?.descartar();
      motor.current = null;
    };
  }, [astros, constelacoes, tentativa, carregar]);

  /* A cena acompanha o estado; `pronta` repete tudo quando ela é refeita. */
  // Antes dos demais: a viagem já começa parada para quem pausou.
  useEffect(() => motor.current?.congelar(pausado), [pausado, pronta]);
  useEffect(() => {
    if (!pronta) return;
    if (fase === "abertura") motor.current?.recolher();
    else motor.current?.iniciar(fase === "mapa");
  }, [fase, pronta]);
  useEffect(() => {
    if (foco) motor.current?.concluirAbertura();
    motor.current?.focar(foco);
  }, [foco, pronta]);
  // A barra de constelações entra e sai com o mapa, e a frase da escolhida pode quebrar
  // em duas linhas: a área livre muda junto.
  useEffect(() => motor.current?.medir(), [fase, foco, modo, pronta, tecnologia]);
  useEffect(() => motor.current?.definirCamada(camada), [camada, foco, pronta]);
  useEffect(() => motor.current?.definirEstrato(estrato), [estrato, foco, pronta]);
  useEffect(() => motor.current?.destacar(tecnologia), [tecnologia, pronta]);

  /* Sem quadro desenhado fora de vista: catálogo aberto ou abertura já rolada. */
  useEffect(() => {
    if (!pronta || !cenario.current) return;
    const observador = new IntersectionObserver(([entrada]) =>
      motor.current?.pausar(!entrada.isIntersecting),
    );
    observador.observe(cenario.current);
    return () => observador.disconnect();
  }, [pronta]);

  /* Rolagem e foco seguem o modo, nunca o contrário. */
  const modoAnterior = useRef(modo);
  useLayoutEffect(() => {
    const anterior = modoAnterior.current;
    modoAnterior.current = modo;
    if (anterior === modo) return;
    if (modo === "viagem") window.scrollTo(0, 0);
    else if (modo === "catalogo") {
      window.scrollTo(0, 0);
      tituloCatalogo.current?.focus({ preventScroll: true });
    } else if (destino) document.getElementById(destino)?.scrollIntoView();
    else {
      window.scrollTo(0, 0);
      tituloAbertura.current?.focus({ preventScroll: true });
    }
    if (anterior === "catalogo" && modo === "viagem" && !foco)
      botaoCatalogo.current?.focus({ preventScroll: true });
  }, [modo, destino, foco]);

  useEffect(() => {
    const anterior = focoAnterior.current;
    focoAnterior.current = foco;
    if (foco) return titulo.current?.focus({ preventScroll: true });
    if (!anterior || modo !== "viagem") return;
    // O rótulo só recebe foco quando aparece: no quadro seguinte ou, em tela baixa, depois
    // que a câmera se afasta. Nessa espera o foco fica na lista, se ninguém o levar dali.
    let quadros = 0;
    let pedido = requestAnimationFrame(function tentar() {
      const rotulo = rotulos.current.get(anterior);
      const lista = listaAstros.current;
      if (quadros > 20 && document.activeElement !== lista) return;
      // O valor calculado inclui a lista de tela pequena, que mostra todos os nomes e rola.
      const estilo = rotulo && getComputedStyle(rotulo);
      if (estilo?.visibility === "visible")
        return rotulo?.focus({ preventScroll: estilo.position === "absolute" });
      if (++quadros === 20) lista?.focus({ preventScroll: true });
      if (quadros < 240) pedido = requestAnimationFrame(tentar);
    });
    return () => cancelAnimationFrame(pedido);
  }, [foco, modo]);

  const abrirCatalogo = useCallback(() => {
    antesDoCatalogo.current = foco;
    viajar(ID_CATALOGO);
  }, [foco, viajar]);

  const fecharCatalogo = useCallback(() => {
    const volta = antesDoCatalogo.current;
    antesDoCatalogo.current = null;
    viajar(volta);
  }, [viajar]);

  const fecharLista = useCallback(() => {
    setListaAberta(false);
    botaoLista.current?.focus({ preventScroll: true });
  }, []);

  const avancar = useCallback(
    (passo: number) => {
      const atual = astros.findIndex((item) => item.id === foco);
      const inicio = atual < 0 && passo < 0 ? 0 : atual;
      viajar(astros[(inicio + passo + astros.length) % astros.length].id);
    },
    [astros, foco, viajar],
  );

  useEffect(() => {
    if (modo === "pagina") return;
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (evento.key === "Escape") {
        if (modo === "catalogo") fecharCatalogo();
        else if (fase === "formando") motor.current?.concluirAbertura();
        else if (foco) viajar(null);
        else if (listaAberta) fecharLista();
        else setTecnologia(null);
        return;
      }
      if (modo !== "viagem" || fase !== "mapa" || evento.shiftKey) return;
      if (evento.key === "ArrowRight") avancar(1);
      if (evento.key === "ArrowLeft") avancar(-1);
    }
    // "Início" já é a rota atual: durante a viagem, ele traz de volta ao mapa.
    function aoClicar(evento: MouseEvent) {
      if (evento.button || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      const link = (evento.target as Element).closest?.('.site-header a[href="/"]');
      if (!link) return;
      evento.preventDefault();
      viajar(null);
    }
    window.addEventListener("keydown", aoTeclar);
    window.addEventListener("click", aoClicar, true);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      window.removeEventListener("click", aoClicar, true);
    };
  }, [avancar, fase, fecharCatalogo, fecharLista, foco, listaAberta, modo, viajar]);

  function reverAbertura() {
    gravarDestino(null);
    setDestino(null);
    setTecnologia(null);
    focoAnterior.current = null;
    setFase("abertura");
  }

  const botaoMovimento = (
    <BotaoMovimento
      pausado={pausado}
      aoAlternar={() => {
        pausarMovimento(!pausado);
        setAvisoMovimento(pausado ? "Movimento retomado" : "Movimento pausado");
      }}
    />
  );
  const viagemInerte = modo !== "viagem";

  return (
    <div
      ref={raiz}
      className={estilos.raiz}
      data-universo={modo}
      data-fase={fase}
      data-foco={foco ? "" : undefined}
      data-hidratado={hidratado}
      data-cena={cena}
    >
      {modo === "pagina" ? null : <h1 className="visually-hidden">{nome}</h1>}

      <div ref={cenario} className={estilos.cenario}>
        <div ref={palco} className={estilos.palco} data-pronto={pronta} />
        <div ref={camadaLuas} className={estilos.nomesLuas} aria-hidden="true" />

        <section
          className={estilos.abertura}
          inert={modo !== "pagina"}
          aria-labelledby="universo-titulo"
        >
          <h1 id="universo-titulo" ref={tituloAbertura} tabIndex={-1} aria-label={nome}>
            <span aria-hidden="true">{primeiroNome}</span>
            <span aria-hidden="true">
              {restoDoNome.join(" ")}
              <span ref={ponto} className={estilos.ponto} data-pronto={pronta}>
                .
              </span>
            </span>
          </h1>
          <p>
            <span>{posicionamento}</span>. Tudo o que construí começa neste ponto.
          </p>
          <div className={estilos.partida}>
            <div>
              <button
                type="button"
                className={estilos.principal}
                data-so-script
                aria-busy={partida === "formando"}
                onClick={() => partir("formando")}
              >
                {partida === "formando" ? "Preparando o universo" : "Iniciar a viagem"}
              </button>
              {/* Ocupa o lugar das ações do 3D, para o aviso não deslocar a página. */}
              <p role="status" className={estilos.aviso}>
                {cena === "indisponivel"
                  ? "A cena 3D não abriu neste navegador. Todo o conteúdo segue em texto."
                  : null}
              </p>
            </div>
            <button type="button" data-so-script onClick={() => partir("mapa")}>
              {partida === "mapa" ? "Preparando o mapa" : "Ir direto ao mapa"}
            </button>
            <a href={`#${ID_CATALOGO}`}>Ler em texto</a>
            {botaoMovimento}
          </div>
        </section>

        {fase === "formando" ? (
          <button
            type="button"
            className={estilos.pular}
            onClick={() => motor.current?.concluirAbertura()}
          >
            Pular abertura
          </button>
        ) : null}

        <div className={estilos.mapa}>
          <nav
            ref={listaAstros}
            tabIndex={-1}
            aria-label="Astros"
            className={estilos.rotulos}
            inert={viagemInerte || fase !== "mapa" || !!foco}
          >
            {astros.map((item) => (
              <button
                key={item.id}
                ref={(el) => {
                  if (el) rotulos.current.set(item.id, el);
                  else rotulos.current.delete(item.id);
                }}
                type="button"
                data-tipo={item.tipo}
                onClick={() => viajar(item.id)}
              >
                {item.nome}
                <span>{item.legenda}</span>
              </button>
            ))}
          </nav>

          {modo === "viagem" && fase === "mapa" && !foco ? (
            <section
              ref={barra}
              className={estilos.constelacoes}
              data-aberta={listaAberta}
              aria-labelledby="constelacoes-titulo"
              onBlur={({ currentTarget, relatedTarget }) => {
                // A lista cobre parte do mapa: ao sair dela, os nomes voltam a aparecer.
                if (relatedTarget && !currentTarget.contains(relatedTarget)) setListaAberta(false);
              }}
            >
              <h2 id="constelacoes-titulo">Constelações</h2>
              <p aria-live="polite">
                {selecionada ? descreverConstelacao(selecionada) : "Tecnologias que ligam projetos"}
              </p>
              <button
                ref={botaoLista}
                type="button"
                className={estilos.abrirLista}
                aria-expanded={listaAberta}
                aria-controls="constelacoes-lista"
                onClick={() => setListaAberta(!listaAberta)}
              >
                {constelacoes.length} tecnologias
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </button>
              <div
                id="constelacoes-lista"
                role="group"
                aria-label="Destacar projetos por tecnologia"
              >
                {constelacoes.map((item) => (
                  <button
                    key={item.tecnologia}
                    type="button"
                    aria-pressed={item.tecnologia === tecnologia}
                    onClick={() => {
                      ligarTecnologia(item.tecnologia);
                      // O resultado aparece no mapa, que a lista aberta cobre.
                      if (listaAberta) fecharLista();
                    }}
                  >
                    {item.tecnologia}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {astro ? (
          <aside
            key={astro.id}
            ref={painel}
            className={estilos.painel}
            aria-labelledby="astro-titulo"
          >
            <div className={estilos.leitura}>
              <h2 id="astro-titulo" ref={titulo} tabIndex={-1}>
                {astro.nome}
              </h2>
              <Painel
                astro={astro}
                emailContato={contato?.email ?? null}
                camada={camada}
                estrato={estrato}
                aoMudarCamada={(nova) => {
                  setCamada(nova);
                  setEstrato(nova === "decisoes" ? 0 : -1);
                }}
                aoMudarEstrato={setEstrato}
                aoRealcarLua={(nomeLua) => motor.current?.realcar(nomeLua)}
                aoLigarTecnologia={ligarTecnologia}
                temConstelacao={(nomeTecnologia) =>
                  constelacoes.some((item) => item.tecnologia === nomeTecnologia)
                }
                aoReverAbertura={reverAbertura}
              />
            </div>
            <div className={estilos.rota}>
              <button type="button" onClick={() => viajar(null)}>
                Voltar ao mapa
              </button>
              <button type="button" onClick={() => avancar(1)}>
                Próximo astro
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </button>
            </div>
          </aside>
        ) : null}

        {modo === "viagem" ? (
          <div className={estilos.controles}>
            {botaoMovimento}
            <button ref={botaoCatalogo} type="button" onClick={abrirCatalogo}>
              Ler em texto
            </button>
          </div>
        ) : null}
        <p role="status" className="visually-hidden">
          {avisoMovimento}
        </p>
      </div>

      <div className={estilos.catalogo}>
        <div className={estilos.catalogoTopo}>
          <h2 id={ID_CATALOGO} ref={tituloCatalogo} tabIndex={-1}>
            Catálogo de projetos
          </h2>
          <button
            type="button"
            data-so-script
            onClick={() => (modo === "catalogo" ? fecharCatalogo() : partir("mapa"))}
          >
            {modo === "catalogo"
              ? "Voltar ao 3D"
              : partida === "mapa"
                ? "Preparando o mapa"
                : "Explorar em 3D"}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
