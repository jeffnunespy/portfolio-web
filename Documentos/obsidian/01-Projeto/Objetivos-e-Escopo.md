---
tipo: projeto
nivel: 2
atualizado: 2026-12-24
fontes:
  - specs/001-experiencia-publica-inicial/spec.md
  - docs/DEVELOPMENT_PLAN.md
  - docs/PROJECT.md
---

# Objetivos e escopo

Voltar: [[INDEX]] · Relacionadas: [[Visao-Geral]], [[Pendentes]], [[Concluidas]]

## Features

`002-universo-portfolio` — universo 3D na home e redesenho das rotas internas. Publicada em 2026-12-24 e com
o ciclo encerrado (DEC-021). Requisitos FR-2xx e critérios SC-2xx em `specs/002-universo-portfolio/`.

`001-experiencia-publica-inicial` — experiência pública inicial do portfólio. Precedência:
constituição > `spec.md`, `plan.md`, `tasks.md` > sugestões do agente.

| User story | Objetivo                                                | Prioridade |
| ---------- | ------------------------------------------------------- | ---------- |
| US1        | Avaliar o posicionamento profissional na página inicial | P1         |
| US2        | Consultar detalhes de um projeto específico             | P1         |
| US3        | Encontrar currículo, código-fonte e contato             | P2         |
| US4        | Conhecer o proprietário na página Sobre                 | P2         |

As fases 1–28 de `tasks.md` cobrem desde o setup até as auditorias AUD05, AUD06, AUD09 e o aviso de
privacidade (T124). Estado por tarefa em [[Pendentes]] e [[Concluidas]].

## Fora do escopo nesta fase

Fato, conforme `CLAUDE.md` e `docs/PROJECT.md`:

- backend, banco de dados, CMS e autenticação;
- coleta de dados de navegação;
- área administrativa;
- estados de loading;
- exportação estática para `out` (`output: "export"`).

## Requisitos que mais restringem mudanças

- **FR-011a:** projeto só é publicado com todos os campos obrigatórios completos; sem rascunho.
- **FR-024 / SC-007:** competência exibida exige evidência associável a projeto implementado;
  itens de roadmap não contam.
- **FR-009 / FR-009a:** código indisponível ou privado exige indicação explícita, nunca link inválido.
- **FR-020:** uso em mobile e desktop sem perda de conteúdo ou funcionalidade.
- **FR-021:** navegação completa por teclado, com tabulação na ordem visual de leitura.
- **FR-022:** conformidade WCAG 2.1 AA nas páginas públicas.
- **Princípio X:** não inventar métricas, resultados ou evidências em conteúdo de projeto.

Texto completo dos requisitos em `specs/001-experiencia-publica-inicial/spec.md`; não alterar
requisitos aprovados durante a implementação — registrar a divergência primeiro.

## Iniciativas futuras registradas

- Avaliação de segurança com ZAP (principal), OWASP WSTG e Nuclei opcional — planejada em
  2026-10-31, **não iniciada**; exige spec, plano e tarefas antes. Fonte: `docs/PLANO_AVALIACAO_SEGURANCA.md`.
