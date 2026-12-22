// Mede rotas de um servidor de produção já aberto, em condições de celular
// simulado (390×844, CPU 4× mais lenta, 1,6 Mbps, 150 ms). Uso:
//   node scripts/medir-desempenho.mjs <origem> <saida.json> [rota ...]
// Compare apenas resultados obtidos na mesma máquina e sem carga concorrente.
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const [origem, saida, ...rotas] = process.argv.slice(2);
if (!origem || !saida) {
  console.error("Uso: node scripts/medir-desempenho.mjs <origem> <saida.json> [rota ...]");
  process.exit(1);
}
const EXECUCOES = 5;
const mediana = (valores) => [...valores].sort((a, b) => a - b)[Math.floor(valores.length / 2)];

// MEDIR_GPU=1 usa a GPU da máquina, para a cena 3D da home entrar na medida.
const navegador = await chromium.launch({
  args: process.env.MEDIR_GPU
    ? ["--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist"]
    : [],
});

async function medir(rota) {
  const contexto = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const pagina = await contexto.newPage();
  const cdp = await contexto.newCDPSession(pagina);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  // Só o JavaScript que o HTML pede conta como inicial; o restante é sob demanda.
  const scripts = new Map();
  let bytes = 0;
  cdp.on("Network.responseReceived", ({ requestId, type, response }) => {
    if (type === "Script") scripts.set(requestId, new URL(response.url).pathname);
  });
  const tamanhos = new Map();
  cdp.on("Network.loadingFinished", ({ requestId, encodedDataLength }) => {
    bytes += encodedDataLength;
    if (scripts.has(requestId)) tamanhos.set(scripts.get(requestId), encodedDataLength);
  });
  await pagina.addInitScript(() => {
    const m = { lcp: 0, cls: 0, longas: [] };
    Reflect.set(window, "__medidas", m);
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.lcp = e.startTime))).observe({
      type: "largest-contentful-paint",
      buffered: true,
    });
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => (m.cls += e.hadRecentInput ? 0 : e.value)),
    ).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) =>
      l
        .getEntries()
        .forEach((e) => m.longas.push([Math.round(e.startTime), Math.round(e.duration)])),
    ).observe({ type: "longtask", buffered: true });
  });

  await pagina.goto(`${origem}${rota}`, { waitUntil: "load" });
  await pagina.waitForTimeout(4000);
  const html = await (await contexto.request.get(`${origem}${rota}`)).text();
  const medidas = await pagina.evaluate(() => ({
    ...Reflect.get(window, "__medidas"),
    load: performance.timing.loadEventEnd - performance.timing.navigationStart,
  }));
  await contexto.close();

  const iniciais = [...tamanhos].filter(([caminho]) => html.includes(caminho));
  const soma = (lista) => lista.reduce((total, [, n]) => total + n, 0);
  return {
    lcp: Math.round(medidas.lcp),
    cls: Number(medidas.cls.toFixed(4)),
    load: medidas.load,
    maiorTarefa: Math.max(0, ...medidas.longas.map(([, duracao]) => duracao)),
    bloqueio: medidas.longas.reduce((t, [, duracao]) => t + Math.max(0, duracao - 50), 0),
    jsInicial: soma(iniciais),
    jsTotal: soma([...tamanhos]),
    bytes,
  };
}

const resultado = {};
for (const rota of rotas.length ? rotas : ["/"]) {
  const execucoes = [];
  for (let i = 0; i < EXECUCOES; i++) execucoes.push(await medir(rota));
  const medianas = Object.fromEntries(
    Object.keys(execucoes[0]).map((chave) => [chave, mediana(execucoes.map((e) => e[chave]))]),
  );
  resultado[rota] = { medianas, execucoes };
  console.log(rota, JSON.stringify(medianas));
}
await navegador.close();
writeFileSync(saida, `${JSON.stringify(resultado, null, 2)}\n`);
