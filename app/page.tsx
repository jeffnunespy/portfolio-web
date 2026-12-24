import type { Metadata } from "next";
import Catalogo from "../components/universo/Catalogo";
import Universo from "../components/universo/Universo";
import { getPerfil, getProjetosImplementados, getRoadmap } from "../lib/content";
import { montarAstros, montarConstelacoes } from "../lib/universo";

export function generateMetadata(): Metadata {
  const perfil = getPerfil();
  return {
    title: { absolute: `${perfil.nome} — ${perfil.tituloPosicionamento}` },
    description: perfil.descricaoPosicionamento,
    alternates: { canonical: "/" },
  };
}

export default function Home() {
  const perfil = getPerfil();
  const implementados = getProjetosImplementados();
  const planejados = getRoadmap();
  const destaques = implementados.filter((p) => p.destaque).slice(0, 6);
  const noUniverso = [...destaques, ...planejados];

  return (
    <Universo
      nome={perfil.nome}
      posicionamento={perfil.tituloPosicionamento}
      astros={montarAstros(perfil, noUniverso)}
      constelacoes={montarConstelacoes(noUniverso)}
    >
      <Catalogo
        perfil={perfil}
        implementados={implementados}
        destaques={destaques}
        planejados={planejados}
      />
    </Universo>
  );
}
