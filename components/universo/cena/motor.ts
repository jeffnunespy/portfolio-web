import * as THREE from "three";
import type { TipoAstro } from "../../../lib/universo";
import { criarComposicao } from "./composicao";
import {
  assar,
  ceder,
  criarCeu,
  criarEstrela,
  criarFio,
  criarLua,
  criarNebulosa,
  criarOrbita,
  criarPlaneta,
  criarPoeira,
  criarRuido,
  criarSonda,
  encherRuido,
  registrar,
  type Planeta,
  type Recursos,
} from "./corpos";
import { FS_ROCHA } from "./shaders";

export type Camada = "problema" | "decisoes" | "interface";

export interface AstroCena {
  id: string;
  tipo: TipoAstro;
  luas: string[];
  /** Quantidade de decisões registradas: vira o número de estratos do manto. */
  decisoes: number;
}

export interface ConstelacaoCena {
  tecnologia: string;
  membros: string[];
}

interface Opcoes {
  tela: HTMLCanvasElement;
  contexto: WebGL2RenderingContext;
  palco: HTMLElement;
  astros: AstroCena[];
  constelacoes: ConstelacaoCena[];
  rotulos: Map<string, HTMLElement>;
  camadaLuas: HTMLElement;
  /** Ponto final do nome: a estrela nasce exatamente sobre ele. */
  ponto: () => HTMLElement | null;
  painel: () => HTMLElement | null;
  /** Altura coberta pelo cabeçalho do site. */
  topo: () => number;
  /** Altura coberta pela barra de constelações, na base do mapa. */
  base: () => number;
  aoSelecionar: (id: string) => void;
  aoTocarLua: (tecnologia: string) => void;
  aoFormar: () => void;
  /** O sistema retirou a GPU da página; quem usa decide se tenta de novo. */
  aoPerderContexto: () => void;
  sinal: AbortSignal;
}

export interface Motor {
  iniciar(imediato: boolean): void;
  concluirAbertura(): void;
  recolher(): void;
  focar(id: string | null): void;
  definirCamada(camada: Camada): void;
  definirEstrato(indice: number): void;
  destacar(tecnologia: string | null): void;
  realcar(id: string | null): void;
  /** Fora de vista: nenhum quadro. */
  pausar(pausado: boolean): void;
  /** O visitante parou o movimento: a cena só muda em resposta a ele. */
  congelar(congelado: boolean): void;
  /** O que cobre a cena mudou de tamanho: refaz a área livre. */
  medir(): void;
  descartar(): void;
}

interface Corpo {
  dados: AstroCena;
  grupo: THREE.Object3D;
  raio: number;
  orbita: number;
  angulo: number;
  alto: number[];
  baixo?: number[];
  altura: number;
  folga: number;
  pos: THREE.Vector3;
  planeta?: Planeta;
  nebulosa?: ReturnType<typeof criarNebulosa>;
  sonda?: Awaited<ReturnType<typeof criarSonda>>;
  trilha?: ReturnType<typeof criarOrbita>;
  luas: Lua[];
  vida: number;
  /** 1 no mapa; encolhe quando outro astro está em primeiro plano. */
  perto: number;
  frente: number;
}

interface Lua {
  nome: string;
  malha: THREE.Mesh;
  uniforms: Record<string, THREE.IUniform>;
  rotulo: HTMLElement;
  distancia: number;
  inclinacao: THREE.Euler;
  fase: number;
  ritmo: number;
}

const FOV = 38;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
/** Abaixo desta altura o cabeçalho ocupa parte sensível da tela e sai da área do astro. */
const BAIXO = 560;
/** Metade da largura e da altura do sistema visto no mapa, com os nomes, em unidades da cena. */
const MEIO_MAPA = {
  paisagem: [43, 21.2],
  baixo: [43, 18.5],
  retrato: [25, 34],
  estreito: [25, 31],
};
/** Custo a partir do qual algum nome cobre outro ou um astro vizinho. */
const CONFLITO = 4000;
/** Lados do astro onde o nome pode ficar, do preferido ao último recurso. */
const LUGARES_NOME = [
  [0, 1],
  [0.5, 1],
  [-0.5, 1],
  [1, 0],
  [-1, 0],
  [1, 0.6],
  [-1, 0.6],
  [1, -0.6],
  [-1, -0.6],
  [0, -1],
  [0.5, -1],
  [-0.5, -1],
];
const rad = Math.PI / 180;
const lim = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rampa = (v: number, a: number, b: number) => {
  const t = lim((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Composição: posições escolhidas para o quadro do mapa. `alto` é [órbita, ângulo]
 * em telas de retrato, onde os astros se distribuem na vertical; `baixo`, em celular
 * deitado, onde as nebulosas formam uma fileira ao fundo para os nomes caberem.
 */
interface Lugar {
  orbita: number;
  angulo: number;
  raio: number;
  alto: number[];
  baixo?: number[];
}
const LUGAR: Record<Exclude<TipoAstro, "estrela">, Lugar[]> = {
  planeta: [
    { orbita: 20.5, angulo: 33, raio: 4.1, alto: [21.5, 43] },
    { orbita: 16, angulo: 152, raio: 4.1, alto: [18, 145] },
    { orbita: 25, angulo: 95, raio: 2.4, alto: [27, 75] },
    { orbita: 17, angulo: 300, raio: 2.2, alto: [19, 280] },
  ],
  nebulosa: [
    { orbita: 33, angulo: 325, raio: 7, alto: [24, 322], baixo: [40, 316] },
    { orbita: 34, angulo: 214, raio: 7.6, alto: [24, 214], baixo: [40, 224] },
    { orbita: 38, angulo: 248, raio: 7, alto: [35, 244], baixo: [32, 251] },
    { orbita: 37, angulo: 290, raio: 6.8, alto: [34, 296], baixo: [32, 289] },
  ],
  sonda: [{ orbita: 25, angulo: 73, raio: 1.15, alto: [25.5, 112], baixo: [28, 80] }],
};

export async function criarMotor(op: Opcoes): Promise<Motor> {
  const { tela } = op;
  op.palco.append(tela);

  const leve = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas: tela, context: op.contexto });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  // O céu cobre tudo; o fundo transparente serve às texturas das nebulosas.
  renderer.setClearColor("#000", 0);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 4000);
  const tempo = { value: 0 };
  const px = { value: 1 };
  const descartaveis: Recursos["descartaveis"] = [];

  let vivo = true;
  const encerrar: (() => void)[] = [];
  const soltarGpu = () => {
    vivo = false;
    for (const fim of encerrar) fim();
    for (const r of descartaveis) r.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    op.camadaLuas.replaceChildren();
    tela.remove();
  };
  tela.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (vivo) op.aoPerderContexto();
  });
  try {
    return await montar();
  } catch (erro) {
    if (vivo) soltarGpu();
    throw erro;
  }

  async function montar(): Promise<Motor> {
    const DENSIDADE_MAXIMA = Math.min(devicePixelRatio || 1, leve ? 1.75 : 2);
    const DENSIDADE_MINIMA = Math.min(DENSIDADE_MAXIMA, 0.8);
    let densidade = DENSIDADE_MAXIMA;
    let medida = "";
    /** Redimensionar a tela espera a GPU: só quando muda, e antes de haver shaders na fila. */
    function ajustarTela(w: number, h: number) {
      const nova = `${w}x${h}@${densidade}`;
      if (nova === medida) return;
      medida = nova;
      renderer.setDrawingBufferSize(w, h, densidade);
    }
    ajustarTela(op.palco.clientWidth || 1, op.palco.clientHeight || 1);
    await ceder();
    op.sinal.throwIfAborted();

    const ruido = criarRuido(64);
    descartaveis.push(ruido);
    let liberarDesenho = () => {};
    const saida = new Promise<never>((_, sair) =>
      op.sinal.addEventListener("abort", () => sair(op.sinal.reason), { once: true }),
    );
    saida.catch(() => {});
    const recursos: Recursos = {
      renderer,
      tempo,
      px,
      ruido,
      leve,
      sinal: op.sinal,
      saida,
      descartaveis,
      compilacoes: [],
      compilado: new Promise((ok) => (liberarDesenho = ok)),
      fornadas: [],
    };
    const composicao = criarComposicao(renderer, cena, camera, leve ? 2 : 4);
    encerrar.push(() => composicao.dispose());

    /* ------------------------------------------------------ Montagem */
    registrar(recursos.fornadas, encherRuido(ruido, op.sinal));
    // O reflexo da sonda compila sem espera assíncrona: vem antes de ocupar a fila.
    const sondas = new Map<string, Awaited<ReturnType<typeof criarSonda>>>();
    for (const { id, tipo } of op.astros)
      if (tipo === "sonda") sondas.set(id, await criarSonda(recursos, cena));
    await ceder();
    op.sinal.throwIfAborted();
    const ceu = criarCeu(recursos);
    await ceder();
    op.sinal.throwIfAborted();
    const poeira = criarPoeira(recursos);
    const estrela = criarEstrela(recursos);
    cena.add(ceu.grupo, poeira.pontos, estrela.grupo);
    const rocha = assar(recursos, FS_ROCHA, 512);
    const RAIO_ESTRELA = 3.7;

    const contagem = { planeta: 0, nebulosa: 0, sonda: 0 };
    function criarCorpo(dados: AstroCena): Corpo {
      if (dados.tipo === "estrela")
        return {
          dados,
          grupo: estrela.grupo,
          raio: RAIO_ESTRELA,
          orbita: 0,
          angulo: 0,
          alto: [0, 0],
          altura: 0,
          folga: 2.1,
          pos: new THREE.Vector3(),
          luas: [],
          vida: 1,
          perto: 1,
          frente: 0,
        };
      const i = contagem[dados.tipo]++;
      const lista = LUGAR[dados.tipo];
      const lugar = lista[i % lista.length];
      // Mais projetos que lugares: a composição se repete em órbitas maiores.
      const volta = Math.floor(i / lista.length);
      const repetir = ([orbita, angulo]: number[]) => [orbita + volta * 6, angulo + volta * 40];
      const base = {
        dados,
        raio: lugar.raio,
        orbita: lugar.orbita + volta * 6,
        alto: repetir(lugar.alto),
        baixo: lugar.baixo && repetir(lugar.baixo),
        angulo: (lugar.angulo + volta * 40) * rad,
        altura: 0,
        pos: new THREE.Vector3(),
        luas: [] as Lua[],
        vida: 1,
        perto: 1,
        frente: 0,
        // Projeto futuro ainda não tem órbita: flutua fora do sistema.
        trilha: dados.tipo === "nebulosa" ? undefined : criarOrbita(cena),
      };
      if (dados.tipo === "planeta") {
        const planeta = criarPlaneta(recursos, i, dados.decisoes);
        const anel = planeta.grupo.getObjectByName("anel");
        if (anel)
          anel.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 0, 1),
            anel.userData.eixo as THREE.Vector3,
          );
        cena.add(planeta.grupo);
        const luas = dados.luas.map((nome, k): Lua => {
          const { malha, uniforms } = criarLua(recursos, rocha, k + i);
          cena.add(malha);
          const rotulo = document.createElement("span");
          rotulo.textContent = nome;
          op.camadaLuas.append(rotulo);
          return {
            nome,
            malha,
            uniforms,
            rotulo,
            distancia: (planeta.temAnel ? 2.05 : 1.55) + k * 0.2,
            inclinacao: new THREE.Euler(0.22 + k * 0.13, 0, (k % 2 ? -1 : 1) * 0.14),
            fase: (k / dados.luas.length) * Math.PI * 2 + 0.7,
            ritmo: 0.1 / Math.pow(1 + k * 0.2, 1.5),
          };
        });
        return {
          ...base,
          planeta,
          luas,
          grupo: planeta.grupo,
          folga: planeta.temAnel ? 2.0 : 1.72,
        };
      }
      if (dados.tipo === "nebulosa") {
        const nebulosa = criarNebulosa(recursos, i);
        cena.add(nebulosa.grupo);
        return {
          ...base,
          nebulosa,
          grupo: nebulosa.grupo,
          folga: 0.86,
          altura: [5, 1.4, 4.6, 2.4][i % 4],
        };
      }
      const sonda = sondas.get(dados.id)!;
      cena.add(sonda.grupo);
      return { ...base, sonda, grupo: sonda.grupo, folga: 2.7, altura: 0.8 };
    }
    const corpos: Corpo[] = [];
    for (const dados of op.astros) {
      corpos.push(criarCorpo(dados));
      await ceder();
      op.sinal.throwIfAborted();
    }
    const porId = new Map(corpos.map((c) => [c.dados.id, c]));

    /* ------------------------------------------------- Constelações */
    interface Fio {
      a: Corpo;
      b: Corpo;
      tecnologias: Set<string>;
      fio: ReturnType<typeof criarFio>;
      forca: number;
    }
    const fios = new Map<string, Fio>();
    for (const { tecnologia, membros } of op.constelacoes) {
      // Uma cadeia pela ordem angular lê como constelação; o grafo completo vira ruído.
      const ordem = membros
        .map((id) => porId.get(id))
        .filter((c): c is Corpo => !!c)
        .sort((a, b) => a.angulo - b.angulo);
      for (let i = 0; i < ordem.length - 1; i++) {
        const chave = `${ordem[i].dados.id}|${ordem[i + 1].dados.id}`;
        const existente = fios.get(chave);
        if (existente) existente.tecnologias.add(tecnologia);
        else {
          const fio = criarFio(cena, tempo);
          const planejado = [ordem[i], ordem[i + 1]].some((c) => c.dados.tipo === "nebulosa");
          fio.uniforms.tracejada.value = planejado ? 1 : 0;
          fios.set(chave, {
            a: ordem[i],
            b: ordem[i + 1],
            tecnologias: new Set([tecnologia]),
            fio,
            forca: 0,
          });
        }
      }
    }

    /* -------------------------------------------------------- Estado */
    let foco: Corpo | null = null;
    let camada: Camada = "problema";
    let realce: string | null = null;
    let tecnologia: string | null = null;
    let avancoFio = 1;
    let comecou = false;
    let formado = false;
    let criacao = 0;
    const preferencia = matchMedia("(prefers-reduced-motion: reduce)");
    let congelado = false;
    let calmo = preferencia.matches;
    let pausado = false;
    let orbital = 0;
    let largura = 0;
    let altura = 0;
    let retrato = false;
    let topo = 0;
    let base = 0;
    /** Leitura ao lado do astro, e não abaixo dele. Quem decide é a folha de estilos. */
    let lado = false;

    type Eixo = "x" | "y" | "z" | "d" | "a" | "e" | "ox" | "oy";
    const EIXOS: Eixo[] = ["x", "y", "z", "d", "a", "e", "ox", "oy"];
    const zero = (): Record<Eixo, number> => ({ x: 0, y: 0, z: 0, d: 6, a: 0, e: 0, ox: 0, oy: 0 });
    const meta = zero();
    const guia = zero();
    const cam = zero();
    const vGuia = { ...zero(), d: 0 };
    const vCam = { ...zero(), d: 0 };
    /** Contribuição da mão: some sozinha a cada nova viagem. */
    const mao = { a: 0, e: 0, z: 0 };

    const areaLivre = () => Math.max(altura - topo - base, 1);
    /** Em celular deitado as órbitas se alargam: sobra largura e falta altura para os nomes. */
    let abre = 1;
    const abrir = () => {
      abre = retrato ? 1 : lim(largura / areaLivre() / 2.3, 1, 1.5);
    };

    function posicionar(c: Corpo, expansao: number) {
      if (!c.orbita) return;
      const [fx, fz] = retrato ? [0.76, 1.3] : [1.3 * abre, 0.92];
      const proprio = retrato ? c.alto : altura < BAIXO ? c.baixo : undefined;
      const orbita = proprio ? proprio[0] : c.orbita;
      const angulo = proprio ? proprio[1] * rad : c.angulo;
      const passo = c.trilha ? orbital * 0.0018 * Math.pow(18 / orbita, 1.5) : 0;
      const a = angulo - passo + (1 - expansao) * 2.6;
      const r = orbita * expansao;
      c.pos.set(Math.cos(a) * r * fx, c.altura * expansao, Math.sin(a) * r * fz);
      if (retrato) c.pos.y = 0;
      if (c.trilha) {
        c.trilha.linha.scale.set(r * fx, 1, r * fz);
        c.trilha.linha.position.y = 0;
        c.trilha.uniforms.angulo.value = a;
      }
    }
    /** Em retrato o sistema inteiro fica mais longe; os corpos crescem para compensar. */
    const escalaDe = (c: Corpo) => (!retrato ? 1 : c.nebulosa ? 0.86 : c.orbita ? 1.24 : 1.15);

    function enquadrar() {
      const aspecto = largura / altura;
      if (!comecou) {
        const alvo = op.ponto()?.getBoundingClientRect();
        // A abertura rola com a página: o ponto é medido em relação ao palco.
        const base = op.palco.getBoundingClientRect();
        const r = alvo ? Math.max(alvo.width * 0.32, 4) : 7;
        Object.assign(meta, {
          x: 0,
          y: 0,
          z: 0,
          d: Math.log((RAIO_ESTRELA * altura) / (2 * TAN * r)),
          a: -0.5,
          e: 0.1,
          ox: alvo ? largura / 2 - (alvo.left - base.left + alvo.width / 2) : 0,
          oy: alvo ? altura / 2 - (alvo.top - base.top + alvo.height / 2) : 0,
        });
        return;
      }
      if (!foco) {
        // O sistema cabe entre o cabeçalho e a barra, e não na tela inteira.
        const livre = areaLivre() / altura;
        const [meiaL, meiaA] = retrato
          ? largura < 360
            ? MEIO_MAPA.estreito
            : MEIO_MAPA.retrato
          : altura < BAIXO
            ? MEIO_MAPA.baixo
            : MEIO_MAPA.paisagem;
        Object.assign(meta, {
          x: 0,
          y: 0,
          z: 0,
          d: Math.log(Math.max((meiaL * abre) / (TAN * aspecto), meiaA / (TAN * livre))),
          // Sem o arraste, que é somado depois: senão, medir de novo daria uma volta inteira.
          a: Math.round((cam.a - mao.a) / (Math.PI * 2)) * Math.PI * 2,
          e: retrato ? 1.02 : 0.42,
          ox: 0,
          oy: (base - topo) / 2 + altura * livre * (retrato ? 0.05 : 0.04),
        });
        return;
      }
      const painel = op.painel()?.getBoundingClientRect();
      lado = !!painel && painel.left > 0;
      const livreL = painel && lado ? painel.left : largura;
      const acima = lado && altura > BAIXO ? 0 : topo;
      // Sem espaço algum acima da leitura, a distância precisa continuar finita.
      const livreA = Math.max((painel && !lado ? painel.top : altura) - acima, 1);
      const { x, y, z } = foco.pos;
      const raio = foco.raio * escalaDe(foco);
      const desvio =
        foco.dados.tipo === "planeta" ? 0.98 : foco.dados.tipo === "sonda" ? 0.75 : 0.5;
      const perto =
        foco.dados.tipo !== "planeta"
          ? 1
          : camada === "problema"
            ? 0.84
            : camada === "decisoes"
              ? 0.9
              : 1;
      const azimute = foco.orbita ? Math.atan2(-x, -z) + desvio : cam.a;
      Object.assign(meta, {
        x,
        y,
        z,
        d: Math.log(
          (raio * foco.folga * perto) / (TAN * Math.min(1, livreL / altura, livreA / altura)),
        ),
        a: cam.a + Math.atan2(Math.sin(azimute - cam.a), Math.cos(azimute - cam.a)),
        e: foco.dados.tipo === "planeta" ? 0.2 : 0.26,
        ox: (largura - livreL) / 2,
        oy: (altura - livreA) / 2 - acima,
      });
      foco.frente = meta.a - 0.3;
    }

    function saltar() {
      for (const k of EIXOS) {
        guia[k] = cam[k] = meta[k];
        vGuia[k] = vCam[k] = 0;
      }
    }
    /** Sem deslocamento: a troca de cena vira um esmaecimento curto. */
    function esmaecer() {
      tela.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: "ease-out" });
    }
    function viajar() {
      mao.a = mao.e = mao.z = 0;
      enquadrar();
      if (calmo) {
        saltar();
        esmaecer();
      }
    }

    function medir() {
      const w = op.palco.clientWidth;
      const h = op.palco.clientHeight;
      if (!w || !h) return;
      const cobertura = [topo, base];
      topo = op.topo();
      base = op.base();
      if (w === largura && h === altura) {
        if (!comecou || foco || (cobertura[0] === topo && cobertura[1] === base)) return;
        abrir();
        enquadrar();
        if (calmo) saltar();
        return;
      }
      const primeira = !largura;
      largura = w;
      altura = h;
      // Redimensionar limpa a tela: o próximo quadro não pode ser pulado.
      anterior = 0;
      const arranjo = [retrato, lado];
      retrato = w / h < 0.82;
      abrir();
      lugares.clear();
      aplicarDensidade();
      camera.aspect = w / h;
      for (const c of corpos) posicionar(c, comecou ? 1 : 0);
      enquadrar();
      // Ao girar o aparelho, a câmera anterior não serve de partida: o astro sairia do quadro.
      const girou = formado && (arranjo[0] !== retrato || arranjo[1] !== lado);
      if (primeira || !comecou || girou) saltar();
    }
    function aplicarDensidade() {
      ajustarTela(largura, altura);
      composicao.redimensionar(tela.width, tela.height);
      px.value = densidade;
    }

    /* ---------------------------------------------- Mouse e toque */
    const dedos = new Map<number, [number, number]>();
    const raio = new THREE.Raycaster();
    const v = new THREE.Vector3();
    const v2 = new THREE.Vector3();
    let andou = 0;
    let pinca = 0;

    function sob(e: PointerEvent): { id?: string; lua?: string } {
      if (!formado) return {};
      const r = tela.getBoundingClientRect();
      raio.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - ((e.clientY - r.top) / r.height) * 2,
        ),
        camera,
      );
      let melhor: { t: number; id?: string; lua?: string } = { t: Infinity };
      const testar = (centro: THREE.Vector3, tamanho: number, o: { id?: string; lua?: string }) => {
        const t = raio.ray.direction.dot(v.copy(centro).sub(raio.ray.origin));
        // Folga mínima em pixels: astros distantes continuam fáceis de tocar.
        const minimo = (t * TAN * 2 * 16) / altura;
        if (t > 0 && t < melhor.t && raio.ray.distanceToPoint(centro) < Math.max(tamanho, minimo))
          melhor = { t, ...o };
      };
      for (const c of corpos)
        if (c.vida > 0.5)
          testar(c.pos, c.raio * escalaDe(c) * (c.nebulosa ? 0.5 : c.sonda ? 1.6 : 1.05), {
            id: c.dados.id,
          });
      for (const l of foco?.luas ?? [])
        testar(l.malha.position, l.malha.scale.x * 1.4, { lua: l.nome });
      // Os nomes não recebem o ponteiro: o mapa os lê aqui, e o arraste funciona em qualquer lugar.
      // Planetas, estrela e sonda vêm antes; o gás das nebulosas cede a vez aos nomes.
      const solido = melhor.id && !porId.get(melhor.id)?.nebulosa;
      if (!foco && !solido)
        for (const [id, el] of op.rotulos) {
          if (el.style.visibility !== "visible") continue;
          const q = el.getBoundingClientRect();
          if (
            e.clientX > q.left &&
            e.clientX < q.right &&
            e.clientY > q.top &&
            e.clientY < q.bottom
          )
            return { id };
        }
      return melhor;
    }

    const aoDescer = (e: PointerEvent) => {
      if (!comecou) return;
      acordar();
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (dedos.size === 1) andou = 0;
      pinca = 0;
      tela.setPointerCapture(e.pointerId);
    };
    const aoMover = (e: PointerEvent) => {
      if (!comecou) return;
      acordar();
      const p = dedos.get(e.pointerId);
      if (!p) {
        if (e.pointerType === "mouse") {
          const alvo = sob(e);
          realce = alvo.id ?? alvo.lua ?? null;
          tela.style.cursor =
            (alvo.id && alvo.id !== foco?.dados.id) || alvo.lua ? "pointer" : formado ? "grab" : "";
        }
        return;
      }
      const dx = e.clientX - p[0];
      const dy = e.clientY - p[1];
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      if (!formado) return;
      if (dedos.size === 2) {
        const [a, b] = [...dedos.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinca) mao.z = lim(mao.z + Math.log(pinca / d), -0.75, 0.6);
        pinca = d;
        andou = 99;
        return;
      }
      andou += Math.abs(dx) + Math.abs(dy);
      tela.style.cursor = "grabbing";
      mao.a -= dx * 0.0052;
      mao.e = lim(mao.e + dy * 0.0042, -0.55 - meta.e, 1.42 - meta.e);
    };
    const aoSoltar = (e: PointerEvent) => {
      const tinha = dedos.delete(e.pointerId);
      tela.style.cursor = formado ? "grab" : "";
      if (!tinha || e.type !== "pointerup" || andou > 8) return;
      if (comecou && !formado) return concluirAbertura();
      const alvo = sob(e);
      if (alvo.lua) op.aoTocarLua(alvo.lua);
      else if (alvo.id && alvo.id !== foco?.dados.id) op.aoSelecionar(alvo.id);
    };
    const aoRolar = (e: WheelEvent) => {
      // Antes do mapa a roda rola a página; com Ctrl, o zoom é do navegador.
      if (!comecou || e.ctrlKey) return;
      e.preventDefault();
      acordar();
      if (formado) mao.z = lim(mao.z + e.deltaY * (e.deltaMode ? 0.03 : 0.0011), -0.75, 0.6);
    };
    tela.addEventListener("pointerdown", aoDescer);
    tela.addEventListener("pointermove", aoMover);
    tela.addEventListener("pointerup", aoSoltar);
    tela.addEventListener("pointercancel", aoSoltar);
    tela.addEventListener("wheel", aoRolar, { passive: false });

    /* ------------------------------------------------------ Rótulos */
    function projetar(p: THREE.Vector3) {
      v2.copy(p).project(camera);
      return {
        x: ((v2.x + 1) / 2) * largura,
        y: ((1 - v2.y) / 2) * altura,
        atras: v2.z > 1,
        escala: altura / (2 * TAN * camera.position.distanceTo(p)),
      };
    }
    let medidas = new WeakMap<HTMLElement, { w: number; h: number }>();
    function tamanho(el: HTMLElement) {
      const antes = medidas.get(el);
      if (antes) return antes;
      const m = { w: el.offsetWidth, h: el.offsetHeight };
      if (m.w) medidas.set(el, m);
      return m;
    }

    interface Caixa {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    const sobra = (a: Caixa, b: Caixa) =>
      Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
      Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    /** Último lugar de cada nome: trocar de lado sem ganho faria o nome piscar. */
    const lugares = new Map<Corpo, number>();

    /**
     * Todo astro à vista tem o nome à vista. Cada nome procura lugar em volta do seu
     * astro, sempre entre o cabeçalho e a barra: primeiro sem cobrir outro nome, depois
     * sem cobrir outro astro e, por fim, o mais perto do lugar natural, que é embaixo.
     */
    function rotular() {
      const mostrar = formado && !foco;
      // Projetos têm prioridade quando dois nomes disputam o mesmo lugar.
      const peso = { estrela: 1, planeta: 0, sonda: 2, nebulosa: 3 };
      const vistos = [...corpos]
        .sort((a, b) => peso[a.dados.tipo] - peso[b.dados.tipo] || a.pos.z - b.pos.z)
        .flatMap((c) => {
          const el = op.rotulos.get(c.dados.id);
          if (!el) return [];
          const p = projetar(c.pos);
          const r = c.raio * escalaDe(c) * p.escala;
          const fora =
            !mostrar ||
            p.atras ||
            p.x < -r ||
            p.x > largura + r ||
            p.y < topo - r ||
            p.y > altura - base + r;
          if (fora) {
            el.style.visibility = "hidden";
            lugares.delete(c);
            return [];
          }
          return [{ c, el, p, r }];
        });
      const discos = vistos
        .filter(({ c }) => !c.nebulosa)
        .map(({ c, p, r }) => {
          // O anel claro também tira contraste do nome vizinho.
          const largo = r * (c.planeta?.temAnel ? 1.6 : 1);
          return { c, x: p.x - largo, y: p.y - r, w: 2 * largo, h: 2 * r };
        });

      const candidatos = new Map(
        vistos.map(({ c, el, p, r }) => {
          const { w, h } = tamanho(el);
          // O nome da nebulosa pode entrar no gás; o dos demais fica fora do corpo.
          const [rx, ry] = c.nebulosa
            ? [r * 0.45, r * (altura < BAIXO ? 0.05 : 0.4)]
            : c.sonda
              ? [r * 1.7, r * 1.5]
              : [r * 1.15, r * (c.planeta?.temAnel ? 1.24 : 1.06)];
          const opcoes = LUGARES_NOME.map(([dx, dy], lugar) => {
            const natural = p.y - h / 2 + dy * (ry + h / 2 + 4);
            const x = lim(p.x - w / 2 + dx * (rx + w / 2 + 2), 4, largura - w - 4);
            const caixa = { x, y: lim(natural, topo, altura - base - h), w, h };
            let custo = lugar * 60 - (lugares.get(c) === lugar ? 200 : 0);
            for (const o of discos) custo += sobra(caixa, o) * (o.c === c ? 1 : 8);
            // Empurrado pela borda, o nome se afasta do astro que identifica.
            custo += Math.abs(caixa.y - natural) * 12;
            return { caixa, custo };
          });
          return [c, opcoes] as const;
        }),
      );

      /** Cada nome escolhe o melhor lugar diante dos outros, até ninguém querer mudar. */
      function distribuir(ordem: Corpo[], partida: Map<Corpo, number>) {
        const lugar = new Map(partida);
        let total = Infinity;
        for (let volta = 0; volta < 6; volta++) {
          let soma = 0;
          for (const c of ordem) {
            let menor = Infinity;
            let escolhido = 0;
            for (const [i, { caixa, custo }] of candidatos.get(c)!.entries()) {
              let com = custo;
              for (const [outro, k] of lugar)
                if (outro !== c && com < menor)
                  com += sobra(caixa, candidatos.get(outro)![k].caixa) * 40;
              if (com < menor) [menor, escolhido] = [com, i];
            }
            lugar.set(c, escolhido);
            soma += menor;
          }
          if (soma >= total) break;
          total = soma;
        }
        return { lugar, total };
      }
      const ordem = vistos.map(({ c }) => c);
      for (const c of lugares.keys()) if (!candidatos.has(c)) lugares.delete(c);
      let melhor = distribuir(ordem, lugares);
      // Só quando sobra conflito vale procurar outra saída, e só por ganho claro: sem piscar.
      if (melhor.total > CONFLITO) {
        const porX = [...ordem].sort((a, b) => a.pos.x - b.pos.x);
        const porZ = [...ordem].sort((a, b) => a.pos.z - b.pos.z);
        for (const outra of [ordem, porX, porZ])
          for (const sentido of [outra, [...outra].reverse()]) {
            const tentativa = distribuir(sentido, new Map());
            if (tentativa.total < melhor.total * 0.8) melhor = tentativa;
          }
      }
      for (const { c, el } of vistos) {
        const lugar = melhor.lugar.get(c)!;
        const { x, y } = candidatos.get(c)![lugar].caixa;
        lugares.set(c, lugar);
        el.style.visibility = "visible";
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        el.dataset.apagado = String(c.vida < 0.6);
        el.dataset.realce = String(realce === c.dados.id);
      }
    }

    /* ------------------------------------------------------- Quadro */
    let anterior = 0;
    /** Duração média recente do quadro, e há quantos segundos ela está ruim ou folgada. */
    let media = 1 / 60;
    let lento = 0;
    let folgado = 0;
    let espera = 4;
    let subiu = false;
    let pedido = 0;
    let recuo = 0;

    function mola(
      x: Record<Eixo, number>,
      vel: Record<Eixo, number>,
      alvo: Record<Eixo, number>,
      w: number,
      dt: number,
    ) {
      for (const k of EIXOS) {
        vel[k] += (w * w * (alvo[k] - x[k]) - 2 * w * vel[k]) * dt;
        x[k] += vel[k] * dt;
      }
    }

    /*
     * O laço só existe enquanto há o que mostrar. Com movimento reduzido, cada
     * mudança desenha poucos quadros e para; fora de vista, não há quadro algum.
     */
    const QUADROS_CALMOS = 4;
    let restantes = 0;
    /** Um quadro antes do fim do preparo travaria a página à espera dos shaders. */
    let preparada = false;
    function acordar() {
      restantes = QUADROS_CALMOS;
      if (!vivo || !preparada || pausado || document.hidden || pedido) return;
      anterior = 0;
      pedido = requestAnimationFrame(quadro);
    }
    function dormir() {
      cancelAnimationFrame(pedido);
      pedido = 0;
    }

    /**
     * Aparelho lento perde nitidez antes de perder fluidez, e a recupera quando
     * sobra folga. A subida é uma tentativa: se falhar, a próxima demora o dobro.
     */
    function ajustarDensidade(real: number) {
      // Um engasgo isolado pesa pouco: só lentidão que persiste reduz a nitidez.
      const amostra = Math.min(real, 0.05);
      media += (amostra - media) * (amostra / 0.5);
      lento = media > 0.0205 ? lento + real : 0;
      folgado = media < 0.0175 ? folgado + real : 0;
      // A subida deu certo: um tropeço posterior não conta como tentativa falha.
      if (subiu && folgado > 30) {
        subiu = false;
        espera = 4;
      }
      if (lento > 0.8 && densidade > DENSIDADE_MINIMA) {
        if (subiu) espera = Math.min(espera * 2, 120);
        densidade = Math.max(DENSIDADE_MINIMA, densidade * 0.82);
        subiu = false;
      } else if (folgado > espera && densidade < DENSIDADE_MAXIMA) {
        densidade = Math.min(DENSIDADE_MAXIMA, densidade / 0.82);
        subiu = true;
      } else return;
      media = 1 / 60;
      lento = folgado = 0;
      aplicarDensidade();
    }

    /**
     * O volume das nebulosas é o desenho mais caro da cena: no máximo um por
     * quadro, o mais defasado, e só quando a diferença apareceria na tela.
     */
    function atualizarNebulosas() {
      let pior: Corpo | undefined;
      let maior = 1;
      for (const c of corpos) {
        if (!c.nebulosa || !c.grupo.visible) continue;
        const atraso = c.nebulosa.defasagem(camera) / 0.002 + c.nebulosa.idade() / 0.4;
        if (calmo) {
          if (atraso > 0) c.nebulosa.capturar(camera, tela.height);
        } else if (atraso > maior) {
          maior = atraso;
          pior = c;
        }
      }
      pior?.nebulosa?.capturar(camera, tela.height);
    }

    function quadro(ms: number) {
      pedido = 0;
      if (!vivo || !largura) return;
      if (!calmo || --restantes > 0) pedido = requestAnimationFrame(quadro);
      // Na abertura só as estrelas cintilam: metade dos quadros basta.
      if (!comecou && !calmo && anterior && ms - anterior < 30) return;
      const real = anterior ? Math.min((ms - anterior) / 1000, 0.25) : 0.016;
      const dt = Math.min(real, 0.05);
      anterior = ms;
      if (!calmo) tempo.value += dt;
      const t = tempo.value;

      if (comecou) ajustarDensidade(real);

      if (comecou && criacao < 1) criacao = calmo ? 1 : Math.min(1, criacao + dt / 5.4);
      if (comecou && !formado && criacao >= 1) {
        formado = true;
        tela.style.cursor = "grab";
        op.aoFormar();
      }
      const n = criacao;
      const expansao = 1 - Math.pow(1 - rampa(n, 0.12, 1), 2.4);
      if (formado && !foco && !calmo) orbital += dt;
      // Com o tempo parado a deriva não muda: pausar não desloca a câmera.
      const deriva = formado && !foco ? Math.sin(t * 0.07) * 0.07 : 0;

      for (const c of corpos) posicionar(c, expansao);

      /* Câmera em duas molas encadeadas: parte devagar, chega devagar. */
      if (!calmo) {
        const alvo = { ...meta };
        alvo.a += mao.a + deriva;
        alvo.e += mao.e;
        alvo.d += mao.z;
        const longe = Math.hypot(alvo.x - guia.x, alvo.z - guia.z);
        alvo.d += Math.min(longe * 0.014, 0.42);
        alvo.e += Math.min(longe * 0.007, 0.2);
        const w = formado ? 3.5 : comecou ? 1.75 : 6;
        const passos = Math.max(1, Math.ceil(dt / 0.012));
        for (let i = 0; i < passos; i++) {
          mola(guia, vGuia, alvo, w, dt / passos);
          mola(cam, vCam, guia, w * 1.35, dt / passos);
        }
      } else {
        for (const k of EIXOS) cam[k] = guia[k] = meta[k];
        cam.a += mao.a + deriva;
        cam.e += mao.e;
        cam.d += mao.z;
      }
      const d = Math.exp(cam.d);
      camera.position.set(
        cam.x + d * Math.sin(cam.a) * Math.cos(cam.e),
        cam.y + d * Math.sin(cam.e),
        cam.z + d * Math.cos(cam.a) * Math.cos(cam.e),
      );
      // Nenhuma rota atravessa a estrela.
      const folga = RAIO_ESTRELA * (retrato ? 1.2 : 1) * 1.9;
      if (camera.position.length() < folga && comecou) camera.position.setLength(folga);
      camera.lookAt(cam.x, cam.y, cam.z);
      camera.setViewOffset(largura, altura, cam.ox, cam.oy, largura, altura);
      camera.updateMatrixWorld();
      ceu.grupo.position.copy(camera.position);
      ceu.vida.value = 0.2 + 0.8 * rampa(n, 0.1, 0.75);
      poeira.vida.value = rampa(n, 0.45, 1);

      const passo = calmo ? 1 : 1 - Math.exp(-dt * 4.5);
      recuo += ((foco ? 1 : 0) - recuo) * passo;
      composicao.forca.value =
        0.34 - 0.14 * recuo + 0.5 * rampa(n, 0.02, 0.18) * (1 - rampa(n, 0.2, 0.7));

      for (const c of corpos) {
        const focado = foco === c;
        const membro =
          !tecnologia ||
          c.dados.tipo === "estrela" ||
          op.constelacoes.some(
            (k) => k.tecnologia === tecnologia && k.membros.includes(c.dados.id),
          );
        const querVida = foco ? (focado ? 1 : c.nebulosa ? 0 : 1) : membro ? 1 : 0.2;
        c.vida += (querVida - c.vida) * passo;
        c.perto += ((foco && !focado && c.orbita ? 0.2 : 1) - c.perto) * passo;
        c.grupo.position.copy(c.pos);
        const nasce = c.orbita ? rampa(n, 0.22, 0.9) : 1;
        const escala = c.raio * (comecou ? 1 + (escalaDe(c) - 1) * nasce : 1) * nasce * c.perto;
        c.grupo.scale.setScalar(Math.max(escala, 0.0001));
        c.grupo.visible = nasce > 0.002 && !(c.nebulosa && c.vida < 0.01);
        if (c.trilha)
          c.trilha.uniforms.vida.value =
            rampa(n, 0.62, 1) * (1 - recuo * 0.93) * (0.35 + 0.65 * c.vida);

        if (!c.orbita) {
          estrela.tam.value = escala * 4.6;
          estrela.vida.value = comecou ? 0.72 + 0.28 * rampa(n, 0, 0.3) : 0.72;
          // Vista de fora do foco, a coroa não deve lavar o planeta em primeiro plano.
          const intensidade = foco && !focado ? 0.8 : 1;
          estrela.vida.value *= 1 - (1 - intensidade) * recuo;
        }

        if (c.nebulosa) {
          // De longe, metade das amostras basta; de perto, todas.
          c.nebulosa.passos.value = focado && !leve ? 40 : leve ? 20 : 24;
          // No mapa, o que está planejado recua para o que já existe aparecer primeiro.
          const recua = 1 - recuo;
          c.nebulosa.vida.value = c.vida * rampa(n, 0.45, 1) * (1 - 0.38 * recua);
          c.nebulosa.cinza.value = 0.4 * recua;
          c.nebulosa.abre.value +=
            ((focado ? 1 : 0) - c.nebulosa.abre.value) * (calmo ? 1 : passo * 0.4);
        }

        if (c.sonda) {
          c.sonda.corpo.rotation.set(-0.3, 0.7 + t * 0.045, 0.36);
          const pulso = calmo ? 0.5 : Math.pow(Math.max(0, Math.sin(t * 1.5)), 10);
          c.sonda.sinal.color.set("#ff9a6b").multiplyScalar(0.7 + pulso * 7);
          c.sonda.farol.scale.setScalar(1 + pulso * 0.5);
          c.grupo.visible = nasce > 0.002;
        }

        if (c.planeta) {
          const p = c.planeta;
          p.uniforms.centro.value.copy(c.pos);
          p.uniforms.raio.value = escala;
          p.uniforms.giro.value = t * 0.0042 + 0.1;
          p.uniforms.vida.value = Math.max(c.vida, 0.12);
          p.uniforms.cheia.value = 0.28 * (1 - recuo) * rampa(n, 0.45, 1);
          const chegou = focado && Math.hypot(cam.x - c.pos.x, cam.z - c.pos.z) < c.raio * 2.2;
          const aberto = chegou && camada !== "interface";
          const lento = calmo ? 1 : 1 - Math.exp(-dt * (aberto ? 1.9 : 3.4));
          const ir = (u: THREE.IUniform<number>, alvo: number) => {
            u.value += (alvo - u.value) * lento;
            if (Math.abs(u.value) < 0.002 && alvo === 0) u.value = 0;
          };
          ir(p.corteCrosta, aberto ? (camada === "problema" ? 60 : 66) * rad : 0);
          ir(p.corteManto, aberto ? (camada === "problema" ? 52 : 44) * rad : 0);
          ir(p.focoManto, aberto && camada === "decisoes" ? 1 : 0);
          ir(p.focoNucleo, aberto && camada === "problema" ? 1 : 0);
          const mostrar = p.corteCrosta.value > 0;
          for (const o of p.interior) o.visible = mostrar;
          for (const [faces, corte] of [
            [p.facesCrosta, p.corteCrosta.value],
            [p.facesManto, p.corteManto.value],
          ] as const)
            for (const f of faces) f.rotation.y = f.userData.lado * corte - Math.PI / 2;
          if (focado) p.grupo.rotation.y = c.frente;
        }

        for (const [k, l] of c.luas.entries()) {
          const a = l.fase + t * l.ritmo;
          const r = l.distancia * escala;
          l.malha.position
            .set(Math.cos(a) * r, 0, Math.sin(a) * r)
            .applyEuler(l.inclinacao)
            .add(c.pos);
          l.malha.scale.setScalar(Math.max(escala * (0.062 + (k % 3) * 0.011), 0.0001));
          l.malha.visible = nasce > 0.01;
          l.uniforms.vida.value = Math.max(c.vida, 0.15);
          const querRealce = realce === l.nome || tecnologia === l.nome ? 1 : 0;
          l.uniforms.realce.value += (querRealce - l.uniforms.realce.value) * passo;
          let opaco = 0;
          if (focado) {
            const chegada =
              1 - rampa(Math.hypot(cam.x - c.pos.x, cam.z - c.pos.z), c.raio, c.raio * 4);
            const p = projetar(l.malha.position);
            const centro = projetar(c.pos);
            const atras =
              camera.position.distanceTo(l.malha.position) > camera.position.distanceTo(c.pos) &&
              Math.hypot(p.x - centro.x, p.y - centro.y) < escala * centro.escala * 1.02;
            opaco = atras ? 0 : chegada;
            const { w } = tamanho(l.rotulo);
            l.rotulo.style.transform = `translate3d(${(p.x - w / 2).toFixed(1)}px,${(
              p.y +
              l.malha.scale.x * p.escala +
              5
            ).toFixed(1)}px,0)`;
            const limite = lado ? largura - cam.ox * 2 : largura;
            if (p.x + w / 2 > limite || p.x - w / 2 < 4) opaco = 0;
            // A lua se apaga ao passar por trás da leitura.
            if (lado) l.uniforms.vida.value *= 1 - rampa(p.x, limite - 90, limite - 15);
          }
          l.rotulo.style.opacity = opaco.toFixed(2);
        }
      }

      avancoFio = calmo ? 1 : Math.min(1, avancoFio + dt * 0.9);
      for (const f of fios.values()) {
        const ligado = tecnologia ? f.tecnologias.has(tecnologia) : false;
        const quer = foco || !formado ? 0 : tecnologia ? (ligado ? 1.15 : 0) : 0.13;
        f.forca += (quer - f.forca) * passo;
        const m = f.fio.malha;
        m.visible = f.forca > 0.004;
        if (!m.visible) continue;
        v.copy(f.b.pos).sub(f.a.pos);
        const total = v.length();
        v.divideScalar(total);
        const margem = (c: Corpo) => c.raio * escalaDe(c) * (c.nebulosa ? 0.3 : 1.45);
        const compr = Math.max(total - margem(f.a) - margem(f.b), 0.1);
        m.quaternion.setFromUnitVectors(v2.set(0, 1, 0), v);
        m.position.copy(f.a.pos).addScaledVector(v, margem(f.a) + compr / 2);
        const grossura = ((Math.exp(cam.d) * TAN * 2) / altura) * (ligado ? 0.85 : 0.5);
        m.scale.set(grossura, compr, grossura);
        f.fio.uniforms.forca.value = f.forca;
        f.fio.uniforms.compr.value = compr;
        f.fio.uniforms.avanco.value = ligado ? avancoFio : 1;
      }

      rotular();
      composicao.t.value = calmo ? 0 : t;
      atualizarNebulosas();
      composicao.desenhar();
    }

    function concluirAbertura() {
      if (!comecou || formado) return;
      criacao = 1;
      acordar();
      for (const c of corpos) posicionar(c, 1);
      enquadrar();
      saltar();
      esmaecer();
    }

    /**
     * Compila tudo ao mesmo tempo e envia cada corpo à GPU em fatias, antes do
     * primeiro voo: a abertura não engasga e a página responde na preparação.
     */
    async function aquecer() {
      let desde = performance.now();
      async function respirar() {
        if (performance.now() - desde > 8) await ceder();
        op.sinal.throwIfAborted();
        desde = performance.now();
      }
      for (const c of corpos) c.planeta?.interior.forEach((o) => (o.visible = true));
      const malhas = cena.children.filter((o) => !(o instanceof THREE.Light) && o.visible);
      const nebulosas = corpos.flatMap((c) => c.nebulosa ?? []);
      for (const o of malhas) {
        renderer.setRenderTarget(composicao.alvo);
        registrar(recursos.compilacoes, renderer.compileAsync(o, camera, cena));
        renderer.setRenderTarget(null);
        await respirar();
      }
      for (const n of nebulosas) n.compilar(camera);
      registrar(recursos.compilacoes, composicao.compilar());
      await Promise.race([recursos.saida, Promise.all(recursos.compilacoes)]);
      liberarDesenho();
      await Promise.race([recursos.saida, Promise.all(recursos.fornadas)]);
      op.sinal.throwIfAborted();
      for (const n of nebulosas) {
        n.capturar(camera, tela.height);
        await respirar();
      }
      for (const o of malhas) o.visible = false;
      for (const o of malhas) {
        o.visible = true;
        renderer.setRenderTarget(composicao.alvo);
        renderer.render(cena, camera);
        renderer.setRenderTarget(null);
        o.visible = false;
        await respirar();
      }
      composicao.desenhar();
      for (const o of malhas) o.visible = true;
      await ceder();
      op.sinal.throwIfAborted();
    }

    const aoRedimensionar = () => {
      // Texto ampliado muda o tamanho dos nomes sem mudar o da cena.
      medidas = new WeakMap();
      lugares.clear();
      medir();
      acordar();
    };
    const observador = new ResizeObserver(aoRedimensionar);
    observador.observe(op.palco);
    for (const el of op.rotulos.values()) observador.observe(el);
    const aoMudarVisibilidade = () => (document.hidden ? dormir() : acordar());
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    const aoMudarPreferencia = () => {
      const antes = calmo;
      calmo = preferencia.matches || congelado;
      if (calmo && !antes) {
        if (comecou && !formado) concluirAbertura();
        // Uma viagem em curso termina no destino, sem deslocamento.
        else if (Math.hypot(cam.x - meta.x, cam.z - meta.z, cam.d - meta.d - mao.z) > 0.1)
          esmaecer();
      } else if (antes && !calmo) {
        // A câmera parte de onde parou, e não de um alvo antigo.
        for (const k of EIXOS) {
          guia[k] = cam[k];
          vGuia[k] = vCam[k] = 0;
        }
      }
      acordar();
    };
    preferencia.addEventListener("change", aoMudarPreferencia);
    encerrar.push(() => {
      dormir();
      preferencia.removeEventListener("change", aoMudarPreferencia);
      observador.disconnect();
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
    });

    medir();
    await aquecer();
    preparada = true;
    acordar();

    return {
      iniciar(imediato) {
        if (comecou) return;
        comecou = true;
        acordar();
        if (imediato) return concluirAbertura();
        viajar();
      },
      concluirAbertura,
      recolher() {
        if (!comecou) return;
        comecou = formado = false;
        criacao = 0;
        foco = null;
        tecnologia = null;
        mao.a = mao.e = mao.z = 0;
        enquadrar();
        saltar();
        esmaecer();
        acordar();
      },
      focar(id) {
        const novo = id ? (porId.get(id) ?? null) : null;
        if (novo?.planeta) novo.planeta.ativo.value = -1;
        foco = novo;
        realce = null;
        viajar();
        acordar();
      },
      definirCamada(nova) {
        camada = nova;
        acordar();
        if (!foco) return;
        enquadrar();
        if (calmo) saltar();
      },
      definirEstrato(indice) {
        if (foco?.planeta) foco.planeta.ativo.value = indice;
        acordar();
      },
      destacar(nova) {
        tecnologia = nova;
        avancoFio = 0;
        acordar();
      },
      realcar(id) {
        realce = id;
        acordar();
      },
      medir() {
        medir();
        acordar();
      },
      pausar(valor) {
        pausado = valor;
        if (valor) dormir();
        else acordar();
      },
      congelar(valor) {
        if (valor === congelado) return;
        congelado = valor;
        aoMudarPreferencia();
      },
      descartar() {
        if (!vivo) return;
        cena.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.Points || o instanceof THREE.Line) {
            o.geometry.dispose();
            for (const m of [o.material].flat()) (m as THREE.Material).dispose();
          }
        });
        soltarGpu();
      },
    };
  }
}
