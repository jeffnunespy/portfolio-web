import * as THREE from "three";
import { VS_FORNO } from "./shaders";

/**
 * Pós-processamento da cena: brilho, tom, vinheta e grão. Substitui o
 * `EffectComposer` com o mesmo resultado e menos trabalho: só a cena usa
 * suavização de bordas (lá, os dois alvos de tela cheia pagavam por ela), e o
 * brilho entra no mesmo passe que grava a tela.
 */
const NUCLEOS = [6, 10, 14, 18, 22];
const PESOS = [1, 0.8, 0.6, 0.4, 0.2];
const RAIO = 0.6;
const LIMIAR = 1;

const FS_CLARO = /* glsl */ `
varying vec2 vU;uniform sampler2D mapa;
void main(){
  vec3 c=clamp(texture2D(mapa,vU).rgb,0.,65000.);
  gl_FragColor=vec4(c*smoothstep(${LIMIAR.toFixed(2)},${(LIMIAR + 0.01).toFixed(2)},dot(c,vec3(.2126,.7152,.0722))),1.);
}`;

const FS_BORRAO = /* glsl */ `
varying vec2 vU;uniform sampler2D mapa;uniform vec2 passo;uniform float centro;uniform vec2 pares[PARES];
void main(){
  vec3 s=texture2D(mapa,vU).rgb*centro;
  for(int i=0;i<PARES;i++){
    vec2 d=passo*pares[i].x;
    s+=(texture2D(mapa,vU+d).rgb+texture2D(mapa,vU-d).rgb)*pares[i].y;
  }
  gl_FragColor=vec4(s,1.);
}`;

const FS_SOMA = /* glsl */ `
varying vec2 vU;uniform sampler2D m0,m1,m2,m3,m4;
void main(){
  gl_FragColor=vec4(3.*(${PESOS.map(
    (peso, i) =>
      `${THREE.MathUtils.lerp(peso, 1.2 - peso, RAIO).toFixed(4)}*texture2D(m${i},vU).rgb`,
  ).join("+")}),1.);
}`;

/** Vinheta e grão, que também evita faixas nos escuros. */
const FS_TELA = /* glsl */ `
varying vec2 vU;uniform sampler2D mapa,brilho;uniform float forca,t;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  gl_FragColor=vec4(texture2D(mapa,vU).rgb+texture2D(brilho,vU).rgb*forca,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec2 c=vU-.5;
  gl_FragColor.rgb*=1.-smoothstep(.32,.95,length(c*vec2(1.,.9)))*.45;
  gl_FragColor.rgb+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.017;
}`;

/** Pesos gaussianos com amostras vizinhas fundidas em uma leitura bilinear. */
function gauss(nucleo: number) {
  const sigma = nucleo / 3;
  const peso = (i: number) =>
    i < nucleo ? (0.39894 * Math.exp((-0.5 * i * i) / (sigma * sigma))) / sigma : 0;
  const pares: THREE.Vector2[] = [];
  for (let i = 1; i < nucleo; i += 2) {
    const soma = peso(i) + peso(i + 1);
    pares.push(new THREE.Vector2((i * peso(i) + (i + 1) * peso(i + 1)) / soma, soma));
  }
  return { centro: peso(0), pares };
}

export function criarComposicao(
  renderer: THREE.WebGLRenderer,
  cena: THREE.Scene,
  camera: THREE.Camera,
  amostras: number,
) {
  const alvo = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: amostras,
    resolveDepthBuffer: false,
  });
  // Sem transparência a guardar, o brilho cabe em metade da memória onde houver suporte.
  const enxuto = renderer.extensions.has("EXT_color_buffer_float")
    ? ({ format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type } as const)
    : ({ type: THREE.HalfFloatType } as const);
  const criarAlvo = () => new THREE.WebGLRenderTarget(1, 1, { ...enxuto, depthBuffer: false });
  const claro = criarAlvo();
  const niveis = NUCLEOS.map(() => [criarAlvo(), criarAlvo()] as const);

  const material = (
    fragmentShader: string,
    uniforms: Record<string, THREE.IUniform>,
    defines?: Record<string, number>,
  ) =>
    new THREE.ShaderMaterial({
      vertexShader: VS_FORNO,
      fragmentShader,
      uniforms,
      defines,
      depthTest: false,
      depthWrite: false,
    });
  const filtro = material(FS_CLARO, { mapa: { value: alvo.texture } });
  const borroes = NUCLEOS.map((nucleo) => {
    const { centro, pares } = gauss(nucleo);
    return material(
      FS_BORRAO,
      {
        mapa: { value: null },
        passo: { value: new THREE.Vector2() },
        centro: { value: centro },
        pares: { value: pares },
      },
      { PARES: pares.length },
    );
  });
  const soma = material(
    FS_SOMA,
    Object.fromEntries(niveis.map(([, v], i) => [`m${i}`, { value: v.texture }])),
  );
  const saida = material(FS_TELA, {
    mapa: { value: alvo.texture },
    brilho: { value: niveis[0][0].texture },
    forca: { value: 0 },
    t: { value: 0 },
  });

  // Um triângulo cobre a tela sem a emenda diagonal de dois.
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute(
    "position",
    new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
  );
  geometria.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const placa = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(geometria, filtro);
  placa.frustumCulled = false;
  const olho = new THREE.Camera();

  function passar(m: THREE.Material, destino: THREE.WebGLRenderTarget | null) {
    placa.material = m;
    renderer.setRenderTarget(destino);
    renderer.render(placa, olho);
  }

  return {
    alvo,
    forca: saida.uniforms.forca as THREE.IUniform<number>,
    t: saida.uniforms.t as THREE.IUniform<number>,
    redimensionar(largura: number, altura: number) {
      alvo.setSize(largura, altura);
      let [w, h] = [Math.round(largura / 2), Math.round(altura / 2)];
      claro.setSize(w, h);
      for (const [a, b] of niveis) {
        a.setSize(w, h);
        b.setSize(w, h);
        [w, h] = [Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2))];
      }
    },
    /** Compila tudo de uma vez, sem travar a página; o primeiro quadro só desenha. */
    async compilar() {
      const pedidos: Promise<unknown>[] = [];
      for (const m of [filtro, ...borroes, soma, saida]) {
        placa.material = m;
        renderer.setRenderTarget(m === saida ? null : claro);
        pedidos.push(renderer.compileAsync(placa, olho));
      }
      renderer.setRenderTarget(null);
      await Promise.all(pedidos);
    },
    desenhar() {
      renderer.setRenderTarget(alvo);
      renderer.render(cena, camera);
      passar(filtro, claro);
      let origem = claro;
      for (const [i, [horizontal, vertical]] of niveis.entries()) {
        const { mapa, passo } = borroes[i].uniforms;
        mapa.value = origem.texture;
        passo.value.set(1 / horizontal.width, 0);
        passar(borroes[i], horizontal);
        mapa.value = horizontal.texture;
        passo.value.set(0, 1 / horizontal.height);
        passar(borroes[i], vertical);
        origem = vertical;
      }
      passar(soma, niveis[0][0]);
      passar(saida, null);
    },
    dispose() {
      geometria.dispose();
      for (const m of [filtro, ...borroes, soma, saida]) m.dispose();
      for (const a of [alvo, claro, ...niveis.flat()]) a.dispose();
    },
  };
}
