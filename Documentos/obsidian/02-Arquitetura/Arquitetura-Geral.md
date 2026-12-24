---
tipo: arquitetura
nivel: 2
atualizado: 2026-11-11
referencia: master cc96648
fontes:
  - CLAUDE.md
  - README.md
  - next.config.js
  - lib/content.ts
---

# Arquitetura geral

Voltar: [[INDEX]] · Relacionadas: [[Componentes]], [[Fluxos]], [[Dependencias]], [[Registro-de-Decisoes]]

Site Next.js 16 (App Router) + React 19 + TypeScript, pré-renderizado e servido pela Vercel.
Sem backend, banco, CMS ou autenticação. Todo o conteúdo é JSON versionado lido em tempo de build.

```mermaid
flowchart LR
  subgraph Repositorio["Repositório"]
    C["content/profile.json<br/>content/projects/*.json"]
    P["public/<br/>imagens e curriculo.pdf"]
    L["lib/content.ts<br/>leitura + validação"]
    A["app/ rotas<br/>components/"]
  end
  C --> L
  P -. existência de arquivo .-> L
  L --> A
  A -->|next build| B["HTML pré-renderizado<br/>+ imagens OG"]
  B --> V["Vercel<br/>headers e CSP de next.config.js"]
  V --> U["Visitante"]
```

## Fronteiras e invariantes

- **Ponto único de acesso ao conteúdo:** `lib/content.ts` (tipos em `lib/types.ts`). Nenhum
  componente lê `content/` diretamente.
- **Validação falha fechada:** conteúdo inválido interrompe `npm run build`; não contornar
  removendo a validação (DEC-001). Regras resumidas em [[Fluxos]].
- **Implementado vs. planejado:** `getProjetosImplementados()` retorna `ProjetoImplementado`
  (`real: true`); `getRoadmap()` alimenta `/roadmap` (DEC-004).
- **Origem pública:** `lib/site.ts` resolve `SITE_URL` só de configuração de build, nunca de
  headers recebidos. Production exige `NEXT_PUBLIC_SITE_URL` HTTPS; Preview aceita `VERCEL_URL`
  como alternativa; valor inválido interrompe o build.
- **Superfície HTTP:** `next.config.js` define headers de segurança e CSP estática fora do
  `next dev` (DEC-005); `poweredByHeader: false`; imagens `unoptimized`.
- **Cliente mínimo:** componentes `"use client"` só onde há comportamento necessário
  (`Header`, `FragmentHistory`, `app/error.tsx`).

## Rotas

| Rota               | Arquivo                                                                         | Observação                                     |
| ------------------ | ------------------------------------------------------------------------------- | ---------------------------------------------- |
| `/`                | `app/page.tsx`                                                                  | Home: posicionamento, competências, destaques  |
| `/projetos`        | `app/projetos/page.tsx`                                                         | Listagem; usa implementados e roadmap          |
| `/projetos/[slug]` | `app/projetos/[slug]/page.tsx`                                                  | Só implementados em `generateStaticParams`     |
| `/roadmap`         | `app/roadmap/page.tsx`                                                          | Projetos planejados                            |
| `/sobre`           | `app/sobre/page.tsx`                                                            | Página Sobre                                   |
| `/curriculo`       | `app/curriculo/page.tsx`                                                        | Currículo HTML + PDF em `public/curriculo.pdf` |
| 404 / erro         | `app/not-found.tsx`, `app/error.tsx`                                            | 404 útil sem JS (#46)                          |
| SEO                | `app/robots.ts`, `app/sitemap.ts`, `opengraph-image.tsx` em cada rota de `app/` | Ver skill `seo-metadata`                       |

Detalhes por módulo em [[Componentes]].
