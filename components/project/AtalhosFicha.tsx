"use client";

import { useSecaoAtual } from "./secaoAtual";
import { IDS_SECOES, SECOES_FICHA } from "./secoesFicha";

/** Âncoras nativas; o script só marca a seção em leitura. */
export default function AtalhosFicha() {
  const atual = useSecaoAtual(IDS_SECOES);

  return (
    <nav className="project-detail__nav" aria-label="Nesta ficha">
      <ul role="list">
        {SECOES_FICHA.map(({ id, rotulo, legenda }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === atual ? "true" : undefined}>
              {rotulo}
            </a>
            {/* A camada é a metáfora do planeta, também decorativo: fica fora do link
                para o rótulo visível e o nome acessível serem o mesmo. */}
            <small aria-hidden="true">{legenda}</small>
          </li>
        ))}
      </ul>
    </nav>
  );
}
