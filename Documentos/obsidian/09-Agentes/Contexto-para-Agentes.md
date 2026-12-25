---
tipo: agentes
nivel: 2
atualizado: 2026-12-25
---

# Contexto para agentes

Briefing para uma sessão nova. Voltar: [[INDEX]] · Protocolo: [[Protocolo-de-Memoria]]

## Em uma frase

Portfólio Next.js 16 pré-renderizado, conteúdo em JSON validado no build, dirigido por spec
(spec-kit) e por auditorias numeradas, com governança proporcional ao risco e PR como registro
principal.

## Onde está cada coisa

| Preciso de…                       | Fonte primária                                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| Princípios e precedência          | `.specify/memory/constitution.md`                                                                |
| Requisitos e tarefas              | `specs/001-experiencia-publica-inicial/`, `specs/002-universo-portfolio/`                        |
| Regras de execução para agentes   | `AGENTS.md`, `CLAUDE.md`                                                                         |
| Papéis de revisão (Claude Code)   | `docs/audits/AGENTES.md`, `.claude/agents/`; governança em `docs/audits/REVISAO-INDEPENDENTE.md` |
| Fluxo de PR, risco e gates        | `CONTRIBUTING.md`, `docs/audits/PROCESSO.md`                                                     |
| Estado de auditorias e pendências | `docs/audits/STATUS.md` (na `master`)                                                            |
| Estado operacional e publicação   | `docs/ACTIVE_CONTEXT.md`, `docs/CHECKLIST_PUBLICACAO.md`                                         |
| Problemas históricos e prevenção  | `docs/GUIA_LICOES_APRENDIDAS.md`                                                                 |
| Produto e visual                  | `PRODUCT.md`, `DESIGN.md`                                                                        |
| Síntese navegável de tudo isso    | este cofre, a partir do [[INDEX]]                                                                |

## Restrições que mais se aplicam

- Domínio e documentação em português; não traduzir nomes do domínio.
- Sem dependências novas sem justificativa e autorização.
- Não remover nem afrouxar testes; não contornar a validação de conteúdo.
- Não inventar métricas ou evidências em conteúdo de projeto.
- Não alterar requisitos aprovados; registrar a divergência primeiro.
- Commit, push, merge e deploy só com a autorização exigida em [[Procedimentos]].
- Nunca versionar `.env.local` ou `.vercel/`; nunca registrar segredos.
- Preservar preset Next.js, raiz `./` e saída padrão da Vercel.
- Preservar o posicionamento "em formação" e a direção visual "Universo" (DEC-020).
- Ciclo do Universo encerrado: não iniciar funcionalidade ou otimização sem decisão do proprietário (DEC-021).
- Não sobrecarregar a GPU da máquina do proprietário em testes.

## Armadilhas frequentes

- O checkout local pode estar em branch antiga: confirmar com `git status` e
  `git rev-list --count HEAD..origin/master`; ler a `master` com `git show origin/master:<arquivo>`.
- Registros antigos em `docs/ACTIVE_CONTEXT.md` ficam abaixo de reconciliações mais novas; o
  topo prevalece onde divergir.
- Verde automatizado não encerra T055 nem inspeções humanas.
- Mais em [[Licoes-Aprendidas]] e [[Problemas-Conhecidos]].

## Checklist de encerramento de tarefa

- [ ] Verificações pertinentes executadas ou evidência válida citada.
- [ ] Tarefa marcada em `tasks.md` só após validar.
- [ ] Notas afetadas atualizadas conforme a tabela de eventos do [[Protocolo-de-Memoria]].
- [ ] Links internos e `npx prettier --check Documentos/obsidian` conferidos se a memória mudou.
