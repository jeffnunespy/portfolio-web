# Implementation Plan: Universo Portfólio

**Branch**: `feat/universo-portfolio` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

**Situação**: concluído e publicado em 2026-12-24, commit `b445f60` ([PR #82](https://github.com/jeffnunespy/portfolio-web/pull/82)).
Pendências na [Phase 8 das tarefas](tasks.md#phase-8-pendências-após-a-publicação).

## Summary

A home passa a ser o universo 3D aprovado, sobre um catálogo HTML renderizado no servidor. A cena
é um pacote separado, baixado depois da carga. As rotas internas adotam a mesma direção, sem 3D.

## Technical Context

**Language/Version**: TypeScript, Node.js 24.22.3

**Primary Dependencies**: Next.js 16.4.6, React 19.3 e `three` 0.188 (nova)

**Storage**: JSON versionado em `content/`

**Testing**: Vitest, Playwright e axe-core

**Constraints**: CSP inalterada, sem origem externa, orçamentos SC-203 a SC-208

**Risco**: nível 3 (histórico, foco e navegação compartilhada), conforme `docs/audits/PROCESSO.md`

## Constitution Check

| Princípio               | Situação                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| I. Evidências           | Projetos futuros rotulados; constelações não os somam aos implementados                        |
| II. Entregas verticais  | Catálogo, abertura, mapa e histórico entregues em fatias testadas                              |
| III. Simplicidade       | Uma dependência de produção; sem React Three Fiber, biblioteca de animação ou de estado        |
| V. Qualidade            | Critérios mensuráveis e regressões por fluxo                                                   |
| VI. Segurança           | CSP e cabeçalhos inalterados; nada coletado                                                    |
| VII. Acessibilidade     | Catálogo HTML completo, teclado, foco e movimento reduzido                                     |
| IX. Operação            | Tags `pre-universo` e `prototipo-universo-aprovado`; reversão por `git revert`                 |

## Decisões

### D1 — Three.js, carregado sob demanda

O protótipo aprovado usa shaders próprios, texturas geradas na GPU e pós-processamento. Reescrever
em WebGL puro custaria mais código para manter sem ganho ao visitante. Rejeitados: React Three Fiber
(camada extra para uma única cena imperativa) e vídeo ou imagens (perdem a navegação aprovada).

### D2 — O catálogo é a página; a cena é um acréscimo

O HTML do servidor contém todo o conteúdo. Sem JavaScript ou WebGL, o catálogo é a experiência.

### D3 — Endereços por fragmento com `pushState`

`/#<slug>` funciona nativamente sem JavaScript, como âncora do catálogo, e não cria rota nova nem
conteúdo duplicado para buscadores. O App Router integra `pushState` e mantém o próprio estado na
entrada, então `FragmentHistory` (que só trata estado nulo) não interfere. Nenhuma escrita ocorre fora
de `/`, para não reativar a pendência registrada da History API durante uma troca de rota.

### D4 — Só o necessário vai ao cliente

`lib/universo.ts` projeta cada `Projeto` nos campos que o painel usa.

### D5 — Rotas internas com quadros da cena, sem 3D

As ilustrações são quadros da própria cena, em duas larguras WebP (`scripts/preparar-astros.mjs`),
com as matrizes em `docs/referencias-visuais/universo-rotas/img/`. `lib/astros.ts` liga cada slug à
imagem; projeto novo sem ilustração aparece só com texto e não quebra o build. Rejeitados: a cena em
todas as rotas (peso, SC-204) e planetas em CSS (não reproduzem os da home).

O telefone (até 500 px) recebe sempre o arquivo de 640 px. Em tela densa o navegador escolheria o
maior, e o LCP das rotas internas em celular simulado chegava a 4,0 s; com o menor fica entre 0,7 e
1,8 s, sem diferença visível em densidade 3. O texto aparece no mesmo tempo da base (cerca de 0,7 s).

### D6 — Foco devolvido em Voltar

`FragmentHistory` só age quando o foco se perdeu com a rota desmontada, e foca sem rolar. Rejeitado:
rolar por script em todos os motores, porque isso descartaria a posição que Firefox e WebKit
restauram corretamente.

### D7 — Custo da cena medido e reduzido

O proprietário relatou peso no uso real. A medição na GPU da máquina de referência (Radeon 610M
integrada) apontou quatro gargalos, e cada um recebeu a menor correção que o resolve:

- **Pós-processamento:** o `EffectComposer` aplicava suavização 4× também aos passes de tela cheia,
  cerca de 11 ms por quadro com a cena vazia. `composicao.ts` mantém a mesma fórmula, com suavização
  só na cena e brilho, tom, vinheta e grão em um passe.
- **Nebulosas:** o volume era recalculado em cada pixel a cada quadro (cerca de 40 ms em foco). Agora
  vai para uma textura de até 512 px e só é refeito quando a vista muda ou a cada 0,4 s, no máximo uma
  por quadro.
- **Preparo:** os shaders compilavam um a um, e o laço já desenhava antes da hora. Agora, depois do
  reflexo da sonda, compilam juntos, e nada é desenhado até terminarem.
- **Laço e resolução:** a abertura desenha até cerca de 30 quadros por segundo; a resolução, que só caía, também se
  recupera; as peças da sonda foram fundidas por material.

| 1920×950, antes → depois | quadros/s  | uso da GPU |
| ------------------------ | ---------- | ---------- |
| Abertura                 | 60 → 30    | 76% → 25%  |
| Mapa                     | 40 → 60    | 88% → 62%  |
| Voo                      | 54,8 → 58,8 | 78% → 64% |
| Planeta                  | 60 → 60    | 84% → 59%  |
| Nebulosa em foco         | 24,7 → 60  | 93% → 61%  |

Números do commit `873e8b6`, com o brilho ainda em R11F. O antes já rodava com a resolução reduzida a 0,8 fora da abertura; o depois fica na resolução cheia. A
primeira preparação caiu de 6,0 s para 3,2 s e o retorno à home, de cerca de 1,35 s para 1,03 s.

**Compromisso visual:** o gás das nebulosas perde o granulado e fica um pouco mais macio. Abertura,
planetas, estrela e sonda são equivalentes na comparação quadro a quadro. **Limite conhecido:** a cada
volta à home o processo gráfico do navegador retém alguns megabytes (cerca de 7 MB, antes 10 MB), mesmo
com todos os recursos apagados; o heap e o DOM se estabilizam. Rejeitado: manter o contexto vivo fora
da home (FR-210).

**Travamento da GPU, em aberto (2026-12-23):** sob sobrecarga artificial de CPU na Radeon 610M, o kernel
registrou leitura de endereço inválido pela GPU e reiniciou o driver; a página caiu para o catálogo. O problema apareceu com e
sem R11F.

| Versão                    | Exposição aproximada | Travamentos |
| ------------------------- | -------------------- | ----------- |
| Anterior à otimização     | 305 s                | 0           |
| Otimizada, brilho em R11F | 170 a 200 s          | 4           |
| Otimizada, sem R11F       | 530 s                | 1           |

- **Do site:** o R11F parece aumentar a frequência e foi retirado. A amostra não distingue a versão sem
  R11F da anterior: não prova regressão nem a afasta.
- **Do equipamento (hipótese principal, não confirmada aqui):** o Mesa 26.2.5 passou a invalidar os caches de shader no início de cada lote em
  todas as gerações ("radeonsi: invalidate I$/SMEM$/VMEM$ at IB start on all gfx levels",
  [notas](https://docs.mesa3d.org/relnotes/26.2.5.html)). A máquina usa o 25.2.8, anterior a ela, e a
  assinatura (`SQC (data)`, endereço inválido) é compatível.
- **Uso normal, sem R11F (cerca de 5 min, sem limitar a CPU):** nenhum registro de falha no kernel; imagem
  equivalente à homologada (diferença máxima de 7 em 255). Em 1920×950: 60 quadros/s nas cenas paradas,
  58,8 no voo, GPU em 26% na abertura, 71% no mapa, 68% no voo e 69% no planeta, preparo de 3,2 s, volta de
  0,99 s e 191 MB (antes, 184). A nebulosa ficou em 60 quadros/s e 46%, com a resolução em 0,82: ela
  cai na chegada e voltou a 1 em cerca de 6 s, em uma observação de 25 s. SC-206 (CPU 4×) não foi repetido.

Testes de sobrecarga nesta máquina foram encerrados por decisão do proprietário. A publicação ficou
suspensa até 2026-12-24, quando o proprietário aceitou o risco em Linux com AMD e Mesa antigo e dispensou,
para o merge, o registro dos aparelhos da T222 ([decisão](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8017830688)).
Relato de travamento em uso normal reabre a questão e pede avaliação de reversão. A T222 mede se a cena é estável para outros visitantes; não
confirma a causa, o que exigiria esta mesma GPU com Mesa 26.2.5 ou posterior. Reservas, só com nova evidência: não recuperar a resolução depois de reduzi-la
(a versão anterior nunca recuperava) ou reduzi-la sem recriar as texturas.

## Project Structure

```text
app/page.tsx                      home estática: catálogo + universo
components/universo/Catalogo.tsx  servidor
components/universo/Universo.tsx  cliente: fases, painel, endereço
components/universo/Painel.tsx    leitura de um astro
components/universo/cena/         Three.js, em pacote próprio
lib/universo.ts                   conteúdo → astros e constelações
```
