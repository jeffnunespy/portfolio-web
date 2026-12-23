# Implementation Plan: Universo Portfólio

**Branch**: `feat/universo-portfolio` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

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

## Project Structure

```text
app/page.tsx                      home estática: catálogo + universo
components/universo/Catalogo.tsx  servidor
components/universo/Universo.tsx  cliente: fases, painel, endereço
components/universo/Painel.tsx    leitura de um astro
components/universo/cena/         Three.js, em pacote próprio
lib/universo.ts                   conteúdo → astros e constelações
```
