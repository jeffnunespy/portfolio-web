---
tipo: desenvolvimento
nivel: 2
atualizado: 2026-12-24
referencia: master b445f60
fontes:
  - CLAUDE.md
  - docs/audits/PROCESSO.md
  - playwright.config.ts
  - vitest.config.mts
---

# Testes

Voltar: [[INDEX]] · Relacionadas: [[Procedimentos]], [[Fluxos]], [[Problemas-Conhecidos]]

## Suítes

| Suíte    | Local                      | Ferramentas                    | Cobre                                                                                          |
| -------- | -------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------- |
| Unitária | `tests/unit/`              | Vitest, Testing Library, jsdom | Validação de conteúdo, componentes, `lib/site.ts`, `lib/ci.ts`, links externos, plugins ESLint |
| E2E      | `tests/e2e/`               | Playwright (Chromium no CI)    | Navegação, metadados, responsividade, histórico, 404, segurança HTTP, links de repositório     |
| A11y     | `tests/e2e/*.a11y.spec.ts` | `@axe-core/playwright`         | WCAG 2.1 A/AA (tags 2.2 incluídas), cores forçadas                                             |

Último resultado registrado (Histórico, CI pós-merge #82, `b445f60`): 177 unitários, 270 funcionais, 47 a11y.
A cena 3D é testada em `universo.spec.ts` e `universo.a11y.spec.ts`, com o rasterizador do navegador de
teste (`tests/e2e/cena.ts`): não mede desempenho nem substitui GPU real.

## Comandos

Referência completa em `CLAUDE.md` (seção Comandos). Mais usados:

```bash
npm run test -- --run tests/unit/content.test.ts   # um arquivo unitário
npm run test:e2e -- tests/e2e/home.spec.ts         # um arquivo E2E (build + start na 3001)
npm run test:e2e:functional                        # E2E sem @a11y
npm run test:e2e:a11y                              # somente @a11y
```

- `test:e2e` sobe o próprio servidor e **falha se a porta 3001 estiver ocupada**.
- `E2E_BUILD_EXISTENTE=1` reaproveita `.next/` (usado no CI); `E2E_REUTILIZAR_SERVIDOR=1` só
  para iteração local — **não vale como aceite**.
- Metadados testados contra `NEXT_PUBLIC_SITE_URL=https://portfolio.example`.
- Vitest exclui `tests/e2e/**` e falha quando não encontra testes.
- Relatórios em `playwright-report/<grupo>/` e `test-results/<grupo>/`.
- Skill `verify-changed` escolhe só as verificações pertinentes ao diff.
- `bash Documentos/obsidian/09-Agentes/verificar-links.sh` confere os links da memória. O passo no CI faz parte do workflow local do Segundo Cérebro.

## Regras

- Não remover nem afrouxar testes para obter verde.
- Correção de nível 3 exige controle negativo pertinente (a regressão precisa falhar sem a correção).
- Teste útil discrimina comportamento e dados mistos, não só os dados atuais (#59).
- Automação não substitui leitor de tela, Safari ou aparelho físico reais (T055).

## Limites conhecidos

- CI cobre Chromium e build local na porta 3001; caminhos de chunks na Vercel diferem.
- R05: `:target` e rolagem por fragmento não garantidos em Firefox/WebKit.
- Flake A1 do #53 aceito com causa indeterminada.

Ver `docs/audits/PROCESSO.md` §8 e [[Problemas-Conhecidos]].
