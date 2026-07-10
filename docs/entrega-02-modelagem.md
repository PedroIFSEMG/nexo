# Entrega 2 — Modelagem da Rede Social

## Objetivo e decisão de modelagem

A Nexo é uma rede social centrada nas relações entre pessoas e conteúdos. Por isso, usa Neo4j, um banco de grafo. A modelagem privilegia travessias diretas, como `usuário → pessoas seguidas → posts`, que são a base do feed.

## Estrutura dos dados

```mermaid
graph TD
  U1["Usuário"] -->|"SEGUE"| U2["Usuário"]
  U1 -->|"PUBLICOU"| P["Post"]
  U2 -->|"COMENTOU"| C["Comentário"]
  C -->|"EM_POST"| P
  U1 -->|"CURTIU"| P
  U2 -->|"CURTIU"| C
```

### Usuários

Um nó `Usuario` representa uma conta. Suas propriedades são `id`, `nome`, `username`, `email`, `cidade` e `criadoEm`.

```cypher
(:Usuario {
  id: "u01", nome: "Ana Silva", username: "ana.silva",
  email: "ana@rede.local", cidade: "São Paulo",
  criadoEm: datetime("2026-06-01T09:00:00")
})
```

O usuário é o centro da rede: publica, comenta, curte e segue outros usuários. `id`, `username` e `email` possuem restrição de unicidade.

### Posts

Um nó `Post` representa uma publicação. Possui `id`, `texto`, `tags` (lista) e `criadoEm`; sua autoria é expressa por `(:Usuario)-[:PUBLICOU]->(:Post)`.

Manter o post como nó permite ligá-lo a autor, comentários e curtidas sem duplicar informações. O índice em `criadoEm` apoia a ordenação cronológica.

### Comentários

Um nó `Comentario` possui `id`, `texto` e `criadoEm`. Ele se conecta ao autor e ao post:

```cypher
(:Usuario)-[:COMENTOU]->(:Comentario)-[:EM_POST]->(:Post)
```

Comentários não foram armazenados como texto dentro do post porque são conteúdo próprio: têm autor, horário e podem receber curtidas. Isso preserva a possibilidade de crescer a funcionalidade sem redesenhar o modelo.

### Curtidas

A curtida é um relacionamento, e não um nó:

```cypher
(:Usuario)-[:CURTIU {em: datetime()}]->(:Post)
(:Usuario)-[:CURTIU {em: datetime()}]->(:Comentario)
```

Essa escolha representa corretamente uma interação entre usuário e conteúdo. Ela facilita contar curtidas, verificar se alguém já curtiu e calcular engajamento sem tabela intermediária.

### Relação de seguir

```cypher
(:Usuario)-[:SEGUE {desde: date()}]->(:Usuario)
```

`SEGUE` é direcionado: `A → B` significa que A acompanha B. Essa direção é usada para montar o feed de A.

## Integridade e desempenho

O arquivo `cypher/01_schema.cypher` cria as seguintes regras:

| Regra | Objetivo |
| --- | --- |
| Unicidade em `Usuario.id`, `Usuario.username` e `Usuario.email` | Evitar contas duplicadas. |
| Unicidade em `Post.id` e `Comentario.id` | Identificar cada conteúdo de forma estável. |
| Índices em `Post.criadoEm` e `Comentario.criadoEm` | Apoiar ordenação e consulta por data. |

As operações de criação usam `MERGE` quando a ação precisa ser idempotente, como cadastrar um usuário ou seguir alguém. Isso reduz duplicidade ao repetir uma operação.

## Justificativa geral

O modelo relacional resolveria o problema com tabelas e junções. Entretanto, a pergunta central da Nexo é relacional: “que conteúdo chega a este usuário a partir da sua rede?”. No grafo, cada ligação existe explicitamente e pode ser percorrida em Cypher.

O modelo também é flexível: novas propriedades — por exemplo, foto de perfil, visibilidade de post ou tipo de reação — podem ser acrescentadas sem alterar todas as entidades. Essa flexibilidade não elimina governança: constraints, índices e IDs continuam necessários para preservar consistência.

## Arquivos relacionados

- `cypher/01_schema.cypher`: constraints e índices.
- `cypher/02_seed.cypher`: dados de exemplo e relacionamentos.
- `src/views/modeling.js`: visualização da modelagem na interface.
- `docs/entrega-05-arquitetura-distribuida.md`: evolução do modelo para escala e disponibilidade.
