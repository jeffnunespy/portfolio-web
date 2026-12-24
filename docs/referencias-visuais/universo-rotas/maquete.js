// O planeta abre e fecha com a leitura; sem script, fica aberto no núcleo.
const vistas = document.querySelectorAll("[data-vista]");
const secoes = [...document.querySelectorAll("[data-camada]")];
if (vistas.length) {
  const atualizar = () => {
    const meio = innerHeight * 0.45;
    const s = secoes.filter((x) => x.getBoundingClientRect().top < meio).at(-1) ?? secoes[0];
    vistas.forEach((v) => v.classList.toggle("ativa", v.dataset.vista === s.dataset.camada));
    document.querySelectorAll(".camadas a").forEach((a) => {
      if (a.hash === `#${s.id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", atualizar, { passive: true });
  atualizar();
}
