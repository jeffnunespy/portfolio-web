import Link from "next/link";
import type { Metadata } from "next";
import Astro from "../components/layout/Astro";
import SaidaNativa from "../components/layout/SaidaNativa";
import { SONDA } from "../lib/astros";
import { getProjetosImplementados, getRoadmap } from "../lib/content";

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "A página solicitada não está disponível no portfólio.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const implementados = getProjetosImplementados();
  const planejados = getRoadmap();

  return (
    <section className="message-page message-page--not-found" data-generic-not-found>
      <SaidaNativa />
      <Astro imagem={SONDA} className="sonda" sizes="(max-width: 800px) 90vw, 50vw" imediata />
      <div className="message-page__layout">
        <div className="message-page__body">
          <h1>Página não encontrada</h1>
          <p className="page-intro__meta">HTTP 404 · Registro inexistente</p>
          <p>A página que você procura não existe ou foi removida.</p>
          <div className="message-page__actions">
            <Link className="button button--primary button--solid" href="/">
              Voltar para a página inicial
            </Link>
            <Link className="button button--secondary" href="/projetos">
              Ver todos os projetos
            </Link>
          </div>
        </div>
        <dl className="message-page__record">
          <div>
            <dt>Acervo publicado</dt>
            <dd>
              {implementados.length} {implementados.length === 1 ? "ficha" : "fichas"}
            </dd>
          </div>
          <div>
            <dt>Escopo planejado</dt>
            <dd>
              {planejados.length} {planejados.length === 1 ? "entrada" : "entradas"}
            </dd>
          </div>
          <div>
            <dt>Destino de retorno</dt>
            <dd>Página inicial</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
