import type { Camada } from "../../lib/astros";

interface SecaoFicha {
  id: string;
  rotulo: string;
  /** Camada do planeta aberta durante a leitura da seção. */
  camada: Camada;
  /** Nome da camada mostrado sob o rótulo, como no painel da home. */
  legenda: string;
}

export const SECOES_FICHA: readonly SecaoFicha[] = [
  { id: "contexto", rotulo: "Contexto", camada: "nucleo", legenda: "núcleo" },
  {
    id: "minha-responsabilidade",
    rotulo: "Minha responsabilidade",
    camada: "nucleo",
    legenda: "núcleo",
  },
  { id: "decisoes", rotulo: "Decisões", camada: "manto", legenda: "manto" },
  { id: "entrega", rotulo: "Entrega", camada: "crosta", legenda: "crosta" },
  { id: "limitacoes", rotulo: "Limitações", camada: "crosta", legenda: "atmosfera" },
];

export const IDS_SECOES = SECOES_FICHA.map(({ id }) => id);
