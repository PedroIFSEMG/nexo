// Limpa a base para permitir recarregar a entrega varias vezes.
MATCH (n)
DETACH DELETE n;

// Usuarios
UNWIND [
  {id: "u01", nome: "Ana Silva", username: "ana.silva", email: "ana@rede.local", cidade: "Sao Paulo", criadoEm: "2026-06-01T09:00:00"},
  {id: "u02", nome: "Bruno Costa", username: "bruno.costa", email: "bruno@rede.local", cidade: "Rio de Janeiro", criadoEm: "2026-06-01T10:15:00"},
  {id: "u03", nome: "Carla Mendes", username: "carla.mendes", email: "carla@rede.local", cidade: "Belo Horizonte", criadoEm: "2026-06-02T08:45:00"},
  {id: "u04", nome: "Diego Rocha", username: "diego.rocha", email: "diego@rede.local", cidade: "Curitiba", criadoEm: "2026-06-02T11:20:00"},
  {id: "u05", nome: "Elisa Lima", username: "elisa.lima", email: "elisa@rede.local", cidade: "Recife", criadoEm: "2026-06-03T09:30:00"},
  {id: "u06", nome: "Fabio Alves", username: "fabio.alves", email: "fabio@rede.local", cidade: "Fortaleza", criadoEm: "2026-06-03T14:10:00"},
  {id: "u07", nome: "Gabriela Torres", username: "gabriela.torres", email: "gabriela@rede.local", cidade: "Salvador", criadoEm: "2026-06-04T08:05:00"},
  {id: "u08", nome: "Hugo Martins", username: "hugo.martins", email: "hugo@rede.local", cidade: "Porto Alegre", criadoEm: "2026-06-04T13:25:00"},
  {id: "u09", nome: "Isabela Nunes", username: "isabela.nunes", email: "isabela@rede.local", cidade: "Manaus", criadoEm: "2026-06-05T10:40:00"},
  {id: "u10", nome: "Joao Pereira", username: "joao.pereira", email: "joao@rede.local", cidade: "Goiania", criadoEm: "2026-06-05T16:00:00"}
] AS row
CREATE (:Usuario {
  id: row.id,
  nome: row.nome,
  username: row.username,
  email: row.email,
  cidade: row.cidade,
  criadoEm: datetime(row.criadoEm)
});

// Relacoes sociais
UNWIND [
  ["u01", "u02"], ["u01", "u03"], ["u01", "u04"], ["u01", "u07"],
  ["u02", "u01"], ["u02", "u03"], ["u02", "u05"], ["u02", "u08"],
  ["u03", "u01"], ["u03", "u04"], ["u03", "u06"], ["u03", "u09"],
  ["u04", "u02"], ["u04", "u05"], ["u04", "u10"],
  ["u05", "u01"], ["u05", "u06"], ["u05", "u07"],
  ["u06", "u02"], ["u06", "u08"], ["u06", "u09"],
  ["u07", "u03"], ["u07", "u05"], ["u07", "u10"],
  ["u08", "u01"], ["u08", "u04"], ["u08", "u09"],
  ["u09", "u02"], ["u09", "u06"], ["u09", "u10"],
  ["u10", "u01"], ["u10", "u07"], ["u10", "u08"]
] AS par
MATCH (origem:Usuario {id: par[0]})
MATCH (destino:Usuario {id: par[1]})
CREATE (origem)-[:SEGUE {desde: date("2026-06-06")}]->(destino);

// Posts
UNWIND [
  {id: "p01", autorId: "u01", texto: "Estudando grafos com Neo4j para a atividade de BDD.", tags: ["neo4j", "nosql", "bdd"], criadoEm: "2026-06-10T08:30:00"},
  {id: "p02", autorId: "u01", texto: "Montei o primeiro rascunho da modelagem da rede social.", tags: ["modelagem", "grafos"], criadoEm: "2026-06-11T19:10:00"},
  {id: "p03", autorId: "u02", texto: "Hoje testei consultas para listar posts por usuario.", tags: ["cypher", "consultas"], criadoEm: "2026-06-12T09:20:00"},
  {id: "p04", autorId: "u02", texto: "Curtidas como relacionamento deixam a contagem bem simples.", tags: ["curtidas", "neo4j"], criadoEm: "2026-06-13T15:45:00"},
  {id: "p05", autorId: "u03", texto: "O feed pode ser gerado a partir dos usuarios que seguimos.", tags: ["feed", "rede-social"], criadoEm: "2026-06-14T11:00:00"},
  {id: "p06", autorId: "u03", texto: "Big Data tambem aparece em interacoes pequenas quando elas crescem em escala.", tags: ["bigdata", "5vs"], criadoEm: "2026-06-14T17:35:00"},
  {id: "p07", autorId: "u04", texto: "Indices em username ajudam na busca do perfil.", tags: ["indice", "performance"], criadoEm: "2026-06-15T08:50:00"},
  {id: "p08", autorId: "u04", texto: "A estrutura de nos e relacionamentos ficou mais clara que tabelas para esse caso.", tags: ["nosql", "grafos"], criadoEm: "2026-06-15T20:15:00"},
  {id: "p09", autorId: "u05", texto: "Inserindo a base inicial com usuarios, posts e comentarios.", tags: ["seed", "dados"], criadoEm: "2026-06-16T10:05:00"},
  {id: "p10", autorId: "u05", texto: "O comando MATCH facilita navegar pelo grafo.", tags: ["cypher", "match"], criadoEm: "2026-06-16T18:30:00"},
  {id: "p11", autorId: "u06", texto: "Comentarios sao conteudos separados para guardar autor e horario.", tags: ["comentarios", "modelagem"], criadoEm: "2026-06-17T09:55:00"},
  {id: "p12", autorId: "u06", texto: "A simulacao de feed usa as relacoes SEGUE e PUBLICOU.", tags: ["feed", "relacionamentos"], criadoEm: "2026-06-17T21:05:00"},
  {id: "p13", autorId: "u07", texto: "Os 5Vs ajudam a justificar por que redes sociais geram muitos dados.", tags: ["5vs", "bigdata"], criadoEm: "2026-06-18T08:40:00"},
  {id: "p14", autorId: "u07", texto: "Veracidade entra quando usamos restricoes para evitar dados duplicados.", tags: ["veracidade", "constraints"], criadoEm: "2026-06-18T19:25:00"},
  {id: "p15", autorId: "u08", texto: "Um banco de grafos deixa o caminho usuario -> post -> comentario direto.", tags: ["grafos", "consultas"], criadoEm: "2026-06-19T12:00:00"},
  {id: "p16", autorId: "u08", texto: "Vou comparar o feed por data com o feed por engajamento.", tags: ["feed", "engajamento"], criadoEm: "2026-06-19T22:10:00"},
  {id: "p17", autorId: "u09", texto: "Relacionamentos podem ter propriedades, como a data da curtida.", tags: ["relacionamentos", "curtidas"], criadoEm: "2026-06-20T09:15:00"},
  {id: "p18", autorId: "u09", texto: "A base ja esta pronta para executar as consultas da etapa 4.", tags: ["entrega4", "consultas"], criadoEm: "2026-06-20T16:45:00"},
  {id: "p19", autorId: "u10", texto: "NoSQL permite evoluir a estrutura sem depender de um esquema tabular rigido.", tags: ["nosql", "estrutura"], criadoEm: "2026-06-21T10:30:00"},
  {id: "p20", autorId: "u10", texto: "Fechando a entrega com scripts de validacao.", tags: ["validacao", "neo4j"], criadoEm: "2026-06-21T18:20:00"}
] AS row
MATCH (autor:Usuario {id: row.autorId})
CREATE (post:Post {
  id: row.id,
  texto: row.texto,
  tags: row.tags,
  criadoEm: datetime(row.criadoEm)
})
CREATE (autor)-[:PUBLICOU]->(post);

// Comentarios
UNWIND [
  {id: "c01", autorId: "u02", postId: "p01", texto: "Esse exemplo ficou claro.", criadoEm: "2026-06-10T09:05:00"},
  {id: "c02", autorId: "u03", postId: "p01", texto: "Boa conexao com NoSQL.", criadoEm: "2026-06-10T09:20:00"},
  {id: "c03", autorId: "u04", postId: "p02", texto: "A modelagem em grafo combina com rede social.", criadoEm: "2026-06-11T20:00:00"},
  {id: "c04", autorId: "u05", postId: "p03", texto: "A consulta por usuario sera util na apresentacao.", criadoEm: "2026-06-12T10:10:00"},
  {id: "c05", autorId: "u06", postId: "p04", texto: "Curtida como relacionamento evita tabela intermediaria.", criadoEm: "2026-06-13T16:05:00"},
  {id: "c06", autorId: "u07", postId: "p05", texto: "O feed por seguidores e o ponto principal.", criadoEm: "2026-06-14T12:00:00"},
  {id: "c07", autorId: "u08", postId: "p06", texto: "Volume e velocidade aparecem muito nesse tema.", criadoEm: "2026-06-14T18:00:00"},
  {id: "c08", autorId: "u09", postId: "p07", texto: "Indice em username ajuda bastante.", criadoEm: "2026-06-15T09:10:00"},
  {id: "c09", autorId: "u10", postId: "p08", texto: "Tambem achei o grafo mais natural.", criadoEm: "2026-06-15T20:45:00"},
  {id: "c10", autorId: "u01", postId: "p09", texto: "Base inicial atende a etapa 3.", criadoEm: "2026-06-16T10:30:00"},
  {id: "c11", autorId: "u02", postId: "p10", texto: "MATCH fica intuitivo depois dos primeiros testes.", criadoEm: "2026-06-16T19:00:00"},
  {id: "c12", autorId: "u03", postId: "p11", texto: "Separar comentario tambem facilita contar curtidas.", criadoEm: "2026-06-17T10:20:00"},
  {id: "c13", autorId: "u04", postId: "p12", texto: "A consulta do feed ficou direta.", criadoEm: "2026-06-17T21:40:00"},
  {id: "c14", autorId: "u05", postId: "p13", texto: "Os 5Vs fecham bem a justificativa.", criadoEm: "2026-06-18T09:05:00"},
  {id: "c15", autorId: "u06", postId: "p14", texto: "Constraints ajudam na veracidade dos dados.", criadoEm: "2026-06-18T20:00:00"},
  {id: "c16", autorId: "u07", postId: "p15", texto: "Esse caminho no grafo e bem facil de explicar.", criadoEm: "2026-06-19T12:35:00"},
  {id: "c17", autorId: "u08", postId: "p16", texto: "Engajamento deixa o feed mais interessante.", criadoEm: "2026-06-19T22:45:00"},
  {id: "c18", autorId: "u09", postId: "p17", texto: "Boa observacao sobre propriedade em relacionamento.", criadoEm: "2026-06-20T09:50:00"},
  {id: "c19", autorId: "u10", postId: "p18", texto: "Agora e so rodar as consultas.", criadoEm: "2026-06-20T17:05:00"},
  {id: "c20", autorId: "u01", postId: "p20", texto: "A validacao ajuda a mostrar que a base esta completa.", criadoEm: "2026-06-21T19:00:00"}
] AS row
MATCH (autor:Usuario {id: row.autorId})
MATCH (post:Post {id: row.postId})
CREATE (comentario:Comentario {
  id: row.id,
  texto: row.texto,
  criadoEm: datetime(row.criadoEm)
})
CREATE (autor)-[:COMENTOU]->(comentario)
CREATE (comentario)-[:EM_POST]->(post);

// Curtidas em posts e comentarios
UNWIND [
  {usuarioId: "u02", alvoId: "p01", em: "2026-06-10T09:01:00"},
  {usuarioId: "u03", alvoId: "p01", em: "2026-06-10T09:02:00"},
  {usuarioId: "u04", alvoId: "p01", em: "2026-06-10T09:03:00"},
  {usuarioId: "u01", alvoId: "p03", em: "2026-06-12T09:45:00"},
  {usuarioId: "u05", alvoId: "p03", em: "2026-06-12T10:00:00"},
  {usuarioId: "u06", alvoId: "p04", em: "2026-06-13T16:00:00"},
  {usuarioId: "u07", alvoId: "p05", em: "2026-06-14T11:30:00"},
  {usuarioId: "u08", alvoId: "p05", em: "2026-06-14T11:35:00"},
  {usuarioId: "u09", alvoId: "p06", em: "2026-06-14T18:05:00"},
  {usuarioId: "u10", alvoId: "p08", em: "2026-06-15T21:00:00"},
  {usuarioId: "u01", alvoId: "p09", em: "2026-06-16T10:20:00"},
  {usuarioId: "u02", alvoId: "p10", em: "2026-06-16T19:10:00"},
  {usuarioId: "u03", alvoId: "p11", em: "2026-06-17T10:30:00"},
  {usuarioId: "u04", alvoId: "p12", em: "2026-06-17T21:30:00"},
  {usuarioId: "u05", alvoId: "p13", em: "2026-06-18T09:00:00"},
  {usuarioId: "u06", alvoId: "p14", em: "2026-06-18T20:10:00"},
  {usuarioId: "u07", alvoId: "p15", em: "2026-06-19T12:20:00"},
  {usuarioId: "u08", alvoId: "p16", em: "2026-06-19T22:30:00"},
  {usuarioId: "u09", alvoId: "p19", em: "2026-06-21T11:00:00"},
  {usuarioId: "u10", alvoId: "p20", em: "2026-06-21T18:50:00"},
  {usuarioId: "u01", alvoId: "c01", em: "2026-06-10T09:10:00"},
  {usuarioId: "u04", alvoId: "c02", em: "2026-06-10T09:25:00"},
  {usuarioId: "u07", alvoId: "c06", em: "2026-06-14T12:05:00"},
  {usuarioId: "u10", alvoId: "c14", em: "2026-06-18T09:10:00"},
  {usuarioId: "u02", alvoId: "c20", em: "2026-06-21T19:05:00"}
] AS row
MATCH (usuario:Usuario {id: row.usuarioId})
MATCH (alvo {id: row.alvoId})
WHERE alvo:Post OR alvo:Comentario
CREATE (usuario)-[:CURTIU {em: datetime(row.em)}]->(alvo);

