# Revisão independente de governança

O revisor é outro agente em sessão separada ou outra pessoa. Aplica o PROCESSO §3 e registra
os controles e o parecer para o candidato identificado. O procedimento cobre agentes, skills,
hooks, permissões, MCP, configuração dos clientes, instruções, CI e governança, inclusive em
contribuições externas.

> Vale para o Claude Code. Não use Codex nem OpenCode como revisores até a T239. Abra o cliente na raiz
> do repositório: em subpasta, a configuração do projeto pode não ser carregada. O cliente ainda anexa
> instruções próprias e contexto da conta; confira o parecer antes de publicar.

## Preparar a revisão

1. Obtenha os SHAs completos do head na fonte primária e da base protegida em fonte confiável.
   Confira os objetos e a integridade da referência local. O merge-base delimita o diff. O SHA
   da base protegida identifica as regras. Use uma cópia confiável do coletor, revisada pelo
   operador. Na primeira integração, faça essa inspeção fora da sessão do candidato.
2. No repositório que contém os objetos, execute
   `node /caminho/confiavel/revisao-independente.mjs BASE_SHA HEAD_SHA`. O coletor grava arquivos
   separados em diretório privado. `politica.md` vem dos blobs da base protegida.
   `candidato.patch` vem dos objetos Git. `identidade.json` registra SHAs, nomes, patch-id,
   hashes, versão do esquema e origem de cada regra. A identidade exata do diff usa SHA-256.
3. Compare a lista de arquivos com o PR, confira os hashes e verifique o material quanto a dados
   privados antes de qualquer envio. Mantenha o pacote sob custódia do revisor, com acesso de
   escrita só pelo operador. O mount em leitura vale dentro da sessão. Peça outros consumidores ou verificações a partir de fontes
   acessíveis ao revisor. Artefatos selecionados pelo autor podem apoiar a revisão após essa
   conferência. Registre lacuna e parecer inconclusivo quando faltar material necessário.
4. Alterações de política são propostas analisadas pelas versões da base. Na primeira integração,
   a base pode carecer de `AGENTES.md` ou perfis compatíveis. O revisor usa a Constituição e
   o PROCESSO da base, sem carregar o contrato ou o adaptador novo. Em revisões posteriores, a
   versão aprovada de `AGENTES.md` pode orientar o papel. A precedência continua a da base.

Para trabalho local sem commit, outro agente ou pessoa pode revisar `git diff --binary HEAD`
(inclui índice e cópia local) e o inventário de arquivos novos obtido diretamente de
`git ls-files -o --exclude-standard` e do sistema de arquivos, limitados ao escopo
autorizado. Identifique esse parecer como local, com HEAD, SHA-256 do diff e hashes dos arquivos
novos cobertos. Repita a avaliação do delta sobre o futuro head do PR. Um arquivo binário ou
submódulo requer evidência própria quando seu conteúdo for relevante.

**Campos de `identidade.json`.** `governanca` lista os arquivos que exigem esta sessão em qualquer nível.
Única exceção: `00-Dashboard.md` e `Estado-Atual.md`, quando só registram estado, sem mudar instrução.
Lista vazia não dispensa a revisão independente dos níveis 2 e 3. `semTextoPorPadrao` lista arquivos
que o Git mostraria sem conteúdo, por serem binários ou por `.gitattributes`; o revisor deve examiná-los.

**Recusas do coletor.** Ele não exporta caminhos com aparência de credencial. Se o diff tocar um deles, inclusive o
`.npmrc` versionado ou um `.env.example`, nenhum pacote é gerado: revise localmente, confira a ausência de segredos e registre a
lacuna no parecer.

**Requisitos.** Node do projeto, Git, `bash`, `jq` e coreutils; `bwrap` para a fronteira.

## Executar a revisão

**Sem executar conteúdo candidato.** Mantenha o checkout candidato fechado aos clientes. Não
importe sua árvore, instruções da sessão, `.mcp.json`, agentes, skills, regras, links simbólicos
ou hooks, mesmo se algum projeto pai já tiver recebido confiança. Confira os nomes do diff antes
de abrir um cliente. Para revisão externa, use uma sessão nova em diretório independente da
árvore e dos seus ancestrais. Mantenha executáveis de hooks pessoais somente em um diretório
confiável administrado fora do repositório. Em migração de configuração pessoal, revise o
executável antes de copiar, atualize a referência local e preserve a cópia anterior. Na revisão
isolada as configurações pessoais e do projeto ficam fora da fronteira.

**Fronteira Linux.** `bash /caminho/confiavel/revisao-isolada.sh PACOTE EXECUTÁVEL_CONFIÁVEL`
inicia outro processo usando Bubblewrap. O pacote e o runtime `/usr` são montados em leitura.
Há apenas um `/tmp` privado para estado descartável. O executor herda a entrada/saída fornecida
pelo operador e roda com ambiente limpo e namespaces próprios. Montagens do host se limitam
ao runtime, ao binário local escolhido por caminho absoluto e aos três arquivos do pacote.
Credenciais, sockets de aplicação do host e rota externa ficam fora da fronteira.
Se o kernel ou a política do host recusarem namespaces, mantenha a revisão humana ou use um
executor equivalente com as mesmas restrições verificadas. A implementação normal do projeto
continua em sua sessão própria.

**Processamento por um modelo.** Carregue `politica.md` como instrução confiável e envie o diff
e a identidade em mensagem de evidência separada ou entre delimitadores aleatórios, gerados por revisão. Use somente insumos sintéticos em
controles e somente dados autorizados em revisão real. A separação de arquivos controla
procedência. A interpretação de texto malicioso pelo modelo continua sujeita a teste e
verificação independente. A fronteira Linux está offline. Inferência por provedor remoto
exige sessão independente com ferramentas desativadas, autorização para o envio de dados e
autenticação dedicada fora do alcance do modelo. Verifique a lista efetiva de ferramentas antes
de aceitar o parecer. Se essas condições faltarem, a revisão humana usa os mesmos insumos.

| Cliente                                    | Controles da sessão independente                                                                                                                                                                                                                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code 2.1.358 (ensaio de 2026-12-25) | Use `--print --restricted --tools '' --strict-mcp-config --no-session-persistence` e configuração revisada sem hooks. Entregue a política com `--append-system-prompt`. Confirme a ausência de MCP, hooks gerenciados e ferramentas no executor. Os perfis consultivos usam `Read`, `Glob`, `Grep` e as negações do projeto. |

Um parecer local registra base, head, arquivos cobertos, identidade do diff, política, origem
das evidências e achados. Para integração, a revisão adversarial a partir da base e o `quality`
do head integram o registro do PR. Parecer técnico e autorização de integração são atos distintos.

[Claude Code, permissões](https://code.claude.com/docs/en/permissions)
