---
tipo: solucoes
nivel: 3
atualizado: 2026-12-25
fontes:
  - docs/GUIA_LICOES_APRENDIDAS.md §3
  - git log --first-parent origin/master
---

# Soluções aplicadas

Voltar: [[INDEX]] · Relacionadas: [[Problemas-Conhecidos]], [[Registro-de-Decisoes]], [[Licoes-Aprendidas]]

Índice dos problemas já corrigidos. Os IDs `LA-xxx` são do guia de lições
(`docs/GUIA_LICOES_APRENDIDAS.md` §3), que detalha causa, situação, evidência e prevenção para 47 achados. "Corrigido" = integrado na `master` com evidência histórica.

| Área            | Problema (LA)                                                                                 | Solução                                                                    | PR       |
| --------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------- |
| Conteúdo        | Planejados consumiam o teto de destaques reais (LA-004)                                       | Teto conta só `real: true`                                                 | #29      |
| Supply chain    | Actions por tag e permissões amplas (LA-012)                                                  | SHA fixo, permissões mínimas                                               | #30      |
| Supply chain    | Faixas admitiam versões vulneráveis (LA-013)                                                  | Faixas fortalecidas                                                        | #31      |
| Supply chain    | Scripts de instalação sem política em npm antigo (LA-014)                                     | `allowScripts` e npm `>=11.16.0`                                           | #31      |
| HTTP            | Headers e superfície além do necessário (LA-016)                                              | Headers de segurança, CSP, `poweredByHeader: false`                        | #34      |
| Runtime         | Patches Node com correções pendentes (LA-018)                                                 | Piso `^24.22.1`                                                            | #35      |
| Imagem          | Fallback dependia de evento anterior à hidratação (LA-019)                                    | Fallback neutro sem JS                                                     | #36      |
| Links de código | Links anunciavam código público de repositório privado (LA-020)                               | Indicação de código privado; depois repositório público                    | #40, #53 |
| Histórico       | F1 v1 podia gravar árvore de outra rota (LA-021)                                              | F1 v2                                                                      | #41      |
| Histórico       | Retorno à 404 mantinha conteúdo anterior (LA-022)                                             | Sincronização do histórico na 404                                          | #44      |
| 404             | Interface vazia sem JS (LA-023)                                                               | 404 útil sem JS                                                            | #46      |
| Foco            | Skip link da 404 perdia foco sob navegação suspensa (LA-024)                                  | Preservação do foco                                                        | #47      |
| Contratos       | Existência de caminho confundida com arquivo regular (LA-025)                                 | Exigir arquivo regular                                                     | #51      |
| Contratos       | PDF obrigatório tratado como opcional (LA-026)                                                | Obrigatório no tipo, validador e E2E                                       | #52      |
| Contratos       | Demo ocultava ausência de código; cartão privado sem solicitação (LA-027)                     | Matriz de disponibilidade                                                  | #53      |
| SEO             | Compartilhamento herdava contexto da home; Roadmap sem imagem (LA-028)                        | Cartões por rota                                                           | #50      |
| SEO             | Objeto OG de página eliminava o tipo herdado (LA-029)                                         | `og:type` explícito                                                        | #58      |
| A11y            | Lacunas de cobertura e medida de leitura (LA-030)                                             | Tags 2.2, cores forçadas, `--reading-measure`                              | #55      |
| Testes          | Testes só aprovavam os dados atuais (LA-031)                                                  | Fixtures mistas e matriz de metadados                                      | #59      |
| CI              | Eventos duplicados e evidência pobre de instabilidade (LA-032)                                | Fluxo simplificado                                                         | #42      |
| Governança      | Histórico acumulado e verificações repetidas (LA-033)                                         | Processo proporcional                                                      | #48      |
| Tipos           | `@types/node` 26 com runtime 24; cast de mock TS2352 (LA-035, LA-036)                         | Tipos 24 e mock corrigido                                                  | #60      |
| Cena 3D         | Astro selecionado sumia no celular: cabeçalho medido em relação à janela, com a página rolada | Medida relativa ao palco, com teste para os oito astros                    | #82      |
| Cena 3D         | Mapa a 40 e nebulosa a 25 quadros/s na GPU integrada                                          | Otimização da cena (D7): 60 quadros/s nas duas                             | #82      |
| A11y            | Cena em movimento contínuo sem controle (WCAG 2.2.2)                                          | Botão "Pausar movimento", com preferência local (FR-214)                   | #82      |
| Publicação      | Bloqueio da promoção pelo CI da `master` sem evidência (LA-042)                               | Deployment Check `quality` documentado, com espera observada na integração | #63      |
| Supply chain    | Aviso moderado de `semver` em produção, via `sharp` (GHSA-rfgr-cjwv-66j6)                     | `semver` 7.8.6 e 6.3.2                                                     | #86      |
| Supply chain    | Avisos moderados de `minimatch` no lint (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4)            | `typescript-eslint` 8.76.0 no lockfile                                     | T237     |

Correspondência PR ↔ LA inferida pelos títulos dos PRs e pela cronologia do guia; o guia é a
referência em caso de dúvida.
