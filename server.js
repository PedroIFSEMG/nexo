var fs = require("fs");
var http = require("http");
var path = require("path");
var url = require("url");
var neo4jConnection = require("./neo4j-connection");

var PORT = Number(process.env.PORT || 3000);
var MAX_PORT = PORT + 20;
var ROOT = __dirname;
var STATIC_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};
var USER_COLORS = ["#0f766e", "#c2410c", "#2f855a", "#805ad5", "#b7791f", "#2b6cb0", "#be123c", "#047857", "#7c3aed", "#9f1239"];

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  });
  response.end(JSON.stringify(payload));
}

function readBody(request) {
  return new Promise(function (resolve, reject) {
    var body = "";
    request.on("data", function (chunk) {
      body += chunk;
      if (body.length > 1_000_000) {
        request.destroy();
        reject(new Error("Payload muito grande."));
      }
    });
    request.on("end", function () {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error("JSON invalido."));
      }
    });
    request.on("error", reject);
  });
}

function serveStatic(request, response, pathname) {
  var requestedPath = pathname === "/" ? "/index.html" : pathname;
  var filePath = path.normalize(path.join(ROOT, requestedPath));
  if (!filePath.startsWith(ROOT)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  fs.readFile(filePath, function (error, content) {
    if (error) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    response.writeHead(200, { "Content-Type": STATIC_TYPES[path.extname(filePath)] || "application/octet-stream" });
    response.end(content);
  });
}

function splitCypher(content) {
  return content
    .split(";")
    .map(function (statement) {
      return statement.trim();
    })
    .filter(Boolean);
}

async function runCypherFile(fileName) {
  var content = fs.readFileSync(path.join(ROOT, "cypher", fileName), "utf8");
  var statements = splitCypher(content);
  for (var index = 0; index < statements.length; index += 1) {
    await neo4jConnection.write(statements[index]);
  }
  return statements.length;
}

function colorForUser(user, index) {
  return user.color || USER_COLORS[index % USER_COLORS.length];
}

async function readSocialData() {
  var users = await neo4jConnection.run(
    [
      "MATCH (usuario:Usuario)",
      "RETURN usuario {.*, criadoEm: toString(usuario.criadoEm)} AS user",
      "ORDER BY user.id"
    ].join("\n")
  );

  var posts = await neo4jConnection.run(
    [
      "MATCH (autor:Usuario)-[:PUBLICOU]->(post:Post)",
      "RETURN post {.*, criadoEm: toString(post.criadoEm), authorId: autor.id} AS post",
      "ORDER BY post.criadoEm"
    ].join("\n")
  );

  var comments = await neo4jConnection.run(
    [
      "MATCH (autor:Usuario)-[:COMENTOU]->(comentario:Comentario)-[:EM_POST]->(post:Post)",
      "RETURN comentario {.*, criadoEm: toString(comentario.criadoEm), authorId: autor.id, postId: post.id} AS comment",
      "ORDER BY comment.criadoEm"
    ].join("\n")
  );

  var likes = await neo4jConnection.run(
    [
      "MATCH (usuario:Usuario)-[curtida:CURTIU]->(alvo)",
      "WHERE alvo:Post OR alvo:Comentario",
      "RETURN {userId: usuario.id, targetId: alvo.id, criadoEm: toString(curtida.em)} AS like",
      "ORDER BY like.criadoEm"
    ].join("\n")
  );

  var follows = await neo4jConnection.run(
    [
      "MATCH (origem:Usuario)-[relacao:SEGUE]->(destino:Usuario)",
      "RETURN {from: origem.id, to: destino.id, desde: toString(relacao.desde)} AS follow",
      "ORDER BY follow.from, follow.to"
    ].join("\n")
  );

  return {
    source: "neo4j-aura",
    users: users.map(function (row, index) {
      return Object.assign({}, row.user, { color: colorForUser(row.user, index) });
    }),
    posts: posts.map(function (row) {
      return row.post;
    }),
    comments: comments.map(function (row) {
      return row.comment;
    }),
    likes: likes.map(function (row) {
      return row.like;
    }),
    follows: follows.map(function (row) {
      return row.follow;
    })
  };
}

async function handleApi(request, response, pathname) {
  if (request.method === "OPTIONS") {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (pathname === "/api/health" && request.method === "GET") {
    var config = neo4jConnection.getConfig();
    if (!neo4jConnection.isConfigured()) {
      sendJson(response, 200, {
        ok: false,
        configured: false,
        uri: config.uri,
        user: config.user,
        database: config.database,
        message: "Defina NEO4J_PASSWORD no arquivo .env."
      });
      return;
    }

    try {
      var serverInfo = await neo4jConnection.verifyConnection();
      sendJson(response, 200, {
        ok: true,
        configured: true,
        uri: config.uri,
        user: config.user,
        database: config.database,
        serverInfo: serverInfo
      });
    } catch (error) {
      sendJson(response, 200, {
        ok: false,
        configured: true,
        uri: config.uri,
        user: config.user,
        database: config.database,
        message: error.message
      });
    }
    return;
  }

  if (pathname === "/api/social-data" && request.method === "GET") {
    try {
      sendJson(response, 200, await readSocialData());
    } catch (error) {
      sendJson(response, 503, { ok: false, message: error.message });
    }
    return;
  }

  if (pathname === "/api/bootstrap" && request.method === "POST") {
    try {
      var schemaCount = await runCypherFile("01_schema.cypher");
      var seedCount = await runCypherFile("02_seed.cypher");
      sendJson(response, 200, { ok: true, schemaStatements: schemaCount, seedStatements: seedCount });
    } catch (error) {
      sendJson(response, 500, { ok: false, message: error.message });
    }
    return;
  }

  if (pathname === "/api/users" && request.method === "POST") {
    var userBody = await readBody(request);
    var userId = userBody.id || "u" + Date.now();
    await neo4jConnection.write(
      [
        "MERGE (usuario:Usuario {id: $id})",
        "SET usuario.nome = $nome, usuario.username = $username, usuario.email = $email,",
        "    usuario.cidade = $cidade, usuario.criadoEm = datetime($criadoEm)",
        "RETURN usuario {.*, criadoEm: toString(usuario.criadoEm)} AS user"
      ].join("\n"),
      {
        id: userId,
        nome: userBody.nome,
        username: userBody.username,
        email: userBody.email,
        cidade: userBody.cidade,
        criadoEm: userBody.criadoEm || new Date().toISOString()
      }
    );
    sendJson(response, 200, { ok: true, id: userId });
    return;
  }

  if (pathname === "/api/posts" && request.method === "POST") {
    var postBody = await readBody(request);
    var postId = postBody.id || "p" + Date.now();
    await neo4jConnection.write(
      [
        "MATCH (autor:Usuario {id: $authorId})",
        "MERGE (post:Post {id: $id})",
        "SET post.texto = $texto, post.tags = $tags, post.imagemUrl = $imagemUrl, post.criadoEm = datetime($criadoEm)",
        "MERGE (autor)-[:PUBLICOU]->(post)",
        "RETURN post.id AS id"
      ].join("\n"),
      {
        id: postId,
        authorId: postBody.authorId,
        texto: postBody.texto,
        tags: postBody.tags || [],
        imagemUrl: postBody.imagemUrl || "",
        criadoEm: postBody.criadoEm || new Date().toISOString()
      }
    );
    sendJson(response, 200, { ok: true, id: postId });
    return;
  }

  if (pathname === "/api/comments" && request.method === "POST") {
    var commentBody = await readBody(request);
    var commentId = commentBody.id || "c" + Date.now();
    await neo4jConnection.write(
      [
        "MATCH (autor:Usuario {id: $authorId})",
        "MATCH (post:Post {id: $postId})",
        "MERGE (comentario:Comentario {id: $id})",
        "SET comentario.texto = $texto, comentario.criadoEm = datetime($criadoEm)",
        "MERGE (autor)-[:COMENTOU]->(comentario)",
        "MERGE (comentario)-[:EM_POST]->(post)",
        "RETURN comentario.id AS id"
      ].join("\n"),
      {
        id: commentId,
        authorId: commentBody.authorId,
        postId: commentBody.postId,
        texto: commentBody.texto,
        criadoEm: commentBody.criadoEm || new Date().toISOString()
      }
    );
    sendJson(response, 200, { ok: true, id: commentId });
    return;
  }

  if (pathname === "/api/likes/toggle" && request.method === "POST") {
    var likeBody = await readBody(request);
    var likeRows = await neo4jConnection.write(
      [
        "MATCH (usuario:Usuario {id: $userId})",
        "MATCH (alvo {id: $targetId})",
        "WHERE alvo:Post OR alvo:Comentario",
        "OPTIONAL MATCH (usuario)-[existente:CURTIU]->(alvo)",
        "WITH usuario, alvo, existente",
        "FOREACH (_ IN CASE WHEN existente IS NULL THEN [1] ELSE [] END | CREATE (usuario)-[:CURTIU {em: datetime()}]->(alvo))",
        "FOREACH (_ IN CASE WHEN existente IS NULL THEN [] ELSE [1] END | DELETE existente)",
        "WITH usuario, alvo",
        "OPTIONAL MATCH (usuario)-[depois:CURTIU]->(alvo)",
        "RETURN count(depois) > 0 AS active"
      ].join("\n"),
      likeBody
    );
    sendJson(response, 200, { ok: true, active: Boolean(likeRows[0] && likeRows[0].active) });
    return;
  }

  if (pathname === "/api/follows/toggle" && request.method === "POST") {
    var followBody = await readBody(request);
    var followRows = await neo4jConnection.write(
      [
        "MATCH (origem:Usuario {id: $from})",
        "MATCH (destino:Usuario {id: $to})",
        "WHERE origem.id <> destino.id",
        "OPTIONAL MATCH (origem)-[existente:SEGUE]->(destino)",
        "WITH origem, destino, existente",
        "FOREACH (_ IN CASE WHEN existente IS NULL THEN [1] ELSE [] END | CREATE (origem)-[:SEGUE {desde: date()}]->(destino))",
        "FOREACH (_ IN CASE WHEN existente IS NULL THEN [] ELSE [1] END | DELETE existente)",
        "WITH origem, destino",
        "OPTIONAL MATCH (origem)-[depois:SEGUE]->(destino)",
        "RETURN count(depois) > 0 AS active"
      ].join("\n"),
      followBody
    );
    sendJson(response, 200, { ok: true, active: Boolean(followRows[0] && followRows[0].active) });
    return;
  }

  sendJson(response, 404, { ok: false, message: "Endpoint nao encontrado." });
}

var server = http.createServer(function (request, response) {
  var parsed = url.parse(request.url);
  if (parsed.pathname.startsWith("/api/")) {
    handleApi(request, response, parsed.pathname).catch(function (error) {
      sendJson(response, 500, { ok: false, message: error.message });
    });
    return;
  }

  serveStatic(request, response, decodeURIComponent(parsed.pathname));
});

server.on("error", function (error) {
  if (error.code === "EADDRINUSE" && PORT < MAX_PORT) {
    PORT += 1;
    server.listen(PORT);
    return;
  }
  throw error;
});

server.on("listening", function () {
  console.log("Nexo rodando em http://localhost:" + PORT);
  console.log("Aura: " + neo4jConnection.getConfig().uri);
});

server.listen(PORT);

process.on("SIGINT", async function () {
  await neo4jConnection.closeDriver();
  process.exit(0);
});
