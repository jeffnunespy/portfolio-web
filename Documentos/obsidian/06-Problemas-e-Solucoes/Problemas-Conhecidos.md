---
tipo: problemas
nivel: 2
atualizado: 2026-11-19
fontes:
  - docs/GUIA_LICOES_APRENDIDAS.md §8.1
  - docs/audits/STATUS.md (master)
  - docs/audits/PROCESSO.md §8
---

# Problemas conhecidos

Voltar: [[INDEX]] · Relacionadas: [[Solucoes-Aplicadas]], [[Pendentes]], [[Testes]]

Riscos e limitações **vigentes**. "Aceito" exige decisão delimitada do proprietário e não
transforma defeito em correção. Ao resolver, mover para [[Solucoes-Aplicadas]] com o PR.

## Produto e navegação

| ID           | Problema                                                                               | Estado                        | Retomar quando                                   |
| ------------ | -------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------ |
| R05          | `:target`, foco e rolagem no retorno por fragmento não garantidos em Firefox/WebKit    | Limitação conhecida           | Mudança de Next/navegação ou fato novo           |
| #49 — A      | Orientação `:target` em Chromium hospedado                                             | Em acompanhamento             | Correção hospedada específica                    |
| #49 — C      | Avançar durante a hidratação pode perder fragmento ou contexto                         | Em acompanhamento             | Reprodução e solução específicas                 |
| #49 — B/skip | Incidente indeterminado, potencial P1; aceite limitado ao #47                          | Coleta encerrada              | Falha ou fato discriminante novo                 |
| #49 — L      | Anúncios com leitor de tela real não comprovados                                       | Em acompanhamento             | Avaliação humana (T055)                          |
| History API  | Navegação suspensa, sem contorno adicional na opção A                                  | Acompanhamento separado       | Usar a reprodução preservada se surgir fato novo |
| A1 do #53    | Flake aceito naquela integração; causa indeterminada                                   | Ressalva aceita               | PASS posterior não fecha a causa                 |
| F5           | Fallback de imagem: fundo CSS sem lazy nativo, alto contraste, impressão, rasterização | Riscos aceitos no #36         | Gatilhos registrados no #36                      |
| Axe Roadmap  | `landmark-unique` (boas práticas) observado também na base em 2026-11-05               | **A verificar** se foi triado | Triagem própria                                  |
| Axe no menu  | `label-content-name-mismatch` em links a 320 px nas execuções de #61 e #64             | A triar                       | #64 e guia de lições §8.1                        |

## Build, dependências e segurança

| ID                | Problema                                                                                            | Estado                                   |
| ----------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Fonte externa     | Build frio depende de rede para a fonte; falha em sandbox sem rede                                  | Limitação aceita                         |
| Peers ESLint      | Plugins de `eslint-config-next` sem peer declarado para ESLint 10                                   | Exceção exercitada                       |
| AUD10             | `minimatch` (GHSA-g3hv-75wg-m249) na árvore de desenvolvimento; Undici e fast-xml-parser em Actions | Aplicabilidade parcialmente inconclusiva |
| Node 2026-11-11   | Correções de segurança anunciadas para esta data                                                    | **A verificar**                          |
| Runtime hospedado | Patch exato de Node/npm na Vercel não demonstrado                                                   | Questão da AUD11                         |

## Processo e publicação

| ID                   | Problema                                                                                                                           | Estado                |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| CI → Production      | #63 observou check pendente seguido de sucesso. Check ausente, falho ou cancelado e integrações concorrentes seguem sem observação | Guia de lições §8.2   |
| Branch desatualizada | `CONTRIBUTING.md` permite merge de PR desatualizado; #62 propõe exigir atualização                                                 | #62 em rascunho       |
| Desempenho de campo  | Sem CrUX/INP real; PageSpeed histórico respondeu 429                                                                               | Sem coleta autorizada |
| SEO externo          | Metadados corretos não provam indexação nem cartão em rede social real                                                             | Sem objetivo definido |

## Bloqueios de automação que **não** provam defeito

- LinkedIn responde 999 e o GitHub pode responder 429 a verificações automatizadas de links.
- Falha de conexão do harness não é controle negativo válido (LA-038).
