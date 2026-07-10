# Entrega 4 — Consultas e operações

## Objetivo

Demonstrar as consultas obrigatórias da rede social e as operações de escrita. As consultas completas estão em `cypher/03_consultas.cypher`; exemplos de inserção estão em `cypher/04_operacoes.cypher`.

## 1. Listar posts de um usuário

Lista posts de Ana e calcula as quantidades de curtidas e comentários de cada post.

```cypher
MATCH (usuario:Usuario {username: "ana.silva"})-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH usuario, post, count(curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
RETURN usuario.nome AS usuario, usuario.username AS username,
       post.id AS postId, post.texto AS texto, post.tags AS tags,
       post.criadoEm AS criadoEm, totalCurtidas,
       count(comentario) AS totalComentarios
ORDER BY post.criadoEm DESC;
```

## 2. Listar comentários de um post

Lista os comentários do post `p01`, seu autor e a quantidade de curtidas por comentário.

```cypher
MATCH (post:Post {id: "p01"})
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
OPTIONAL MATCH (autor:Usuario)-[:COMENTOU]->(comentario)
OPTIONAL MATCH (comentario)<-[curtida:CURTIU]-(:Usuario)
RETURN post.id AS postId, comentario.id AS comentarioId,
       autor.nome AS autor, autor.username AS username,
       comentario.texto AS comentario, comentario.criadoEm AS criadoEm,
       count(curtida) AS totalCurtidas
ORDER BY comentario.criadoEm ASC;
```

## 3. Mostrar feed de posts recentes

O feed inclui posts da própria pessoa leitora e das pessoas que ela segue. O resultado é limitado aos dez mais recentes.

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
RETURN leitor.username AS feedDe, autor.nome AS autor,
       post.id AS postId, post.texto AS texto, post.criadoEm AS criadoEm
ORDER BY post.criadoEm DESC
LIMIT 10;
```

## 4. Feed por engajamento

Além do feed cronológico, a aplicação demonstra uma ordenação por engajamento. A regra didática dá dois pontos para cada curtida e três para cada comentário.

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH autor, post, count(DISTINCT curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
WITH autor, post, totalCurtidas, count(DISTINCT comentario) AS totalComentarios
RETURN autor.nome AS autor, post.id AS postId, post.texto AS texto,
       totalCurtidas, totalComentarios,
       (totalCurtidas * 2 + totalComentarios * 3) AS pontuacaoFeed
ORDER BY pontuacaoFeed DESC, post.criadoEm DESC
LIMIT 10;
```

## 5. Buscar usuários

Uma busca por nome, `username` ou e-mail pode ser realizada com parâmetro e sem concatenar texto do usuário à consulta.

```cypher
MATCH (u:Usuario)
WHERE toLower(u.nome) CONTAINS toLower($termo)
   OR toLower(u.username) CONTAINS toLower($termo)
   OR toLower(u.email) CONTAINS toLower($termo)
RETURN u.id, u.nome, u.username, u.email, u.cidade
ORDER BY u.nome
LIMIT 20;
```

Exemplo de parâmetro: `{ termo: "ana" }`. A consulta foi incluída em `cypher/03_consultas.cypher` e pode ser executada no Neo4j Browser. A aba **Descobrir** também disponibiliza o campo **Buscar usuários**, que filtra nome, `username`, e-mail ou cidade e permite abrir o perfil encontrado.

## Operações de escrita

O arquivo `cypher/04_operacoes.cypher` demonstra cinco operações: cadastrar usuário, seguir, criar post, comentar e curtir post. A interface disponibiliza operações equivalentes via API.

| Ação | Rota da aplicação | Relacionamento ou nó alterado |
| --- | --- | --- |
| Criar usuário | `POST /api/users` | cria `Usuario` |
| Criar postagem | `POST /api/posts` | cria `Post` e `PUBLICOU` |
| Criar comentário | `POST /api/comments` | cria `Comentario`, `COMENTOU` e `EM_POST` |
| Curtir/descurtir | `POST /api/likes/toggle` | cria ou remove `CURTIU` |
| Seguir/deixar de seguir | `POST /api/follows/toggle` | cria ou remove `SEGUE` |

Exemplo de criação de post em Cypher:

```cypher
MATCH (autor:Usuario {username: "marina.souza"})
MERGE (post:Post {id: "p21"})
SET post.texto = "Testando a inserção de um novo post.",
    post.tags = ["operações", "neo4j"],
    post.criadoEm = datetime()
MERGE (autor)-[:PUBLICOU]->(post)
RETURN autor.username, post.id, post.texto;
```
