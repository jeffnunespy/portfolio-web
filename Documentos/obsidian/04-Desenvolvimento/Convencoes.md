---
tipo: desenvolvimento
nivel: 2
atualizado: 2026-11-11
fontes:
  - CLAUDE.md
  - CONTRIBUTING.md
---

# Convenções

Voltar: [[INDEX]] · Relacionadas: [[Procedimentos]], [[Testes]]

## Idioma

Domínio, tipos, campos JSON, mensagens de erro e documentação em **português**. Nomes novos
seguem o vocabulário existente (`Projeto`, `competenciasDemonstradas`, …); não traduzir para inglês.

## Código

- TypeScript estrito; Server Components por padrão, `"use client"` só com comportamento necessário.
- CSS puro em `app/globals.css`, seguindo `DESIGN.md`; sem framework CSS.
- ESLint flat config (`next/core-web-vitals` + typescript + prettier) e Prettier; lint de
  arquivos específicos com `npx eslint <arquivos>`.
- Menor alteração necessária; sem dependências novas sem justificativa.

## Branches e commits

- Branch a partir de `origin/master`: `<tipo>/<descricao>` (ex.: `fix/aud05-acessibilidade`).
- Conventional Commits com descrição em português no imperativo, por exemplo
  `fix(build): corrigir validação de links de repositório privado`.
- PR pelo modelo `.github/pull_request_template.md`: mudança, risco, evidências, ressalvas, decisão.

## Conteúdo de projetos

- Não inventar métricas, resultados ou evidências (princípio X).
- Usar a skill `novo-projeto-conteudo` para criar ou editar `content/projects/*.json`.
- Competência nova no perfil exige projeto que a demonstre (FR-024).

## Documentação

- Markdown formatado com Prettier (`npm run format:check` cobre este cofre; `AGENTS.md`,
  `specs/` e `.specify/` estão em `.prettierignore`).
- Estado operacional em `docs/ACTIVE_CONTEXT.md` só quando mudar o estado relevante, com link ao PR.
- Nesta memória, seguir [[Protocolo-de-Memoria]].
