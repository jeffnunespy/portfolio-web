"use client";

import Link from "next/link";
import { useEffect } from "react";
import Astro from "../components/layout/Astro";
import { SONDA } from "../lib/astros";

export interface ErrorPageProps {
  error: Error & { digest?: string };
  retry: () => void;
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  // Sem isto o `digest` se perde e a falha em produção fica ininvestigável:
  // é o único identificador que liga esta tela ao log do servidor.
  useEffect(() => {
    console.error("Falha ao renderizar rota", { digest: error.digest, message: error.message });
  }, [error]);

  return (
    <section className="message-page" aria-labelledby="error-title">
      <Astro imagem={SONDA} className="sonda" sizes="(max-width: 800px) 90vw, 50vw" imediata />
      <div className="message-page__layout">
        <h1 id="error-title">Não foi possível exibir esta página</h1>
        {error.digest ? <p className="page-intro__meta">Ref. {error.digest}</p> : null}
        <p role="alert">
          Tente carregar o conteúdo novamente. Se o problema continuar, volte à página inicial e
          escolha outro caminho.
        </p>
        <div className="message-page__actions">
          <button className="button button--primary button--solid" type="button" onClick={retry}>
            Tentar novamente
          </button>
          <Link className="button button--secondary" href="/">
            Voltar para a página inicial
          </Link>
        </div>
      </div>
    </section>
  );
}
