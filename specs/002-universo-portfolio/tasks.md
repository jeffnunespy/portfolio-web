# Tasks: Universo Portfólio

**Input**: [spec.md](spec.md) e [plan.md](plan.md)

## Phase 1: Base

- [x] T201 Preservar protótipo e trabalho local; tags `prototipo-universo-aprovado` e `pre-universo`
- [x] T202 Executar os gates na base `32994cd` e medir desempenho com `scripts/medir-desempenho.mjs`
- [x] T203 Registrar spec, emendas, plano e tarefas

## Phase 2: US1 — catálogo sem depender do 3D

- [x] T204 [US1] Adicionar `three` e `@types/three`; projetar dados em `lib/universo.ts` (FR-202)
- [x] T205 [US1] Levar as seções da home ao catálogo em `components/universo/Catalogo.tsx` (FR-201)
- [x] T206 [US1] Abrir o catálogo sem JavaScript e com falha de script (FR-203)

## Phase 3: US2 — universo na home

- [x] T207 [US2] Integrar abertura, mapa e painel em `/`, com cabeçalho compartilhado (FR-204)
- [x] T208 [US2] Completar o painel com natureza, categoria, situação e estado do código (FR-206)
- [x] T209 [US2] Separar implementados e futuros nas constelações (FR-207)
- [x] T210 [US2] Teclado, foco, zoom do navegador e texto a 200% (FR-208, FR-212)

## Phase 4: US3 — endereços e histórico

- [x] T211 [US3] Endereços por astro com Voltar/Avançar (FR-205), em Chromium, Firefox e WebKit

## Phase 5: Robustez da cena

- [x] T212 Preparação em fatias, laço parado em pausa e renderização sob demanda (FR-209 a FR-211)
- [x] T213 Falhas: sem WebGL, pacote indisponível, perda de contexto, economia de dados
- [x] T214 Medir SC-203 a SC-208 e comparar com o protótipo

## Phase 6: US4 — rotas internas

- [x] T215 [US4] Maquetes navegáveis de ficha, lista e leitura longa
- [x] T216 [US4] **Aprovação visual do proprietário** (2026-12-23)
- [x] T217 [US4] Implementar as rotas, os cartões Open Graph e o ícone

## Phase 7: Encerramento

- [x] T218 Gates completos, revisão independente e correções
- [x] T219 Atualizar documentação, contexto e memória (o Segundo Cérebro entrou no PR documental de
  encerramento, a partir da branch `docs/segundo-cerebro`)
- [x] T221 Auditoria e otimização de desempenho da cena, com medição antes e depois (D7)
- [x] T220 Homologação local com o proprietário (2026-12-23, experiência visual e desempenho do commit
  `873e8b6`; a troca posterior do formato do brilho manteve imagem equivalente e usa um
  pouco mais de GPU, ver D7; a homologação seguinte está na T222)
- [ ] T222 Validar a cena em outras GPUs antes de publicar (D7). Responsável: proprietário. Aceite: uso
  normal por 10 minutos em um celular físico e em um computador com GPU Intel, NVIDIA ou AMD no Windows,
  ao menos um deles modesto, passando por mapa, todos os astros, idas e voltas e giro ou
  redimensionamento. Conta como falha o travamento, a queda para o catálogo e a cena que some e se refaz
  sozinha (a primeira perda de contexto é recuperada). Registrar aparelho, GPU, navegador e duração. Uma
  falha mantém o NO-GO. Fora do teste: Linux com AMD e Mesa anterior ao 26.2.5, risco residual a decidir
  - Celular (2026-12-23): o proprietário homologou o Preview do commit `dadf011` em um Motorola Edge 60
    Fusion (GPU Mali-G615, pela ficha do modelo), com experiência visual, navegação e desempenho
    satisfatórios e nenhuma falha relatada. Navegador, duração e percurso não foram informados.
  - Celular, defeito posterior (2026-12-23): o proprietário relatou que o planeta Nana Silva sumia ao ser
    selecionado. A altura do cabeçalho era medida em relação à janela; com a página rolada durante o
    preparo, a câmera enquadrava qualquer astro fora da tela em larguras abaixo de 900px. Corrigido, com
    teste em `universo.spec.ts`. A homologação no celular precisa ser refeita.
  - Declaração (2026-12-23): o proprietário declarou realizados e aprovados todos os testes solicitados e
    homologou integralmente o portfólio, com botão de pausa, responsividade, navegação e desempenho. A lista
    pedida era o botão no Preview (celular em pé e deitado, e computador) e a cena em um computador com
    Windows. Falta registrar computador, GPU, navegadores e duração, e confirmar que o celular foi refeito
    após o defeito acima, ou a dispensa expressa desse registro. O risco em Linux com AMD e Mesa antigo
    segue à espera de decisão.
  - Publicação (2026-12-24): o proprietário dispensou esse registro para o merge do PR #82 e aceitou o risco
    em Linux com AMD e Mesa antigo ([decisão](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8017830688)).
    A tarefa continua aberta: a dispensa não vale como teste executado.
- [x] T223 Leitura ao lado do astro na horizontal (autorizada pelo proprietário em 2026-12-23). A posição
  depende da largura e da altura da cena, em `rem`: a partir de 40rem de largura e até 35rem de altura, o
  painel fica ao lado; até 18rem de altura, ou até 30rem em tela estreita, só a leitura aparece. Em
  retrato acima de 30rem e em computador acima de 35rem nada muda; em janela larga e baixa, o astro desce
  meia altura do cabeçalho e, até 22rem, passa a aparecer. Homologada pelo
  proprietário em 2026-12-23
- [x] T224 Correções da auditoria e da crítica de design (autorizadas pelo proprietário em 2026-12-23):
  nomes do mapa sempre visíveis e sem sobreposição, constelações em lista recolhível no celular,
  planetas à frente das nebulosas, painel com provas, responsabilidade e limitação, estrela e planetas
  fora da leitura com texto a 200%, respiros do roadmap e das fichas, títulos sem palavras partidas e
  ações da abertura visíveis no celular deitado. Testes em `universo.spec.ts`, `universo.a11y.spec.ts`,
  `responsive.spec.ts` e `accessibility.a11y.spec.ts`. Homologadas integralmente pelo proprietário em
  2026-12-23, na versão local servida para comparação
- [x] T225 Botão "Pausar movimento" / "Retomar movimento" (WCAG 2.2.2, nível A; FR-214), autorizado pelo
  proprietário em 2026-12-23. Na abertura e na viagem, com a escolha lembrada no navegador e o movimento
  reduzido do sistema sempre respeitado. Usa o modo calmo que a cena já tinha: pausada, ela só desenha em
  resposta ao visitante. Testes em `universo.spec.ts` e `universo.a11y.spec.ts`. Revisão independente
  sem P0, P1 ou P2. Homologado pelo proprietário em 2026-12-23 (head do PR na data: `6eac53d`)
- [x] T226 Informar a preferência de FR-214 em `/privacidade`, com o texto aprovado pelo proprietário em
  2026-12-23 e a data do aviso atualizada. Teste em `privacidade.spec.ts`
- [x] T230 Publicação em Production (2026-12-24): merge `b445f60` do PR #82, `quality` verde na `master` e
  [verificação no domínio público](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8018139372)

## Phase 8: Pendências após a publicação

Backlog registrado no encerramento do ciclo, em 2026-12-24. Nenhum item está em andamento. Só começam com
decisão do proprietário ou evidência de problema relevante. Também seguem abertas a T222, acima, e a T055 da
[spec 001](../001-experiencia-publica-inicial/tasks.md).

- [ ] T227 Repetir SC-206 (CPU 4× mais lenta) com o formato atual do brilho. Gatilho: relato de lentidão no
  preparo da cena
- [ ] T228 Testar no Safari real. No WebKit automatizado, a página às vezes trava ao receber Escape, também
  na versão anterior ao ajuste; resultado inconclusivo. Gatilho: relato ou acesso a um aparelho
- [ ] T229 P3 da cena, aceitos na publicação: com o mapa em lista, a cena oculta continua a desenhar;
  redimensionar durante o preparo pode travar a página por instantes ou mostrar um quadro vazio; mudar só o
  tamanho do texto com um astro aberto não reenquadra a câmera; a espera do foco conta quadros, e não
  tempo; o contexto fica retido durante o carregamento do pacote; densidade em telas a 30 Hz; falta teste de
  sobreposição de nomes com as órbitas em movimento. Lista completa no [PR #82](https://github.com/jeffnunespy/portfolio-web/pull/82)
