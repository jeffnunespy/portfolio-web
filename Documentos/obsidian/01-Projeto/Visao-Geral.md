---
tipo: projeto
nivel: 2
atualizado: 2026-11-11
fontes:
  - PRODUCT.md
  - .specify/memory/constitution.md
  - README.md
---

# Visão geral

Voltar: [[INDEX]] · Relacionadas: [[Objetivos-e-Escopo]], [[Stack-Tecnologica]], [[Arquitetura-Geral]]

## O que é

Portfólio profissional pessoal de Jefferson Nunes, entregue como site público pré-renderizado.
Apresenta projetos como estudos de caso completos (problema, contexto, decisões, stack,
limitações, próximos passos) e apoia candidaturas para estágio, trainee e vagas júnior.
Fonte: `PRODUCT.md`.

## Para quem

- **Primário:** recrutador técnico ou tech lead, com poucos minutos e cético por padrão.
- **Secundário:** cliente potencial de trabalho freelance.

Sucesso: o recrutador concluir, sem precisar confiar em afirmações, que o proprietário conduz
uma aplicação da especificação ao deploy.

## Posicionamento

Desenvolvedor **em formação** com foco em backend Python/Django, com profundidade em engenharia
de software, Google Cloud Platform e DevOps. O enquadramento "em formação" é escolha estratégica
confirmada e não deve ser inflado (ver DEC-013 em [[Registro-de-Decisoes]]).

## Princípios constitucionais

`.specify/memory/constitution.md` prevalece sobre todas as outras instruções.

1. Evidências acima de afirmações
2. Entregas verticais e incrementais
3. Simplicidade proporcional
4. Backend como área de profundidade
5. Qualidade verificável
6. Segurança e privacidade desde o início
7. Acessibilidade e experiência consistente
8. Documentação como parte da entrega
9. Operação responsável
10. Uso responsável de inteligência artificial

## Projetos publicados no conteúdo

Fato, conferido em `content/projects/*.json` (valor de `linkRepositorio` da plataforma conforme a `master`):

| Slug                   | Real | Status       | Natureza     |
| ---------------------- | ---- | ------------ | ------------ |
| `plataforma-portfolio` | sim  | Em andamento | autoral      |
| `nana-silva`           | sim  | Em andamento | profissional |
| `hayyanu`              | não  | Em andamento | autoral      |
| `sistema-helpdesk`     | não  | Em andamento | autoral      |
| `gerenciamento-filas`  | não  | Pausado      | autoral      |
| `transcricao-audio`    | não  | Pausado      | autoral      |

Projetos com `real: false` aparecem como planejamento (rota `/roadmap`), não como implementação.

## Documentos de referência

| Documento                                     | Conteúdo                                                   |
| --------------------------------------------- | ---------------------------------------------------------- |
| `README.md`                                   | Visão completa, scripts, verificações, deploy              |
| `PRODUCT.md`                                  | Usuários, propósito, posicionamento, princípios de produto |
| `DESIGN.md`                                   | Sistema visual oficial "Minimalismo escuro"                |
| `specs/001-experiencia-publica-inicial/`      | Spec, plano, tarefas, contratos, modelo de dados           |
| `docs/PROJECT.md`, `docs/DEVELOPMENT_PLAN.md` | Resumo do projeto e fases (parcialmente defasados)         |
