---
tipo: dashboard
nivel: 1
atualizado: 2026-12-24
referencia: master b445f60
---

# Dashboard

Navegação: [[INDEX]] · [[Estado-Atual]] · [[Pendentes]] · [[Problemas-Conhecidos]] ·
[[Registro-de-Decisoes]] · [[Protocolo-de-Memoria]]

## Resumo

Portfólio profissional de Jefferson Nunes: site Next.js 16 + React 19 pré-renderizado, sem
backend, com conteúdo em JSON versionado e validação que quebra o build. Público principal:
recrutadores técnicos; princípio central: **evidências acima de afirmações**. Publicado na
Vercel a partir da `master`. Detalhes em [[Visao-Geral]].

## Estado atual (2026-12-24)

- **Fato:** `master` em `b445f60` (merge do #82, 2026-12-24), publicada em Production.
- **Fato:** o ciclo do **Universo Portfólio** (feature 002) está **encerrado** por decisão do
  proprietário. Nenhum ciclo de desenvolvimento está aberto.
- **Histórico:** programa AUD01–AUD14 concluído no escopo aprovado (#71, #72); A1/O1 integrada (#62).
- **Fato:** o checkout principal, em `docs/segundo-cerebro`, guarda trabalho local não integrado.
  Detalhe em [[Estado-Atual]].

## Prioridades

Sem desenvolvimento em andamento. Novas funcionalidades ou otimizações dependem de decisão do
proprietário ou de evidência de problema relevante. O que resta é o backlog em [[Pendentes]].

## Pendências principais

| ID        | Situação                                                                              | Nota                     |
| --------- | ------------------------------------------------------------------------------------- | ------------------------ |
| T055      | Inspeções humanas incompletas; dispensadas para o #82, aceite vencido, sem novo prazo | [[Pendentes]]            |
| T222      | Falta registrar aparelhos, GPU, navegadores e duração dos testes da cena              | [[Pendentes]]            |
| T227–T229 | SC-206, Safari real e P3 da cena                                                      | [[Pendentes]]            |
| F5        | Riscos residuais do fallback de imagem (alto contraste, impressão, lazy)              | [[Problemas-Conhecidos]] |
| R05 / #49 | Fragmento e riscos A/C/B-skip/L                                                       | [[Problemas-Conhecidos]] |

## Riscos conhecidos

- **Aceito no #82:** a cena pode travar a GPU em Linux com AMD e Mesa anterior ao 26.2.5. Visto só sob
  sobrecarga artificial. Relato em uso normal pede avaliação de reversão.
- Flake A1 do #53 aceito com causa indeterminada; PASS posterior não fecha a causa.
- Build frio depende de rede (fonte baixada no build).
- Aviso moderado de segurança em `semver`, dependência transitiva de produção. Ver [[Dependencias]].

## Decisões recentes

| Data       | Decisão                                                              | Registro |
| ---------- | -------------------------------------------------------------------- | -------- |
| 2026-12-24 | Encerrar o ciclo do Universo e publicar com riscos aceitos (#82)     | DEC-021  |
| 2026-12-22 | Direção visual "Universo", com cena 3D só na home (#82)              | DEC-020  |
| 2026-11-11 | Segundo Cérebro em `Documentos/obsidian/` como memória auxiliar      | DEC-016  |
| 2026-11-07 | Tipos Node alinhados à major 24 do runtime (#60)                     | DEC-009  |
| 2026-11-07 | Axe com tags WCAG 2.2, sem alterar o requisito WCAG 2.1 AA (#55)     | DEC-012  |
| 2026-11-06 | Repositório da plataforma público; links de código restaurados (#53) | DEC-007  |
| 2026-11-06 | PDF do currículo obrigatório no contrato de conteúdo (#52)           | DEC-008  |
| 2026-11-06 | Governança proporcional; PR como registro principal (#48)            | DEC-011  |

Todas em [[Registro-de-Decisoes]].

## Últimas mudanças relevantes

- 2026-12-24 — #82 publicou o Universo Portfólio (`b445f60`).
- 2026-11-26 — #62 passou a exigir branch atualizada antes do merge.
- 2026-11-24/25 — AUD12–AUD14 e aviso de privacidade publicados (#68–#72); Node 24.22.3 (#74).
- 2026-11-15 — #63 (promoção após o `quality`) e #65 (guia de lições) integrados.
- 2026-11-07 — #55 (a11y), #58 (`og:type`), #59 (testes de seleção e metadados), #60 (tipos Node).
- 2026-11-06 — #47, #48, #50–#54: foco da 404, governança, SEO, contratos de conteúdo, AUD03 encerrada.

Cronologia completa em [[Registro-de-Mudancas]].

## Próximos passos

Todos dependem do proprietário:

1. Definir novo prazo para a T055 e informar os dados da T222.
2. Triar os PRs do Dependabot. O #81 (Next) e o #33 (Vitest 5) estão com `quality` vermelho.
3. Decidir o destino do trabalho local de infraestrutura de agentes (ver [[Estado-Atual]]).
