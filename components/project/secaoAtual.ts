"use client";

import { useSyncExternalStore } from "react";

function assinarRolagem(avisar: () => void) {
  window.addEventListener("scroll", avisar, { passive: true });
  window.addEventListener("resize", avisar);
  return () => {
    window.removeEventListener("scroll", avisar);
    window.removeEventListener("resize", avisar);
  };
}

/** Última seção cujo título já passou da linha de leitura da tela. */
function lerSecao(ids: readonly string[]): string {
  const linha = window.innerHeight * 0.45;
  return (
    ids.findLast((id) => {
      const titulo = document.getElementById(id);
      return titulo !== null && titulo.getBoundingClientRect().top < linha;
    }) ?? ids[0]
  );
}

/** Seção da ficha em leitura. Sem script, nenhuma. */
export function useSecaoAtual(ids: readonly string[]): string {
  return useSyncExternalStore(
    assinarRolagem,
    () => lerSecao(ids),
    () => "",
  );
}
