// 1. Listar posts de um usuario
// Exemplo: posts da usuaria ana.silva
MATCH (usuario:Usuario {username: "ana.silva"})-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH usuario, post, count(curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
RETURN
  usuario.nome AS usuario,
  usuario.username AS username,
  post.id AS postId,
  post.texto AS texto,
  post.tags AS tags,
  post.criadoEm AS criadoEm,
  totalCurtidas,
  count(comentario) AS totalComentarios
ORDER BY post.criadoEm DESC;

// 2. Listar comentarios de um post
// Exemplo: comentarios do post p01
MATCH (post:Post {id: "p01"})
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
OPTIONAL MATCH (autor:Usuario)-[:COMENTOU]->(comentario)
OPTIONAL MATCH (comentario)<-[curtida:CURTIU]-(:Usuario)
RETURN
  post.id AS postId,
  comentario.id AS comentarioId,
  autor.nome AS autor,
  autor.username AS username,
  comentario.texto AS comentario,
  comentario.criadoEm AS criadoEm,
  count(curtida) AS totalCurtidas
ORDER BY comentario.criadoEm ASC;

// 3. Simular feed cronologico
// Mostra posts proprios e posts publicados por usuarios seguidos por ana.silva.
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH leitor, autor, post, count(DISTINCT curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
RETURN
  leitor.username AS feedDe,
  autor.nome AS autor,
  autor.username AS usernameAutor,
  post.id AS postId,
  post.texto AS texto,
  post.criadoEm AS criadoEm,
  totalCurtidas,
  count(DISTINCT comentario) AS totalComentarios
ORDER BY post.criadoEm DESC
LIMIT 10;

// 4. Simular feed por engajamento
// Pontuacao simples: curtidas valem 2 pontos e comentarios valem 3 pontos.
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH leitor, autor, post, count(DISTINCT curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
WITH
  leitor,
  autor,
  post,
  totalCurtidas,
  count(DISTINCT comentario) AS totalComentarios
RETURN
  leitor.username AS feedDe,
  autor.nome AS autor,
  autor.username AS usernameAutor,
  post.id AS postId,
  post.texto AS texto,
  post.criadoEm AS criadoEm,
  totalCurtidas,
  totalComentarios,
  (totalCurtidas * 2 + totalComentarios * 3) AS pontuacaoFeed
ORDER BY pontuacaoFeed DESC, post.criadoEm DESC
LIMIT 10;

// 5. Buscar usuarios por nome, username ou e-mail.
// No Neo4j Browser, informe o parametro: :param termo => "ana"
MATCH (usuario:Usuario)
WHERE toLower(usuario.nome) CONTAINS toLower($termo)
   OR toLower(usuario.username) CONTAINS toLower($termo)
   OR toLower(usuario.email) CONTAINS toLower($termo)
RETURN
  usuario.id AS id,
  usuario.nome AS nome,
  usuario.username AS username,
  usuario.email AS email,
  usuario.cidade AS cidade
ORDER BY usuario.nome
LIMIT 20;
