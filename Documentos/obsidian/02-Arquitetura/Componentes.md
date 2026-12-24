---
tipo: arquitetura
nivel: 2
atualizado: 2026-12-24
referencia: master b445f60
---

# Componentes

Voltar: [[INDEX]] · Relacionadas: [[Arquitetura-Geral]], [[Fluxos]], [[Testes]]

Papéis conferidos nos comentários e exports dos arquivos da `master`. Componentes sem
`"use client"` são Server Components.

## `lib/`

| Arquivo            | Papel                                                                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/content.ts`   | Único acesso ao conteúdo: `getPerfil`, `getProjetos`, `getProjetoBySlug`, `getProjetosImplementados`, `getRoadmap`; valida e lança erro |
| `lib/types.ts`     | `Projeto`, `ProjetoImplementado`, `PerfilProfissional`, `DecisaoRelevante`, enums de status e natureza                                  |
| `lib/site.ts`      | `SITE_URL`, `SITE_NAME`, `SITE_LOCALE`; origem só de configuração de build                                                              |
| `lib/labels.ts`    | Rótulos e estados derivados (`estadoRepositorio`: público, privado, indisponível; placeholder de e-mail)                                |
| `lib/ci.ts`        | `ETAPAS_INTEGRACAO_CONTINUA`, exibidas na home; `tests/unit/ci.test.ts` falha se divergirem de `.github/workflows/ci.yml`               |
| `lib/universo.ts`  | Conteúdo → astros e constelações da home                                                                                                |
| `lib/astros.ts`    | Ilustrações dos astros nas rotas internas                                                                                               |
| `lib/og-image.tsx` | Renderer compartilhado das imagens Open Graph                                                                                           |

## `components/`

| Arquivo                                                                      | Cliente            | Papel                                                                    |
| ---------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| `components/layout/Header.tsx`                                               | sim                | Navegação principal                                                      |
| `components/layout/Footer.tsx`                                               | não                | Links essenciais e titularidade do conteúdo                              |
| `components/layout/OrdemRodape.tsx`                                          | sim                | Ordem do rodapé na home e nas rotas internas                             |
| `components/layout/Astro.tsx`                                                | não                | Imagem de astro nas rotas internas                                       |
| `components/layout/FragmentHistory.tsx`                                      | sim                | Mantém URL e conteúdo coerentes no Voltar/Avançar com fragmentos (F1/A1) |
| `components/universo/Catalogo.tsx`                                           | não                | Página completa da home, no servidor                                     |
| `components/universo/Universo.tsx`                                           | sim                | Ciclo de vida da cena, painel, endereços e pausa do movimento            |
| `components/universo/Painel.tsx`                                             | via `Universo.tsx` | Leitura de um astro                                                      |
| `components/universo/contexto.ts`                                            | via `Universo.tsx` | Preferências e contexto do navegador                                     |
| `components/universo/cena/`                                                  | via `Universo.tsx` | Three.js, em pacote próprio                                              |
| `components/project/AtalhosFicha.tsx`, `components/project/PlanetaFicha.tsx` | sim                | Atalhos e planeta da ficha, com a seção em leitura                       |
| `components/project/secaoAtual.ts`                                           | sim                | Seção em leitura na ficha                                                |
| `components/project/secoesFicha.ts`                                          | não                | Lista das seções da ficha                                                |
| `components/home/BuildEvidence.tsx`                                          | não                | Comprovação disponível sem hidratação                                    |
| `components/project/ProjectCard.tsx`                                         | não                | Cartão de projeto implementado; FR-006a dispensa só a imagem             |
| `components/project/EvidenceLink.tsx`                                        | não                | Links de demonstração e código, disponíveis primeiro                     |
| `components/project/ProjectImage.tsx`                                        | não                | Ficha decorativa com fallback neutro (F4)                                |
| `components/project/ProjectMark.tsx`                                         | não                | Marca de autoria decorativa                                              |
| `components/project/ProjectRecordFooter.tsx`                                 | não                | Rodapé de registro da ficha                                              |
| `components/project/ProjectStatusBadge.tsx`                                  | não                | Selo de status                                                           |

## `app/`

`app/layout.tsx` (fonte variável servida pelo próprio site, metadados base), `app/error.tsx` (cliente;
preserva o `digest` para investigação), `app/not-found.tsx`, `app/icon.tsx`, `app/opengraph-image.tsx`,
`app/robots.ts`, `app/sitemap.ts` e as rotas descritas em [[Arquitetura-Geral]].

## Ao alterar o schema de conteúdo

Atualizar juntos: `lib/types.ts`, as listas `REQUIRED_*` de `lib/content.ts`, todos os JSONs de
`content/` e `tests/unit/content.test.ts`. Usar a skill `novo-projeto-conteudo`.
