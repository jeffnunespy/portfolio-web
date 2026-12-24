---
tipo: tarefas
nivel: 2
atualizado: 2026-12-24
fontes:
  - specs/001-experiencia-publica-inicial/tasks.md (master)
  - specs/002-universo-portfolio/tasks.md (master)
  - PR #82, decisão do proprietário de 2026-12-24
  - docs/audits/STATUS.md (master)
  - docs/GUIA_LICOES_APRENDIDAS.md §8
---

# Pendentes

Voltar: [[INDEX]] · Relacionadas: [[Em-Andamento]], [[Concluidas]], [[Problemas-Conhecidos]]

A tarefa oficial vive em `tasks.md`, issue ou PR; aqui fica só o índice. Riscos sem ação
definida ficam em [[Problemas-Conhecidos]].

## Backlog do Universo Portfólio

Registrado no encerramento do ciclo (DEC-021). Nada aqui está em andamento, e a dispensa para o merge do #82
não vale como teste executado.

| ID   | O que falta                                                                                                  | Responsável / gatilho                   | Fonte                       |
| ---- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------- | --------------------------- |
| T055 | Inspeções humanas: teclado, foco, zoom real de 200%, leitor de tela, aparelho físico, links e `/privacidade` | Proprietário; aceite vencido, sem prazo | `tasks.md`, checklist       |
| T222 | Computador, GPU, navegadores e duração dos testes da cena, e reteste no celular após `12fddb2`               | Proprietário                            | `tasks.md` da spec 002, #82 |
| T227 | Repetir SC-206 (CPU 4×)                                                                                      | Relato de lentidão no preparo da cena   | `tasks.md` da spec 002      |
| T228 | Safari real; no WebKit automatizado, Escape às vezes trava a página                                          | Relato ou acesso a um aparelho          | `tasks.md` da spec 002      |
| T229 | P3 da cena, como o desenho oculto com o mapa em lista                                                        | Evidência de problema relevante         | `tasks.md` da spec 002, #82 |

## Outras tarefas e acompanhamentos abertos

| ID                  | O que falta                                                                                | Responsável / gatilho                                | Fonte                               |
| ------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------- |
| F5                  | Riscos residuais do fallback de imagem: alto contraste real, impressão, lazy, rasterização | Proprietário; gatilhos do #36                        | `STATUS.md`                         |
| #49                 | Riscos A/C/B-skip/L após #47                                                               | Proprietário; reabrir só por fato discriminante novo | issue #49                           |
| Dependabot          | Triar #33, #76, #77, #79, #80, #81 e #83                                                   | Revisão + `quality`; sem merge automático            | [[Dependencias]]                    |
| Integração do cofre | Referências em `AGENTS.md`/`CLAUDE.md`, hooks e links no CI (nível 3)                      | Proprietário                                         | [[Estado-Atual]], DEC-016           |
| DAST                | Adotar ZAP/WSTG/Nuclei — exige spec, plano e tarefas antes                                 | Iniciativa futura, não iniciada                      | `docs/PLANO_AVALIACAO_SEGURANCA.md` |

## Manutenção documental

| Item                                                                                       | Fonte prevalente        |
| ------------------------------------------------------------------------------------------ | ----------------------- |
| Decidir o destino de `AUDITORIA-SEGURANCA.md` e da cópia local do guia já integrado no #65 | Proprietário            |
| Definir o estado formal das revisões Impeccable de 2026-10-23/24                           | `STATUS.md` (histórico) |
