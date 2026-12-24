import { getPerfil } from "../lib/content";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage, truncar } from "../lib/og-image";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Portfólio profissional";

export default function Image() {
  const perfil = getPerfil();

  return renderOgImage({
    astro: "estrela",
    indice: "Registro 001 · Portfólio profissional",
    titulo: perfil.tituloPosicionamento,
    descricao: truncar(perfil.descricaoPosicionamento, 160),
  });
}
