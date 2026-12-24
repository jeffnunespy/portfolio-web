---
tipo: protocolo
nivel: 2
atualizado: 2026-12-24
---

# Protocolo de memória

Protocolo único de leitura, atualização e manutenção do Segundo Cérebro, referenciado por
`CLAUDE.md` e `AGENTS.md`. Vale para Claude Code e qualquer agente que siga `AGENTS.md`.
Voltar: [[INDEX]] · Briefing: [[Contexto-para-Agentes]]

> [!NOTE]
> **Estado em 2026-12-24:** a parte automática deste protocolo é uma proposta ainda não integrada. Na
> `master`, `AGENTS.md` e `CLAUDE.md` não citam o cofre, os hooks do §7a não existem e o CI confere só a
> formatação, sem o passo de links do §7. Até a integração (nível 3), rode `verificar-links.sh` à mão.

## 1. Precedência

1. Código, testes e configurações descrevem o comportamento real.
2. `.specify/memory/constitution.md` > `specs/<feature>/spec.md`, `plan.md`, `tasks.md`.
3. `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`, `docs/audits/PROCESSO.md`.
4. Registros de estado: PR (principal), `docs/audits/STATUS.md`, `docs/ACTIVE_CONTEXT.md`.
5. **Esta memória** — síntese auxiliar para localizar contexto rapidamente.

A memória nunca autoriza commit, push, merge, deploy ou mudança de requisito, e não substitui
verificação do estado real. Ela não altera nenhuma regra de governança ou segurança vigente.

## 2. Leitura progressiva

**Nível 1 — sempre, no início de sessão ou tarefa nova:** [[INDEX]], [[00-Dashboard]],
[[Estado-Atual]]. Conferir a data `atualizado` e a `referencia` de cada nota; se a `master`
avançou desde então (`git log -1 origin/master`), tratar o conteúdo como possivelmente defasado.

**Nível 2 — notas da área afetada**, conforme o roteiro:

| Tarefa                        | Ler                                                               |
| ----------------------------- | ----------------------------------------------------------------- |
| Conteúdo de projeto ou perfil | [[Fluxos]] §1, [[Componentes]], [[Convencoes]]                    |
| Componente, rota ou UI        | [[Arquitetura-Geral]], [[Componentes]], [[Testes]]                |
| Navegação, histórico, foco    | [[Fluxos]] §4, [[Problemas-Conhecidos]], [[Testes]]               |
| Dependências ou segurança     | [[Dependencias]], [[Stack-Tecnologica]], [[Problemas-Conhecidos]] |
| CI, deploy ou publicação      | [[Deploy]], [[Fluxos]] §2–3, [[Procedimentos]]                    |
| Testes                        | [[Testes]], [[Problemas-Conhecidos]]                              |
| Governança e processo         | [[Procedimentos]], [[Registro-de-Decisoes]] (DEC-011)             |
| Planejamento ou priorização   | [[Pendentes]], [[Em-Andamento]], [[Objetivos-e-Escopo]]           |

**Nível 3 — só quando necessário:** [[Registro-de-Decisoes]], [[Solucoes-Aplicadas]],
[[Licoes-Aprendidas]], [[Registro-de-Mudancas]], [[Concluidas]] e documentos extensos
(`docs/GUIA_LICOES_APRENDIDAS.md`, relatórios em `docs/audits/`, `docs/ACTIVE_CONTEXT.md`).
Buscar por ID (`grep -rn "DEC-005\|T055\|#49" Documentos/obsidian`) em vez de ler tudo.

Antes de modificar arquivos, identificar decisões, problemas conhecidos e restrições
aplicáveis e usá-los no planejamento.

## 3. Durante a implementação

- Consultar as decisões registradas da área; não repetir alternativa rejeitada sem justificar
  a mudança no PR e registrar a nova decisão.
- Anotar descobertas relevantes para registrar ao final; não criar nota por pequena alteração.
- Manter rastreabilidade: tarefa ↔ decisão ↔ arquivos ↔ PR ou commit.
- **Divergência entre memória e realidade:** verificar código, testes e instruções vigentes;
  se a memória estiver errada, corrigi-la citando a evidência; se a fonte primária estiver
  defasada, registrar a divergência em [[Estado-Atual]] e tratar a correção da fonte como
  tarefa própria — não "corrigir" a fonte primária por conta da memória.

## 4. Atualização por evento

Atualizar ao concluir uma tarefa com mudança relevante, de preferência **no mesmo PR** da mudança.

| Evento                          | Notas a atualizar                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Nova funcionalidade             | [[Estado-Atual]], [[Registro-de-Mudancas]]; [[Arquitetura-Geral]]/[[Componentes]] se a estrutura mudou |
| Correção de bug                 | [[Solucoes-Aplicadas]]; remover ou ajustar a linha em [[Problemas-Conhecidos]]                         |
| Decisão arquitetural            | [[Registro-de-Decisoes]] (nova DEC; marcar a substituída)                                              |
| Mudança de dependências         | [[Stack-Tecnologica]], [[Dependencias]]                                                                |
| Alteração de testes             | [[Testes]]                                                                                             |
| Novo risco ou bloqueio          | [[Problemas-Conhecidos]], [[00-Dashboard]]                                                             |
| Conclusão de tarefa             | [[Pendentes]]/[[Em-Andamento]] → [[Concluidas]], [[Registro-de-Mudancas]]                              |
| Mudança de prioridade           | [[00-Dashboard]], [[Pendentes]]                                                                        |
| Descoberta técnica reutilizável | [[Licoes-Aprendidas]]                                                                                  |

Atualizar [[00-Dashboard]] só quando houver alteração material de estado. Atualizar o campo
`atualizado` (e `referencia`, se aplicável) das notas alteradas.

**Não atualizar** a memória por tarefa trivial: correção de digitação, formatação, ajuste local
sem efeito em estado, decisão, risco ou procedimento.

## 5. Regras de escrita

- Objetiva e proporcional: uma linha de tabela ou poucos itens por evento.
- Cada afirmação com fonte rastreável: caminho de arquivo, PR (`#NN`), issue, teste ou SHA.
- Marcar **Fato**, **Histórico**, **Inferência** ou **A verificar** quando não for óbvio.
- **Não registrar como concluído o que não foi validado**; resultado local sem CI é "validação local".
- Não copiar auditorias, logs de sessão ou relatórios: resumir em uma linha e apontar a fonte.
- Não apagar histórico útil; ao superar algo, marcar como substituído e apontar o substituto.
- Evitar contradições: ao mudar um fato, procurar outras menções (`grep -rn`) e alinhar.
- Datas ISO; caminhos relativos à raiz em `código`; `[[Nota]]` só para notas deste cofre;
  em tabelas, não usar `[[Nota|alias]]` (o `|` quebra a coluna).
- **Nunca** registrar senhas, tokens, chaves, valores de variáveis de ambiente ou dados pessoais
  além dos já públicos no conteúdo do site.

Formato de nova decisão:

```markdown
### DEC-0NN — Título curto

- **Decisão:** o que foi decidido.
- **Motivo:** problema ou requisito que levou à decisão.
- **Rejeitadas:** alternativas documentadas, se houver.
- **Fonte:** PR, arquivo ou commit.
```

## 6. Organização

- Uma nota por tema estável, conforme a estrutura do [[INDEX]]; criar nota nova só quando um
  tema não couber em nenhuma existente, e incluí-la no mapa do [[INDEX]].
- Notas de nível 1 curtas (alvo: até ~120 linhas), para não pesar no contexto.
- Nomes de arquivo únicos no cofre, sem acentos, com hífens.
- A pasta `.obsidian/` (configuração local do aplicativo) não é versionada.

## 7. Manutenção e verificação

Ao alterar notas, conferir (o CI roda os dois no job `quality`):

```bash
bash Documentos/obsidian/09-Agentes/verificar-links.sh   # links [[Nota]]; sai com 1 se houver quebrado
npx prettier --check Documentos/obsidian                  # formatação
```

## 7a. Automação

| Mecanismo                                    | Quando                         | Efeito                                                                                                               |
| -------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `.claude/hooks/contexto-memoria.sh`          | Início de sessão (Claude Code) | Lembra a leitura de nível 1; avisa se `origin/master` difere da `referencia` de [[Estado-Atual]]                     |
| `.claude/hooks/lembrete-memoria.sh`          | Fim de turno (Claude Code)     | Se código/configuração mudou sem mudança no cofre, pede uma vez por estado do diff que o agente avalie a atualização |
| Passo "Links internos da memória do projeto" | CI, job `quality`              | Falha o check com link interno quebrado                                                                              |

Os hooks são registrados em `.claude/settings.json`; outros agentes seguem só as instruções do
`AGENTS.md`. O lembrete não obriga atualizar: tarefa trivial ou não validada encerra sem mudança.

Periodicamente, ou quando o [[Estado-Atual]] parecer defasado: comparar com
`docs/audits/STATUS.md` e `tasks.md` da `master`, `gh pr list` e `gh issue list`, e corrigir
divergências com fonte.

## 8. Limites

- Não executar commit ou push da memória sem autorização; ela segue o fluxo normal de PR.
- Alterações neste protocolo ou nas referências em `CLAUDE.md`/`AGENTS.md` são mudanças de
  governança: classificar o risco conforme `docs/audits/PROCESSO.md` (na dúvida, nível 3).
