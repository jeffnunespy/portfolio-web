---
tipo: tarefas
nivel: 3
atualizado: 2026-12-25
fontes:
  - git log --first-parent origin/master
  - docs/audits/STATUS.md (master)
  - docs/GUIA_LICOES_APRENDIDAS.md §2
---

# Concluídas

Voltar: [[INDEX]] · Relacionadas: [[Registro-de-Mudancas]], [[Solucoes-Aplicadas]]

Concluído significa integrado na `master` com evidência registrada no PR. Não significa
conformidade integral nem encerramento dos acompanhamentos de [[Pendentes]].

## Feature 001 — fases 1–24 (Histórico)

Fases 1–23 entregues (setup, US1–US4, polish, hardening, roadmap, currículo, carregamento,
migrações visuais, publicação), exceto T055. Fase 24 (T112) concluída no #40 e superada pela
decisão de código público no #53. Detalhe em `docs/DEVELOPMENT_PLAN.md` e `tasks.md`.

## Feature 002 — Universo Portfólio (Histórico, 2026-12-24)

Integrada no #82 (`b445f60`) e publicada. Concluídas T201–T221, T223–T226 e T230. A T222 segue aberta, e
T227–T229 formam o backlog em [[Pendentes]]. Detalhe em `specs/002-universo-portfolio/tasks.md`.

## Auditorias e PRs integrados

| Frente     | Tarefas         | PRs                                              | Resultado resumido                                                                             |
| ---------- | --------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| AUD01      | —               | #29 (`8b3377a`)                                  | Reprodutibilidade, contagem de destaques reais                                                 |
| AUD02      | —               | #30, #31, #34, #35                               | Actions por SHA, faixas e scripts, headers/CSP, Node 24                                        |
| AUD03      | T112–T117       | #36, #40, #41, #44, #46, #47, #51, #52, #53, #54 | Fallback de imagem, links de código, histórico, 404, contratos; concluída com ressalvas        |
| AUD04      | —               | #50                                              | Identidade e cartões de compartilhamento                                                       |
| AUD05      | T118–T120       | #55                                              | Tags WCAG 2.2 no axe, cores forçadas, medida de leitura                                        |
| AUD06      | T121            | #58                                              | `og:type` em todas as rotas públicas                                                           |
| AUD09      | T122, T123      | #59                                              | Seleção de destaques e matriz de metadados                                                     |
| AUD10      | —               | #60                                              | `@types/node` na major 24, mock corrigido                                                      |
| AUD11      | AUD11-001       | #63 (`af40e66`)                                  | Deployment Check `quality` documentado e espera pela aprovação observada em Production         |
| AUD11      | A1/O1           | #62 (`32994cd`)                                  | Branch atualizada exigida antes do merge                                                       |
| AUD12      | —               | #68                                              | Diagnóstico de conteúdo e recuperação de Production                                            |
| AUD13      | T124            | #69                                              | Aviso de privacidade; concluída com ressalvas                                                  |
| AUD14      | —               | #70, #71, #72                                    | Conteúdo e experiência pública; programa AUD01–AUD14 encerrado                                 |
| Runtime    | —               | #74                                              | Node.js 24.22.3                                                                                |
| Processo   | —               | #42, #48                                         | CI sem duplicação; governança simplificada                                                     |
| Dependabot | T231, T235–T237 | #76, #77, #85–#93                                | Next.js 16.5.3 e 404, Vitest 5, `npm audit` sem alertas; T232–T234 seguem abertas              |
| Agentes    | T238            | #95                                              | Papéis de revisão do Claude Code, revisão isolada e bloqueio de credenciais; T239 segue aberta |

O #65 integrou a retrospectiva revisada de AUD01–AUD11.

AUD07 e AUD08 terminaram em diagnóstico sem PR de correção (DEC-014).
