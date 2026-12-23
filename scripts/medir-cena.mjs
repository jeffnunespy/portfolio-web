// Mede a cena 3D da home na GPU da máquina, em um servidor de produção aberto:
// tarefas longas na preparação, fluidez no mapa e recursos após idas e voltas.
// Uso: node scripts/medir-cena.mjs <origem> [argumentos do Chromium]
// CPU=4 simula um processador 4× mais lento, como em SC-206. Não use na máquina do
// proprietário: a GPU dela travou sob sobrecarga (specs/002, plano, D7).
import { chromium } from "@playwright/test";

const [origem, ...extras] = process.argv.slice(2);
if (!origem) {
  console.error("Uso: node scripts/medir-cena.mjs <origem> [--use-angle=gl-egl ...]");
  process.exit(1);
}
const args = extras.length
  ? extras
  : ["--use-angle=gl-egl", "--enable-gpu", "--ignore-gpu-blocklist"];
const cpu = Number(process.env.CPU) || 1;
const mediana = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];

const navegador = await chromium.launch({ args });
// Sem waitForSelector: o handle devolvido prenderia o DOM antigo na memória.
const esperar = (pagina) =>
  pagina.waitForFunction(() => !!document.querySelector('[data-cena="pronta"]'), null, {
    timeout: 60_000,
  });

async function preparar(viewport) {
  const pagina = await navegador.newPage({ viewport });
  const cdp = await pagina.context().newCDPSession(pagina);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await pagina.addInitScript(() => {
    const longas = [];
    Reflect.set(window, "__longas", longas);
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => longas.push([Math.round(e.startTime), Math.round(e.duration)])),
    ).observe({ type: "longtask", buffered: true });
  });
  await pagina.goto(origem, { waitUntil: "load" });
  const carga = await pagina.evaluate(() => Math.round(performance.now()));
  await esperar(pagina);
  const pronta = await pagina.evaluate(() => Math.round(performance.now()));
  await pagina.waitForTimeout(1500);
  const longas = await pagina.evaluate(() => Reflect.get(window, "__longas"));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  return { pagina, cdp, carga, pronta, longas };
}

const quadros = (pagina, ms) =>
  pagina.evaluate(
    (duracao) =>
      new Promise((ok) => {
        const deltas = [];
        let anterior = performance.now();
        const inicio = anterior;
        requestAnimationFrame(function passo(agora) {
          deltas.push(agora - anterior);
          anterior = agora;
          if (agora - inicio < duracao) requestAnimationFrame(passo);
          else ok(deltas.slice(5));
        });
      }),
    ms,
  );

for (const [nome, viewport] of [
  ["desktop 1280×800", { width: 1280, height: 800 }],
  ["celular 390×844", { width: 390, height: 844 }],
]) {
  const { pagina, cdp, carga, pronta, longas } = await preparar(viewport);
  console.log(`\n${nome}: carga ${carga} ms, cena pronta ${pronta} ms (CPU ${cpu}×)`);
  console.log(`  tarefas longas [início, duração]: ${JSON.stringify(longas)}`);
  await pagina.getByRole("button", { name: "Ir direto ao mapa" }).click();
  await pagina.waitForTimeout(3000);
  const mapa = await quadros(pagina, 4000);
  await pagina.keyboard.press("ArrowRight");
  await pagina.keyboard.press("ArrowRight");
  const voo = await quadros(pagina, 4000);
  for (const [cena, deltas] of [
    ["mapa", mapa],
    ["voo ao planeta", voo],
  ]) {
    const fps = 1000 / mediana(deltas);
    const p95 = [...deltas].sort((a, b) => a - b)[Math.floor(deltas.length * 0.95)];
    console.log(`  ${cena}: mediana ${fps.toFixed(0)} quadros/s, p95 ${p95.toFixed(1)} ms`);
  }
  const memoria = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    return (usedSize / 1048576).toFixed(1);
  };
  if (viewport.width > 900) {
    const antes = await memoria();
    const serie = [];
    for (let i = 0; i < 10; i++) {
      await pagina.locator('.site-header a[href="/sobre"]').click();
      await pagina.waitForURL("**/sobre");
      await pagina.locator('.site-header nav a[href="/"]').click();
      await esperar(pagina);
      if (i % 3 === 0) serie.push(await memoria());
    }
    console.log(`  memória JS (MB): ${antes} antes; ${serie.join(", ")} nas idas 1, 4, 7 e 10`);
    console.log(`  telas no documento: ${await pagina.locator("canvas").count()}`);
  }
  await pagina.close();
}
await navegador.close();
