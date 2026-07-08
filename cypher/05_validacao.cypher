// Conferencia das quantidades minimas da entrega.
MATCH (u:Usuario)
RETURN "usuarios" AS item, count(u) AS quantidade;

MATCH (p:Post)
RETURN "posts" AS item, count(p) AS quantidade;

MATCH (c:Comentario)
RETURN "comentarios" AS item, count(c) AS quantidade;

MATCH ()-[s:SEGUE]->()
RETURN "relacoes SEGUE" AS item, count(s) AS quantidade;

MATCH ()-[c:CURTIU]->()
RETURN "relacoes CURTIU" AS item, count(c) AS quantidade;

MATCH (:Usuario)-[:PUBLICOU]->(:Post)
RETURN "autorias de posts" AS item, count(*) AS quantidade;

MATCH (:Usuario)-[:COMENTOU]->(:Comentario)-[:EM_POST]->(:Post)
RETURN "comentarios ligados a posts" AS item, count(*) AS quantidade;

