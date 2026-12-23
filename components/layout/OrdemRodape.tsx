"use client";

import { usePathname } from "next/navigation";
import { Fragment, type ReactNode } from "react";

/**
 * Na home, as rotas precedem o contato, à esquerda dele. Nas internas o contato
 * abre o rodapé. A troca é feita no documento, e não por CSS, para o foco seguir
 * a ordem visual (FR-021). As chaves fazem o React mover os blocos em vez de
 * recriá-los, o que preserva o link acionado.
 */
export default function OrdemRodape({ rotas, contato }: { rotas: ReactNode; contato: ReactNode }) {
  const blocos = [
    <Fragment key="rotas">{rotas}</Fragment>,
    <Fragment key="contato">{contato}</Fragment>,
  ];
  return usePathname() === "/" ? blocos : blocos.reverse();
}
