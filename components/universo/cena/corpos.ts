import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as S from "./shaders";

export type Uniformes = Record<string, THREE.IUniform>;

export interface Recursos {
  renderer: THREE.WebGLRenderer;
  tempo: THREE.IUniform<number>;
  px: THREE.IUniform<number>;
  ruido: THREE.Data3DTexture;
  leve: boolean;
  sinal: AbortSignal;
  /** Rejeita na saída da página: ninguém espera a fila de shaders para devolver a GPU. */
  saida: Promise<never>;
  descartaveis: { dispose(): void }[];
  /** Shaders em compilação. */
  compilacoes: Promise<unknown>[];
  /** Resolve quando tudo compilou: desenhar antes trava a página até o fim da fila. */
  compilado: Promise<void>;
  /** Texturas ainda em preparo: já podem ser referidas, mas não desenhadas. */
  fornadas: Promise<unknown>[];
}

/** Registra um preparo em segundo plano; a falha aparece para quem o aguardar. */
export function registrar(lista: Promise<unknown>[], preparo: Promise<unknown>) {
  preparo.catch(() => {});
  lista.push(preparo);
}

/** Sorteio determinístico: a mesma composição em toda visita. */
export function criarSorteio(semente: number): () => number {
  let s = semente;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Devolve a vez ao navegador entre fatias de trabalho. */
export const ceder = () => new Promise<void>((ok) => setTimeout(ok));

/**
 * Ruído 3D ladrilhável, base de nuvens, estrela e interior dos planetas.
 * Calculado em fatias curtas, para a página responder enquanto a cena se prepara.
 */
export function criarRuido(n: number): THREE.Data3DTexture {
  const textura = new THREE.Data3DTexture(new Uint8Array(n * n * n), n, n, n);
  textura.format = THREE.RedFormat;
  textura.minFilter = textura.magFilter = THREE.LinearFilter;
  textura.wrapS = textura.wrapT = textura.wrapR = THREE.RepeatWrapping;
  textura.unpackAlignment = 1;
  return textura;
}

export async function encherRuido(textura: THREE.Data3DTexture, sinal: AbortSignal) {
  await ceder();
  sinal.throwIfAborted();
  const n = textura.image.width;
  const dados = textura.image.data as Uint8Array;
  const sorteio = criarSorteio(4177);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const p = new Uint8Array(512).map((_, i) => perm[i & 255]);
  const curva = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const grad = (h: number, x: number, y: number, z: number) => {
    const g = h & 15;
    const u = g < 8 ? x : y;
    const v = g < 4 ? y : g === 12 || g === 14 ? x : z;
    return ((g & 1) === 0 ? u : -u) + ((g & 2) === 0 ? v : -v);
  };
  const perlin = (x: number, y: number, z: number, per: number) => {
    const X = Math.floor(x);
    const Y = Math.floor(y);
    const Z = Math.floor(z);
    const [x0, x1] = [X % per, (X + 1) % per];
    const [y0, y1] = [Y % per, (Y + 1) % per];
    const [z0, z1] = [Z % per, (Z + 1) % per];
    const [fx, fy, fz] = [x - X, y - Y, z - Z];
    const u = curva(fx);
    const v = curva(fy);
    const h = (a: number, b: number, c: number) => p[p[p[a] + b] + c];
    return mix(
      mix(
        mix(grad(h(x0, y0, z0), fx, fy, fz), grad(h(x1, y0, z0), fx - 1, fy, fz), u),
        mix(grad(h(x0, y1, z0), fx, fy - 1, fz), grad(h(x1, y1, z0), fx - 1, fy - 1, fz), u),
        v,
      ),
      mix(
        mix(grad(h(x0, y0, z1), fx, fy, fz - 1), grad(h(x1, y0, z1), fx - 1, fy, fz - 1), u),
        mix(
          grad(h(x0, y1, z1), fx, fy - 1, fz - 1),
          grad(h(x1, y1, z1), fx - 1, fy - 1, fz - 1),
          u,
        ),
        v,
      ),
      curva(fz),
    );
  };

  let i = 0;
  let desde = performance.now();
  for (let z = 0; z < n; z++) {
    if (performance.now() - desde > 12) {
      await ceder();
      sinal.throwIfAborted();
      desde = performance.now();
    }
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let soma = 0;
        for (let o = 0, f = 4, a = 0.56; o < 3; o++, f *= 2, a *= 0.5)
          soma += a * perlin((x / n) * f, (y / n) * f, (z / n) * f, f);
        dados[i++] = Math.max(0, Math.min(255, (soma * 0.8 + 0.5) * 255));
      }
  }

  textura.needsUpdate = true;
}

/** Espera a GPU terminar o que já recebeu, sem travar a página. */
async function aguardarGpu(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const cerca = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  if (!cerca) return;
  for (let i = 0; i < 400; i++) {
    await new Promise((ok) => setTimeout(ok, 4));
    const estado = gl.clientWaitSync(cerca, gl.SYNC_FLUSH_COMMANDS_BIT, 0);
    if (estado !== gl.TIMEOUT_EXPIRED) break;
  }
  gl.deleteSync(cerca);
}

/**
 * Grava um shader em textura esférica uma única vez; o quadro só consulta o resultado.
 * Em faixas: um desenho longo demais faz GPUs integradas derrubarem o contexto.
 * O shader compila junto com os demais, e só o desenho espera a vez.
 */
export function assar(r: Recursos, fragmento: string, largura: number): THREE.Texture {
  const alvo = new THREE.WebGLRenderTarget(largura, largura / 2, {
    type: THREE.HalfFloatType,
    generateMipmaps: false,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    anisotropy: Math.min(8, r.renderer.capabilities.getMaxAnisotropy()),
    depthBuffer: false,
  });
  const material = new THREE.ShaderMaterial({
    vertexShader: S.VS_FORNO,
    fragmentShader: fragmento,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const geometria = new THREE.PlaneGeometry(2, 2);
  const malha = new THREE.Mesh(geometria, material);
  malha.frustumCulled = false;
  const cena = new THREE.Scene();
  cena.add(malha);
  r.descartaveis.push(alvo);
  const camera = new THREE.Camera();
  // Compila com o alvo ativo, como no desenho, e sem esperar na thread principal.
  r.renderer.setRenderTarget(alvo);
  registrar(r.compilacoes, r.renderer.compileAsync(cena, camera));
  r.renderer.setRenderTarget(null);

  async function desenhar() {
    const altura = largura / 2;
    // A faixa cresce em GPU folgada e encolhe em GPU lenta; começa pequena por segurança.
    let linhas = Math.max(1, Math.round(131072 / largura));
    let liberar = () => {};
    try {
      await r.compilado;
      const vez = filas.get(r.renderer);
      filas.set(r.renderer, new Promise((ok) => (liberar = ok)));
      await vez;
      alvo.scissorTest = true;
      for (let de = 0; de < altura;) {
        r.sinal.throwIfAborted();
        const ate = Math.min(altura, de + linhas);
        // Os níveis menores saem uma vez só, da textura completa.
        alvo.texture.generateMipmaps = ate === altura;
        alvo.scissor.set(0, de, largura, ate - de);
        const inicio = performance.now();
        r.renderer.setRenderTarget(alvo);
        r.renderer.render(cena, camera);
        r.renderer.setRenderTarget(null);
        await aguardarGpu(r.renderer);
        const gasto = performance.now() - inicio;
        if (gasto < 12) linhas *= 2;
        else if (gasto > 30 && !document.hidden) linhas = Math.max(8, linhas >> 1);
        de = ate;
      }
    } finally {
      liberar();
      geometria.dispose();
      material.dispose();
    }
  }
  registrar(r.fornadas, desenhar());
  return alvo.texture;
}
/** Um forno por GPU: as faixas de texturas diferentes não se acumulam. */
const filas = new WeakMap<THREE.WebGLRenderer, Promise<void>>();

const LUZ_ADITIVA = {
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
} as const;

function sombreado(
  fragmentShader: string,
  uniforms: Uniformes,
  mais: THREE.ShaderMaterialParameters = {},
) {
  return new THREE.ShaderMaterial({
    vertexShader: S.VS_CORPO,
    fragmentShader,
    uniforms,
    ...mais,
  });
}

const cor = (hex: string) => ({ value: new THREE.Color(hex) });

/* ---------------------------------------------------------------- Céu */

export function criarCeu(r: Recursos) {
  const grupo = new THREE.Group();
  const vida = { value: 0 };
  const mapa = assar(r, S.FS_CEU, 2048);
  const abobada = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 48, 32),
    sombreado(
      `varying vec2 vU;uniform sampler2D mapa;uniform float vida;void main(){gl_FragColor=vec4(texture2D(mapa,vU).rgb*vida,1.);}`,
      { mapa: { value: mapa }, vida },
      { side: THREE.BackSide, depthWrite: false },
    ),
  );
  abobada.renderOrder = -10;
  grupo.add(abobada);

  const sorteio = criarSorteio(91);
  const eixo = new THREE.Vector3(0.34, 0.86, -0.38).normalize();
  const tons = ["#ffe9d2", "#fff6ea", "#dfeaf0", "#ffd0a6", "#c4dbe6"].map(
    (c) => new THREE.Color(c),
  );
  const n = r.leve ? 4200 : 9000;
  const pos = new Float32Array(n * 3);
  const cores = new Float32Array(n * 3);
  const dado = new Float32Array(n * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    do {
      const z = sorteio() * 2 - 1;
      const a = sorteio() * Math.PI * 2;
      const q = Math.sqrt(1 - z * z);
      v.set(q * Math.cos(a), z, q * Math.sin(a));
      // As estrelas se concentram na faixa de poeira, como em um céu real.
    } while (sorteio() > 0.24 + 0.76 * Math.exp(-Math.pow(v.dot(eixo) * 3.2, 2)));
    const grandeza = Math.pow(sorteio(), 9);
    const brilho = 0.32 + sorteio() * 0.4 + grandeza * 2.2;
    v.multiplyScalar(1200).toArray(pos, i * 3);
    const c = tons[Math.floor(sorteio() * tons.length)];
    cores.set([c.r * brilho, c.g * brilho, c.b * brilho], i * 3);
    dado.set([1.5 + sorteio() * 0.9 + grandeza * 4.2, sorteio()], i * 2);
  }
  grupo.add(criarPontos(r, pos, cores, dado, vida, 0));
  return { grupo, vida };
}

function criarPontos(
  r: Recursos,
  pos: Float32Array,
  cores: Float32Array,
  dado: Float32Array,
  vida: THREE.IUniform<number>,
  perto: number,
) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("cor", new THREE.BufferAttribute(cores, 3));
  g.setAttribute("dado", new THREE.BufferAttribute(dado, 2));
  const pontos = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      vertexShader: S.VS_PONTOS,
      fragmentShader: S.FS_PONTOS,
      uniforms: { t: r.tempo, px: r.px, escala: { value: 1 }, perto: { value: perto }, vida },
      ...LUZ_ADITIVA,
    }),
  );
  pontos.frustumCulled = false;
  return pontos;
}

/** Poeira do disco: dá paralaxe às viagens sem competir com os astros. */
export function criarPoeira(r: Recursos) {
  const sorteio = criarSorteio(733);
  const n = r.leve ? 900 : 2200;
  const pos = new Float32Array(n * 3);
  const cores = new Float32Array(n * 3);
  const dado = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const raio = 7 + Math.pow(sorteio(), 0.8) * 52;
    const a = sorteio() * Math.PI * 2;
    pos.set(
      [
        Math.cos(a) * raio,
        (sorteio() + sorteio() + sorteio() - 1.5) * (1.4 + raio * 0.09),
        Math.sin(a) * raio,
      ],
      i * 3,
    );
    const b = (0.1 + sorteio() * 0.34) * Math.min(1, 22 / raio);
    cores.set([b * 1.15, b * 0.86, b * 0.66], i * 3);
    dado.set([1 + sorteio() * 1.1, sorteio()], i * 2);
  }
  const vida = { value: 0 };
  return { pontos: criarPontos(r, pos, cores, dado, vida, 34), vida };
}

/* ------------------------------------------------------------ Estrela */

export function criarEstrela(r: Recursos) {
  const grupo = new THREE.Group();
  const vida = { value: 1 };
  grupo.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 64),
      sombreado(S.FS_ESTRELA, { t: r.tempo, ruido: { value: r.ruido }, vida }),
    ),
  );
  const tam = { value: 1 };
  const coroa = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: S.VS_PLACA,
      fragmentShader: S.FS_COROA,
      uniforms: { t: r.tempo, ruido: { value: r.ruido }, vida, tam, borda: { value: 1 / 4.6 } },
      ...LUZ_ADITIVA,
    }),
  );
  coroa.frustumCulled = false;
  grupo.add(coroa);
  return { grupo, vida, tam, coroa };
}

/* ----------------------------------------------------------- Planetas */

interface Pele {
  mapa: string;
  dados?: string;
  ar: string;
  frio: string;
  quente: string;
  solo: string;
  anel: boolean;
}

/** Cada planeta implementado recebe uma pele; a terceira em diante repete o ciclo. */
const PELES: Pele[] = [
  {
    mapa: S.FS_TINTA,
    ar: "#e9a783",
    frio: "#4a2c2a",
    quente: "#ff7a3c",
    solo: "#c9ab8d",
    anel: true,
  },
  {
    mapa: S.FS_OCEANO,
    dados: S.FS_OCEANO_DADOS,
    ar: "#7fd0c8",
    frio: "#23403f",
    quente: "#ff8b45",
    solo: "#8b7657",
    anel: false,
  },
];

export interface Planeta {
  grupo: THREE.Group;
  uniforms: Uniformes;
  corteCrosta: THREE.IUniform<number>;
  corteManto: THREE.IUniform<number>;
  focoManto: THREE.IUniform<number>;
  focoNucleo: THREE.IUniform<number>;
  ativo: THREE.IUniform<number>;
  interior: THREE.Object3D[];
  facesCrosta: THREE.Mesh[];
  facesManto: THREE.Mesh[];
  temAnel: boolean;
}

export function criarPlaneta(r: Recursos, indice: number, estratos: number): Planeta {
  const pele = PELES[indice % PELES.length];
  const largura = r.leve ? 1024 : 2048;
  const grupo = new THREE.Group();
  const seg = r.leve ? 96 : 160;
  const corteCrosta = { value: 0 };
  const corteManto = { value: 0 };
  const focoManto = { value: 0 };
  const focoNucleo = { value: 0 };
  const ativo = { value: -1 };
  const eixoAnel = new THREE.Vector3(0.36, 0.9, 0.24).normalize();
  const vida = { value: 1 };
  const ruido = { value: r.ruido };
  const uniforms: Uniformes = {
    t: r.tempo,
    ruido,
    mapa: { value: assar(r, pele.mapa, largura) },
    dados: { value: pele.dados ? assar(r, pele.dados, largura) : null },
    giro: { value: 0 },
    corte: corteCrosta,
    vida,
    // Luz de frente: no mapa, o lado da noite também mostra o planeta.
    cheia: { value: 0 },
    raio: { value: 1 },
    centro: { value: new THREE.Vector3() },
    ar: cor(pele.ar),
    eixoAnel: { value: eixoAnel },
    px: { value: new THREE.Vector2(1 / largura, 2 / largura) },
  };
  const defines: Record<string, string> = {};
  if (pele.dados) defines.OCEANO = "";
  if (pele.anel) defines.COM_ANEL = "";
  grupo.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1, seg, seg / 2),
      sombreado(S.FS_CROSTA, uniforms, { defines }),
    ),
  );

  const TOPO = 1.13;
  grupo.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(TOPO, 96, 64),
      sombreado(
        S.FS_ATMOSFERA,
        {
          centro: uniforms.centro,
          raio: uniforms.raio,
          ar: uniforms.ar,
          vida,
          topo: { value: TOPO },
        },
        { ...LUZ_ADITIVA, side: THREE.BackSide },
      ),
    ),
  );

  const dentro: Uniformes = {
    t: r.tempo,
    ruido,
    vida,
    centro: uniforms.centro,
    frio: cor(pele.frio),
    quente: cor(pele.quente),
    solo: cor(pele.solo),
    estratos: { value: Math.max(estratos, 1) },
    ativo,
  };
  const manto = new THREE.Mesh(
    new THREE.SphereGeometry(0.885, 96, 64),
    sombreado(S.FS_MANTO, { ...dentro, corte: corteManto, foco: focoManto }),
  );
  const nucleo = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 64, 48),
    sombreado(S.FS_NUCLEO, { ...dentro, foco: focoNucleo }),
  );
  const face = (de: number, ate: number, crosta: number) =>
    [-1, 1].map((lado) => {
      const malha = new THREE.Mesh(
        new THREE.RingGeometry(de, ate, 96, 1, -Math.PI / 2, Math.PI),
        sombreado(
          S.FS_FACE,
          { ...dentro, foco: focoManto, crosta: { value: crosta } },
          { side: THREE.DoubleSide },
        ),
      );
      malha.userData.lado = lado;
      return malha;
    });
  const facesCrosta = face(0.885, 0.999, 1);
  const facesManto = face(0.35, 0.885, 0);
  const interior = [manto, nucleo, ...facesCrosta, ...facesManto];
  grupo.add(...interior);

  if (pele.anel) {
    const anel = new THREE.Mesh(
      new THREE.RingGeometry(1.28, 1.84, 192, 1),
      sombreado(
        S.FS_ANEL,
        { ruido, vida, centro: uniforms.centro, raio: uniforms.raio },
        { transparent: true, depthWrite: false, side: THREE.DoubleSide },
      ),
    );
    anel.userData.eixo = eixoAnel;
    anel.name = "anel";
    grupo.add(anel);
  }

  return {
    grupo,
    uniforms,
    corteCrosta,
    corteManto,
    focoManto,
    focoNucleo,
    ativo,
    interior,
    facesCrosta,
    facesManto,
    temAnel: pele.anel,
  };
}

/* --------------------------------------------------------------- Luas */

const TONS_LUA = ["#e7d8c2", "#b9c9c4", "#d8a684", "#a7b3bd", "#d6c79a"];

export function criarLua(r: Recursos, mapa: THREE.Texture, indice: number, segmentos = 40) {
  const uniforms: Uniformes = {
    mapa: { value: mapa },
    tom: cor(TONS_LUA[indice % TONS_LUA.length]),
    vida: { value: 1 },
    realce: { value: 0 },
    px: { value: new THREE.Vector2(1 / 512, 1 / 256) },
    centro: { value: new THREE.Vector3() },
  };
  const malha = new THREE.Mesh(
    new THREE.SphereGeometry(1, segmentos, segmentos / 2),
    sombreado(S.FS_LUA, uniforms),
  );
  malha.rotation.set(indice * 1.3, indice * 2.1, 0);
  return { malha, uniforms };
}

/* ---------------------------------------------------------- Nebulosas */

const GASES: { a: string; b: string; c: string; forma: [number, number, number] }[] = [
  { a: "#23655f", b: "#d9824f", c: "#ffe2b5", forma: [1, 1.5, 1] },
  { a: "#6b2f3c", b: "#c98a5a", c: "#ffd6a8", forma: [1.4, 1, 1.2] },
  { a: "#2b3f6b", b: "#8f7fb0", c: "#ffe6d6", forma: [1, 1.2, 1.6] },
  { a: "#4b5a34", b: "#c7b06a", c: "#fff0c4", forma: [1.2, 1.7, 1] },
];

/** Lado da textura de cada nebulosa. De perto o gás é macio e não pede a nitidez da tela. */
const LADO_GAS = 512;
const DETALHE_GAS = 1.3;

/**
 * Trecho da tela, em coordenadas de -1 a 1, coberto por uma esfera em um eixo.
 * Passa um pouco da borda, para a nuvem não faltar quando a câmera gira.
 */
function cobrir(centro: number, z: number, raio: number, escala: number, desvio: number) {
  const BORDA = 1.15;
  const distancia = Math.hypot(centro, z);
  if (distancia < raio * 1.02) return [-BORDA, BORDA];
  const meio = Math.atan2(centro, -z);
  const abertura = Math.asin(raio / distancia);
  const ponta = (angulo: number) =>
    Math.abs(angulo) > 1.5
      ? Math.sign(angulo) * BORDA
      : THREE.MathUtils.clamp(Math.tan(angulo) * escala - desvio, -BORDA, BORDA);
  return [ponta(meio - abertura), ponta(meio + abertura)];
}

/**
 * Nebulosa em duas partes. O volume, caro, é desenhado em textura própria e só
 * quando a vista ou o gás mudaram; a cena exibe essa textura em uma esfera no
 * mesmo lugar, que obedece a profundidade e transparência como antes. A matriz
 * da captura acompanha a câmera entre uma atualização e outra.
 */
export function criarNebulosa(r: Recursos, indice: number) {
  const gas = GASES[indice % GASES.length];
  const vida = { value: 1 };
  const abre = { value: 0 };
  /** 0 mantém as cores do gás; 1 deixa só a luz. */
  const cinza = { value: 0 };
  const passos = { value: 24 };
  const camLocal = new THREE.Vector3();
  const geometria = new THREE.SphereGeometry(1, 32, 24);
  const volume = new THREE.Mesh(
    geometria,
    new THREE.ShaderMaterial({
      vertexShader: S.VS_CORPO,
      fragmentShader: S.FS_NEBULOSA,
      defines: { PASSOS: r.leve ? 22 : 40 },
      uniforms: {
        ruido: { value: r.ruido },
        t: r.tempo,
        abre,
        passos,
        camLocal: { value: camLocal },
        semente: { value: 0.137 + indice * 0.291 },
        corA: cor(gas.a),
        corB: cor(gas.b),
        corC: cor(gas.c),
        forma: { value: new THREE.Vector3(...gas.forma) },
      },
      side: THREE.BackSide,
      blending: THREE.NoBlending,
      depthTest: false,
      depthWrite: false,
    }),
  );
  volume.frustumCulled = false;
  volume.matrixAutoUpdate = volume.matrixWorldAutoUpdate = false;
  const alvo = new THREE.WebGLRenderTarget(LADO_GAS, LADO_GAS, {
    type: THREE.HalfFloatType,
    depthBuffer: false,
  });
  r.descartaveis.push(alvo, volume.material);
  const olho = new THREE.Camera();
  olho.matrixWorldAutoUpdate = false;

  const captura = new THREE.Matrix4();
  const recorte = { value: new THREE.Vector2(1, 1) };
  const malha = new THREE.Mesh(
    geometria,
    new THREE.ShaderMaterial({
      vertexShader: S.VS_GAS,
      fragmentShader: S.FS_GAS,
      uniforms: {
        mapa: { value: alvo.texture },
        captura: { value: captura },
        recorte,
        vida,
        cinza,
      },
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    }),
  );

  const agora = new THREE.Vector3();
  const centro = new THREE.Vector3();
  const corte = new THREE.Matrix4();
  const giro = new THREE.Quaternion();
  const vista = { abre: -1, t: 0, cortada: false, p: [0, 0, 0, 0] };
  const projecao = ({ projectionMatrix: { elements: e } }: THREE.Camera) => [
    e[0],
    e[5],
    e[8],
    e[9],
  ];
  const olhar = (camera: THREE.Camera) =>
    agora
      .setFromMatrixPosition(camera.matrixWorld)
      .sub(grupo.position)
      .divideScalar(Math.max(grupo.scale.x, 0.001));

  /** O quanto a vista mudou desde a última captura; 0 é a mesma vista. */
  function defasagem(camera: THREE.Camera) {
    if (vista.abre < 0) return Infinity;
    let soma = olhar(camera).distanceTo(camLocal) / Math.max(agora.length(), 0.001);
    soma += Math.abs(abre.value - vista.abre) * 0.5;
    const p = projecao(camera);
    soma += Math.abs(p[0] - vista.p[0]) + Math.abs(p[1] - vista.p[1]);
    // Só o trecho visível foi gravado: ao girar ou deslocar a tela, entra o que faltava.
    if (vista.cortada)
      soma +=
        giro.angleTo(camera.quaternion) + Math.abs(p[2] - vista.p[2]) + Math.abs(p[3] - vista.p[3]);
    return soma;
  }
  const idade = () => r.tempo.value - vista.t;

  /** `altura` é a da tela, em pixels do aparelho. */
  function capturar(camera: THREE.PerspectiveCamera, altura: number) {
    camLocal.copy(olhar(camera));
    malha.updateWorldMatrix(true, false);
    volume.matrixWorld.copy(malha.matrixWorld);
    centro.copy(grupo.position).applyMatrix4(camera.matrixWorldInverse);
    const p = camera.projectionMatrix.elements;
    const [x0, x1] = cobrir(centro.x, centro.z, grupo.scale.x, p[0], p[8]);
    const [y0, y1] = cobrir(centro.y, centro.z, grupo.scale.x, p[5], p[9]);
    Object.assign(vista, {
      abre: abre.value,
      t: r.tempo.value,
      p: projecao(camera),
      cortada: [x0, x1, y0, y1].some((v) => Math.abs(v) > 1.149),
    });
    giro.copy(camera.quaternion);
    if (x1 - x0 < 0.001 || y1 - y0 < 0.001) return;
    const [ex, ey] = [2 / (x1 - x0), 2 / (y1 - y0)];
    // prettier-ignore
    corte.set(ex, 0, 0, -(x1 + x0) * ex / 2, 0, ey, 0, -(y1 + y0) * ey / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    olho.matrixWorld.copy(camera.matrixWorld);
    olho.matrixWorldInverse.copy(camera.matrixWorldInverse);
    olho.projectionMatrix.multiplyMatrices(corte, camera.projectionMatrix);
    captura
      .multiplyMatrices(olho.projectionMatrix, olho.matrixWorldInverse)
      .multiply(volume.matrixWorld);
    const pixels = (parte: number, total: number) =>
      THREE.MathUtils.clamp(Math.ceil((parte / 2) * total * DETALHE_GAS), 16, LADO_GAS);
    const w = pixels(x1 - x0, altura * (p[5] / p[0]));
    const h = pixels(y1 - y0, altura);
    recorte.value.set(w / LADO_GAS, h / LADO_GAS);
    alvo.viewport.set(0, 0, w, h);
    r.renderer.setRenderTarget(alvo);
    r.renderer.render(volume, olho);
    r.renderer.setRenderTarget(null);
  }

  function compilar(camera: THREE.Camera) {
    r.renderer.setRenderTarget(alvo);
    registrar(r.compilacoes, r.renderer.compileAsync(volume, camera));
    r.renderer.setRenderTarget(null);
  }

  // Protoestrelas: o que já começou a se condensar dentro da nuvem.
  const sorteio = criarSorteio(300 + indice * 17);
  const n = 46;
  const pos = new Float32Array(n * 3);
  const cores = new Float32Array(n * 3);
  const dado = new Float32Array(n * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.set(sorteio() - 0.5, (sorteio() - 0.5) * 0.7, sorteio() - 0.5)
      .normalize()
      .multiplyScalar(0.12 + Math.pow(sorteio(), 0.8) * 0.72)
      .toArray(pos, i * 3);
    const b = 0.5 + Math.pow(sorteio(), 4) * 2.4;
    cores.set([b, b * 0.86, b * 0.7], i * 3);
    dado.set([1.6 + sorteio() * 1.8, sorteio()], i * 2);
  }
  const grupo = new THREE.Group();
  grupo.add(malha, criarPontos(r, pos, cores, dado, vida, 26));
  return { grupo, vida, abre, cinza, passos, defasagem, idade, capturar, compilar };
}

/* -------------------------------------------------------------- Sonda */

export async function criarSonda(r: Recursos, cena: THREE.Scene) {
  const pmrem = new THREE.PMREMGenerator(r.renderer);
  const sala = new RoomEnvironment();
  // A sala compila antes, sem bloquear; o reflexo em si é desenhado em seguida.
  const alvo = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  r.renderer.setRenderTarget(alvo);
  const tom = r.renderer.toneMapping;
  r.renderer.toneMapping = THREE.NoToneMapping;
  const compilada = r.renderer.compileAsync(sala, new THREE.PerspectiveCamera());
  r.renderer.toneMapping = tom;
  r.renderer.setRenderTarget(null);
  await Promise.race([r.saida, compilada]);
  alvo.dispose();
  r.sinal.throwIfAborted();
  const ambiente = pmrem.fromScene(sala, 0.04);
  sala.dispose();
  pmrem.dispose();
  r.descartaveis.push(ambiente);
  await ceder();
  r.sinal.throwIfAborted();

  const metal = (hex: string, roughness: number, metalness: number, intensidade = 0.35) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness,
      metalness,
      envMap: ambiente.texture,
      envMapIntensity: intensidade,
      side: THREE.DoubleSide,
    });
  const branco = metal("#ddd8cb", 0.62, 0.05, 0.22);
  const ouro = metal("#d99a45", 0.3, 1, 0.75);
  ouro.flatShading = true;
  const grafite = metal("#2b302f", 0.5, 0.7);
  const aco = metal("#a9aea6", 0.35, 0.9, 0.5);
  const sinal = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a6b") });

  const corpo = new THREE.Group();
  const por = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    p: [number, number, number],
    rot: [number, number, number] = [0, 0, 0],
  ) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(...p);
    o.rotation.set(...rot);
    corpo.add(o);
    return o;
  };
  /** Haste entre dois pontos. */
  const haste = (a: THREE.Vector3, b: THREE.Vector3, raio: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, a.distanceTo(b), 8, 1), m);
    o.position.copy(a).add(b).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    corpo.add(o);
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  // Antena parabólica: perfil real de parábola, com borda e nervuras.
  const perfil = Array.from({ length: 24 }, (_, i) => {
    const x = (i / 23) * 1.5;
    return new THREE.Vector2(x, x * x * 0.26);
  });
  por(new THREE.LatheGeometry(perfil, 72), branco, [0, 0.36, 0]);
  por(new THREE.TorusGeometry(1.5, 0.025, 8, 96), aco, [0, 0.945, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    haste(V(Math.cos(a) * 1.1, 0.68, Math.sin(a) * 1.1), V(0, 1.62, 0), 0.016, aco);
  }
  por(new THREE.CylinderGeometry(0.17, 0.1, 0.16, 24), grafite, [0, 1.62, 0]);
  const farol = por(new THREE.SphereGeometry(0.05, 16, 12), sinal, [0, 1.76, 0]);

  // Barramento decagonal envolto em manta dourada.
  por(new THREE.CylinderGeometry(0.62, 0.62, 0.44, 10, 3), ouro, [0, 0.06, 0]);
  por(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 10), grafite, [0, 0.29, 0]);
  por(new THREE.CylinderGeometry(0.64, 0.64, 0.05, 10), grafite, [0, -0.18, 0]);
  por(new THREE.CylinderGeometry(0.12, 0.26, 0.3, 24, 1, true), grafite, [0, -0.36, 0]);

  // Mastro treliçado do magnetômetro.
  const lados = 9;
  const canto = (i: number, k: number) => {
    const a = (k / 3) * Math.PI * 2;
    const e = 0.09 * (1 - i / (lados * 1.5));
    return V(0.6 + i * 0.38, Math.cos(a) * e, Math.sin(a) * e);
  };
  for (let i = 0; i < lados; i++)
    for (let k = 0; k < 3; k++) {
      haste(canto(i, k), canto(i + 1, k), 0.008, aco);
      haste(canto(i, k), canto(i + 1, (k + 1) % 3), 0.005, aco);
    }
  por(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 12), branco, [4.1, 0, 0], [0, 0, Math.PI / 2]);

  // Braço científico e gerador.
  haste(V(-0.55, 0, 0.1), V(-1.7, -0.12, 0.45), 0.028, grafite);
  por(new THREE.BoxGeometry(0.3, 0.24, 0.24), branco, [-1.8, -0.1, 0.48], [0, 0.4, 0]);
  por(
    new THREE.CylinderGeometry(0.075, 0.075, 0.26, 20),
    grafite,
    [-1.9, -0.1, 0.68],
    [1.3, 0, 0.3],
  );
  haste(V(-0.4, -0.05, -0.4), V(-1.15, -0.25, -1.05), 0.024, grafite);
  por(
    new THREE.CylinderGeometry(0.11, 0.11, 0.7, 12, 6),
    grafite,
    [-1.36, -0.31, -1.23],
    [0.75, 0, 1.0],
  );

  await ceder();
  r.sinal.throwIfAborted();
  // Dezenas de peças, cinco desenhos: o que não se move sozinho é fundido por material.
  const pecas = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const o of [...corpo.children] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]) {
    if (o === farol) continue;
    o.updateMatrix();
    pecas.set(o.material, [...(pecas.get(o.material) ?? []), o.geometry.applyMatrix4(o.matrix)]);
    corpo.remove(o);
  }
  for (const [material, geometrias] of pecas) {
    corpo.add(new THREE.Mesh(mergeGeometries(geometrias), material));
    for (const g of geometrias) g.dispose();
  }

  const lampada = new THREE.PointLight("#ffd9b0", 3.4, 0, 0);
  const contra = new THREE.DirectionalLight("#6fa39c", 0.35);
  contra.position.set(-20, 30, 60);
  cena.add(lampada, contra);

  const grupo = new THREE.Group();
  grupo.add(corpo);
  return { grupo, corpo, farol, sinal };
}

/* ------------------------------------------------------------- Linhas */

export function criarOrbita(cena: THREE.Scene) {
  const g = new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 361 }, (_, i) => {
      const a = (i / 360) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    }),
  );
  const uniforms: Uniformes = {
    angulo: { value: 0 },
    vida: { value: 0 },
    cor: cor("#d8c3a8"),
  };
  const linha = new THREE.Line(g, sombreado(S.FS_ORBITA, uniforms, LUZ_ADITIVA));
  linha.frustumCulled = false;
  cena.add(linha);
  return { linha, uniforms };
}

export function criarFio(cena: THREE.Scene, tempo: THREE.IUniform<number>) {
  const uniforms: Uniformes = {
    t: tempo,
    forca: { value: 0 },
    tracejada: { value: 0 },
    compr: { value: 1 },
    avanco: { value: 1 },
    cor: cor("#ffb48c"),
  };
  const malha = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 1, 6, 1, true),
    sombreado(S.FS_LINHA, uniforms, LUZ_ADITIVA),
  );
  malha.frustumCulled = false;
  cena.add(malha);
  return { malha, uniforms };
}
