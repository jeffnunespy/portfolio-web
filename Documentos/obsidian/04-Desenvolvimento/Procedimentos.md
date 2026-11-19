---
tipo: desenvolvimento
nivel: 2
atualizado: 2026-11-11
fontes:
  - AGENTS.md
  - CONTRIBUTING.md
  - docs/audits/PROCESSO.md
---

# Procedimentos

Voltar: [[INDEX]] · Relacionadas: [[Convencoes]], [[Testes]], [[Deploy]], [[Protocolo-de-Memoria]]

Resumo operacional. As regras completas e vinculantes estão em `AGENTS.md`, `CONTRIBUTING.md`
e `docs/audits/PROCESSO.md`; em divergência, elas prevalecem.

## Fluxo de uma tarefa

1. Ler o nível 1 desta memória e as notas da área ([[Protocolo-de-Memoria]]).
2. Conferir branch, estado do Git e escopo; preservar alterações preexistentes.
3. Ler spec/plan e localizar a tarefa em `specs/001-experiencia-publica-inicial/tasks.md`.
4. Classificar o risco (abaixo); na dúvida, o nível superior.
5. Inspecionar o fluxo afetado e implementar a menor alteração.
6. Rodar só as verificações pertinentes (skill `verify-changed`) ou citar evidência válida.
7. Registrar no PR: problema, mudança, risco, evidências, ressalvas, decisão.
8. Marcar a tarefa como concluída só depois de validar; atualizar a memória conforme o protocolo.

## Níveis de risco (resumo de `PROCESSO.md` §2)

| Nível        | Exemplos                                                                                                        | Revisão independente      |
| ------------ | --------------------------------------------------------------------------------------------------------------- | ------------------------- |
| 1 — baixo    | Docs editoriais, texto, visual isolado sem semântica/foco/dados                                                 | Opcional                  |
| 2 — moderado | Componentes, schema, comportamento acessível, minor/patch de deps                                               | Obrigatória               |
| 3 — alto     | Segurança, histórico, infraestrutura, CI/gates, Node, majors Next/React, governança que possa enfraquecer gates | Obrigatória e adversarial |

O `quality` completo é obrigatório no head em todos os níveis.

## Autorizações

- Commit, push e atualização do PR podem ser autorizados juntos, vinculados à branch e aos arquivos ou patch-id.
- Force-push, reescrita de histórico, marcar PR como pronto e auto-merge exigem autorização própria.
- Merge exige autorização específica para PR e SHA final; deploy, autorização própria.
- Nunca contornar CI, proteção da `master` ou requisitos de acessibilidade.

## Skills e agentes

| Recurso                                                      | Quando                                         |
| ------------------------------------------------------------ | ---------------------------------------------- |
| `verify-changed`                                             | Verificações pertinentes ao diff               |
| `a11y-check`, `a11y-auditor`                                 | Interface, semântica, teclado ou foco          |
| `novo-projeto-conteudo`, `content-integrity`, `content-copy` | Conteúdo alterado                              |
| `seo-metadata`, `new-route`                                  | Rotas e metadados                              |
| `dependency-audit`                                           | Dependências e segurança                       |
| `pr-reviewer`                                                | Revisão independente (níveis 2/3)              |
| `constitution-auditor`, `test-strategist`                    | Questão constitucional ou estratégia de testes |
| `speckit-*`                                                  | Fluxo de especificação                         |

Não encadear auditores para repetir o mesmo parecer.

## Investigações

Reabrir investigação encerrada só por fato novo discriminante ou erro demonstrado. Inconclusivo
não significa corrigido nem risco aceito; risco indeterminado com potencial P0/P1 recebe
tratamento conservador até decisão expressa.
