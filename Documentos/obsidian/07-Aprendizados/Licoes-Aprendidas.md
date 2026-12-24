---
tipo: aprendizados
nivel: 3
atualizado: 2026-12-24
fontes:
  - docs/GUIA_LICOES_APRENDIDAS.md §9
  - docs/ACTIVE_CONTEXT.md
---

# Lições aprendidas

Voltar: [[INDEX]] · Relacionadas: [[Solucoes-Aplicadas]], [[Problemas-Conhecidos]], [[Contexto-para-Agentes]]

## Dez padrões do projeto

Resumo do guia de lições §9; checklists completos no §7 do mesmo documento.

1. **Identidade antes da conclusão:** registrar head, ambiente e artefato antes de comparar resultados.
2. **Requisito executável:** tipo, validador, consumidor e teste precisam concordar (real/planejado, PDF).
3. **Gate falha fechado pelo motivo certo:** suíte vazia, npm antigo e servidor desconhecido não aprovam.
4. **HTML inicial é produto:** status correto com página vazia sem JS é defeito.
5. **Estado interno do framework exige cautela:** histórico e hidratação pedem ciclos completos e vários motores.
6. **PASS e retry não explicam causa:** separar regressão, preexistência e inconclusão.
7. **Segurança é a cadeia inteira:** runtime, lock, faixas, npm, scripts, Actions e provedor.
8. **Cobertura útil discrimina:** dados mistos e controles negativos valem mais que percentual.
9. **Automação e inspeção humana têm alcances distintos:** axe não substitui leitor e aparelho reais.
10. **Simplicidade com evidência:** não corrigir problema inexistente nem remover proteção ao simplificar.

## Armadilhas operacionais para agentes

| Situação                                                           | Lição                                                                                                                   | Origem                         |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Checkout principal em branch antiga                                | Ler o estado com `git show origin/master:<arquivo>`; sincronizar criando branch de `origin/master`                      | 2026-11-11                     |
| Edições locais feitas sobre versões antigas                        | Mesclar a três vias (`git merge-file`) em cópias antes de aplicar; manter os bytes locais apagaria conteúdo da `master` | 2026-11-12                     |
| `cp`, `rm` interativos e classificador do modo auto                | Usar `command cp -f`; preferir `git stash` reversível a `checkout --`/`rm`, que o classificador bloqueia                | 2026-11-12                     |
| `git switch -c x origin/master`                                    | Define `origin/master` como upstream; remover com `git branch --unset-upstream`                                         | 2026-11-12                     |
| Primeiro deploy com `--environment=preview` terminou em Production | Confirmar o ambiente no log e com `vercel inspect`                                                                      | `docs/CHECKLIST_PUBLICACAO.md` |
| Build pronto antes do CI da `master`                               | Registrar SHA, horários do check e amostras do BUILD_ID servido para demonstrar a espera do domínio público             | #63, guia §8.2                 |
| Build no sandbox falhou                                            | O build precisa de rede para a fonte                                                                                    | 2026-10-29                     |
| `next dev` reescreve o bloco `nextjs-agent-rules` do `AGENTS.md`   | Não remover o bloco; ele volta                                                                                          | `AGENTS.md`                    |
| Porta 3001 ocupada                                                 | `test:e2e` falha; liberar a porta em vez de reutilizar servidor desconhecido                                            | `CLAUDE.md`                    |
| `echo =====` em zsh                                                | Falha com "not found" (expansão `=cmd`); colocar entre aspas                                                            | 2026-11-11                     |
| Novo commit só para registrar pendência antes do merge             | Invalida a autorização do SHA; registrar no PR e atualizar os documentos depois                                         | #82                            |
| Medida de layout na cena 3D                                        | Medir em relação ao palco, não à janela: com a página rolada, o valor sai negativo                                      | #82                            |
| Sobrecarga artificial da GPU                                       | Travou a máquina do proprietário; medir em uso normal                                                                   | `plan.md` da spec 002, D7      |
| LinkedIn 999 / GitHub 429                                          | Bloqueio de automação não prova link quebrado                                                                           | 2026-10-29                     |

## Como registrar uma nova lição

Só quando for reutilizável além da tarefa atual. Uma linha na tabela acima (situação, lição,
data ou fonte) ou um item novo nos padrões, sem duplicar o guia.
