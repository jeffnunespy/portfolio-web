# Auditoria dos PRs do Dependabot — 2026-12-24

## Resultado

| PR de origem | Desfecho                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------- |
| #83          | Fechado; substituído pelo #86 (`semver` 7.8.6 e 6.3.2), integrado em `b6ea261`                                      |
| #76          | Integrado em `7adf093`                                                                                              |
| #79          | Fechado; substituído pelo #87 (9 pacotes), integrado em `585f4ee`                                                   |
| #77          | Integrado em `6d3835f`                                                                                              |
| #81          | Fechado; substituído pelo #85 (Next.js 16.5.3 e adaptação da 404, T231), integrado em `fd033c4`                     |
| #80          | Fechado; substituído pelo #89 (`vite` 8.3.8), integrado em `8976295`                                                |
| sem PR       | `parse5` 8.1.1 e `entities` 9.0.0 no #88, integrado em `25db6b2`                                                    |
| #33          | **Aberto.** Falta fechar e migrar para o Vitest 5 em PR própria, junto com o aviso de formato do `vitest.config.ts` |

| `npm audit`   | Produção   | Árvore completa                  |
| ------------- | ---------- | -------------------------------- |
| Antes         | 1 moderada | 2 críticas, 1 alta, 10 moderadas |
| Depois do #89 | 0          | 7 moderadas                      |

As moderadas restantes vêm da cadeia do `minimatch` 10, usada no lint. O `npm audit` indica que há
correção disponível; ela não foi avaliada neste ciclo.

**Verificação em produção**

| PR  | `master`  | CI da `master`                                                                       | Deploy da Vercel                                                                   | Concluído (UTC)  |
| --- | --------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- | ---------------- |
| #85 | `fd033c4` | [51643613872](https://github.com/jeffnunespy/portfolio-web/actions/runs/51643613872) | [3FFf2Rx](https://vercel.com/jeff-0a6e/portfolio-web/3FFf2RxvUjFrCXDrL5qTXiBsBWuf) | 2026-12-24 18:36 |
| #86 | `b6ea261` | [51647512544](https://github.com/jeffnunespy/portfolio-web/actions/runs/51647512544) | [Bz4Qrj7](https://vercel.com/jeff-0a6e/portfolio-web/Bz4Qrj7UAgKt63wqYat7MmNBranj) | 2026-12-24 19:05 |
| #77 | `6d3835f` | [51655345862](https://github.com/jeffnunespy/portfolio-web/actions/runs/51655345862) | [DVGXbbs](https://vercel.com/jeff-0a6e/portfolio-web/DVGXbbsxr6cpE3jYXFHunnC71UFi) | 2026-12-24 19:56 |
| #88 | `25db6b2` | [51702914916](https://github.com/jeffnunespy/portfolio-web/actions/runs/51702914916) | [AQkgpTH](https://vercel.com/jeff-0a6e/portfolio-web/AQkgpTHG3b6Wp7ahHWcLmKQjnXjV) | 2026-12-25 01:48 |
| #89 | `8976295` | [51705744847](https://github.com/jeffnunespy/portfolio-web/actions/runs/51705744847) | [GsXVVTb](https://vercel.com/jeff-0a6e/portfolio-web/GsXVVTbuBaemXweSHxULfJ7Xpzrj) | 2026-12-25 02:08 |

Depois de cada uma, sondas automáticas em `/nao-existe` e `/projetos/nao-existe`, no domínio público,
passaram nos três motores do Playwright 1.62.1: Chromium 151.0.7922.34, Firefox 153.0 e WebKit 26.5.
Conferiram:

- HTTP 404 e Next.js 16.5.3;
- foco em "Voltar para a página inicial" depois do skip link e de um Tab;
- saída para Sobre com documento novo, e Voltar e Avançar com o `h1` certo;
- segundo clique em Sobre depois de uma carga interrompida por script.

Limites: as saídas das sondas não foram guardadas como artefato, só o resumo acima; depois do #85, a
primeira tentativa no Chromium não terminou e foi repetida com o script corrigido. O WebKit do
Playwright não é o Safari. O BUILD_ID servido não foi coletado. Depois do #76 e do #87, só foram
conferidos os status HTTP das rotas principais.

**Correções a esta auditoria**

- **Prazo do #80:** o cooldown de 7 dias não vale para correções de segurança (`CONTRIBUTING.md`).
  Esperar até 2026-12-28 não era necessário.
- **Revisão independente:** #86, #76, #87 e #77 foram integrados sem a revisão que o `PROCESSO.md`
  exige. Ela foi feita depois do merge, sem P0/P1 nem reversão, e está registrada em cada PR.
- **Autorização:** a de #87 e #77 foi dada em um head anterior ao final, com a condição de CI verde e
  conteúdo igual. O `PROCESSO.md` pede o head final; foi uma exceção aceita pelo proprietário.
- **Teste instável:** o #87 foi integrado 41 s depois do CI da `master` que registrou o caso da T232,
  sem que ele tivesse sido notado.
- **#81, Voltar com o destino ainda carregando:** a tabela abaixo não cobre esse caso, em que o
  resultado depende do navegador. O contrato completo está na T231.

**Pendências**

- Testes instáveis T232, T233 e T234, em `specs/001-experiencia-publica-inicial/tasks.md`. A T234 é a
  carga dupla do documento descrita na análise do #81.
- Migração para o Vitest 5 (#33): abrir tarefa junto com a PR própria.
- Correção das 7 moderadas do `minimatch` 10: avaliar.

As seções a seguir preservam a análise inicial, anterior aos merges.

## Resumo

| PR  | Atualização                           | Parecer                                        |
| --- | ------------------------------------- | ---------------------------------------------- |
| #83 | `semver` 7.8.5 → 7.8.6 (lockfile)     | **Incorporar primeiro**                        |
| #76 | `cross-spawn` 7.0.6 → 7.1.2           | **Incorporar**                                 |
| #80 | `vite` 8.3.5 → 8.4.5 (lockfile)       | **Incorporar**, com a ressalva de idade abaixo |
| #79 | Grupo de desenvolvimento (10 pacotes) | **Incorporar**                                 |
| #77 | `actions/setup-node` 7.1.0 → 7.2.0    | **Incorporar**                                 |
| #81 | `next` 16.4.6 → 16.5.2                | **Não incorporar**: quebra 5 testes E2E        |
| #33 | `vitest` 4.1.12 → 5.1.0               | **Fechar** e tratar como migração própria      |

Os cinco PRs favoráveis, integrados em sequência sobre a `master` (`4b15541`),
passam em todos os gates e zeram o alerta de produção. Esta auditoria não fez
merge, commit, push nem alteração de dependências no repositório.

## Alertas de segurança e o que os resolve

| Pacote        | Severidade        | Uso             | Resolvido por                                   |
| ------------- | ----------------- | --------------- | ----------------------------------------------- |
| `semver`      | moderada          | produção        | #83                                             |
| `cross-spawn` | crítica + 2 altas | desenvolvimento | #76                                             |
| `vite`        | crítica           | desenvolvimento | #80                                             |
| `parse5`      | alta              | testes (jsdom)  | **nenhum PR**; `npm update parse5` leva a 8.1.1 |
| `minimatch`   | 2 moderadas       | lint            | parcialmente por #79; resta `minimatch` 10.2.6  |

`parse5` aparece no `npm audit`, mas não entre os alertas do Dependabot.

| `npm audit`                | Produção   | Árvore completa                  |
| -------------------------- | ---------- | -------------------------------- |
| `master`                   | 1 moderada | 2 críticas, 1 alta, 10 moderadas |
| Cinco PRs favoráveis       | 0          | 1 alta, 7 moderadas              |
| Cinco PRs + `parse5` 8.1.1 | não medido | 7 moderadas                      |

## Análise por PR

### #83 — semver

Só lockfile. Remove o único alerta que alcança a árvore de produção. Risco baixo.

### #76 — cross-spawn

Só lockfile; dependência do ESLint. A 7.1.x muda o modo de citar argumentos no
Windows. O CI roda em Linux e o projeto não chama o pacote diretamente.

### #80 — vite

Só lockfile, usado pelo Vitest. Atualiza também `rolldown`. A 8.4.5 foi publicada
em 2026-12-21, há 3 dias, menos que o cooldown de 7 dias do projeto. A correção
do alerta já existe na 8.3.7 (2026-11-09). Opções: esperar até 2026-12-28, ou
fixar 8.3.7 manualmente. Sendo dependência de teste, esperar é suficiente.

### #79 — grupo de desenvolvimento

`@axe-core/playwright`, `@playwright/test` 1.66 (baixa um Chromium novo),
`eslint` 10.17, `prettier` 3.10, `@vitejs/plugin-react`, `eslint-config-next`
16.5.2 e outros. Formatação, lint, tipos, unitários e E2E passaram.
`eslint-config-next` ficará à frente do `next` (16.4.6); isso não causou falha.

### #77 — setup-node

Só o workflow. O SHA `8fccf15` confere com a tag `v7.2.0`. Validado pelo CI do
próprio PR; a simulação local não executa GitHub Actions.

### #81 — Next.js

Falham, no CI e na reprodução com o Next 16.5.3 local:

- `foco-404-latencia.spec.ts` — "issue #45 - skip da 404 cancela commit de Sobre suspenso";
- `historico-fragmentos.spec.ts` — 4 cenários "A1 - 404 genérica".

A suíte passou com Next 16.4.6 na mesma árvore.

**Causa (comprovada por controle).** O Next passou a recarregar o documento ao
sair da rota `_not-found` ([vercel/next.js#100592](https://github.com/vercel/next.js/pull/100592)).
A mudança mirava `global-not-found`, que o projeto não usa, mas alcança também a
404 comum. Revertendo só essa condição no 16.5.3, os cenários voltam a passar.

**Efeito para o visitante** (sondas em Chromium, Firefox e WebKit):

| Situação                                   | 16.4.6                       | 16.5.3                                                            |
| ------------------------------------------ | ---------------------------- | ----------------------------------------------------------------- |
| Sair da 404 por um link do menu            | Destino correto, sem recarga | Destino correto, com recarga                                      |
| Foco após chegar                           | No link acionado             | No início da página                                               |
| Voltar e Avançar                           | Corretos                     | Corretos                                                          |
| Skip link enquanto o destino ainda carrega | Cancela e permanece na 404   | Chromium e Firefox seguem para o destino; WebKit permanece na 404 |

A última linha contraria um critério aprovado da T113 (cancelar a navegação
pendente). Adotar a versão exige decisão do proprietário, não só ajuste de teste.

`FragmentHistory` continua necessário no 16.5.3: sem ele, voltar para
`/sobre#main-content` mostra o conteúdo de Projetos nos três motores.

**Achado à parte, anterior à atualização.** No cenário "hash direto", voltar para a
404 às vezes carrega o documento duas vezes: 1 em 10 execuções no 16.4.6. No
16.5.3 com a condição revertida ocorreu 1 vez em 11. Causa não investigada.

A versão traz 8 correções de segurança (5 altas), que valem para `>= 16.0.0,
<= 16.5.1`, portanto **incluem a versão em uso**. O `npm audit` ainda não as
acusa. Pela configuração do site, a exposição parece baixa:

| Aviso                                | Situação no projeto                       |
| ------------------------------------ | ----------------------------------------- |
| Server Actions                       | não há `use server`                       |
| `distDir`                            | não configurado                           |
| HEAD em Route Handlers com streaming | não há `route.ts`                         |
| Otimização de imagens (2)            | `images.unoptimized: true`                |
| Bypass em middleware                 | não há middleware nem proxy               |
| Certificados na busca de fontes      | só no build (`next/font/google`)          |
| XSS por prefetch cross-origin        | há prefetch por `<Link>`; não investigado |

Essa leitura é da configuração, não um teste de exploração. O #81 não deve ficar
esquecido: abrir uma tarefa para adaptar o tratamento da 404 ao Next 16.5 e
registrar a decisão de adiar as correções.

### #33 — Vitest 5

Quebra o `typecheck`: os matchers do `jest-dom` deixam de existir em
`Assertion`. O PR é de 2026-10-28 e nada indica que se resolva sozinho. Não há
ganho de segurança demonstrado. Fechar e migrar em PR próprio (ajustar o setup,
por exemplo com `@testing-library/jest-dom/vitest`, ainda não testado).

## Plano sugerido

1. #83.
2. #76 e #77.
3. #79.
4. #80, a partir de 2026-12-28.
5. PR próprio de lockfile para `parse5` 8.1.1.
6. Tarefa para o Next 16.5 (#81) e tarefa para o Vitest 5 (#33).

Os PRs estão atrás da `master` (`BEHIND`), sem conflito com ela. Como mexem no
mesmo lockfile, pedir rebase (`@dependabot rebase`) após cada merge e conferir o
CI. Um merge na `master` pode publicar em produção pela integração com a Vercel.

## Método e limites

- Descrições, diffs, checks e logs do GitHub Actions; `npm audit` sobre os
  lockfiles; alertas abertos do Dependabot.
- Simulação em clone temporário, Node 24.22.3: `npm ci`, audit de produção,
  formatação, lint, tipos, 177 unitários, build, 270 E2E funcionais e 47 de
  acessibilidade.
- #81 não foi integrado aos demais; o teste extra usou Next e
  `eslint-config-next` 16.5.3.
- `parse5` 8.1.1 foi verificado só no lockfile e no audit, sem rodar testes.
- Não houve inspeção visual dos previews.
