# Active Context

## Universo Portfólio — publicado, ciclo encerrado em 2026-12-24

O [PR #82](https://github.com/jeffnunespy/portfolio-web/pull/82) foi integrado em 2026-12-24, às 02:37 UTC,
no commit `b445f60` (head revisado `f31d333`), e está em Production:
https://portfolio-web-three-zeta.vercel.app. O proprietário homologou o portfólio, autorizou a publicação
e determinou o encerramento do ciclo.

- **Resultado final:** `quality` verde no head e na `master`, com 177 unitários, 270 funcionais e 47 de
  acessibilidade no Chromium. A promoção ocorreu depois do check, com o BUILD_ID `dzJp3vMBqOyNOnIVuR5a8`.
  Verificação no domínio público: 30 de 30, automatizada, no Chromium.
  [Evidências](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8018139372).
- **Pendente, dispensado para o merge, sem valer como executado ou aprovado:** registro dos aparelhos da
  T222, cujos testes o proprietário declarou aprovados; T055, sem execução completa registrada e sem
  novo prazo. Também pendentes: SC-206, não repetido (T227), e Safari real, não testado (T228).
- **Riscos aceitos pelo proprietário:** travamento da GPU em Linux com AMD e Mesa anterior ao 26.2.5; A1 da
  404 (#53); P3 da cena (T229). [Decisão](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8017830688).
- **Backlog:** [tarefas da spec 002](../specs/002-universo-portfolio/tasks.md#phase-8-pendências-após-a-publicação).
  Novo ciclo só com decisão do proprietário ou evidência de problema relevante.
- **Reversão:** a versão anterior é `32994cd`, BUILD_ID `-MnZhjleDEaoqH6f098kb`. Exige autorização própria.

### Registro do desenvolvimento — até 2026-12-23

A direção visual foi aprovada pelo proprietário em 2026-12-23 e implementada em
todas as rotas internas ([spec 002](../specs/002-universo-portfolio/spec.md), decisões D5 e D6 do
[plano](../specs/002-universo-portfolio/plan.md)). `content/` não mudou, e a home sem a cena 3D é
idêntica, pixel a pixel, à do commit `a255625`.

- **Voltar com fragmento (R05):** a posição sempre voltou nos três motores; em Firefox e WebKit o
  foco se perdia. Agora ele vai ao destino do fragmento, sem mexer na rolagem.
- **Gates (Node 24.22.3, build `eJ-z0_7fewPREncVtR_GE`):** auditoria, formatação, lint, tipos,
  177 unitários, build, 239 E2E funcionais e 37 de acessibilidade no Chromium.
- **Outros motores (fora do CI):** Firefox 274 de 275, com uma A1 por tempo; WebKit 228 de 228, sem
  contar `AUD03-001` e `frame-ancestors`, que já falham na base por limite do Playwright. As duas
  suítes rodaram antes das últimas correções de hover e impressão; as fichas e a acessibilidade
  foram repetidas depois, com 92 de 92.
- **Ressalva A1 (#53):** segue sem causa determinada. Sob carga, atual e base falharam igual no
  Chromium (4 em 40 cada).
- **Desempenho em celular simulado:** LCP de 0,67 s na home e de 0,7 a 1,8 s nas internas, onde a
  base tinha cerca de 0,7 s; o acréscimo é a ilustração, não o texto.
- **Revisão independente:** duas passadas, sem P0/P1; os P2 foram corrigidos.
- **Desempenho da cena (build `zxNQw6RzmuxSDGdKn4rSu`):** otimizada após relato de peso no uso real;
  o mapa foi de 40 para 60 quadros/s e a nebulosa em foco, de 25 para 60, em 1920×950 com GPU
  integrada. Gargalos, números e compromisso visual na decisão D7 do plano. SC-203 a SC-208
  conferidos; SC-208 vale para os recursos da página, com o resíduo do navegador descrito em D7.
  Terceira revisão independente sem P0/P1, com P2 e P3 comprovados corrigidos.
  Regressão completa desse build: 177 unitários, 239 funcionais e 37 de acessibilidade no Chromium; Firefox sem
  falhas; no WebKit, só `AUD03-001` e `frame-ancestors`, como na base.
- **Homologação (T220):** o proprietário aprovou em 2026-12-23 a experiência visual e o desempenho do
  commit `873e8b6`. Os posteriores mantiveram imagem equivalente e usam um pouco mais de GPU; os gates
  do commit final ficam no PR.
- **Validação em outras GPUs (T222), falta o registro:** a GPU da máquina de referência travou sob
  sobrecarga artificial, com e sem o formato de textura que foi retirado. A hipótese principal é um defeito do driver. O
  proprietário homologou o Preview no celular (Motorola Edge 60 Fusion) em 2026-12-23 e depois relatou
  que o astro selecionado sumia; corrigido no PR #82. Na mesma data declarou realizados e aprovados
  todos os testes solicitados (a lista pedida incluía o computador com Windows), sem informar modelo,
  GPU, navegador ou duração, que o aceite da T222 exige. Evidências e limites na decisão D7 do plano.
- **Correções da auditoria e da crítica (T224):** homologadas integralmente pelo proprietário em 2026-12-23,
  na versão local. O botão "Pausar movimento" (T225, WCAG 2.2.2) foi autorizado na mesma data, com emenda a
  FR-213 para lembrar a escolha no navegador, e homologado em seguida (head do PR na data: `6eac53d`).
- **Homologação integral (2026-12-23):** o proprietário homologou o portfólio, com botão de pausa,
  responsividade, navegação e desempenho, e aprovou o texto de `/privacidade` sobre a preferência (T226).

## Publicação do aviso de privacidade — 2026-11-24

O aviso `/privacidade` foi publicado automaticamente após o `quality` da
`master` no merge `e3f0e5c925a60fbf06b45bf63b96b7c13fb39cf8`. O
Deployment Check reteve a promoção até a aprovação do job. O domínio público
serviu o BUILD_ID `3I5iA99CY-qQ1dW6kJEq0` e passou no smoke dirigido.
T124 concluída com aceite formal e ressalvas jurídicas registradas.
[Evidências do PR #69](https://github.com/jeffnunespy/portfolio-web/pull/69#issuecomment-7130557170).

## Estado vigente da experiência pública

- A `master` de referência é `b445f60ac428a5d73fad588a9a2cdc8175fbfde8`. Production oferece home, catálogo, duas fichas,
  roadmap, Sobre, currículo (HTML e PDF) e aviso de privacidade. Slugs fora do catálogo
  e rotas inexistentes oferecem recuperação com HTTP 404, inclusive sem JavaScript.
- O [índice das auditorias](audits/STATUS.md#índice-vigente--2026-11-24) registra AUD01–AUD14.
  T122 e T123 foram integradas no [#59](https://github.com/jeffnunespy/portfolio-web/pull/59). O Deployment Check `quality` segue ativo,
  com promoção observada nos PRs [#63](https://github.com/jeffnunespy/portfolio-web/pull/63) e [#69](https://github.com/jeffnunespy/portfolio-web/pull/69). A1/O1 foi integrada no [#62](https://github.com/jeffnunespy/portfolio-web/pull/62).
- A AUD14 foi encerrada técnica e operacionalmente. Na época, Production serviu o BUILD_ID
  `VRjPxOjJj9-yUMuRK6X-E` após o Deployment Check do merge. [Evidências do PR #71](https://github.com/jeffnunespy/portfolio-web/pull/71#issuecomment-7145829772).
- T055 segue aberta, sob responsabilidade do proprietário, com aceite vencido em 04/12/2026.
  Foi dispensada para o merge do #82, sem execução completa registrada, e está sem novo prazo. O [roteiro humano](CHECKLIST_PUBLICACAO.md#inspeção-humana-local--t055)
  inclui `/privacidade`. F5, R05, #49 e a ressalva A1 do #53 seguem em acompanhamento.

## Reconciliação operacional — 2026-11-06

**Encerramento formal da AUD03: CONCLUÍDA COM RESSALVAS**, sobre master
`140b34ec2d7cbd4dd4f26053c88293f235e2faca`.
T112/T114/T115/T116/T117 tecnicamente concluídas; evidências e disposições no
[STATUS](audits/STATUS.md#reconciliação--2026-11-06) e nos PRs #36/#40/#51/#52/[#53](https://github.com/jeffnunespy/portfolio-web/pull/53).
CI pós-merge #53: 155 unitários, 210 funcionais, 27 a11y; Production e A1 dirigido
validados no PR, sem repetir testes nesta reconciliação. A passagem não corrige a
causa indeterminada da ressalva A1 aceita, acompanhada no #53.
Relato privado habilitado e oferecido pela página Security pública; canal mantido.
Pendências editoriais históricas examinadas, sem correção obrigatória na premissa pública.
F5/T055/R05/#49 continuam independentes, nos limites e prazos aceitos; nenhuma
inspeção humana pendente foi declarada aprovada. PROD-001/#45 encerrados; AUD04
concluída. Publicação documental autorizada em branch própria e PR;
merge exige autorização específica para PR e SHA final.
Os registros abaixo descrevem versões e validações anteriores.

## Feature

Experiência Pública Inicial do Portfólio (`001-experiencia-publica-inicial`).

## Status

### Publicação e verificação operacional — 2026-10-29

- Site publicado em https://portfolio-web-three-zeta.vercel.app; abertura confirmada pelo proprietário.
  Este registro supera o estado histórico de hospedagem não configurada abaixo.
- Projeto `jeff-0a6e/portfolio-web` conectado ao GitHub; produção em `master`, trabalho em
  `docs/visual-oficial-minimalismo-escuro`. Node do projeto corrigido de 26.x para 24.x,
  instalação fixada em `npm ci` e `NEXT_PUBLIC_SITE_URL` configurada somente em Production
  com a URL estável acima. Metadados do deployment anterior ainda usam sua URL específica;
  a variável só terá efeito em novo build de produção.
- Preview criado com CLI 65.8.0 e `--environment=preview`:
  https://portfolio-bxwwi5lbi-jeff-0a6e.vercel.app — `Ready`, ambiente `preview` confirmado
  por `vercel inspect`; HTML retornou 200 pela CLI autenticada. Proteção Vercel preservada.
  A CLI gerou uma credencial de bypass para essa requisição; o valor não foi divulgado.
- Gates locais: formatação, lint, tipos, 53 unitários, build, 73 E2E funcionais e 27 E2E
  de acessibilidade aprovados. `npm audit --omit=dev --audit-level=high`: zero vulnerabilidades.
  O build exigiu rede para Google Fonts; a primeira execução no sandbox falhou por esse motivo.
- Produção: sete rotas públicas com HTTP 200, duas rotas inexistentes com 404; ícone,
  imagem da plataforma e currículo PDF com 200. Axe WCAG 2.1 A/AA sem violações nas nove
  páginas; sem overflow em 390/1280px, sem exceções de página; primeiro Tab focou o salto
  para `#main-content`. Isso é evidência automatizada, não inspeção humana.
- Links externos: Nana Silva e links consultados do GitHub retornaram 200, exceto três
  arquivos que receberam 429 (limite de requisições), cuja existência em `master` foi
  confirmada pela API do GitHub. LinkedIn retornou 999 à automação;
  acesso humano ainda precisa ser conferido. Esses bloqueios não provam links quebrados.
- Explorações visuais não rastreadas foram preservadas fora do commit operacional:
  são alternativas não aprovadas, sem alteração da aplicação; revisão editorial separada.
- T055 continua aberta para inspeção humana de teclado, leitor de tela, zoom real de 200%,
  celular físico e aceite do preview. Nenhuma promoção adicional de produção foi feita.
  O commit operacional `c485b575f18023f1a7265ffd227ffa66e7bd4f41` foi enviado à branch
  de trabalho e seu [CI completo passou](https://github.com/jeffnunespy/portfolio-web/actions/runs/40994639862).
- O push desse SHA gerou automaticamente outro preview `Ready`, com identidade confirmada
  pelos metadados da Vercel: https://portfolio-9741psd5w-jeff-0a6e.vercel.app.
  Nesse artefato, sete rotas retornaram 200, duas inexistentes retornaram 404 e PDF,
  imagem e ícone retornaram 200 via CLI autenticada. Sitemap com sete URLs usando a
  origem do próprio preview. O commit posterior apenas registra essas evidências;
  não altera a aplicação nem inclui as explorações visuais locais.

Implementação das fases 1–17 entregue, exceto pelas inspeções de publicação de T055. A fase 15
(T092–T099) migrou todas as rotas para a direção visual **Levantamento e sondagem**.
Em 2026-10-23, o proprietário aprovou **Minimalismo escuro** como o novo visual oficial,
na versão final **sem prévia de Nana Silva**. Em 2026-10-24, o proprietário autorizou
executar em conjunto as correções do audit; T102–T105 aplicaram a direção às rotas,
com validação local concluída. `DESIGN.md` orienta o visual; a implementação anterior fica como histórico.
Em 2026-10-23, o proprietário confirmou o perfil atual e o estudo de caso da plataforma e autorizou
a geração do PDF. Naquele recorte, a publicação aguardava as inspeções manuais e de preview.

## Auditoria 03 — Links para o repositório privado (2026-11-02)

- **Decisão do proprietário:** `jeffnunespy/portfolio-web` continua privado. Sem sessão, o
  repositório responde 404 e o perfil `jeffnunespy` mostra zero repositórios públicos. O site
  levava a esse repositório pelo cartão, pela ficha da Plataforma e pelas sete referências da
  home: o visitante recebia 404 no lugar da evidência prometida (FR-009/FR-009a).
- **Comportamento aplicado (T112, candidata local):**
  - a ficha usa `"linkRepositorio": "privado"`;
  - os cartões em `/` e `/projetos` mostram "Código privado" e "Solicitar acesso ao código"
    (`mailto:` com assunto, sem formulário nem API);
  - em "Fonte e verificação", a ficha da Plataforma oferece só o pedido de acesso, sem o perfil
    do GitHub, que não substitui o código. O perfil continua no rodapé de todas as rotas;
  - as sete referências da home seguem como nomes de arquivo em texto, sem link. O texto "link
    em formato inválido" foi mantido, porque a validação confere só o formato;
  - o currículo descreve o GitHub como "perfil no GitHub.";
  - LinkedIn e a demonstração da Nana Silva não mudaram.
- **Guarda de regressão:** `tests/e2e/links-externos.ts` classifica cada `a[href]` depois de
  resolvê-lo contra a página. São tratados como repositório:
  - `github.com` e `www.github.com`, inclusive em URLs relativas ao protocolo, com maiúsculas,
    `.git` ou ponto final no host, e em links profundos;
  - `raw.githubusercontent.com`, `raw.github.com`, `codeload.github.com` e
    `api.github.com/repos/…`.

  `tests/e2e/repository-links.spec.ts` varre as rotas com e sem JavaScript e confere o status
  HTTP e ao menos um perfil por rota. Só aceita repositório que esteja em
  `REPOSITORIOS_PUBLICOS`, lista hoje vazia.

- **Validação local** (Node 24.22.2, build `QnDf_xKXJLdaY5NUzvW4k`, 18 páginas):
  - audit de produção com 0 vulnerabilidades; formatação, lint e tipos aprovados;
  - 120 unitários, 104 E2E funcionais e 27 a11y em Chromium;
  - 77 testes afetados também em Firefox, com configuração local fora do CI. WebKit/Safari não
    foram testados.
- **Testes negativos** (clone isolado, duas rodadas): cada reintrodução falha pelo motivo
  esperado:
  - link original;
  - só o JSON;
  - link na home com `github.com`, `www.`, `//`, link profundo e `codeload`;
  - perfil de volta na ficha;
  - texto antigo do currículo.

  O teste anterior aprovava `www.` e `//`; o atual reprova os dois. Um repositório público
  incluído na allowlist passa na varredura.

- **Compatibilidade com o PR #36 (F4, `84072cc`):** o patch aplica sem conflito. Os resultados
  estão no relatório da auditoria.
- **Estado:** sem commit, push, PR ou deploy. Production ainda mostra os links antigos. T112
  continua aberta até a revisão independente e a publicação autorizada. T055 e AUD03-001
  continuam abertos.
- **Pendências do proprietário:**
  - o "auditável" em `content/profile.json` e em `PRODUCT.md`, com código privado;
  - o fallback "Conheça o código no GitHub", de `Footer.tsx`, que hoje não é renderizado;
  - `.github/SECURITY.md`, que aponta para os advisories de um repositório privado;
  - a alternativa de texto para "link em formato inválido".

## Auditoria 02 — Follow-up do runtime Node.js (2026-10-28)

- AUD02-E5-001 implementado e validado localmente em clone isolado da `master`
  `1572d3603951097bde6191673cb8ce03d4222201`, sem modificar o diretório original.
- `.nvmrc` fixa Node 24.22.2 (npm 11.19.1); `engines.node` e a raiz do lock exigem
  `^24.22.1`, primeiro patch corrigido para as oito CVEs. `engines.npm >=11.16.0`,
  `engine-strict`, `allowScripts` e `strict-allow-scripts` permanecem inalterados.
- Nenhuma dependência foi atualizada: as 523 entradas do lockfile foram preservadas.
  O workflow continua lendo `.nvmrc`, sem alteração de actions, permissões ou gates.
- Instalação limpa, audits completo/produção (zero), 439 assinaturas, 124 attestations,
  tipos, lint, 93 unitários, build com 18 entradas estáticas/SSG, 84 funcionais e 27 a11y
  aprovados com o novo runtime. Formatação global e revisão do diff também aprovadas.
- Node 24.19.0 recusado com `EBADENGINE`, sem `node_modules`; fixtures confirmam execução
  somente do script autorizado e recusa de script não revisado. Headers/CSP preservados;
  500 genérico de URLs malformadas e aviso de cache/NUL continuam limitações conhecidas.
- Adendo: [auditoria-02-followup-node-runtime.md](audits/auditoria-02-followup-node-runtime.md).
  Correção validada localmente e registrada no commit
  `b0ced5a29df9dd0269272e079c9575369a900d12`. Push, PR, merge, deploy e CI remoto
  ainda não ocorreram. A Auditoria 02 não está formalmente encerrada; T055 e hospedagem seguem pendentes.
- As seções de auditorias anteriores abaixo mantêm seus ambientes e resultados históricos.

## Auditoria 02 — Etapa 3: dependências e supply chain (2026-10-28)

- Executada sobre a `master` remota (`7fc04b4`) num clone isolado. Registro em
  `docs/audits/auditoria-02-etapa3-dependencias.md`.
- Faixas mínimas elevadas para excluir versões com advisory: `next` e `eslint-config-next`
  `^16.4.2`, `vitest` `^4.1.12`. Resolução do lockfile inalterada.
- `allowScripts` + `strict-allow-scripts`: `postinstall` de `unrs-resolver` negado, `fsevents`
  liberado. Dependabot com `cooldown` de 7 dias e grupos `react`, `next` e `desenvolvimento`.
- `engines.npm` `>=11.16.0`: npm 11.15 ou anterior ignora `allowScripts` em silêncio; com
  `engine-strict` ele agora é recusado com `EBADENGINE`. Node 24.15–24.17 exige atualizar o npm.
- Pendências: PRs #23–#27 do Dependabot exigem decisão humana; restringir Actions a
  `selected` + SHA obrigatório depende do proprietário; confirmar o npm do Dependabot e da
  Vercel; push, PR e CI remoto não executados.

## Auditoria 01 — integridade e reprodutibilidade (2026-10-28)

- Os 13 achados (AUD01-001 a 013) foram corrigidos e validados numa cópia isolada do estado
  local. Registro completo em `docs/audits/auditoria-01-integridade-reprodutibilidade.md`.
- Mudanças de comportamento: o teto de 6 destaques conta só projetos reais; Node `^24.15.0`
  com `engine-strict`; o CI compila uma vez e os E2E servem esse build
  (`E2E_BUILD_EXISTENTE=1`); a porta 3001 só é reaproveitada por opt-in
  (`E2E_REUTILIZAR_SERVIDOR=1`); suíte unitária vazia falha; relatórios E2E separados por
  suíte; metadados validados contra a origem `https://portfolio.example`.
- Pendências: commit do estado atual (AUD01-001, depende de autorização); decisão sobre
  `linkCurriculo` obrigatório × opcional; primeira execução do workflow alterado no GitHub.

## Preparação para publicação — 2026-10-27

- T111 corrige a formatação dos três JSONs de metadados visuais. A comparação dos hashes
  dos dados serializados confirma equivalência antes/depois, sem alteração dos metadados.
- `.impeccable/design.json` foi sincronizado com o `DESIGN.md` preservado e o HTML/CSS do
  build atual: nove exemplos, competências agrupadas, contato atualizado, navegação real,
  breakpoints de 360/760/1050px e narrativa oficial. A checagem de defasagem/schema retorna
  zero achados; 18 cenários em shadow DOM (390/1280px) sem overflow ou referências ARIA
  locais ausentes. O sidecar continua local, sob as exclusões existentes do Git.
- A comparação de hashes preserva `DESIGN.md` e os 50 arquivos de aplicação, conteúdo,
  recursos públicos e manifest/lockfile. A evidência de tipos, lint, 46 unitários, build e
  90 E2E de T110 permanece aplicável; essas suítes não foram repetidas para manutenção
  documental/JSON sem alteração da aplicação.
- Auditoria de produção atualizada: `npm audit --omit=dev --audit-level=high` retornou
  zero vulnerabilidades. A primeira consulta fora do sandbox foi rejeitada automaticamente
  pelo possível envio de nomes privados. Antes da repetição, a comparação com o lockfile
  público confirmou todos os 58 nomes de produção e as resoluções oficiais do npm; a
  nova tentativa foi aprovada. Nenhuma credencial foi consultada ou enviada ao registro.
- Consulta ao GitHub: nenhum status nem execução de Actions associado ao SHA local
  `9a901660731ad91d5d03fa33b5a51a52fa852439`. O código atual inclui alterações locais posteriores;
  o CI precisa validar o futuro commit candidato, não pode ser declarado aprovado pelo estado local.
- O proprietário informou que ainda não iniciou a configuração da Vercel. Não existe URL
  de preview fornecida para esta versão. O roteiro de configuração, preview explícito e
  inspeções humanas está em [CHECKLIST_PUBLICACAO.md](CHECKLIST_PUBLICACAO.md), com referências
  oficiais e critérios de aceite. A tentativa de abrir a demonstração de Nana pela ferramenta
  web foi inconclusiva por indisponibilidade da URL nessa ferramenta; não caracteriza link quebrado.
- T055 permanece aberta: inspeção humana, leitor de tela real, aparelho físico, preview e CI
  do candidato continuam pendentes. Nenhum commit, push, implantação ou promoção foi executado.
- T111 concluída após Prettier global, `git diff --check`, links locais e revisão
  constitucional aprovados. Servidor de validação local encerrado ao fim das verificações.

## Percurso de avaliação da home — 2026-10-27

- T110 executou adapt, layout, distill, clarify e polish autorizados após a crítica da home.
  “Ver projetos em destaque” salta para um título focável sem JavaScript; a abertura
  mantém posicionamento e competências completos na primeira tela em 1280 × 720.
- Cartões da home e do catálogo antecipam as ações e agrupam competências pelas áreas do
  perfil, preservando itens sem área correspondente. Em 390px, as competências da abertura
  usam duas colunas e o primeiro cartão começa em y1431 (antes: y1604).
- A imagem ilustrativa da plataforma agora apresenta contexto, decisões e limitações.
  O fluxo de publicação fica no diagrama semântico. Nana Silva continua sem prévia.
- O rodapé termina com “Vamos conversar.” e ação principal “Enviar e-mail”, sem alterar
  dados de contato, alegar disponibilidade ou remover perfis e navegação.
- Validação: tipos, lint, 46 unitários e 90 E2E passaram, incluindo axe, teclado, fontes,
  ausência de JavaScript e refluxo. O Playwright construiu a versão de produção. Inspeção
  visual em 390/1280px e 16 cenários de home/catálogo em 320/390/768/1280px com texto a
  100%/200% sem overflow, corte interno (incluindo rodapé) ou erros de página. Revisões
  constitucional, de conteúdo e semântica sem bloqueadores; polimento encerrado no primeiro
  lote visual, sem correções adicionais necessárias.
- Hook da home sem achados determinísticos. Na conclusão de T110, o aviso de `DESIGN.md`
  mais novo que o sidecar foi registrado fora de escopo; a manutenção de T111 o resolve.
  T055 continua aberta;
  nenhum commit, push ou deploy foi executado.
- A checagem direcionada de Prettier passou. `npm run format:check` global apontou apenas
  três arquivos preexistentes não alterados nesta tarefa, em
  `docs/referencias-visuais/assets/exploracoes-minimalistas/`:
  `caderno-decisoes.webp.json`, `indice-aberto.webp.json` e `trabalho-abre.webp.json`.
  Foram preservados naquela etapa; a formatação é corrigida em T111, sem mudar os dados.

## Correções integradas do audit — 2026-10-24

- Escopo autorizado: adapt, harden, layout, optimize e polish, aproveitando a migração
  T102–T105 já especificada. O audit original e suas evidências foram preservados.
- Autoria e competências compartilham a abertura; a regressão mede todos os itens em
  1280 × 720 px. O menu mantém cinco rotas e alvos de pelo menos 44 × 44 px.
- SurveyOpening, terreno, paralaxe, varredura e Martian Mono foram retirados. Geologica
  continua servida pelo próprio build. Comprovação e decisões usam disclosures nativos;
  o fluxo ilustrativo da publicação é uma lista HTML/SVG, sem execução aparente de CI.
- Nana Silva não mostra imagem na home, catálogo ou detalhe; campo, arquivo, metadados,
  estado de validação, contato para código privado e estudo completo permanecem.
- Regressões cobrem texto a 200% em 320/768/1280 px, detalhes abertos, tamanho real dos
  alvos, WCAG 2.1 com todas as tags e contraste inconclusivo. O schema e os dados de
  conteúdo não foram alterados; nenhum exemplo fictício foi copiado do protótipo.
- Verificação final: tipos, lint, 45 testes Vitest em 8 arquivos, build Next.js 16.4.2 e
  75 E2E passaram. Confirmação de 36 cenários (9 rotas × 4 larguras) sem overflow e erros;
  nove análises axe mobile adicionais sem violações ou contraste inconclusivo. Competências
  na primeira dobra e zoom a 200% passaram nas regressões. Detector: `[]`, sem supressões novas.
- Medição local mobile (CPU 4×, 1,6 Mbps/150 ms): LCP de 1.024 para 680 ms, CLS 0, fontes
  de 35.340 para 24.964 bytes. Permanecem tarefas de hidratação; não foi medido INP de campo.
- T102–T105 concluídas após os gates; revisões de conteúdo, constituição, semântica e código
  sem bloqueadores. [Relatório e evidências](audits/impeccable-2026-10-24-correcoes.md).
  T055, aparelho físico, leitor de tela real e preview/canário continuam fora desta validação.
  Nenhum commit, push ou deploy foi executado.

## Visual oficial — Minimalismo escuro (2026-10-23)

- Aprovação explícita: “aprovado como novo visual oficial do projeto”. Registro em
  [`direcao-minimalista-escura.md`](referencias-visuais/direcao-minimalista-escura.md).
- Referência: [`prototipo-minimalista-escuro.html`](referencias-visuais/prototipo-minimalista-escuro.html),
  após a orientação “sem prévia”. Tema escuro, Geologica leve, linhas abertas, assinatura
  “Nunes.” com ponto laranja, decisões em primeira pessoa e diagrama semântico da plataforma.
  Nana Silva fica textual; não reintroduzir a captura. Não há paralaxe, terreno ou varredura.
- `DESIGN.md` e seu sidecar registram a direção oficial. O sistema anterior está preservado em
  [`design-levantamento-sondagem.md`](referencias-visuais/design-levantamento-sondagem.md).
- Perfil, fontes de conteúdo, validação, rotas, currículo e competências continuam sob a spec.
  Acervo e Intervalo são ficção do protótipo e não serão migrados para a aplicação.
- FR-006a formaliza a exceção de exibição já aprovada para Nana Silva: apresentação sem
  imagem, preservando campo, arquivo, metadados e demais campos/ações. FR-006 continua
  exigindo a exibição de imagem nos demais projetos.
- A composição deve ser adaptada para preservar FR-001–FR-003/SC-001, a navegação por rotas,
  os estudos de caso completos e a separação entre implementação e roadmap.
- Evidência do protótipo sem prévia: quatro larguras (320/390/768/1280), zero overflow/axe/erros,
  detalhes nativos, teclado, offline sem JavaScript, movimento reduzido e cores forçadas;
  revisão final `ship`. Relatório em `.impeccable/review/prototipo-minimalista-sem-previa/`.
- T101 registrou a decisão; a execução local de T102–T105 em 2026-10-24 migra as rotas.
  O site não foi publicado. T055 permanece aberta.
- T101 concluída após validação documental: YAML/JSON, sete cores e sete componentes,
  37 links locais em 11 documentos, Prettier, detector nativo e diff sem falhas. O HTML fora
  dos comentários permanece idêntico ao aprovado. Revisões de spec e constituição confirmaram
  a resolução da exceção visual FR-006a.

## Nana Silva — conteúdo profissional (T100, 2026-10-23)

- O proprietário solicitou incluir o projeto e confirmou desenvolvimento completo, natureza
  profissional e solução para uma necessidade real. A fonte técnica é o relatório
  `relatorio-tecnico-portfolio-catalogo-nana-silva-2026-10-22.md`, fornecido na Área de Trabalho;
  ele foi consultado, sem copiar o relatório integral ou arquivos privados do projeto para cá.
- `content/projects/nana-silva.json`: estudo de caso real e em destaque, categoria Web, natureza
  profissional, responsabilidade integral, quatro decisões técnicas, stack, funcionalidades,
  limitações e próximos passos. O status permanece "Em andamento" porque a publicação é de
  validação e o relatório registra verificações operacionais pendentes.
- Link principal `https://nana-silva-validacao.pages.dev/`, sem fragmento: HTTP 200 e HTML com título
  "Portfólio · Nana Silva", artista e seção de flashes conferidos. A consulta de metadados confirmou
  repositório privado; a ficha usa `linkRepositorio: "privado"` sem divulgar seu endereço.
- Índice ilustrativo `public/images/projects/nana-silva.svg` no sistema visual existente, sem fotos
  de clientes nem captura simulada da aplicação. `content/profile.json` passou de "é esta
  plataforma" para "inclui esta plataforma", preservando as competências e o posicionamento.
  `public/curriculo.pdf` foi sincronizado: uma página, 30 textos do perfil e três links conferidos
  com pypdf, além de renderização e inspeção visual.
- A segunda ficha expôs expectativas de ficha única nos testes. Foram preservadas as verificações
  de posição, limites, destinos, ordem de foco, largura dos cards e ações mobile, agora aplicadas a
  todas as fichas. A primeira suíte completa teve 72/73 por seletor singular no teste de ação em
  320px; o teste passou após percorrer todos os cards, e a repetição integral aprovou 73/73.
- Validação executada: `npm run format:check`, `npm run lint`, `npm run typecheck`, 44 unitários em
  oito arquivos e `npx playwright test --workers=2` (73 testes, incluindo axe, teclado, metadados,
  PDF, navegação e responsividade). O webServer do Playwright executou o build de produção; o
  manifesto de pré-renderização contém ambas as fichas e seus cartões Open Graph. Após a última
  alteração de testes, ESLint localizado, tipos e Prettier localizado também passaram.
- Inspeção visual local do detalhe e rodapé em 1280/320px e das duas fichas na home; sem alteração
  de layout. `content-integrity` não encontrou inconsistências. O agente constitucional ficou
  indisponível por limite de uso; a auditoria foi realizada manualmente conforme suas instruções,
  com constituição, requisitos, plano, tarefa e diff revisados, sem violações no escopo.
- Nenhuma dependência adicionada. Mudanças preexistentes de AGENTS, direção visual e rótulo
  "Ver comprovação" foram preservadas. Sem commit, push ou deploy; T055 continua aberta.

## Histórico — direção Levantamento e sondagem aprovada em 2026-10-23

Substituída como direção oficial por **Minimalismo escuro**, registrado acima. O texto desta
seção descreve a aprovação anterior e a migração já entregue na fase 15.

O proprietário aprovou **Levantamento e sondagem**, na versão **sem lente**, e
solicitou o registro da decisão. A referência aprovada é
[`prototipo-levantamento-sondagem.html`](referencias-visuais/prototipo-levantamento-sondagem.html).
Preservar o mapa topográfico noturno, as curvas em movimento, Geologica e
Martian Mono, o marfim sobre fundo escuro, o laranja para evidência e o painel
textual “Ver estrutura”. A lente circular e o raio-X foram retirados por decisão
do proprietário e não devem ser reintroduzidos em uma passagem de acabamento.

Decisão completa em
[`candidato-levantamento-sondagem.md`](referencias-visuais/candidato-levantamento-sondagem.md);
escopo e verificações do protótipo em
[`exemplo-interativo.md`](referencias-visuais/exemplo-interativo.md).
A migração foi implementada em 2026-10-23 (fase 15, abaixo). Seu sistema está preservado em
`referencias-visuais/design-levantamento-sondagem.md`; a gramática **A Ficha de Catálogo**
foi substituída naquela entrega. O `DESIGN.md` atual já registra a nova direção oficial.

## Migração visual — Levantamento e sondagem (fase 15, 2026-10-23)

- T092: emenda de direção visual em `plan.md` com as divergências registradas antes do código
  (home sem listar itens planejados, estudo de caso mantido na rota de detalhe, orçamento de duas
  fontes, esquema noturno único e fichas SVG redesenhadas).
- T093: tokens noturnos, Geologica variável e Martian Mono 400 via `next/font`, foco âmbar, seleção,
  barra de rolagem, skip link, forced-colors, impressão e movimento reduzido em `app/layout.tsx` e
  `app/globals.css`.
- T094: `components/home/SurveyOpening.tsx` — três camadas SVG de um `<path>` cada, geradas no
  cliente; varredura inicial; paralaxe só para mouse com ponteiro fino, agrupada em um
  `requestAnimationFrame`; legenda; leitura “ilustrativo”; “Ver estrutura” como botão de divulgação
  com painel textual derivado de `content/` e Escape devolvendo o foco. Sem lente nem raio-X.
- T095: home em estações (terreno levantado com registro de CI de `lib/ci.ts`, competências
  comprovadas, terreno ainda não levantado só com contagem e link) e linguagem estendida a
  `/projetos`, `/projetos/[slug]`, `/roadmap`, `/sobre`, `/curriculo`, 404 e erro; `ProjectMark`
  marca só trabalho implementado.
- T096: fichas SVG de `public/images/projects/` redesenhadas (paleta fixa, 5:3, marco só no
  implementado, tracejado nos planejados), ícone e cartões Open Graph na paleta noturna.
- T097: orçamento tipográfico de quatro para dois woff2 (teto de 100 KiB mantido); cor da ficha
  verificada como `[18, 22, 21]` nos esquemas claro e escuro; novos E2E para “Ver estrutura”/Escape,
  paralaxe sem alterar a página e movimento reduzido; `tests/unit/ci.test.ts` confere as etapas
  contra `.github/workflows/ci.yml`.
- T098: `format:check`, `lint`, `typecheck`, `test -- --run` (8 arquivos, 44 testes), `build`,
  `test:e2e:functional` (47 testes) e `test:e2e:a11y` (21 testes) aprovados. Inspeção visual em
  1280, 390 e 320px de todas as rotas, sem rolagem horizontal; rodada de correção ajustou o marco
  da legenda e as isolinhas das fichas SVG. Sem commit, push ou deploy.
- T099: o botão de divulgação da abertura passa de “Ver estrutura” a “Ver comprovação”/“Ocultar
  comprovação” (divergência 4 da emenda de `plan.md`): ao lado da legenda, “estrutura” lia como
  camada do mapa. Título do painel, `id="estrutura"`, teclado e Escape inalterados.

## Execução Speckit — 2026-10-23

- Git inicialmente limpo; checklists de requisitos e pré-implementação completos (53 itens).
- T041/T052/T056: conteúdo atual confirmado pelo proprietário nesta sessão. PDF de uma página
  gerado a partir do perfil, com nome, posicionamento, formação, trajetória, competências e links.
  Renderização inspecionada; extração de 31 textos do perfil e três links conferida com pypdf.
  Download configurado em `/curriculo`; E2E aciona o link, verifica a conclusão do download e
  compara os bytes com `public/curriculo.pdf`. Nenhuma dependência de PDF foi adicionada ao projeto:
  as ferramentas de autoria e inspeção foram isoladas em `/tmp`.
- T052: os cinco registros foram revisados. Somente `plataforma-portfolio` é implementação e
  sustenta as 13 competências do perfil; contexto, decisões, limitações e próximos passos são
  coerentes com os arquivos locais. As quatro intenções permanecem exclusivamente no roadmap.
  Todas as imagens existem; não há imagens órfãs nem métricas inventadas. O parecer especializado
  `content-integrity` confirmou a revisão e a consistência do PDF. Disponibilidade HTTP externa
  das redes e do repositório não foi revalidada nesta sessão.
- Divergência registrada antes da remediação: a auditoria de produção atual voltou a falhar
  (lockfile Next 16.3.1/Sharp 0.35.3; instalação local Next 16.3.4/Sharp 0.35.4;
  source-map-js 1.2.1), apesar dos resultados históricos verdes. T090 atualizou a resolução para
  Next/config 16.4.2, Sharp 0.35.5 e source-map-js 1.2.2, dentro das faixas já aprovadas no
  manifesto, sem `--force`, overrides ou alteração dos requisitos públicos.
- Não há hooks `before_implement`/`after_implement`: `.specify/extensions.yml` ausente.
- T091: a revisão semântica encontrou nomes acessíveis que não continham os rótulos compactos
  “Plano” e “CV”. A regressão reproduziu a falha em 320px antes da correção; os nomes agora são
  “Roadmap (Plano)” e “Currículo (CV)”, sem mudança visual. Os testes de tabulação e de componentes
  foram alinhados, e a regressão passou em 320px/1280px. Os gates de código, build e E2E foram
  repetidos após essa correção.

### Gates executados após instalação limpa

- `node --version` → v24.19.0.
- `npm ci --cache /tmp/portfolio-npm-cache` → concluído pelo lockfile atualizado.
- `npm audit --omit=dev --audit-level=high --cache /tmp/portfolio-npm-cache` → 0 vulnerabilidades.
- `npm run format:check`, `npm run lint` e `npm run typecheck` → aprovados.
- `npm test -- --run` → 7 arquivos, 43 testes aprovados.
- `npm run build` → Next.js 16.4.2/Turbopack concluído; rotas estáticas e ficha SSG preservadas.
- `npm run test:e2e:functional` → 43 testes aprovados, incluindo download real do currículo,
  metadados, navegação, roadmap, 404, responsividade 320/768/1280px e zoom de texto a 200%.
- `npm run test:e2e:a11y` → 21 testes aprovados, incluindo axe, teclado, foco, cores forçadas e
  correspondência entre rótulo visível e nome acessível no mobile/desktop.
- `git diff --check` → limpo. Revisão final constitucional e consolidação do diff sem bloqueadores;
  o limite de publicação de T055 permanece explícito.

### T055 — inspeções ainda não concluídas

| Item                                               | Evidência nesta sessão                        | Inspeção manual              |
| -------------------------------------------------- | --------------------------------------------- | ---------------------------- |
| Teclado, foco, ordem e skip link                   | E2E aprovado em todas as rotas                | Pendente                     |
| Zoom e responsividade                              | E2E de texto a 200% e 320/768/1280px aprovado | Pendente                     |
| Headings, landmarks, alternativas e nomes de links | axe aprovado; revisão estrutural do código    | Pendente no navegador/leitor |
| Leitor de tela real                                | Não executado                                 | Pendente                     |
| Preview/canário e links externos                   | Vercel ainda não configurada; URL pendente    | Pendente                     |

A ferramenta de inspeção de UI não disponibilizou navegador nem aplicativo nesta sessão. Testes
automatizados e revisão de código não foram registrados como inspeção humana. A URL do preview e
eventual resultado de leitor de tela foram solicitados ao proprietário. T055 continua aberta;
nenhum deploy, commit, push ou promoção foi executado.

## Entregues — recorte de 2026-08-15

- Runtime Node.js 24, Next.js 16.3.1, React 19, ESLint flat config e CI com Dependabot.
- Rotas públicas estáticas de home, projetos, detalhe, Sobre, currículo e ambos os estados 404.
- Validação de conteúdo em build para tipos, campos obrigatórios, enums (`status`, `natureza`,
  `categoria`), slugs, URLs HTTPS, e-mail, imagens publicadas, evidências de competência e limite de
  seis destaques.
- Cobertura Vitest de validação e componentes; cobertura Playwright de fluxos, links globais,
  metadados, responsividade, teclado e axe-core em todas as rotas públicas.
- Metadados próprios para os dois estados 404.
- Auditoria de documentação (2026-08-15): `CLAUDE.md`, `README.md`, `docs/PROJECT.md` e
  `docs/DEVELOPMENT_PLAN.md` alinhados à stack real (Next.js 16, React 19, Node 24) e aos scripts
  existentes (`typecheck`, `format:check`, `test:e2e:functional`, `test:e2e:a11y`); as skills
  `verify-changed` e `a11y-check` corrigidas — `next lint` não existe mais no Next.js 16 (trocado
  por `npx eslint <arquivos>`) e a verificação de a11y passou a usar `npm run test:e2e:a11y`, que
  inclui `accessibility.a11y.spec.ts` (única cobertura de `/projetos`, `/sobre` e `/curriculo`).
- Removido `tests/e2e/placeholder.spec.ts`, resíduo de scaffold sem asserção real.
- `linkGithub` e `linkLinkedin` de `content/profile.json` substituídos pelos valores reais.

## Validação executada em 2026-08-15

- `node --version` → `v24.19.0`
- `npm ci` → concluído
- `npm audit --omit=dev --audit-level=high` → 0 vulnerabilidades
- `npm exec prettier -- --check .` → concluído
- `npm run lint` → concluído
- `npm run typecheck` → concluído
- `npm test -- --run` → 37 testes aprovados
- `npm run build` → Turbopack concluído; rotas estáticas e SSG geradas
- `npm run test:e2e:functional` → 33 testes Playwright aprovados
- `npm run test:e2e:a11y` → 15 testes Playwright aprovados

## Separação entre fichas e roadmap (2026-08-31; reconciliada em 2026-09-01)

Origem: `/impeccable critique` encontrou que o gate de FR-024/SC-007 em
`lib/content.ts` contava projetos **não implementados** como evidência de
competência. Consequência medida: 18 das 18 competências do perfil não tinham
lastro em software existente, e as que a plataforma real demonstra sequer
estavam declaradas. O gate constitucional "evidências acima de afirmações"
estava invertido — aceitava conteúdo ficcional como prova.

Correção aplicada, aprovada pelo proprietário: `validateCompetenciasComEvidencia`
passa a considerar somente projetos com `real: true`.

Os quatro registros de escopo planejado saíram de `/projetos` e passaram a uma
superfície própria, `/roadmap`, sem página de detalhe (`/projetos/<slug>` desses
slugs retorna 404). Em 2026-09-01, `spec.md`, `plan.md`, `tasks.md`, modelo de
dados, contrato, quickstart e checklists foram atualizados para registrar essa
decisão. A divergência documental está encerrada; somente projetos `real: true`
contam como evidência, destaque ou ficha pública.

## Hardening de acessibilidade e integridade factual (2026-08-31)

Origem: bloqueios apontados pelo `pre-commit-guard`. Entregue nesta rodada, com
verificação registrada abaixo:

- **Suíte E2E destravada.** Os testes de `curriculo.spec.ts` e `sobre.spec.ts`
  fixavam strings do perfil e exigiam um link `mailto:` que a interface suprime
  de propósito enquanto `contato.valor` for placeholder. Passaram a ler
  `content/profile.json` em tempo de execução e a ramificar pelo estado real —
  sem endereço fabricado e sem afrouxar o requisito de contato (FR-017). O
  rodapé oferece "Contato pelo LinkedIn" (destino verificável) e a página de
  currículo declara "Contato em configuração", explícito e não interativo.
- **Semântica de lista preservada.** Toda `<ul>` sob `list-style: none` recebeu
  `role="list"` (`app/page.tsx`, `app/curriculo/page.tsx`,
  `app/projetos/[slug]/page.tsx`, `components/project/ProjectCard.tsx`): o
  Safari/VoiceOver descarta a semântica quando o marcador some.
- **Imagem de projeto decorativa.** `ProjectImage` publica com `alt=""` e perdeu
  a prop `title`, que só servia para duplicar o texto adjacente; o estado de
  falha saiu da árvore de acessibilidade. Nenhuma regra axe foi silenciada.
- **Glifos fora do nome acessível.** Os sete `::before` decorativos de
  `app/globals.css` passaram à forma `content: "X" / ""`, mantendo a marca
  visível — exigida por DESIGN.md para estado sem cor — e fora do nome
  acessível. `forced-colors.a11y.spec.ts` passou a verificar as duas partes.
- **Contradições factuais resolvidas.** As quatro fichas sem software foram
  reescritas em linguagem de intenção e vivem em `/roadmap`; `PRODUCT.md` e
  `DESIGN.md` foram alinhados. `plataforma-portfolio` é a única implementação
  real e verificável.
- **Rodada visual (2 rodadas, desktop 1280px e mobile 390px).** Dois defeitos
  encontrados e corrigidos: a ficha de índice em `/projetos/<slug>` esticava até
  os 1280px do container e sua linha de índice interna superava o `<h1>` da
  página (teto `width: min(100%, 34rem)`); e o "Resumo" do currículo imprimia
  `descricaoPosicionamento` e `biografiaSobre` como paráfrases um do outro —
  a biografia passou a descrever o método, que a síntese não cobre.
- **Princípios do Sobre alinhados à evidência.** "Backend como profundidade" e
  "Cloud e DevOps como diferenciais" anunciavam como diferencial o que o perfil
  não sustenta — backend segue registrado como escopo planejado em `/roadmap`.
  Passaram a descrever o método verificável no repositório. O teste de Sobre
  verifica a estrutura da seção, não as frases.
- **Artefatos locais do Impeccable fora do escopo versionável.** `.gitignore`
  passou a cobrir `config.local.json`, cache do hook, PIDs, portas, logs e
  sessões de pergunta. Nenhum arquivo foi removido.

## Validação executada em 2026-08-31

- `npm run typecheck` → sem erros
- `npx eslint` nos arquivos TS/TSX alterados → 0 erros (aviso apenas para
  `app/globals.css`, que o flat config não cobre)
- `npx vitest run tests/unit/` → 6 arquivos, 37 testes aprovados
- `npm run test:e2e:a11y` → 17 testes Playwright aprovados
- `npx playwright test` → 48 testes Playwright aprovados
- `npm run build` → compilado com sucesso; validação de conteúdo sem erros
- `npx prettier --check .` → conforme
- `git diff --check` → limpo

## Remediação Impeccable P1–P3 (2026-09-01)

- **P1 — contrato reconciliado.** Os artefatos Speckit e o sistema visual agora
  registram o posicionamento factual "Desenvolvedor Web em Formação", a ordem
  real das competências, o destino `/roadmap` na navegação e a separação entre
  implementação e intenção. Nenhum requisito P0 foi removido ou afrouxado.
- **P2 — mobile, imagem e tema.** O card único passa a uma coluna real em 320px,
  suas ações empilham em largura integral e a ficha mantém a proporção 5:3 sem
  recorte. As cinco imagens SVG respondem ao tema escuro dentro do próprio
  recurso, sem tentar herdar tokens CSS da página.
- **P2 — cobertura de acessibilidade.** A suíte percorre todos os controles de
  todas as rotas públicas por Tab, verifica foco visível e ausência de armadilha,
  testa zoom de texto a 200% e inclui `/roadmap` no axe. Leitor de tela real e
  preview/canário continuam como inspeções humanas de publicação.
- **P3 — lint focado no produto.** Bundles locais copiados de skills em
  `.agents/`, `.claude/`, `.github/skills/` e `.opencode/skills/` foram excluídos
  do lint. Regras e arquivos da aplicação não receberam supressão.
- **Rodada visual única.** Home clara e detalhe escuro foram inspecionados em
  1280px e 320px. CTA mobile, proporção da ficha, hierarquia, foco visual e
  paleta escura permaneceram coerentes com `DESIGN.md`; nenhuma segunda rodada
  de correção foi necessária.

## Validação executada em 2026-09-01

- `npx impeccable detect app/globals.css tests/e2e/accessibility.a11y.spec.ts tests/e2e/responsive.spec.ts` → sem achados
- `npm run format:check` → conforme
- `npm run lint` → 0 erros e 0 avisos
- `npm run typecheck` → sem erros
- `npx vitest run tests/unit/` → 6 arquivos, 38 testes aprovados
- `npm run build` → Turbopack concluído; `/roadmap` estática e uma ficha SSG geradas
- `npm run test:e2e:functional` → 35 testes Playwright aprovados
- `npm run test:e2e:a11y` → 19 testes Playwright aprovados
- `git diff --check` → limpo
- Pareceres especializados → spec green; acessibilidade aprovada; duas ressalvas
  baixas de integridade documental corrigidas; auditoria constitucional aprovada após
  SC-008 passar a derivar todos os slugs do roadmap

## Currículo P0 — 2026-09-04

- `/curriculo` usa `Jefferson Nunes` como `<h1>` e organiza perfil profissional,
  formação, trajetória técnica, competências e contato em uma hierarquia própria de
  currículo.
- `content/profile.json` ganhou `formacao` e `trajetoria`, ambas obrigatórias e
  validadas como listas de marcos com `periodo`, `titulo` e `descricao`. Os períodos
  publicados cobrem apenas a evolução comprovável desta plataforma desde agosto de
  2026; nenhuma instituição de ensino ou experiência profissional foi inferida.
- O cabeçalho global substituiu a marca decorativa pela assinatura `Jefferson Nunes`,
  vinculada ao início e visível acima da dobra em todas as rotas. Em 320px, ela ocupa
  uma faixa de 44px e a navegação usa toda a largura sem quebrar rótulos.
- A mensagem obsoleta de que o e-mail estaria em configuração foi removida da home;
  `/curriculo` descreve os destinos reais de contato conforme o estado do perfil.

### Validação executada em 2026-09-04

- `node .agents/skills/impeccable/scripts/detect.mjs app/curriculo/page.tsx app/globals.css components/layout/Header.tsx` → sem achados
- `npm run format:check` → conforme
- `npm run lint` → 0 erros e 0 avisos
- `npm run typecheck` → sem erros
- `npx vitest run tests/unit/` → 6 arquivos, 41 testes aprovados
- `npm run build` → Turbopack concluído; `/curriculo` pré-renderizada
- `npm run test:e2e:functional` → 39 testes Playwright aprovados
- `npm run test:e2e:a11y` → 19 testes Playwright aprovados
- Revisão visual → `/curriculo` em 1280px e 320px; cabeçalho confirmado em 320px após
  corrigir a quebra do rótulo “Projetos”
- `git diff --check` → limpo

## Otimização de carregamento — 2026-09-05

- A navegação global deixou de antecipar a rota que já está aberta, e o rodapé
  não repete o trabalho do cabeçalho. Os demais destinos mantêm o prefetch do
  Next.js: em ensaio local sob rede limitada, retirar essa antecipação excedeu
  o limiar de 200 ms adotado para a medição.
- Zilla Slab passou de três pesos para 600 e 700. Dados catalográficos e leads
  compartilham o peso 600, eliminando um arquivo WOFF2 sem mudar a família ou a
  hierarquia tipográfica do fichário.
- A regressão automatizada em `tests/e2e/loading-performance.spec.ts` limita a
  primeira visita a quatro fontes e 100 KiB de payload tipográfico, verifica que
  o rodapé não dispara prefetch duplicado, cobre a rota atual na home e em uma
  rota interna e comprova navegação cliente sem recarregar o documento.
- Registro exploratório de 2026-09-05 em Chromium headless, com três execuções
  sem cache por cenário: no perfil mobile (390×844, rede 1,6 Mbps/150 ms e CPU
  4×), a linha de base apresentou 29 requisições, 289,9 KB transferidos, LCP de
  764 ms, TBT de 137 ms, load de 1.805 ms e CLS 0. A versão otimizada apresentou
  26 requisições, 267,5 KB, LCP de 704 ms, TBT de 99 ms, load de 1.683 ms e
  CLS 0. A navegação secundária pré-carregada alcançou o `<h1>` em 195 ms na
  mediana. No desktop, TBT e CLS permaneceram em 0, e o LCP variou de 104 ms na
  linha de base para 152 ms na versão otimizada.
- As varreduras responsiva e de acessibilidade existentes cobrem as rotas
  públicas após a mudança tipográfica; medições exploratórias sem artefato
  reproduzível não são tratadas como gate automatizado; o registro acima
  documenta o antes/depois exigido por T089, enquanto os limites estáveis ficam
  protegidos pelo E2E versionado.
- Gates executados antes da conclusão de T089: Prettier, TypeScript, ESLint,
  43 testes unitários, build de produção, 42 testes E2E funcionais e 19 testes
  E2E de acessibilidade. Depois do reforço da regressão de carregamento, seus
  dois casos direcionados também passaram; a suíte funcional completa foi
  repetida antes do commit.

## Pendências e riscos conhecidos

- `plataforma-portfolio` não tem `linkDemonstracao`. O catálogo Nana Silva agora é a segunda
  implementação, com endereço público de validação. O repositório da própria plataforma,
  `jeffnunespy/portfolio-web`, é privado por decisão do proprietário (Auditoria 03,
  2026-11-02). O registro de 2026-09-04, que o dava como público, foi superado. Na candidata
  local de T112, a ficha declara o código privado e oferece o pedido de acesso; a versão
  publicada ainda tem os links antigos até essa correção ser integrada. Publicar a URL de
  produção permanece como a próxima evidência externa de maior efeito no valor da peça.
- Perfil e estudo de caso confirmados pelo proprietário em 2026-10-23; PDF definitivo gerado e
  consistente. As pendências anteriores de identidade, e-mail e currículo foram encerradas.
- T006/T063 estão superadas: o asset-fonte removido era intermediário sem uso no build; não há
  bloqueio de publicação por esse arquivo ausente.
- T055 continua como o bloqueio de publicação: inspeção humana de teclado/foco/zoom, leitor de
  tela real, links e preview/canário não concluídos. CI remoto não foi executado nesta sessão.
- Em 2026-10-28 (Auditoria 02, Etapa 3), `npm audit` completo e de produção retornaram zero
  vulnerabilidades, e as assinaturas de registry dos 439 pacotes foram verificadas.
- `npm ci` emite avisos de peer dependency porque plugins transitivos do `eslint-config-next` ainda
  declaram suporte até ESLint 9; o lint em ESLint 10.13.0 passa. O `postinstall` de
  `unrs-resolver` agora está negado em `allowScripts`; npm < 11.16 é recusado por `engines`.

## Próximos passos

1. Executar e registrar as inspeções humanas de T055, incluindo leitor de tela real.
2. Validar esta versão em preview/canário e confirmar o CI no commit candidato antes da promoção.

## Issue #45 / T113 — candidata local, 2026-11-05

Checkout isolado `/tmp/portfolio-aud03-issue45`, branch `fix/aud03-issue45-foco-404`,
base `0d69203e5553578c252714baed7d1e924ba685dd`; original preservado. Node 24.22.2,
npm 11.19.1; build final `vWAfVpwA-JSTU70gsfHu5`, origem `https://portfolio.example`.
Risco 3, conforme o PROCESSO atual consultado no checkout original.

Reprodução confirmada em 4/4 tentativas: RSC 404 retida por 300–301 ms, Tab após
150 ms; foco no link de retorno antes da resposta e em `main` depois. URL continuou
`/rota-inexistente#main-content`, histórico passou de 2 para 3 entradas, H1/título
permaneceram corretos. `popstate` nulo provoca `router.replace`; o fallback MPA do
App Router repete o fragmento e desloca o foco. Controle negativo falhou 3/3 vezes.

`FragmentHistory` agora entrega ao App Router um evento de restauração com o estado
opaco do commit da própria 404, sem resolver novamente a URL. Mantém cancelamento de
transições pendentes; acompanha também queries confirmadas com Suspense local.
Teste novo cobre latência, queries e commit suspenso; A1 verifica ausência das RSC
redundantes sem sincronizar o Tab com elas. Sem dependências novas.

Validação: formatação, lint, tipos, 122 unitários, build, auditoria npm de produção
(zero vulnerabilidades), 81 E2E dirigidos nos três motores e 233 E2E Chromium da
configuração oficial aprovados, sem retries. Revisão adversarial independente
`review_issue45`: cinco sondas aprovadas, sem bloqueadores técnicos demonstrados.
F1, A1 e PROD-001 preservados nos cenários executados. Uma execução geral temporária
na porta 3003 foi interrompida por incompatibilidade com helpers fixados em 3001;
a execução oficial posterior passou integralmente.

Evidências locais em `/tmp/issue45-evidence/` (identidade, comandos, logs e sondas),
relatórios Playwright em `playwright-report/issue45-oficial/` e
`playwright-report/issue45-final-motores/`. T113 continua aberta: CI do head candidato
e homologação de Preview ainda pendentes. Revalidar a restauração ao atualizar Next;
leitor de tela real/T055 não foram aprovados nesta sessão. Próxima ação: preparar
o candidato para PR/CI e obter autorização específica antes de qualquer deploy ou
merge. Nenhum commit, push, merge ou deploy executado.
