---
tipo: tarefas
nivel: 2
atualizado: 2026-11-19
fontes:
  - specs/001-experiencia-publica-inicial/tasks.md (master)
  - docs/audits/STATUS.md (master)
  - docs/GUIA_LICOES_APRENDIDAS.md §8
---

# Pendentes

Voltar: [[INDEX]] · Relacionadas: [[Em-Andamento]], [[Concluidas]], [[Problemas-Conhecidos]]

A tarefa oficial vive em `tasks.md`, issue ou PR; aqui fica só o índice. Riscos sem ação
definida ficam em [[Problemas-Conhecidos]].

## Tarefas e acompanhamentos abertos

| ID              | O que falta                                                                                                 | Responsável / gatilho                                              | Fonte                               |
| --------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------- |
| T055            | Inspeções humanas: teclado, foco, headings, zoom 200%, leitor de tela real, aparelho físico, links, preview | Proprietário; revisão até 2026-12-04 ou antes de mudança relevante | `tasks.md`, #36                     |
| F5              | Riscos residuais do fallback de imagem: alto contraste real, impressão, lazy, rasterização                  | Proprietário; gatilhos do #36                                      | `STATUS.md`                         |
| #49             | Riscos A/C/B-skip/L após #47                                                                                | Proprietário; reabrir só por fato discriminante novo               | issue #49                           |
| AUD11-A1/O1     | Decidir se a branch deve estar atualizada antes do merge                                                    | Proprietário; #62 em rascunho                                      | [[Em-Andamento]]                    |
| AUD12–AUD14     | Citadas como pendentes; escopo **não registrado** no repositório                                            | **A verificar** com o proprietário                                 | Guia de lições §2.1                 |
| Dependabot      | Triar #33, #37, #56, #64 e o patch de segurança do Next.js (#67)                                            | Revisão + `quality`; sem merge automático                          | [[Dependencias]]                    |
| Node 2026-11-11 | Conferir publicação e aplicabilidade das correções de segurança anunciadas                                  | **A verificar**                                                    | Guia de lições §8.1                 |
| DAST            | Adotar ZAP/WSTG/Nuclei — exige spec, plano e tarefas antes                                                  | Iniciativa futura, não iniciada                                    | `docs/PLANO_AVALIACAO_SEGURANCA.md` |

## Manutenção documental

| Item                                                                                          | Fonte prevalente         |
| --------------------------------------------------------------------------------------------- | ------------------------ |
| Marcar T122/T123 em `tasks.md` após confirmar o parecer final do #59                          | #59                      |
| Atualizar a frase "AUD05 não iniciada" em `docs/audits/STATUS.md`                             | #55                      |
| Atualizar `docs/DEVELOPMENT_PLAN.md` (Vercel já configurada)                                  | `docs/ACTIVE_CONTEXT.md` |
| Decidir o destino de `AUDITORIA-SEGURANCA.md` e da cópia local do guia já integrado no #65    | Proprietário             |
| Reconciliar a nota de verificação pendente em `CONTRIBUTING.md`                               | #63, guia de lições §8.2 |
| Definir o estado formal das revisões Impeccable de 2026-10-23/24                              | `STATUS.md` (histórico)  |
| Separar do PR do Segundo Cérebro o rascunho local da AUD11 e decidir o destino de `stash@{0}` | [[Estado-Atual]]         |
