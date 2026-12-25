---
tipo: projeto
nivel: 2
atualizado: 2026-12-24
referencia: master b445f60
fontes:
  - package.json (master)
  - .nvmrc
  - .npmrc
---

# Stack tecnológica

Voltar: [[INDEX]] · Relacionadas: [[Dependencias]], [[Arquitetura-Geral]], [[Testes]]

Faixas conforme `package.json` da `master`; versões resolvidas ficam em `package-lock.json`.

| Camada           | Tecnologia                                                    | Observação                                        |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| Runtime          | Node.js `^24.22.3`, `.nvmrc` 24.22.3, npm `>=11.16.0`         | `engine-strict` em `.npmrc`; DEC-009              |
| Framework        | Next.js `^16.5.3` (App Router, Turbopack)                     | Pré-renderização, sem `output: "export"`; DEC-003 |
| UI               | React / React DOM `^19.3.1`                                   | Server Components predominantes                   |
| Cena 3D          | `three` `^0.188.0`, `@types/three`                            | Pacote próprio, sob demanda e só na home; DEC-020 |
| Linguagem        | TypeScript `^5.6.3`; `@types/node` `^24.19.2`                 | Tipos alinhados à major do runtime (#60)          |
| Estilo           | CSS puro em `app/globals.css`; CSS module na cena             | Sem framework CSS; sistema em `DESIGN.md`         |
| Conteúdo         | JSON em `content/`                                            | Lido e validado por `lib/content.ts`; DEC-001     |
| Testes unitários | Vitest `^5.1.2`, Testing Library, jsdom                       | Os tipos exigem `jest-dom` 8 (T235)               |
| Testes E2E       | Playwright `^1.62.1` (Chromium no CI), `@axe-core/playwright` | WCAG 2.1 A/AA; tags 2.2 adicionadas (T118)        |
| Qualidade        | ESLint `^10.8.1` flat config, Prettier `^3.4.2`               | `next lint` não existe no Next.js 16              |
| CI               | GitHub Actions (`.github/workflows/ci.yml`), Dependabot       | Actions fixadas por SHA; job `quality`            |
| Hospedagem       | Vercel, projeto `jeff-0a6e/portfolio-web`                     | Ver [[Deploy]]                                    |

## Ferramentas de agentes

| Local                                                  | Conteúdo                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| `.claude/skills/`, `.claude/agents/`                   | Skills e agentes do Claude Code (ver [[Procedimentos]])                   |
| `.opencode/`                                           | Agentes `pr-reviewer`, `spec-reviewer`, `test-strategist` e skills        |
| `.specify/`                                            | spec-kit e constituição                                                   |
| `.github/agents/`, `.github/skills/`, `.github/hooks/` | Ferramental Impeccable, só local (fora do Git)                            |
| `.agents/`, `.codex/`, `.clinerules/`, `.impeccable/`  | Configurações de outros agentes; parte só local; não auditadas em detalhe |
