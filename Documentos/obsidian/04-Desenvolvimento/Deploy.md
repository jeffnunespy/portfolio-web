---
tipo: desenvolvimento
nivel: 2
atualizado: 2026-12-24
fontes:
  - README.md
  - AGENTS.md
  - docs/CHECKLIST_PUBLICACAO.md
  - docs/ACTIVE_CONTEXT.md
  - docs/audits/PROCESSO.md §7 (master, #63)
  - docs/GUIA_LICOES_APRENDIDAS.md §8.2–8.3 (master, #65)
---

# Deploy

Voltar: [[INDEX]] · Relacionadas: [[Fluxos]], [[Procedimentos]], [[Problemas-Conhecidos]]

> [!WARNING]
> Deploy exige autorização própria do proprietário. Merge também, para PR e SHA final.

## Configuração (Histórico, conferida em 2026-10-29 e nos PRs seguintes)

| Item              | Valor                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Projeto Vercel    | `jeff-0a6e/portfolio-web`, conectado ao GitHub                    |
| Production        | https://portfolio-web-three-zeta.vercel.app, a partir da `master` |
| Preset            | Next.js, raiz `./`, saída padrão (nunca `public` nem `out`)       |
| Node / instalação | 24.x / `npm ci`                                                   |
| Origem pública    | `NEXT_PUBLIC_SITE_URL` obrigatória em Production                  |

## Preview

```bash
rtk proxy npx vercel deploy --environment=preview
```

Conferir a ajuda da versão instalada e confirmar o ambiente com `vercel inspect` ou no painel.
Em 2026-10-29, `--target` emitiu aviso de obsolescência. O primeiro deploy com
`--environment=preview` terminou em Production, com causa indeterminada. A confirmação
do ambiente no log e no `vercel inspect` é necessária (`docs/CHECKLIST_PUBLICACAO.md`).

## Segredos

`.env.local` (contém `VERCEL_OIDC_TOKEN` criado pela CLI) e `.vercel/` são ignorados pelo Git.
Nunca versionar, copiar para notas ou divulgar seus valores.

## Homologação

Dirigida aos fluxos afetados e com identidade do deployment (SHA, target, alias, BUILD_ID).
Builds independentes podem ter BUILD_IDs iguais ou diferentes. O SHA vincula o deployment
ao código e o BUILD_ID identifica o artefato servido.
Roteiro e inspeções humanas em `docs/CHECKLIST_PUBLICACAO.md`.

## Promoção a Production

A Vercel pode compilar enquanto o CI da `master` roda. O Deployment Check bloqueia a
promoção automática ao domínio público até o `quality` do SHA integrado ter sucesso.
O processo exige conferir também que o CI corresponde ao evento `push` da `master`.

**Histórico (#63, `af40e66`):** o domínio serviu o build anterior enquanto o check
estava pendente. A promoção ocorreu após o sucesso do `quality`. Na verificação pós-merge,
registrar no PR o SHA, o check, o deployment e o BUILD_ID servido, com os horários observados.
`Force Promote` contorna o Deployment Check e exige autorização específica e registro.

**Histórico (#82, `b445f60`, 2026-12-24):** `quality` concluído às 02:48:12Z; o domínio serviu o build
anterior até a amostra de 02:48:02Z e o novo a partir de 02:48:18Z. Verificação pública: 30 de 30.

## Limites da evidência

- Check ausente, falho ou cancelado, reexecução e integrações concorrentes ficaram fora da observação do #63.
- Patch exato de Node/npm efetivamente usado na hospedagem.
- Procedimento de rollback hospedado não executado.
