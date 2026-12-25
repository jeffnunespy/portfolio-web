---
tipo: decisoes
nivel: 3
atualizado: 2026-12-25
---

# Registro de decisões

Voltar: [[INDEX]] · Relacionadas: [[Arquitetura-Geral]], [[Solucoes-Aplicadas]], [[Licoes-Aprendidas]]

Decisões vigentes ou substituídas, com a fonte que as sustenta. Não apagar entradas: ao
substituir, marcar `Substituída por DEC-xxx` e registrar a nova. Alternativas rejeitadas só
aparecem quando documentadas na fonte. Formato de nova entrada em [[Protocolo-de-Memoria]].

## Índice

| ID      | Data       | Decisão                                                      | Estado                                            |
| ------- | ---------- | ------------------------------------------------------------ | ------------------------------------------------- |
| DEC-001 | 2026-08    | Conteúdo em JSON com validação que quebra o build            | Vigente                                           |
| DEC-002 | 2026-08    | Sem backend, banco, CMS ou autenticação nesta fase           | Vigente                                           |
| DEC-003 | 2026-10-29 | Next.js pré-renderizado na Vercel, sem exportação estática   | Vigente                                           |
| DEC-004 | 2026-08/09 | Separar projetos implementados do roadmap                    | Vigente                                           |
| DEC-005 | 2026-10-28 | CSP estática com `'unsafe-inline'` para scripts              | Vigente                                           |
| DEC-006 | 2026-10-23 | Visual oficial "Minimalismo escuro"                          | Substituída por DEC-020, que herda a base         |
| DEC-007 | 2026-11-06 | Repositório da plataforma público                            | Vigente; substitui o estado privado de 2026-11-02 |
| DEC-008 | 2026-11-06 | PDF do currículo obrigatório                                 | Vigente                                           |
| DEC-009 | 2026-10-28 | Runtime Node 24 com tipos da mesma major                     | Vigente                                           |
| DEC-010 | 2026-10-28 | Cadeia de suprimentos endurecida no CI e na instalação       | Vigente                                           |
| DEC-011 | 2026-11-06 | Governança proporcional ao risco; PR como registro principal | Vigente                                           |
| DEC-012 | 2026-11-07 | Requisito WCAG 2.1 AA; axe também com tags 2.2               | Vigente                                           |
| DEC-013 | 2026-10-23 | Posicionamento "em formação" preservado                      | Vigente                                           |
| DEC-014 | 2026-11    | Encerrar diagnóstico sem patch quando não há defeito         | Vigente                                           |
| DEC-015 | 2026-11-03 | F1 v1 rejeitada; F1 v2 integrada                             | Vigente                                           |
| DEC-016 | 2026-11-11 | Segundo Cérebro em `Documentos/obsidian/`                    | Vigente; hooks integrados na T238                 |
| DEC-017 | 2026-11-04 | Licença MIT para o código; conteúdo pessoal reservado        | Vigente                                           |
| DEC-018 | 2026-12-01 | Papéis de revisão com contrato comum                         | Vigente no Claude Code; demais clientes na T239   |
| DEC-019 | 2026-12-01 | Revisão de governança com regras da base e sessão isolada    | Vigente                                           |
| DEC-020 | 2026-12-22 | Direção "Universo": cena 3D só na home, sobre catálogo HTML  | Vigente                                           |
| DEC-021 | 2026-12-24 | Encerrar o ciclo do Universo com pendências e riscos aceitos | Vigente                                           |

## Entradas

### DEC-001 — Conteúdo versionado e validação que quebra o build

- **Decisão:** todo o conteúdo em `content/`, lido apenas por `lib/content.ts`, que lança erro em vez de degradar.
- **Motivo:** princípio I (evidências acima de afirmações); contratos verificáveis no build.
- **Consequência:** competência sem projeto que a comprove faz o build falhar; ajustar o conteúdo, nunca a validação.
- **Fonte:** `CLAUDE.md`, constituição, guia de lições §4.1.

### DEC-002 — Sem backend nesta fase

- **Decisão:** sem backend, banco, CMS, autenticação, coleta de navegação ou área administrativa.
- **Motivo:** simplicidade proporcional (princípio III).
- **Fonte:** `CLAUDE.md`, `docs/PROJECT.md`. O guia de lições registra que não há evidência de que um CMS teria evitado os problemas encontrados.

### DEC-003 — Pré-renderização na Vercel

- **Decisão:** preset Next.js, raiz `./`, saída padrão; sem `output: "export"` e sem `public`/`out` como saída.
- **Fonte:** `AGENTS.md`, `README.md` (Deploy), `docs/ACTIVE_CONTEXT.md` de 2026-10-29.

### DEC-004 — Implementados vs. planejados

- **Decisão:** `real: true` distingue implementação de planejamento no dado, no tipo (`ProjetoImplementado`) e nas rotas (`/roadmap`); o teto de 6 destaques vale só para reais.
- **Motivo:** planejamento não pode parecer entrega (princípio I); planejados consumiam o teto (LA-004).
- **Fonte:** #21, `8b3377a` (AUD01), #59.

### DEC-005 — CSP estática

- **Decisão:** CSP com `script-src 'self' 'unsafe-inline'` e `script-src-attr 'none'`, aplicada fora do `next dev`.
- **Motivo:** o bootstrap/Flight do Next.js usa scripts inline e o site é pré-renderizado.
- **Rejeitadas:** nonces por requisição (exigem renderização dinâmica); hashes por página/build (exigiriam integração adicional de build).
- **Fonte:** `next.config.js`, `docs/audits/auditoria-02-etapa4-next-http.md`, #34.

### DEC-006 — Visual "Minimalismo escuro"

- **Decisão:** aprovado pelo proprietário em 2026-10-23, versão sem prévia de Nana Silva; aplicado em T102–T105.
- **Substitui:** direção "Levantamento e sondagem" (fase 15), mantida como histórico.
- **Fonte:** `DESIGN.md`, `docs/ACTIVE_CONTEXT.md`.

### DEC-007 — Repositório público

- **Histórico:** em 2026-11-02 o proprietário manteve o repositório privado; T112/#40 retiraram os links de código.
- **Decisão vigente:** em 2026-11-06 a plataforma passou a ter código público autorizado; `linkRepositorio` restaurado (#53).
- **Regra:** não refazer o estado histórico privado.
- **Fonte:** `docs/audits/STATUS.md` (master), #40, #53.

### DEC-008 — PDF do currículo obrigatório

- **Decisão:** `linkCurriculo` obrigatório no tipo, no validador e no E2E, confirmado pelo proprietário (T115).
- **Fonte:** #52.

### DEC-009 — Node 24

- **Decisão:** `engines.node` `^24.22.1` (piso de segurança), `.nvmrc` 24.22.2, `engine-strict`; `@types/node` na major 24.
- **Motivo:** patches com correções de segurança (#35); tipos da major 26 admitiam APIs ausentes no runtime (LA-035).
- **Fonte:** #35, #60.
- **Atualização:** piso `^24.22.3` e `.nvmrc` 24.22.3 desde o #74 (2026-11-25).

### DEC-010 — Cadeia de suprimentos

- **Decisão:** Actions fixadas por SHA e permissões mínimas (#30); faixas de dependências fortalecidas, `allowScripts` explícito e npm `>=11.16.0` (#31); ESLint 10 mantido com exceção de peers.
- **Fonte:** #30, #31, commit `9a90166`.

### DEC-011 — Governança proporcional

- **Decisão:** PR como registro principal; níveis de risco 1–3 com gates proporcionais; CI completo no head; não repetir o pipeline inteiro localmente; autorizações vinculadas a branch e arquivos.
- **Motivo:** execução duplicada no CI e documentação acumulativa (LA-032, LA-033).
- **Fonte:** #42, #48, `docs/audits/PROCESSO.md`.

### DEC-012 — Acessibilidade

- **Decisão:** requisito aprovado continua WCAG 2.1 AA (FR-022); análises axe incluem tags 2.2 sem certificar 2.2 (T118); automação não substitui inspeção humana (T055).
- **Fonte:** #55, `tasks.md` fase 25.

### DEC-013 — "Em formação"

- **Decisão:** preservar o posicionamento "em formação"; não inflar para soar mais sênior.
- **Fonte:** `PRODUCT.md`.

### DEC-014 — Diagnóstico sem patch

- **Decisão:** AUD07 encerrada sem polyfills e AUD08 sem refatoração, por ausência de defeito demonstrado.
- **Fonte:** guia de lições §2.1 e §4.1 (pareceres originais em conversas, não versionados).

### DEC-015 — Histórico por fragmento

- **Rejeitada:** F1 v1, que podia gravar no histórico a árvore de outra rota (LA-021).
- **Decisão:** F1 v2 integrada (#41), complementada por #44/#47; limites R05/#49 documentados.
- **Fonte:** #41, #44, #47, `docs/audits/PROCESSO.md` §8.

### DEC-016 — Segundo Cérebro

- **Decisão:** memória persistente em `Documentos/obsidian/`, como camada auxiliar de navegação; fontes primárias prevalecem; protocolo único em [[Protocolo-de-Memoria]].
- **Automação (2026-11-12, autorizada pelo proprietário):** referências em `CLAUDE.md` e `AGENTS.md`, hooks `SessionStart` e `Stop` do Claude Code em `.claude/settings.json`, passo de links no job `quality` e `.obsidian/` no `.prettierignore`.
- **Estado:** criado em 2026-11-11 e levado à `master` pelo PR documental de encerramento do Universo. Os hooks entraram com a T238; as referências em `CLAUDE.md` e `AGENTS.md` e o passo de links no CI seguem só locais.

### DEC-017 — Licença

- **Decisão:** licença MIT para o código; conteúdo pessoal reservado.
- **Fonte:** commit `b2ddb4e`, `LICENSE`.

### DEC-018 — Papéis de revisão com contrato comum

- **Decisão:** seis papéis consultivos em `docs/audits/AGENTES.md`, com adaptadores por cliente e
  diagnóstico E2E sem reparo automático.
- **Motivo:** corrigir formatos, limitar autoridade e vincular resultados ao build testado.
- **Rejeitadas:** coleção inteira de agentes, reparo automático de asserções e MCP de navegador.
- **Alcance:** a aprovação da AGT-001.1 cobriu 18 casos em um build conhecido, com provedores simulados. Não
  aprova uso do Codex ou do OpenCode como revisores nem o diagnóstico como evidência de aceite. Na `master`, só Claude Code. Codex, OpenCode e a skill `diagnostico-e2e` ficam na T239.
- **Fonte:** `docs/audits/AGENTES.md`; relatórios AGT-001 e AGT-002, mantidos fora do repositório público.

### DEC-019 — Procedência e isolamento de revisão

- **Decisão:** em governança, as regras vêm da base protegida e o diff entra como dado, em sessão
  independente. Fronteira Bubblewrap em Linux para operações offline.
- **Motivo:** permissões e instruções do candidato poderiam alterar a própria revisão.
- **Fonte:** `docs/audits/REVISAO-INDEPENDENTE.md`; relatório AGT-002.1, local.

### DEC-020 — Direção "Universo"

- **Decisão:** cena 3D em Three.js na home, baixada sob demanda sobre um catálogo HTML completo; rotas
  internas só com ilustrações da cena. Aprovada em 2026-12-22 (home) e 2026-12-23 (rotas internas).
- **Motivo:** nova direção visual pedida pelo proprietário, sem perder conteúdo, SEO nem acesso sem 3D.
- **Substitui:** DEC-006, da qual herda paleta, tipografia e linhas.
- **Emenda:** a escolha de pausar o movimento é a única gravação no navegador (FR-213, FR-214).
- **Rejeitadas:** React Three Fiber, bibliotecas de animação ou de estado, e 3D nas rotas internas.
- **Fonte:** `specs/002-universo-portfolio/plan.md` (D1 a D7), `DESIGN.md`, #82.

### DEC-021 — Encerramento do ciclo do Universo

- **Decisão:** o proprietário homologou o portfólio, autorizou a publicação do #82 e encerrou o ciclo.
  Novas funcionalidades ou otimizações só com evidência de problema relevante ou nova decisão.
- **Alcance:** dispensou para o merge as verificações manuais complementares, sem declará-las executadas ou
  aprovadas, e aceitou os riscos residuais. Ver [[Pendentes]] e [[Problemas-Conhecidos]].
- **Fonte:** comentários de decisão e de verificação no #82; `docs/ACTIVE_CONTEXT.md`.
