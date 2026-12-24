---
tipo: arquitetura
nivel: 2
atualizado: 2026-12-24
referencia: master b445f60
fontes:
  - CLAUDE.md
  - CONTRIBUTING.md
  - docs/audits/PROCESSO.md
  - docs/GUIA_LICOES_APRENDIDAS.md
---

# Fluxos

Voltar: [[INDEX]] · Relacionadas: [[Arquitetura-Geral]], [[Deploy]], [[Testes]], [[Procedimentos]]

## 1. Build e validação de conteúdo

`lib/content.ts` lê `content/` com `fs` e lança erro, interrompendo o build, quando:

- falta campo obrigatório de `Projeto` ou `PerfilProfissional` (FR-011a);
- `status`, `natureza` ou `categoria` saem dos enums fechados (FR-006);
- `slug` não é kebab-case ou se repete;
- `linkDemonstracao`/`linkRepositorio` não são HTTPS (`linkRepositorio` aceita `"privado"`);
  `linkGithub`/`linkLinkedin` não são HTTPS; `contato.valor` não tem formato de e-mail;
- `imagemApresentacao` ou `linkCurriculo` não apontam para arquivo regular existente em `public/` (#51, #52);
- `decisoesRelevantes` tem menos de 2 itens completos;
- há mais de 6 projetos reais em destaque ou nenhum projeto publicado;
- uma competência do perfil não aparece em `competenciasDemonstradas` de algum projeto (FR-024).

## 2. Entrega de mudanças

```mermaid
flowchart LR
  B["branch a partir de origin/master"] --> V["verificações locais<br/>pertinentes ao diff"]
  V --> PR["PR para master<br/>registro principal"]
  PR --> Q["CI: job quality<br/>no merge com a master"]
  Q --> R["revisão independente<br/>níveis 2 e 3"]
  R --> M["merge com autorização<br/>específica para PR e SHA"]
  M --> QP["CI no push da master"]
  M --> D["build Vercel<br/>Production"]
  QP --> C["Deployment Check<br/>quality do SHA integrado"]
  D --> A["promoção ao domínio público"]
  C --> A
  A --> H["homologação dirigida<br/>com identidade do deployment"]
```

- `quality`: `npm ci` → auditoria de produção → formato → lint → tipos → unitários → build →
  E2E funcional → E2E a11y. Relatórios `e2e-funcional` e `e2e-a11y` retidos por 14 dias.
  A verificação dos links da memória só existe no workflow local, ainda não integrado.
- **Histórico (AUD11-001):** a espera pelo `quality` foi observada na integração do #63.
  Ver [[Deploy]] para o procedimento e os limites da evidência.

## 3. Publicação

Detalhes em [[Deploy]]. Production sai da `master`; Preview exige confirmar o ambiente com
`vercel inspect`. Deploy sempre exige autorização própria.

## 4. Navegação por fragmento

`FragmentHistory` (cliente) sincroniza URL, estado do router e conteúdo no Voltar/Avançar
depois de navegar por âncoras. Na home, cada astro tem endereço por fragmento
(FR-205). Limites vigentes: R05 (`:target` e rolagem em Firefox/WebKit; o foco volta ao destino desde o #82) e riscos A/C/B-skip/L da issue #49. Mudanças aqui são nível 3 e exigem
Firefox/WebKit e revisão adversarial (`docs/audits/PROCESSO.md` §2). Ver [[Problemas-Conhecidos]].
