---
tipo: arquitetura
nivel: 2
atualizado: 2026-12-24
referencia: master b445f60
fontes:
  - package.json (master)
  - CONTRIBUTING.md
  - docs/GUIA_LICOES_APRENDIDAS.md
  - GitHub (PRs abertos, 2026-12-24)
---

# Dependências

Voltar: [[INDEX]] · Relacionadas: [[Stack-Tecnologica]], [[Problemas-Conhecidos]]

## Produção

Somente `next`, `react`, `react-dom` e `three` (#82). Qualquer dependência nova exige justificativa
(constituição III) e autorização do proprietário.

## Desenvolvimento

`@axe-core/playwright`, `@eslint/compat`, `@playwright/test`, `@testing-library/jest-dom`,
`@testing-library/react`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/three`,
`@vitejs/plugin-react`, `eslint`, `eslint-config-next`, `eslint-config-prettier`, `jsdom`,
`prettier`, `typescript`, `vitest`. Versões em [[Stack-Tecnologica]].

## Políticas de instalação

- `npm ci` no CI e na Vercel; `engine-strict` recusa Node/npm fora de `engines`.
- `allowScripts`: `unrs-resolver` negado, `fsevents` permitido nas versões listadas (#31).
- CI bloqueia vulnerabilidade alta/crítica de produção (`npm audit --omit=dev --audit-level=high`);
  a auditoria completa é informativa.
- Atualizar React e React DOM juntos (LA-015 do guia de lições).
- Tipos Node na mesma major do runtime (LA-035, #60).

## Atualizações abertas (Dependabot)

| PR  | Escopo                                      | Aberto em  | `quality` em 2026-12-24 |
| --- | ------------------------------------------- | ---------- | ----------------------- |
| #33 | Vitest 4.1.12 → 5.1.0; substituído pelo #91 | 2026-10-28 | Falhou                  |
| #76 | `cross-spawn` 7.0.6 → 7.1.2                 | 2026-12-10 | Passou                  |
| #77 | `actions/setup-node` 7.1.0 → 7.2.0          | 2026-12-12 | Passou                  |
| #79 | Grupo de desenvolvimento, 10 atualizações   | 2026-12-12 | Passou                  |
| #80 | Vite 8.3.5 → 8.4.5                          | 2026-12-17 | Passou                  |
| #81 | Grupo Next, 2 atualizações                  | 2026-12-19 | Falhou                  |
| #83 | `semver` 7.8.5 → 7.8.6                      | 2026-12-24 | Passou                  |

A causa das falhas não foi analisada. A branch precisa conter a `master` vigente antes do merge (#62).
Majors de Next/React são nível 3 e exigem revalidar a navegação por fragmento nos três motores.

## Limitações conhecidas

- Aviso moderado em `semver` até 7.8.5 (GHSA-rfgr-cjwv-66j6), na árvore de produção via `sharp`. **A
  verificar** se o #83 alcança essa cópia.
- Plugins transitivos de `eslint-config-next` não declaram peer compatível com ESLint 10; o lint passa.
- Avisos da AUD10 (`minimatch` na árvore de desenvolvimento, Undici e fast-xml-parser em Actions)
  com aplicabilidade parcialmente inconclusiva. Ver [[Problemas-Conhecidos]].
