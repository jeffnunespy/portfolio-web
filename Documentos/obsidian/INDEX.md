---
tipo: indice
nivel: 1
atualizado: 2026-11-11
---

# Segundo Cérebro — portfolio-web

Memória persistente do projeto para pessoas e agentes de IA, em Markdown compatível com
Obsidian e Git. É uma camada de **navegação e síntese**: código, testes, configurações,
constituição, specs, PRs e registros em `docs/` continuam sendo as fontes primárias. Em
divergência, a fonte primária prevalece e a nota é corrigida.

> [!IMPORTANT]
> Comece por [[00-Dashboard]] e [[Estado-Atual]]. Regras de leitura, atualização e
> manutenção: [[Protocolo-de-Memoria]].

## Convenções

- Caminhos em `código` são relativos à raiz do repositório (ex.: `lib/content.ts`). Nomes curtos
  `spec.md`, `plan.md` e `tasks.md` referem-se a `specs/001-experiencia-publica-inicial/`.
- `[[Nota]]` aponta para outra nota deste cofre; os nomes de arquivo são únicos.
- Datas em ISO (`AAAA-MM-DD`); versões de código pelo SHA curto da `master`.
- Marcas de evidência: **Fato** (conferido na fonte), **Histórico** (registrado em PR ou
  relatório, não reexecutado), **Inferência**, **A verificar**.
- Nunca registrar senhas, tokens, chaves ou valores de variáveis de ambiente.

## Leitura progressiva

| Nível           | Quando ler                         | Notas                                                                   |
| --------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| 1 — mínimo      | Toda sessão ou tarefa nova         | INDEX, [[00-Dashboard]], [[Estado-Atual]]                               |
| 2 — específico  | Notas da área tocada pela tarefa   | Ver o mapa abaixo e o roteiro por tarefa em [[Protocolo-de-Memoria]]    |
| 3 — aprofundado | Somente quando a tarefa justificar | Decisões, problemas, histórico, lições e documentos extensos de `docs/` |

## Mapa do cofre

| Pasta                   | Nota                      | Nível | Responde                                                      |
| ----------------------- | ------------------------- | ----- | ------------------------------------------------------------- |
| raiz                    | [[00-Dashboard]]          | 1     | Estado, prioridades, riscos e mudanças recentes em uma página |
| 01-Projeto              | [[Estado-Atual]]          | 1     | Versão de referência, auditorias, pendências e divergências   |
| 01-Projeto              | [[Visao-Geral]]           | 2     | O que é o produto, para quem e com quais princípios           |
| 01-Projeto              | [[Objetivos-e-Escopo]]    | 2     | Feature 001, user stories e limites de escopo                 |
| 01-Projeto              | [[Stack-Tecnologica]]     | 2     | Runtime, frameworks e ferramentas                             |
| 02-Arquitetura          | [[Arquitetura-Geral]]     | 2     | Visão de blocos, rotas e fronteiras                           |
| 02-Arquitetura          | [[Componentes]]           | 2     | Papel de cada módulo em `app/`, `components/` e `lib/`        |
| 02-Arquitetura          | [[Fluxos]]                | 2     | Build e validação, entrega, publicação e navegação            |
| 02-Arquitetura          | [[Dependencias]]          | 2     | Dependências, políticas de instalação e atualizações abertas  |
| 03-Decisoes             | [[Registro-de-Decisoes]]  | 3     | Por que cada decisão foi tomada e o que foi rejeitado         |
| 04-Desenvolvimento      | [[Convencoes]]            | 2     | Idioma, nomes, commits, estilo e conteúdo                     |
| 04-Desenvolvimento      | [[Testes]]                | 2     | Suítes, comandos, grupos E2E e limites conhecidos             |
| 04-Desenvolvimento      | [[Deploy]]                | 2     | Vercel, ambientes e regras de publicação                      |
| 04-Desenvolvimento      | [[Procedimentos]]         | 2     | Fluxo de tarefa, risco, autorizações, skills e agentes        |
| 05-Tarefas              | [[Pendentes]]             | 2     | O que falta fazer e quem decide                               |
| 05-Tarefas              | [[Em-Andamento]]          | 2     | PRs e trabalho local abertos                                  |
| 05-Tarefas              | [[Concluidas]]            | 3     | Entregas integradas, por auditoria e PR                       |
| 06-Problemas-e-Solucoes | [[Problemas-Conhecidos]]  | 2     | Riscos e limitações vigentes, com gatilho de retomada         |
| 06-Problemas-e-Solucoes | [[Solucoes-Aplicadas]]    | 3     | Problemas já resolvidos e onde está a correção                |
| 07-Aprendizados         | [[Licoes-Aprendidas]]     | 3     | Padrões reutilizáveis e armadilhas operacionais               |
| 08-Historico            | [[Registro-de-Mudancas]]  | 3     | Cronologia das mudanças relevantes                            |
| 09-Agentes              | [[Protocolo-de-Memoria]]  | 2     | Como ler, atualizar e manter a memória; ler ao atualizá-la    |
| 09-Agentes              | [[Contexto-para-Agentes]] | 2     | Briefing rápido, fontes de verdade e armadilhas               |

## Perguntas frequentes

| Pergunta                                   | Onde responder                                               |
| ------------------------------------------ | ------------------------------------------------------------ |
| Qual é o estado atual do projeto?          | [[Estado-Atual]], depois `docs/audits/STATUS.md` na `master` |
| O que foi implementado recentemente?       | [[00-Dashboard]] e [[Registro-de-Mudancas]]                  |
| Quais tarefas continuam pendentes?         | [[Pendentes]] e [[Em-Andamento]]                             |
| Quais problemas já foram identificados?    | [[Problemas-Conhecidos]]                                     |
| Quais soluções foram tentadas?             | [[Solucoes-Aplicadas]] e `docs/GUIA_LICOES_APRENDIDAS.md`    |
| Por que determinada decisão foi tomada?    | [[Registro-de-Decisoes]]                                     |
| Quais restrições precisam ser respeitadas? | [[Contexto-para-Agentes]] e [[Procedimentos]]                |
| Qual deve ser o próximo passo?             | [[00-Dashboard]], seção "Próximos passos"                    |
