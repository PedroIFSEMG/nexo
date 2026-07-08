// Operacao 1: cadastrar novo usuario
MERGE (usuario:Usuario {id: "u11"})
SET
  usuario.nome = "Marina Souza",
  usuario.username = "marina.souza",
  usuario.email = "marina@rede.local",
  usuario.cidade = "Campinas",
  usuario.criadoEm = datetime("2026-06-25T08:00:00")
RETURN usuario;

// Operacao 2: criar uma relacao de seguir
MATCH (origem:Usuario {username: "marina.souza"})
MATCH (destino:Usuario {username: "ana.silva"})
MERGE (origem)-[relacao:SEGUE]->(destino)
ON CREATE SET relacao.desde = date("2026-06-25")
RETURN origem.username AS origem, destino.username AS destino, relacao.desde AS desde;

// Operacao 3: criar uma postagem
MATCH (autor:Usuario {username: "marina.souza"})
MERGE (post:Post {id: "p21"})
SET
  post.texto = "Testando a insercao de um novo post pelo script de operacoes.",
  post.tags = ["operacoes", "neo4j"],
  post.criadoEm = datetime("2026-06-25T08:15:00")
MERGE (autor)-[:PUBLICOU]->(post)
RETURN autor.username AS autor, post.id AS postId, post.texto AS texto;

// Operacao 4: comentar um post
MATCH (autor:Usuario {username: "marina.souza"})
MATCH (post:Post {id: "p01"})
MERGE (comentario:Comentario {id: "c21"})
SET
  comentario.texto = "Comentario criado pelo script de operacoes.",
  comentario.criadoEm = datetime("2026-06-25T08:25:00")
MERGE (autor)-[:COMENTOU]->(comentario)
MERGE (comentario)-[:EM_POST]->(post)
RETURN autor.username AS autor, post.id AS postId, comentario.id AS comentarioId, comentario.texto AS texto;

// Operacao 5: curtir um post
MATCH (usuario:Usuario {username: "marina.souza"})
MATCH (post:Post {id: "p01"})
MERGE (usuario)-[curtida:CURTIU]->(post)
ON CREATE SET curtida.em = datetime("2026-06-25T08:30:00")
RETURN usuario.username AS usuario, post.id AS postId, curtida.em AS curtidoEm;
