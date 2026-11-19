---
tipo: dashboard
nivel: 1
atualizado: 2026-11-19
referencia: master 1232b3d
---

# Dashboard

Navegação: [[INDEX]] · [[Estado-Atual]] · [[Pendentes]] · [[Problemas-Conhecidos]] ·
[[Registro-de-Decisoes]] · [[Protocolo-de-Memoria]]

## Resumo

Portfólio profissional de Jefferson Nunes: site Next.js 16 + React 19 pré-renderizado, sem
backend, com conteúdo em JSON versionado e validação que quebra o build. Público principal:
recrutadores técnicos; princípio central: **evidências acima de afirmações**. Publicado na
Vercel a partir da `master`. Detalhes em [[Visao-Geral]].

## Estado atual (2026-11-19)

- **Fato:** `master` em `1232b3d` (merge do PR #65, 2026-11-15), confirmada pela API do GitHub.
- **Fato:** repositório `jeffnunespy/portfolio-web` **público** desde a decisão de 2026-11-06.
- **Histórico:** AUD01–AUD10 encerradas, várias com ressalvas; AUD03 formalmente **concluída
  com ressalvas** (#54). Detalhe em [[Estado-Atual]].
- **Histórico:** AUD11-001 encerrado após o #63 demonstrar que a Vercel aguardou o `quality`
  para promover o deployment ao domínio público. O #62 (A1/O1) segue em rascunho.
- **Fato:** o checkout `docs/segundo-cerebro` tem base `cc96648` e trabalho local pendente.
  Detalhe em [[Estado-Atual]].

## Prioridades em andamento

1. Acompanhar a decisão sobre branch atualizada antes do merge (A1/O1, #62). Ver [[Em-Andamento]].
2. Triar os PRs abertos do Dependabot, incluindo o patch de segurança do Next.js (#67). Ver [[Dependencias]].
3. Conferir as correções de segurança do Node.js anunciadas para 2026-11-11 (**A verificar**).

## Pendências principais

| ID        | Situação                                                                               | Nota                     |
| --------- | -------------------------------------------------------------------------------------- | ------------------------ |
| T055      | Inspeções humanas (leitor de tela real, aparelho físico, zoom); revisão até 2026-12-04 | [[Pendentes]]            |
| F5        | Riscos residuais do fallback de imagem (alto contraste, impressão, lazy)               | [[Problemas-Conhecidos]] |
| R05 / #49 | Fragmento, foco e rolagem em Firefox/WebKit; riscos A/C/B-skip/L                       | [[Problemas-Conhecidos]] |
| AUD12–14  | Citadas como pendentes no guia de lições; escopo não registrado (**A verificar**)      | [[Pendentes]]            |

## Riscos conhecidos

- O #63 observou a promoção com `quality` bem-sucedido. Check ausente, falho ou cancelado e integrações concorrentes seguem sem observação.
- Flake A1 do #53 aceito com causa indeterminada; PASS posterior não fecha a causa.
- Build frio depende de rede (fonte baixada no build).
- Avisos de segurança em ferramentas de desenvolvimento e Actions com aplicabilidade inconclusiva (AUD10).

## Decisões recentes

| Data       | Decisão                                                              | Registro |
| ---------- | -------------------------------------------------------------------- | -------- |
| 2026-11-11 | Segundo Cérebro em `Documentos/obsidian/` como memória auxiliar      | DEC-016  |
| 2026-11-07 | Tipos Node alinhados à major 24 do runtime (#60)                     | DEC-009  |
| 2026-11-07 | Axe com tags WCAG 2.2, sem alterar o requisito WCAG 2.1 AA (#55)     | DEC-012  |
| 2026-11-06 | Repositório da plataforma público; links de código restaurados (#53) | DEC-007  |
| 2026-11-06 | PDF do currículo obrigatório no contrato de conteúdo (#52)           | DEC-008  |
| 2026-11-06 | Governança proporcional; PR como registro principal (#48)            | DEC-011  |

Todas em [[Registro-de-Decisoes]].

## Últimas mudanças relevantes

- 2026-11-15 — #63 integrou o procedimento de promoção e registrou a espera pelo `quality`.
- 2026-11-15 — #65 integrou o guia revisado de lições AUD01–AUD11.
- 2026-11-12 — Segundo Cérebro com hooks do Claude Code e passo de verificação de links no workflow local (sem commit).
- 2026-11-07 — #55 (a11y), #58 (`og:type`), #59 (testes de seleção e metadados), #60 (tipos Node).
- 2026-11-06 — #47, #48, #50–#54: foco da 404, governança, SEO, contratos de conteúdo, AUD03 encerrada.

Cronologia completa em [[Registro-de-Mudancas]].

## Próximos passos

1. Abrir o PR do Segundo Cérebro (risco nível 3: instruções de agentes e CI) só com os arquivos
   dele, separando o rascunho local da AUD11 (decisão do proprietário).
2. Acompanhar a decisão do proprietário sobre A1/O1 (#62).
3. Reconciliar as divergências documentais listadas em [[Estado-Atual]].
4. Executar as inspeções humanas de T055 até 2026-12-04 ou antes de mudança relevante.
