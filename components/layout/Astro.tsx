import type { ImagemAstro } from "../../lib/astros";

export interface AstroProps {
  imagem: ImagemAstro;
  className?: string;
  /** Largura exibida, no formato do atributo `sizes`. */
  sizes: string;
  /** Imagem da primeira tela: não espera a rolagem para ser baixada. */
  imediata?: boolean;
}

/**
 * Ilustração decorativa de um astro; o texto ao lado carrega a informação. O telefone
 * recebe sempre o arquivo menor: em tela densa, o navegador escolheria o maior, três
 * vezes mais pesado, e a ilustração chegaria segundos depois do texto em rede lenta.
 */
export default function Astro({ imagem, className, sizes, imediata = false }: AstroProps) {
  const { nome, largura, altura } = imagem;
  const base = `/images/universo/${nome}`;

  return (
    <picture className={`astro${className ? ` ${className}` : ""}`}>
      <source media="(max-width: 500px)" srcSet={`${base}-640.webp`} />
      <img
        src={`${base}.webp`}
        srcSet={`${base}-640.webp 640w, ${base}.webp ${largura}w`}
        sizes={sizes}
        width={largura}
        height={altura}
        alt=""
        decoding="async"
        loading={imediata ? undefined : "lazy"}
        fetchPriority={imediata ? "high" : undefined}
      />
    </picture>
  );
}
