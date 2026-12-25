---
tipo: arquitetura
nivel: 2
atualizado: 2026-12-25
referencia: master dd51cf2
fontes:
  - package.json (master)
  - CONTRIBUTING.md
  - docs/GUIA_LICOES_APRENDIDAS.md
  - GitHub (PRs abertos, 2026-12-25)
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

Nenhum PR do Dependabot aberto em 2026-12-25. O ciclo de dezembro foi encerrado nos #76, #77, #85 a #89 e #91; os
#33, #79, #80, #81 e #83 foram fechados, substituídos por PRs próprios. Relatório:
`docs/audits/dependabot-2026-12-24.md`.

A branch precisa conter a `master` vigente antes do merge (#62).
Majors de Next/React são nível 3 e exigem revalidar a navegação por fragmento nos três motores.

## Limitações conhecidas

- Plugins transitivos de `eslint-config-next` não declaram peer compatível com ESLint 10; o lint passa.
- Avisos da AUD10 (`minimatch` na árvore de desenvolvimento, Undici e fast-xml-parser em Actions)
  com aplicabilidade parcialmente inconclusiva. Ver [[Problemas-Conhecidos]].
