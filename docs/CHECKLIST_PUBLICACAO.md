# Checklist de publicação do portfólio

Este roteiro operacionaliza T055 e o
[contrato de compatibilidade](../specs/001-experiencia-publica-inicial/contracts/next16-compatibility.md).
Marcar uma inspeção humana somente depois de executá-la. Testes automatizados e capturas
do agente são evidências complementares.

> [!NOTE]
> **Última publicação: 2026-12-24**, commit `b445f60`, [PR #82](https://github.com/jeffnunespy/portfolio-web/pull/82).
> O proprietário homologou o portfólio, dispensou as verificações manuais complementares para esse merge
> e aceitou os riscos residuais ([decisão](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8017830688)).
> As linhas "Pendente" abaixo não foram executadas por essa dispensa e continuam pendentes. As do preview
> valem para o próximo candidato.

## Versão a validar

Registrar o SHA, o preview e a execução de CI correspondentes ao candidato em validação.

### Publicação de 2026-12-24 — Universo Portfólio

| Item        | Registro                                                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Commit      | `b445f60` na `master`; head revisado `f31d333`                                                                                     |
| CI          | [`quality` do push da `master`](https://github.com/jeffnunespy/portfolio-web/actions/runs/51493173515), concluído às 02:48:12Z     |
| Deployment  | `8oetNJSi82XB9LpRX2zRBcm3A4vz`, BUILD_ID `dzJp3vMBqOyNOnIVuR5a8`, servido a partir da amostra de 02:48:18Z                         |
| Verificação | [30 de 30 no domínio público](https://github.com/jeffnunespy/portfolio-web/pull/82#issuecomment-8018139372), Chromium automatizado |
| Não coberto | GPU real, aparelho físico, leitor de tela, Firefox e WebKit no domínio público                                                     |
| Reversão    | `32994cd`, BUILD_ID `-MnZhjleDEaoqH6f098kb`; exige autorização própria                                                             |

### Registro histórico — atualização operacional de 2026-10-29

O proprietário confirmou a abertura da publicação em https://portfolio-web-three-zeta.vercel.app.
Este registro e a tabela de 2026-10-27 descrevem o estado e as verificações daquela data. Projeto Vercel
`jeff-0a6e/portfolio-web` conectado ao GitHub, branch de produção `master`, Node 24.x e
instalação `npm ci`. `NEXT_PUBLIC_SITE_URL` foi definida em Production com essa URL;
naquela data, ainda faltava um novo build de produção para atualizar canonical, Open Graph e sitemap.

Preview confirmado como `Ready` no ambiente `preview`:
https://portfolio-bxwwi5lbi-jeff-0a6e.vercel.app. HTML com 200 via CLI autenticada,
mantendo a proteção de acesso. O comando validado em 29/10 foi:

```sh
rtk proxy npx vercel deploy --environment=preview
```

Na CLI 65.8.0, `--target` emitiu aviso de obsolescência. O primeiro deployment com
`--environment=preview` acabou em produção; a causa não foi determinada. Conferir sempre
o ambiente no log e em `vercel inspect`.

Os gates locais e verificações automatizadas hospedadas estão registrados em
[ACTIVE_CONTEXT.md](ACTIVE_CONTEXT.md). T055 permanece aberta: inspeções humanas de
teclado/leitor, zoom real e celular físico e aceite do preview ainda são necessários.
LinkedIn bloqueou a automação (999); três links GitHub receberam 429.
O commit `c485b575f18023f1a7265ffd227ffa66e7bd4f41` foi enviado à branch de trabalho
e seu [CI completo passou](https://github.com/jeffnunespy/portfolio-web/actions/runs/40994639862).
O push gerou o preview https://portfolio-9741psd5w-jeff-0a6e.vercel.app, confirmado
como `Ready` e vinculado a esse SHA nos metadados da Vercel. Acesso autenticado:
sete rotas 200, duas 404 e PDF/imagem/ícone 200; sitemap com sete URLs do próprio preview.
Esses resultados automatizados não encerram as inspeções humanas de T055.

| Campo                                   | Registro em 2026-10-27                                      |
| --------------------------------------- | ----------------------------------------------------------- |
| Branch local                            | `docs/visual-oficial-minimalismo-escuro`                    |
| Último commit local                     | `9a901660731ad91d5d03fa33b5a51a52fa852439`                  |
| Alterações locais posteriores ao commit | Presentes; ainda sem commit/push                            |
| Configuração da Vercel                  | Não iniciada, conforme informação do proprietário           |
| URL de preview desta versão             | Pendente                                                    |
| CI associado ao SHA acima               | Nenhuma execução ou status encontrado na consulta ao GitHub |

O CI de um commit anterior não valida alterações locais posteriores. Ao preparar o candidato,
registrar o SHA que contém o código revisado, a URL do preview e o link da execução de CI
correspondente. Revisar também as alterações preexistentes antes de escolher o conteúdo do commit.

## Evidência técnica já disponível

- T110: tipos, lint, build de produção, 46 unitários e 90 E2E aprovados em 2026-10-27.
  A suíte inclui teclado, ausência de JavaScript, axe, metadados, fontes e refluxo.
- T110: home/catálogo em 320/390/768/1280px com texto a 100% e 200%, sem recortes
  nos 16 cenários medidos; inspeção visual de desktop/celular registrada no contexto ativo.
- T111: manutenção restrita a metadados visuais, sidecar e documentação. Os arquivos da
  aplicação e `DESIGN.md` são conferidos por hash para preservar a validade da evidência de T110.

Os resultados e as pendências atualizados ficam em [ACTIVE_CONTEXT.md](ACTIVE_CONTEXT.md).

## Inspeção humana local — T055

Usar o build de produção local e registrar pessoa, data, navegador, sistema e resultado.

| Estado   | Inspeção              | Procedimento e critério de aceite                                                                                                                                                                      |
| -------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pendente | Teclado e foco        | Percorrer home, catálogo, 2 fichas, roadmap, Sobre, currículo, privacidade e 404 com Tab, Shift+Tab e Enter. Primeiro Tab revela o salto ao conteúdo; foco visível, ordem correta e nenhuma armadilha. |
| Pendente | Percurso aos projetos | Ativar “Ver projetos em destaque”: o título recebe foco. Seguir até uma ficha e voltar. Todos os links e expansões devem continuar alcançáveis.                                                        |
| Pendente | Expansões             | Abrir e fechar escolhas/limites e “Ver comprovação” com Enter/Espaço; foco permanece compreensível e o conteúdo é legível.                                                                             |
| Pendente | Zoom real             | Ampliar para 200% no navegador. Conferir nome, menu, cartões, detalhes abertos e rodapé, sem perda de texto ou controles.                                                                              |
| Pendente | Celular físico        | Conferir leitura, rolagem, orientação e toque em aparelho real. Registrar modelo, sistema e navegador; incluir Android/Chrome e iOS/Safari quando disponíveis.                                         |
| Pendente | Leitor de tela real   | Usar NVDA ou VoiceOver. Conferir landmarks, nome completo, um h1 por rota, sequência de headings, nomes dos links e anúncio das expansões. Registrar a combinação leitor/navegador.                    |
| Pendente | Conteúdo no leitor    | Nana é anunciada como em validação, com código privado e contato; o roadmap permanece planejamento. O diagrama anuncia três etapas em lista; pontos e imagens decorativos não repetem informação.      |
| Pendente | Aviso de privacidade  | Abrir `/privacidade` pelo rodapé, conferir foco e ordem de leitura, títulos e links de contato com leitor de tela. Conferir zoom real de 200% e leitura em celular.                                    |
| Pendente | Currículo e links     | Abrir o PDF, conferir uma página e consistência com o perfil. Seguir GitHub, LinkedIn e demonstração de Nana; conferir o destino do e-mail e identificar eventual bloqueio de acesso.                  |

Registro parcial de celular físico: 2026-12-23 · proprietário · Motorola Edge 60 Fusion · Preview de
`dadf011` · experiência visual, navegação e desempenho satisfatórios. Sistema, navegador e orientação não
informados; iOS/Safari não testado. A linha segue pendente até completar esses dados.

Modelo de registro: `data · pessoa · dispositivo/SO · navegador/leitor · cenário · resultado · evidência ou problema`.

## Primeira configuração da Vercel

O projeto usa Next.js com pré-renderização; não usa exportação estática. O build já está
configurado em `package.json` e o runtime em `engines.node`/`.nvmrc`.

### Configurações deste repositório

| Campo            | Valor a conferir                                                      |
| ---------------- | --------------------------------------------------------------------- |
| Repositório      | `jeffnunespy/portfolio-web`                                           |
| Framework Preset | Next.js                                                               |
| Root Directory   | Raiz do repositório (`./`)                                            |
| Node.js Version  | 24.x (`engines.node` `^24.22.3`; `.nvmrc` fixa 24.22.3 para local/CI) |
| Install Command  | `npm ci`                                                              |
| Build Command    | `npm run build`                                                       |
| Output Directory | Padrão do preset Next.js; sem override para `public` ou `out`         |

A Vercel suporta Node.js 24.x e respeita a versão principal declarada no manifesto.
[Referência de runtime](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
Conferir nos logs Node 24.22.3 ou superior na linha 24 e npm >=11.16.0 no build.
Para funções Node.js, verificar o patch em execução separadamente. A Vercel gerencia o patch
de ambos os ambientes dentro da linha 24.x. O `.nvmrc` fixa o patch no ambiente local e no CI.

### Criar o primeiro preview

1. Entrar na conta Vercel e escolher o escopo correto do projeto. A autenticação ocorre
   diretamente na Vercel; não compartilhar tokens ou senhas no chat.
2. A partir da raiz local, usar a CLI de forma interativa para vincular/criar o projeto.
   Não há CLI instalada neste ambiente; `npx` permite seu uso temporário sem dependência
   no aplicativo nem instalação global. Conferir conta, nome, raiz e preset antes de confirmar.

   ```sh
   rtk proxy npx vercel login
   rtk proxy npx vercel link
   ```

   O comando `link` associa a pasta ao projeto; a implantação é uma etapa posterior.
   [Referência de vinculação](https://vercel.com/docs/cli/link).

3. Conferir as configurações da tabela no painel. No ambiente Preview, deixar
   `NEXT_PUBLIC_SITE_URL` sem um domínio definitivo forçado e confirmar a exposição de
   `VERCEL_ENV=preview` e `VERCEL_URL`: `lib/site.ts` só aceita esse fallback no preview
   declarado e valida o hostname `*.vercel.app`.
   Na preparação de produção, definir `NEXT_PUBLIC_SITE_URL` com a origem HTTPS final
   confirmada, sem credenciais, caminho, query ou fragmento. Produção sem origem explícita
   falha no build; não usa host de preview ou localhost silenciosamente. Loopback é permitido
   apenas para execução local, nunca em deployments Vercel de produção/preview.
   Conferir os headers na hospedagem: HSTS, domínio, subdomínios e proteção de previews
   permanecem pendentes de verificação; a auditoria local não comprova esses controles.
   [Variáveis de sistema](https://vercel.com/docs/environment-variables/system-environment-variables).
4. Depois da revisão do candidato e da autorização de implantação, criar explicitamente
   o ambiente de teste:

   ```sh
   rtk proxy npx vercel deploy --environment=preview
   ```

   Conferir no painel o ambiente **Preview** e copiar a URL do deployment específico.
   O parâmetro `--environment` seleciona o ambiente de destino na CLI 65.8.0.
   [Referência de deploy](https://vercel.com/docs/cli/deploy).

5. Conectar o repositório GitHub ao projeto para os próximos previews. Definir conscientemente
   a branch de produção: pushes nessa branch geram produção; branches de trabalho geram
   previews. A importação inicial pelo painel pode criar produção, por isso revisar o destino
   antes de acionar Deploy. [Integração Git](https://vercel.com/docs/git).

Não é necessário adicionar `vercel.json`, secrets de backend ou um framework novo para essa
configuração. O preview criado e a validação autenticada estão registrados na atualização de 2026-10-29 acima.

## Validação do preview e do CI

| Estado   | Verificação              | Critério                                                                                                                                                                |
| -------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pendente | Identidade da versão     | URL do deployment e SHA/revisão candidata registrados; o site corresponde aos arquivos revisados.                                                                       |
| Pendente | Rotas                    | Acessar `/`, `/projetos`, `/projetos/nana-silva`, `/projetos/plataforma-portfolio`, `/roadmap`, `/sobre`, `/curriculo` e `/privacidade` por URL e na navegação interna. |
| Pendente | Recuperação              | Abrir rota inexistente e slug inexistente: 404 amigável com retorno válido.                                                                                             |
| Pendente | Recursos                 | Fonte, imagem da plataforma, ícone e PDF carregam; Nana continua textual.                                                                                               |
| Pendente | Metadados                | Títulos próprios, canonical/OG com host correto, sem `localhost` em deployment hospedado.                                                                               |
| Pendente | Acessibilidade hospedada | Repetir os percursos de teclado, leitor e zoom; conferir celular físico.                                                                                                |
| Pendente | Console e rede           | Ausência de erro de hidratação, recursos quebrados ou falhas inesperadas.                                                                                               |
| Pendente | CI do candidato          | Workflow CI aprovado no SHA com todas as alterações, sem gates ignorados.                                                                                               |

O workflow atual dispara por push e pull request. Commit e push exigem autorização
para o diff revisado do candidato. A aprovação do build da Vercel e o workflow de
qualidade do GitHub são verificações distintas.

## Encerramento

- [ ] Evidências humanas registradas em `docs/ACTIVE_CONTEXT.md`.
- [ ] Preview desta versão aprovado e identificado.
- [ ] CI do commit candidato aprovado.
- [ ] T055 concluída somente após os três itens anteriores.
- [ ] Promoção para produção autorizada separadamente, com referência do artefato aprovado
      e estratégia de rollback do contrato.
