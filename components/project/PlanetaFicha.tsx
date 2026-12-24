"use client";

import { imagemPlaneta, type Camada } from "../../lib/astros";
import Astro from "../layout/Astro";
import { useSecaoAtual } from "./secaoAtual";
import { IDS_SECOES, SECOES_FICHA } from "./secoesFicha";

const CAMADAS: readonly Camada[] = ["nucleo", "manto", "crosta"];

/**
 * O planeta do projeto acompanha a leitura: abre no núcleo e se fecha até a
 * crosta. Sem script ou em tela estreita, fica no núcleo.
 */
export default function PlanetaFicha({ slug }: { slug: string }) {
  const atual = useSecaoAtual(IDS_SECOES);
  const aberta = SECOES_FICHA.find(({ id }) => id === atual)?.camada ?? "nucleo";

  if (!imagemPlaneta(slug)) return null;
  return (
    <div className="project-detail__planeta" aria-hidden="true">
      {CAMADAS.map((camada) => {
        const imagem = imagemPlaneta(slug, camada);
        return imagem ? (
          <Astro
            key={camada}
            imagem={imagem}
            className={camada === aberta ? "astro--aberto" : undefined}
            sizes="(max-width: 800px) 26rem, 62vw"
            imediata={camada === "nucleo"}
          />
        ) : null;
      })}
    </div>
  );
}
