---
tipo: arquitetura
nivel: 2
atualizado: 2026-11-19
referencia: master 1232b3d
fontes:
  - package.json (master)
  - CONTRIBUTING.md
  - docs/GUIA_LICOES_APRENDIDAS.md
  - GitHub (PRs abertos, 2026-11-19)
---

# Dependências

Voltar: [[INDEX]] · Relacionadas: [[Stack-Tecnologica]], [[Problemas-Conhecidos]]

## Produção

Somente `next`, `react` e `react-dom`. Qualquer dependência nova exige justificativa
(constituição III) e autorização do proprietário.

## Desenvolvimento

`@axe-core/playwright`, `@eslint/compat`, `@playwright/test`, `@testing-library/jest-dom`,
`@testing-library/react`, `@types/node`, `@types/react`, `@types/react-dom`,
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

| PR  | Escopo                                              | Aberto em  |
| --- | --------------------------------------------------- | ---------- |
| #33 | Vitest 4.1.12 → 5.0.5 (major)                       | 2026-10-28 |
| #37 | Grupo React, 4 atualizações                         | 2026-10-31 |
| #56 | Grupo Next, 2 atualizações                          | 2026-11-07 |
| #64 | Grupo de desenvolvimento, 8 atualizações            | 2026-11-14 |
| #67 | Next.js 16.4.2 → 16.4.5, com correções de segurança | 2026-11-17 |

O #61 foi fechado sem merge. A retrospectiva (LA-044) registra falha de acessibilidade no
#64 ainda a triar. O CI atual consta em cada PR. Majors de Next/React são nível 3
e exigem revalidar a navegação por fragmento nos três motores.

## Limitações conhecidas

- Plugins transitivos de `eslint-config-next` não declaram peer compatível com ESLint 10; o lint passa.
- Avisos da AUD10 (`minimatch` na árvore de desenvolvimento, Undici e fast-xml-parser em Actions)
  com aplicabilidade parcialmente inconclusiva. Ver [[Problemas-Conhecidos]].
