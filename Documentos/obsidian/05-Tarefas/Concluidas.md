---
tipo: tarefas
nivel: 3
atualizado: 2026-11-19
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

## Auditorias e PRs integrados

| Frente   | Tarefas    | PRs                                              | Resultado resumido                                                                      |
| -------- | ---------- | ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| AUD01    | —          | #29 (`8b3377a`)                                  | Reprodutibilidade, contagem de destaques reais                                          |
| AUD02    | —          | #30, #31, #34, #35                               | Actions por SHA, faixas e scripts, headers/CSP, Node 24                                 |
| AUD03    | T112–T117  | #36, #40, #41, #44, #46, #47, #51, #52, #53, #54 | Fallback de imagem, links de código, histórico, 404, contratos; concluída com ressalvas |
| AUD04    | —          | #50                                              | Identidade e cartões de compartilhamento                                                |
| AUD05    | T118–T120  | #55                                              | Tags WCAG 2.2 no axe, cores forçadas, medida de leitura                                 |
| AUD06    | T121       | #58                                              | `og:type` em todas as rotas públicas                                                    |
| AUD09    | T122, T123 | #59                                              | Seleção de destaques e matriz de metadados (checkboxes ainda abertas)                   |
| AUD10    | —          | #60                                              | `@types/node` na major 24, mock corrigido                                               |
| AUD11    | AUD11-001  | #63 (`af40e66`)                                  | Deployment Check `quality` documentado e espera pela aprovação observada em Production  |
| Processo | —          | #42, #48                                         | CI sem duplicação; governança simplificada                                              |

O #65 integrou a retrospectiva revisada de AUD01–AUD11. A proposta A1/O1 (#62) segue em [[Pendentes]].

AUD07 e AUD08 terminaram em diagnóstico sem PR de correção (DEC-014).
