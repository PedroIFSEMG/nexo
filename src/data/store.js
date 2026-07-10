// Estado global simples da aplicacao.
// Mantemos tudo em um objeto para que os modulos compartilhem a mesma referencia.
export const state = {
  identityConfirmed: false,
  currentUserId: "u01",
  pendingUserId: "u01",
  openDropdown: null,
  recentAction: "",
  view: "feed",
  feedMode: "cronologico",
  selectedPostId: "p01",
  profileUserId: "u01",
  profileConnectionView: "followers",
  queryUserId: "u01",
  queryPostId: "p01",
  querySearchTerm: "",
  dataSource: "local",
  neo4jStatus: "Modo local"
};

export const viewTitles = {
  feed: "Feed",
  perfil: "Perfil",
  usuarios: "Pessoas",
  consultas: "Descobrir",
  modelagem: "Rede"
};

export const demoPostImages = [
  "assets/post-graph.svg",
  "assets/post-cypher.svg",
  "assets/post-network.svg",
  "assets/post-ai.svg",
  "assets/post-data.svg",
  "assets/post-dashboard.svg"
];

export const db = {
  users: [
    { id: "u01", nome: "Ana Silva", username: "ana.silva", email: "ana@rede.local", cidade: "Sao Paulo", criadoEm: "2026-06-01T09:00:00", color: "#0f766e" },
    { id: "u02", nome: "Bruno Costa", username: "bruno.costa", email: "bruno@rede.local", cidade: "Rio de Janeiro", criadoEm: "2026-06-01T10:15:00", color: "#c2410c" },
    { id: "u03", nome: "Carla Mendes", username: "carla.mendes", email: "carla@rede.local", cidade: "Belo Horizonte", criadoEm: "2026-06-02T08:45:00", color: "#2f855a" },
    { id: "u04", nome: "Diego Rocha", username: "diego.rocha", email: "diego@rede.local", cidade: "Curitiba", criadoEm: "2026-06-02T11:20:00", color: "#805ad5" },
    { id: "u05", nome: "Elisa Lima", username: "elisa.lima", email: "elisa@rede.local", cidade: "Recife", criadoEm: "2026-06-03T09:30:00", color: "#b7791f" },
    { id: "u06", nome: "Fabio Alves", username: "fabio.alves", email: "fabio@rede.local", cidade: "Fortaleza", criadoEm: "2026-06-03T14:10:00", color: "#2b6cb0" },
    { id: "u07", nome: "Gabriela Torres", username: "gabriela.torres", email: "gabriela@rede.local", cidade: "Salvador", criadoEm: "2026-06-04T08:05:00", color: "#be123c" },
    { id: "u08", nome: "Hugo Martins", username: "hugo.martins", email: "hugo@rede.local", cidade: "Porto Alegre", criadoEm: "2026-06-04T13:25:00", color: "#047857" },
    { id: "u09", nome: "Isabela Nunes", username: "isabela.nunes", email: "isabela@rede.local", cidade: "Manaus", criadoEm: "2026-06-05T10:40:00", color: "#7c3aed" },
    { id: "u10", nome: "Joao Pereira", username: "joao.pereira", email: "joao@rede.local", cidade: "Goiania", criadoEm: "2026-06-05T16:00:00", color: "#9f1239" }
  ],

  follows: [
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
  ].map(([from, to]) => ({ from, to, desde: "2026-06-06" })),

  posts: [
    { id: "p01", authorId: "u01", texto: "Hoje o feed esta cheio de ideias boas sobre tecnologia, design e conexoes.", tags: ["tech", "design", "nexo"], criadoEm: "2026-06-10T08:30:00" },
    { id: "p02", authorId: "u01", texto: "Testando um novo jeito de descobrir conversas relevantes sem perder o contexto.", tags: ["produto", "social"], criadoEm: "2026-06-11T19:10:00" },
    { id: "p03", authorId: "u02", texto: "Publiquei uma sequencia sobre comunidades digitais e curadoria inteligente.", tags: ["comunidade", "curadoria"], criadoEm: "2026-06-12T09:20:00" },
    { id: "p04", authorId: "u02", texto: "A melhor parte de uma rede social e quando uma conversa puxa outra naturalmente.", tags: ["conversas", "rede"], criadoEm: "2026-06-13T15:45:00" },
    { id: "p05", authorId: "u03", texto: "Meu feed hoje parece um mapa vivo de pessoas criando coisas interessantes.", tags: ["feed", "criadores"], criadoEm: "2026-06-14T11:00:00" },
    { id: "p06", authorId: "u03", texto: "Quando as interacoes sao bem desenhadas, a tecnologia fica quase invisivel.", tags: ["ux", "interacao"], criadoEm: "2026-06-14T17:35:00" },
    { id: "p07", authorId: "u04", texto: "Pequenos detalhes de interface mudam completamente a sensacao de uma comunidade.", tags: ["interface", "detalhes"], criadoEm: "2026-06-15T08:50:00" },
    { id: "p08", authorId: "u04", texto: "Conexoes fazem mais sentido quando mostram quem participa da conversa.", tags: ["conexoes", "perfil"], criadoEm: "2026-06-15T20:15:00" },
    { id: "p09", authorId: "u05", texto: "Organizei minhas publicacoes favoritas em uma colecao visual para revisitar depois.", tags: ["colecao", "midia"], criadoEm: "2026-06-16T10:05:00" },
    { id: "p10", authorId: "u05", texto: "Uma interface boa precisa ser rapida, clara e com personalidade.", tags: ["produto", "ui"], criadoEm: "2026-06-16T18:30:00" },
    { id: "p11", authorId: "u06", texto: "Comentarios bons transformam posts simples em conversas que valem voltar.", tags: ["comentarios", "dialogo"], criadoEm: "2026-06-17T09:55:00" },
    { id: "p12", authorId: "u06", texto: "Seguir pessoas certas deixa o feed com cara de comunidade, nao de mural aleatorio.", tags: ["feed", "seguindo"], criadoEm: "2026-06-17T21:05:00" },
    { id: "p13", authorId: "u07", texto: "Hoje compartilhei um painel visual com sinais de crescimento da comunidade.", tags: ["insights", "crescimento"], criadoEm: "2026-06-18T08:40:00" },
    { id: "p14", authorId: "u07", texto: "A confianca nasce quando a plataforma mostra contexto e origem das interacoes.", tags: ["confiança", "contexto"], criadoEm: "2026-06-18T19:25:00" },
    { id: "p15", authorId: "u08", texto: "O perfil precisa contar uma historia antes mesmo da pessoa abrir um post.", tags: ["perfil", "identidade"], criadoEm: "2026-06-19T12:00:00" },
    { id: "p16", authorId: "u08", texto: "Estou comparando feeds por recentes e por engajamento. Os dois contam historias diferentes.", tags: ["feed", "engajamento"], criadoEm: "2026-06-19T22:10:00" },
    { id: "p17", authorId: "u09", texto: "Curtidas dizem pouco sozinhas, mas junto dos comentarios mostram pulso social.", tags: ["curtidas", "sinais"], criadoEm: "2026-06-20T09:15:00" },
    { id: "p18", authorId: "u09", texto: "A nova grade de perfil deixou as publicacoes bem mais faceis de explorar.", tags: ["perfil", "grid"], criadoEm: "2026-06-20T16:45:00" },
    { id: "p19", authorId: "u10", texto: "Redes modernas precisam parecer vivas sem sacrificar clareza.", tags: ["rede", "clareza"], criadoEm: "2026-06-21T10:30:00" },
    { id: "p20", authorId: "u10", texto: "Fechando o dia com uma curadoria de ideias, pessoas e conversas boas.", tags: ["curadoria", "nexo"], criadoEm: "2026-06-21T18:20:00" }
  ],

  comments: [
    { id: "c01", authorId: "u02", postId: "p01", texto: "Esse exemplo ficou claro.", criadoEm: "2026-06-10T09:05:00" },
    { id: "c02", authorId: "u03", postId: "p01", texto: "Boa conexao com a conversa de hoje.", criadoEm: "2026-06-10T09:20:00" },
    { id: "c03", authorId: "u04", postId: "p02", texto: "Essa ideia combina muito com comunidade.", criadoEm: "2026-06-11T20:00:00" },
    { id: "c04", authorId: "u05", postId: "p03", texto: "A consulta por usuario sera util na apresentacao.", criadoEm: "2026-06-12T10:10:00" },
    { id: "c05", authorId: "u06", postId: "p04", texto: "Curtida como relacionamento evita tabela intermediaria.", criadoEm: "2026-06-13T16:05:00" },
    { id: "c06", authorId: "u07", postId: "p05", texto: "O feed por seguidores e o ponto principal.", criadoEm: "2026-06-14T12:00:00" },
    { id: "c07", authorId: "u08", postId: "p06", texto: "Volume e velocidade aparecem muito nesse tema.", criadoEm: "2026-06-14T18:00:00" },
    { id: "c08", authorId: "u09", postId: "p07", texto: "Indice em username ajuda bastante.", criadoEm: "2026-06-15T09:10:00" },
    { id: "c09", authorId: "u10", postId: "p08", texto: "Tambem achei o grafo mais natural.", criadoEm: "2026-06-15T20:45:00" },
    { id: "c10", authorId: "u01", postId: "p09", texto: "Essa colecao ficou muito boa.", criadoEm: "2026-06-16T10:30:00" },
    { id: "c11", authorId: "u02", postId: "p10", texto: "MATCH fica intuitivo depois dos primeiros testes.", criadoEm: "2026-06-16T19:00:00" },
    { id: "c12", authorId: "u03", postId: "p11", texto: "Separar comentario tambem facilita contar curtidas.", criadoEm: "2026-06-17T10:20:00" },
    { id: "c13", authorId: "u04", postId: "p12", texto: "A consulta do feed ficou direta.", criadoEm: "2026-06-17T21:40:00" },
    { id: "c14", authorId: "u05", postId: "p13", texto: "Os 5Vs fecham bem a justificativa.", criadoEm: "2026-06-18T09:05:00" },
    { id: "c15", authorId: "u06", postId: "p14", texto: "Constraints ajudam na veracidade dos dados.", criadoEm: "2026-06-18T20:00:00" },
    { id: "c16", authorId: "u07", postId: "p15", texto: "Esse caminho no grafo e bem facil de explicar.", criadoEm: "2026-06-19T12:35:00" },
    { id: "c17", authorId: "u08", postId: "p16", texto: "Engajamento deixa o feed mais interessante.", criadoEm: "2026-06-19T22:45:00" },
    { id: "c18", authorId: "u09", postId: "p17", texto: "Boa observacao sobre propriedade em relacionamento.", criadoEm: "2026-06-20T09:50:00" },
    { id: "c19", authorId: "u10", postId: "p18", texto: "Agora ficou bem mais facil navegar.", criadoEm: "2026-06-20T17:05:00" },
    { id: "c20", authorId: "u01", postId: "p20", texto: "A validacao ajuda a mostrar que a base esta completa.", criadoEm: "2026-06-21T19:00:00" }
  ],

  likes: [
    ["u02", "p01"], ["u03", "p01"], ["u04", "p01"], ["u01", "p03"], ["u05", "p03"],
    ["u06", "p04"], ["u07", "p05"], ["u08", "p05"], ["u09", "p06"], ["u10", "p08"],
    ["u01", "p09"], ["u02", "p10"], ["u03", "p11"], ["u04", "p12"], ["u05", "p13"],
    ["u06", "p14"], ["u07", "p15"], ["u08", "p16"], ["u09", "p19"], ["u10", "p20"],
    ["u01", "c01"], ["u04", "c02"], ["u07", "c06"], ["u10", "c14"], ["u02", "c20"]
  ].map(([userId, targetId], index) => ({
    userId,
    targetId,
    criadoEm: new Date(Date.UTC(2026, 5, 10, 9, index)).toISOString()
  }))
};

const demoPostCopy = Object.fromEntries(db.posts.map((post) => [post.id, { texto: post.texto, tags: post.tags }]));
const demoCommentCopy = Object.fromEntries(db.comments.map((comment) => [comment.id, { texto: comment.texto }]));

export function applyRemoteData(data) {
  db.users = data.users || db.users;
  db.posts = (data.posts || db.posts).map((post) => (
    demoPostCopy[post.id] ? { ...post, texto: demoPostCopy[post.id].texto, tags: demoPostCopy[post.id].tags } : post
  ));
  db.comments = (data.comments || db.comments).map((comment) => (
    demoCommentCopy[comment.id] ? { ...comment, texto: demoCommentCopy[comment.id].texto } : comment
  ));
  db.likes = data.likes || db.likes;
  db.follows = data.follows || db.follows;
  ensureSelectedIdsExist();
}

export function ensureSelectedIdsExist() {
  const firstUser = db.users[0];
  const firstPost = db.posts[0];

  if (firstUser && !db.users.some((user) => user.id === state.currentUserId)) state.currentUserId = firstUser.id;
  if (firstUser && !db.users.some((user) => user.id === state.pendingUserId)) state.pendingUserId = state.currentUserId;
  if (firstUser && !db.users.some((user) => user.id === state.profileUserId)) state.profileUserId = state.currentUserId;
  if (firstUser && !db.users.some((user) => user.id === state.queryUserId)) state.queryUserId = state.currentUserId;
  if (firstPost && !db.posts.some((post) => post.id === state.selectedPostId)) state.selectedPostId = firstPost.id;
  if (firstPost && !db.posts.some((post) => post.id === state.queryPostId)) state.queryPostId = firstPost.id;
}
