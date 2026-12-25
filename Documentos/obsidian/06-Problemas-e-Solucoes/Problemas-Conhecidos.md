---
tipo: problemas
nivel: 2
atualizado: 2026-12-24
fontes:
  - docs/GUIA_LICOES_APRENDIDAS.md §8.1
  - docs/audits/STATUS.md (master)
  - docs/audits/PROCESSO.md §8
---

# Problemas conhecidos

Voltar: [[INDEX]] · Relacionadas: [[Solucoes-Aplicadas]], [[Pendentes]], [[Testes]]

Riscos e limitações **vigentes**. "Aceito" exige decisão delimitada do proprietário e não
transforma defeito em correção. Ao resolver, mover para [[Solucoes-Aplicadas]] com o PR.

## Cena 3D (aceitos pelo proprietário para o #82, 2026-12-24)

| ID      | Problema                                                                                  | Estado                                                      | Retomar quando                         |
| ------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------- |
| GPU AMD | Linux com AMD e Mesa anterior ao 26.2.5: a GPU pode travar e a página cai para o catálogo | Risco aceito; visto só sob sobrecarga, causa não confirmada | Relato em uso normal: avaliar reversão |
| T229    | P3 da cena: desenho oculto com o mapa em lista, redimensionar no preparo e outros         | Risco aceito                                                | Evidência de problema relevante        |
| T228    | Escape às vezes trava a página no WebKit automatizado                                     | Inconclusivo; Safari real não testado                       | Relato ou acesso a um aparelho         |

Não repetir testes de sobrecarga da GPU na máquina do proprietário (`plan.md` da spec 002, D7).

## Produto e navegação

| ID           | Problema                                                                                                          | Estado                        | Retomar quando                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------ |
| R05          | Retorno por fragmento em Firefox/WebKit: o #82 devolve o foco ao destino; `:target` e rolagem seguem do navegador | Limitação conhecida           | Mudança de Next/navegação ou fato novo           |
| #49 — A      | Orientação `:target` em Chromium hospedado                                                                        | Em acompanhamento             | Correção hospedada específica                    |
| #49 — C      | Avançar durante a hidratação pode perder fragmento ou contexto                                                    | Em acompanhamento             | Reprodução e solução específicas                 |
| #49 — B/skip | Incidente indeterminado, potencial P1; aceite limitado ao #47                                                     | Coleta encerrada              | Falha ou fato discriminante novo                 |
| #49 — L      | Anúncios com leitor de tela real não comprovados                                                                  | Em acompanhamento             | Avaliação humana (T055)                          |
| History API  | Navegação suspensa, sem contorno adicional na opção A                                                             | Acompanhamento separado       | Usar a reprodução preservada se surgir fato novo |
| A1 do #53    | Flake aceito no #53 e no #82; causa indeterminada                                                                 | Ressalva aceita               | PASS posterior não fecha a causa                 |
| F5           | Fallback de imagem: fundo CSS sem lazy nativo, alto contraste, impressão, rasterização                            | Riscos aceitos no #36         | Gatilhos registrados no #36                      |
| Axe Roadmap  | `landmark-unique` (boas práticas) observado também na base em 2026-11-05                                          | **A verificar** se foi triado | Triagem própria                                  |
| Axe no menu  | `label-content-name-mismatch` em links a 320 px nas execuções de #61 e #64                                        | A triar                       | #64 e guia de lições §8.1                        |

## Build, dependências e segurança

| ID                | Problema                                                                                            | Estado                                             |
| ----------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Fonte externa     | Build frio depende de rede para a fonte; falha em sandbox sem rede                                  | Limitação aceita                                   |
| Peers ESLint      | Plugins de `eslint-config-next` sem peer declarado para ESLint 10                                   | Exceção exercitada                                 |
| AUD10             | `minimatch` (GHSA-g3hv-75wg-m249) na árvore de desenvolvimento; Undici e fast-xml-parser em Actions | Aplicabilidade parcialmente inconclusiva           |
| `semver`          | Aviso moderado (GHSA-rfgr-cjwv-66j6) em dependência transitiva de produção, via `sharp`             | Corrigido no #86 (2026-12-24)                      |
| Next.js           | Aviso preexistente citado no `STATUS.md`                                                            | Não aparece na auditoria de produção de 2026-12-23 |
| Runtime hospedado | Patch exato de Node/npm na Vercel não demonstrado                                                   | Questão da AUD11                                   |

## Processo e publicação

| ID                  | Problema                                                                                                                           | Estado                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| CI → Production     | #63 observou check pendente seguido de sucesso. Check ausente, falho ou cancelado e integrações concorrentes seguem sem observação | Guia de lições §8.2   |
| Desempenho de campo | Sem CrUX/INP real; PageSpeed histórico respondeu 429                                                                               | Sem coleta autorizada |
| SEO externo         | Metadados corretos não provam indexação nem cartão em rede social real                                                             | Sem objetivo definido |

## Bloqueios de automação que **não** provam defeito

- LinkedIn responde 999 e o GitHub pode responder 429 a verificações automatizadas de links.
- Falha de conexão do harness não é controle negativo válido (LA-038).
