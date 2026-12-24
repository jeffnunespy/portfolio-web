"use client";

import { useEffect } from "react";

/**
 * Entrega ao navegador os cliques em links enquanto a 404 genérica está na tela.
 *
 * Sair da 404 já é navegação de documento (Next.js 16.5, T231). Pelo App Router,
 * porém, uma saída interrompida (Esc, por exemplo) inutiliza o link: ele guarda o
 * destino pendente e ignora o segundo clique. O `<a>` nativo não tem esse limite.
 *
 * O ouvinte fica em `window`, na captura, para agir antes do `Link`, e só impede
 * que o clique chegue a ele. A ação padrão do link é preservada, inclusive com
 * teclado, nova aba e fragmentos.
 */
export default function SaidaNativa() {
  useEffect(() => {
    function aoClicar(evento: MouseEvent) {
      if (evento.target instanceof Element && evento.target.closest("a[href]")) {
        evento.stopPropagation();
      }
    }
    window.addEventListener("click", aoClicar, true);
    return () => window.removeEventListener("click", aoClicar, true);
  }, []);
  return null;
}
