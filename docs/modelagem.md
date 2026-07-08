# Modelagem da Rede Social Simplificada

## Objetivo

O sistema representa uma rede social simplificada usando Neo4j, um banco de dados NoSQL orientado a grafos. A escolha do grafo e adequada porque as principais informacoes do sistema estao nas conexoes: usuarios seguem outros usuarios, publicam posts, comentam e curtem conteudos.

## Modelo de dados

### Nos

#### Usuario

Representa uma pessoa cadastrada na rede social.

Propriedades:

- `id`: identificador unico do usuario
- `nome`: nome completo
- `username`: identificador publico usado nas consultas
- `email`: email cadastrado
- `cidade`: cidade do usuario
- `criadoEm`: data de criacao do cadastro

Exemplo:

```cypher
(:Usuario {
  id: "u01",
  nome: "Ana Silva",
  username: "ana.silva",
  email: "ana@rede.local",
  cidade: "Sao Paulo",
  criadoEm: datetime("2026-06-01T09:00:00")
})
```

#### Post

Representa uma postagem feita por um usuario.

Propriedades:

- `id`: identificador unico do post
- `texto`: conteudo da postagem
- `tags`: lista de assuntos do post
- `criadoEm`: data e hora da postagem

Exemplo:

```cypher
(:Post {
  id: "p01",
  texto: "Estudando grafos com Neo4j para a atividade de BDD.",
  tags: ["neo4j", "nosql", "bdd"],
  criadoEm: datetime("2026-06-10T08:30:00")
})
```

#### Comentario

Representa um comentario feito em um post.

Propriedades:

- `id`: identificador unico do comentario
- `texto`: conteudo do comentario
- `criadoEm`: data e hora do comentario

Exemplo:

```cypher
(:Comentario {
  id: "c01",
  texto: "Muito bom esse exemplo.",
  criadoEm: datetime("2026-06-10T09:05:00")
})
```

### Relacionamentos

#### `(:Usuario)-[:SEGUE]->(:Usuario)`

Representa que um usuario acompanha as postagens de outro usuario. Essa relacao e usada na consulta de feed, junto com os posts do proprio usuario ativo.

Propriedades:

- `desde`: data em que o usuario comecou a seguir o outro

#### `(:Usuario)-[:PUBLICOU]->(:Post)`

Representa a autoria de um post.

Justificativa: a autoria foi colocada como relacionamento porque no grafo e natural consultar todos os posts de um usuario caminhando a partir do no `Usuario`.

#### `(:Usuario)-[:COMENTOU]->(:Comentario)`

Representa quem escreveu o comentario.

#### `(:Comentario)-[:EM_POST]->(:Post)`

Representa em qual post o comentario foi feito.

#### `(:Usuario)-[:CURTIU]->(:Post ou :Comentario)`

Representa uma curtida feita por um usuario em um post ou comentario.

Propriedades:

- `em`: data e hora da curtida

Justificativa: a curtida foi modelada como relacionamento porque ela liga um usuario a um conteudo. Isso facilita contar curtidas, verificar se um usuario ja curtiu um item e usar engajamento no feed.

## Justificativa das decisoes

Neo4j foi escolhido porque a rede social e naturalmente um grafo. Consultas como "quem eu sigo?", "quais posts aparecem no feed?", "quem curtiu este post?" e "quais comentarios um post recebeu?" dependem mais dos relacionamentos do que de tabelas isoladas.

A modelagem separa conteudo em `Post` e `Comentario` para permitir consultas especificas de cada tipo. Posts sao publicados por usuarios, enquanto comentarios pertencem a posts e tambem possuem autor. Curtidas sao relacionamentos porque representam uma acao entre usuario e conteudo.

Foram criadas restricoes de unicidade para os identificadores principais. Isso evita duplicidade de usuarios, posts e comentarios. Tambem foram criados indices para campos consultados com frequencia, como `username` e `criadoEm`.

## Relacao com NoSQL

O projeto aplica conceitos de NoSQL porque nao usa tabelas relacionais nem joins tradicionais. Os dados sao armazenados em nos e relacionamentos, com propriedades flexiveis. Um post pode ter uma lista de tags, comentarios podem crescer independentemente e novas relacoes podem ser adicionadas sem alterar um esquema tabular rigido.

## Relacao com Big Data: 5Vs

- Volume: redes sociais podem gerar muitos usuarios, posts, comentarios e curtidas.
- Velocidade: interacoes como curtidas e comentarios acontecem rapidamente e precisam atualizar o feed.
- Variedade: o sistema armazena diferentes tipos de dados, como usuarios, textos, tags, datas e relacionamentos sociais.
- Veracidade: restricoes e indices ajudam a manter ids unicos e consultas consistentes.
- Valor: os relacionamentos permitem gerar valor por meio de feed, engajamento e analise de interacoes.

## Relacao com bancos de dados distribuidos

A modelagem usa identificadores estaveis (`id`, `username`) e consultas baseadas em padroes de relacionamento. Isso facilita uma evolucao para ambientes distribuidos, como uma implantacao Neo4j com replicas para leitura, alta disponibilidade e separacao de cargas de consulta. Mesmo rodando localmente para a atividade, o modelo foi pensado para crescer em volume de usuarios e interacoes.

## Diagrama conceitual

```mermaid
graph TD
  U1["Usuario"] -->|SEGUE| U2["Usuario"]
  U1 -->|PUBLICOU| P["Post"]
  U2 -->|COMENTOU| C["Comentario"]
  C -->|EM_POST| P
  U2 -->|CURTIU| P
  U1 -->|CURTIU| C
```
