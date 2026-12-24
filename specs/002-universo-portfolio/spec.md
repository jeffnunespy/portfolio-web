# Feature Specification: Universo Portfólio

**Feature Branch**: `feat/universo-portfolio`

**Created**: 2026-12-22

**Status**: Implementada e publicada em 2026-12-24 (PR #82, `b445f60`); aprovada para implementação pelo
proprietário em 2026-12-22. Pendências em [tasks.md](tasks.md#phase-8-pendências-após-a-publicação)

**Input**: Transformar o protótipo 3D aprovado (tag local `prototipo-universo-aprovado`,
rota experimental `/universo`) na versão definitiva do portfólio, preservando conteúdo real,
rotas, currículo, SEO, privacidade, segurança e acessibilidade.

## Clarifications

### Session 2026-12-22

- Q: Qual protótipo é a referência? → A: A versão Next.js da worktree `experimento/universo-3d`.
  O arquivo `universo-portfolio.html` (vinho e turquesa) é apenas histórico.
- Q: Onde fica o universo? → A: Na home (`/`). A rota `/universo` não é publicada.
- Q: Como ficam as rotas internas? → A: Redesenhadas por completo, com aprovação visual do
  proprietário sobre maquetes antes da implementação.
- Q: Como seguir sem o relatório técnico de 22/12/2026, não localizado? → A: Usar o estado
  verificado no código, no Git e no GitHub.

### Session 2026-12-23

- Q: As maquetes das rotas internas estão aprovadas? → A: Sim, com a ordem de implementar todas as
  rotas, preservar a identidade da home e manter a totalidade dos conteúdos e das funcionalidades.
- Q: O que prevalece quando a maquete omite um conteúdo existente? → A: O conteúdo. Competências,
  "Escolhas e limites", aviso de código privado, índice ilustrativo, metadados, rotas no rodapé e
  "Minha responsabilidade" no índice da ficha foram mantidos.
- Q: O que Voltar deve devolver em um endereço com fragmento? → A: O trecho que o visitante lia e o
  foco no destino do fragmento. A posição exata fica com o navegador: Firefox e WebKit devolvem o
  ponto de saída, e o Chromium, o título do fragmento. Voltar ao topo ou perder o foco é defeito.

- Q: Quais correções da auditoria e da crítica de design estão aprovadas? → A: Os itens 1 a 9 da
  auditoria e os itens 1 e 2 da crítica. O mapa dá prioridade visual aos projetos implementados, cuja
  legenda passa a "Implementado · <situação>"; o painel do planeta mostra as provas (demonstração,
  código e ficha) antes das camadas e inclui a responsabilidade e a primeira limitação registradas no
  conteúdo. Textos institucionais e profissionais não mudam.
- Q: Como atender a WCAG 2.2.2 (nível A), já que a cena se move sozinha por mais de cinco segundos ao lado
  do texto? → A: Um botão "Pausar movimento", que alterna para "Retomar movimento", na abertura e na viagem.
  A escolha é lembrada no navegador do visitante, o que emenda FR-213. O movimento reduzido do sistema
  prevalece sempre: com ele não há o que pausar, e o botão não aparece.

## Emendas à spec 001

Aprovadas pelo proprietário em 2026-12-22 junto com o plano; a de FR-030, em 2026-12-23. A Constituição não muda. Os
demais requisitos da spec 001 continuam vigentes.

| Requisito            | Texto anterior                                         | Emenda                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-002, FR-003, SC-001 | Descrição e competências na primeira dobra da home     | Nome e título de posicionamento na abertura; descrição e competências a uma ação, na estrela e no catálogo. A ordem das áreas de FR-003 é mantida                                   |
| SC-002               | Projeto implementado a 1 clique da home                | Até 2 ações a partir da abertura                                                                                                                                                   |
| FR-004, FR-004b, SC-008 | Itens planejados somente em `/roadmap`              | Também como nebulosas e no catálogo da home e, por título, na seção "Ainda em formação" de `/projetos`, sempre rotulados "Projeto futuro", em linguagem de intenção, sem status de entrega, competências, imagem, repositório ou ficha própria |
| FR-006, FR-006a      | Imagem de apresentação por projeto; Nana Silva sem prévia | Mantidos. Ilustração de astro é decorativa (`alt=""`), não conta como imagem de apresentação e não mostra a interface de Nana Silva |
| FR-030               | Sem armazenamento no navegador nos fluxos normais       | Mantido, exceto a preferência de FR-214, que só existe depois de o visitante acionar "Pausar movimento" |
| FR-018               | Rodapé visível em toda página                          | Na home, o rodapé encerra o catálogo; o contato também está no topo ou na sonda                                                                                                    |

## User Scenarios & Testing

### User Story 1 - Ler tudo sem depender do 3D (Priority: P1)

Uma recrutadora com pouco tempo, leitor de tela, navegador antigo ou JavaScript bloqueado
precisa chegar a projetos, competências, currículo e contato.

**Why this priority**: O universo não pode ser obstáculo às informações profissionais.

**Independent Test**: Abrir `/` sem JavaScript, com o script bloqueado e sem WebGL; em todos os
casos, ler o catálogo completo e abrir uma ficha.

**Acceptance Scenarios**:

1. **Given** JavaScript desativado, **When** abro `/`, **Then** o catálogo completo aparece.
2. **Given** scripts que falham ao carregar, **When** aciono "Ler em texto", **Then** o catálogo abre.
3. **Given** um navegador sem WebGL, **When** abro `/`, **Then** a abertura avisa
   que a cena não abriu e o catálogo segue completo na mesma página.

---

### User Story 2 - Explorar o universo (Priority: P1)

O visitante inicia a viagem, vê o mapa, escolhe um astro e lê problema, decisões e interface.

**Why this priority**: É a experiência aprovada pelo proprietário.

**Independent Test**: Percorrer abertura, mapa, planeta, camadas, nebulosa, estrela e sonda por
mouse, toque e teclado.

**Acceptance Scenarios**:

1. **Given** a abertura, **When** aciono "Iniciar a viagem", **Then** o sistema se forma e o mapa
   aparece, podendo ser pulado.
2. **Given** o mapa, **When** escolho um planeta, **Then** o painel mostra seu conteúdo real,
   natureza, situação e acesso ao código ou o aviso de código privado.
3. **Given** um astro aberto, **When** pressiono Escape, **Then** volto ao mapa com o foco no astro.
4. **Given** uma tecnologia, **When** a destaco, **Then** o texto separa projetos implementados de futuros.

---

### User Story 3 - Compartilhar e voltar (Priority: P2)

O visitante recebe um link para um astro, abre-o diretamente e usa Voltar/Avançar.

**Why this priority**: O leitor costuma chegar por link externo direto.

**Independent Test**: Abrir `/#nana-silva`, navegar entre astros e percorrer o histórico.

**Acceptance Scenarios**:

1. **Given** `/#nana-silva`, **When** abro o endereço, **Then** o astro aparece sem a abertura.
2. **Given** dois astros visitados, **When** uso Voltar, **Then** retorno ao anterior.
3. **Given** uma ficha aberta a partir do astro, **When** uso Voltar, **Then** retorno ao astro.

---

### User Story 4 - Rotas internas do mesmo universo (Priority: P2)

Catálogo, fichas, roadmap, Sobre, currículo, privacidade e recuperação compartilham a direção
visual, sem carregar 3D.

**Why this priority**: Evita uma quebra de identidade ao sair da home.

**Independent Test**: Percorrer as rotas em 320, 390, 768 e 1280 px, sem requisição do pacote 3D.

**Acceptance Scenarios**:

1. **Given** maquetes aprovadas, **When** abro uma rota interna, **Then** ela segue a maquete e
   mantém os campos exigidos pela spec 001.

### Edge Cases

- Contexto WebGL perdido uma vez: a cena é refeita. Na segunda: o catálogo abre com aviso.
- Preferência por economia de dados: a cena só é baixada quando o visitante pede.
- Endereço com fragmento desconhecido: a abertura aparece normalmente.
- Movimento reduzido: sem voo, sem formação animada e sem deriva; a troca é imediata.
- Aba oculta ou catálogo aberto: nenhum quadro é processado.
- Mais projetos que posições previstas: a composição se repete em órbitas maiores.

## Requirements

### Functional Requirements

- **FR-201**: A home DEVE renderizar no servidor, a partir de `lib/content.ts`, um catálogo com
  descrição, competências por área, projetos em destaque com os campos de FR-006, comprovação da
  plataforma, projetos futuros, contato e rodapé.
- **FR-202**: A cena e o catálogo DEVEM usar a mesma fonte de conteúdo, sem texto duplicado em código.
- **FR-203**: O catálogo DEVE ser acessível sem JavaScript, com falha de script e sem WebGL.
- **FR-204**: O cabeçalho com as cinco rotas de FR-005 DEVE estar visível desde a abertura.
- **FR-205**: Cada astro DEVE ter endereço próprio na home (`/#<slug>`, `/#perfil`, `/#contato`), e o
  catálogo, `/#catalogo`. Voltar e Avançar DEVEM percorrê-los.
- **FR-206**: O painel de um planeta DEVE exibir situação, natureza, categoria, problema, decisões,
  interface, tecnologias, ficha e o estado do código (FR-009/FR-009a).
- **FR-207**: Projetos futuros DEVEM ser distinguíveis por texto. A contagem de uma constelação NÃO
  DEVE somá-los aos implementados.
- **FR-208**: Todas as ações da cena DEVEM ter equivalente por teclado com foco visível, e fechar um
  astro ou o catálogo DEVE devolver o foco à origem.
- **FR-209**: Com movimento reduzido, a cena NÃO DEVE animar por conta própria.
- **FR-210**: A cena DEVE ser baixada só depois da carga da página, somente na home, e liberar os
  recursos da GPU ao sair.
- **FR-211**: A cena NÃO DEVE processar quadros com a aba oculta ou o catálogo aberto.
- **FR-212**: Zoom do navegador (`Ctrl` + roda) e texto a 200% DEVEM continuar funcionando.
- **FR-213**: Nenhuma origem externa, cookie ou armazenamento DEVE ser introduzido (FR-027), e a CSP
  permanece inalterada. Exceção autorizada pelo proprietário em 2026-12-23: a preferência de FR-214, no
  `localStorage`, gravada só quando o visitante aciona o botão, apagada ao retomar e nunca enviada.
- **FR-214**: Enquanto a cena se mover sozinha, o visitante DEVE poder pausá-la e retomá-la por um botão com
  nome acessível, alcançável por teclado (WCAG 2.2.2). A preferência DEVE valer nas visitas seguintes, sem
  impedir o uso quando o armazenamento estiver bloqueado. Pausada, a cena responde às ações do visitante e
  NÃO DEVE processar quadros sem mudança.

### Key Entities

- **Astro**: representação de conteúdo existente. Estrela é o perfil; planeta, projeto implementado;
  nebulosa, projeto futuro; sonda, contato.
- **Constelação**: tecnologia presente em dois ou mais projetos, com membros implementados e futuros.

## Success Criteria

- **SC-201**: `content/` permanece idêntico à base `32994cd`, e todo campo publicado antes continua
  acessível em HTML.
- **SC-202**: Todas as URLs do sitemap respondem 200, as inexistentes 404, com metadados preservados.
- **SC-203**: JavaScript inicial de `/` até 20 KB (transferidos) acima da base de 147.564 bytes.
- **SC-204**: Pacote 3D até 200 KB transferidos; nenhuma rota interna o solicita.
- **SC-205**: Em celular simulado, mediana de 5: LCP de `/` até 757 ms (base de 688 ms + 10%) e CLS até 0,02.
- **SC-206**: Nenhuma tarefa da preparação da cena acima de 200 ms com CPU 4× mais lenta.
- **SC-207**: Mediana de 50 quadros/s ou mais no mapa, na máquina de referência com GPU.
- **SC-208**: Dez idas e voltas entre `/` e outra rota sem crescimento de contextos, texturas ou geometrias.
- **SC-209**: Zero violações axe WCAG 2.2 A/AA na abertura, no mapa, no painel e no catálogo.
- **SC-210**: Zero violações de CSP com a cena ativa.

## Assumptions

- A linha de base foi medida em 2026-12-22 com `scripts/medir-desempenho.mjs` na máquina local.
  Ela só vale para comparação no mesmo ambiente.
- Leitor de tela real, aparelho físico e as inspeções de T055 dependem do proprietário.
