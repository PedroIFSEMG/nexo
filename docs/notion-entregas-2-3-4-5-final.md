# Nexo — Projeto completo de Rede Social com Neo4j

> Documento organizado para Notion, seguindo a lógica de tutorial: objetivo, implementação, comandos, evidências e análise.

## Visão geral

**Tema:** Rede social simplificada  
**Banco:** Neo4j Aura  
**Modelo:** Grafo NoSQL  
**Backend:** Node.js + `neo4j-driver`  
**Frontend:** HTML, CSS e JavaScript  
**Marca:** Nexo, usando `assets/logonexo.png`

O sistema implementa usuários, postagens, curtidas, comentários e feed. A interface usa login, carrega dados do Neo4j Aura quando executada via `npm start` e mantém fallback local para demonstração.

## Como executar

```powershell
npm i neo4j-driver
npm run check:aura
npm run seed:aura
npm start
```

URL local validada:

```text
http://localhost:3120
```

Credencial demo:

```text
usuario: ana.silva
senha: nexo123
```

## Configuração do Aura

```env
NEO4J_URI=neo4j+s://5933edbc.databases.neo4j.io
NEO4J_USERNAME=5933edbc
NEO4J_PASSWORD=<senha-real>
NEO4J_DATABASE=5933edbc
AURA_INSTANCEID=5933edbc
AURA_INSTANCENAME=redesocial
```

## Evidência de conexão

`npm run check:aura` retornou:

```text
Connection established
database: 5933edbc
```

Após `npm run seed:aura`, a API confirmou:

```text
10 usuarios
20 posts
20 comentarios
25 curtidas
33 relacoes SEGUE
```

---

# Etapa 2 — Modelagem do sistema

## Entrega 2 — Modelagem da Rede Social

### Estrutura dos dados

A modelagem usa nós para entidades principais e relacionamentos para representar interações sociais.

```text
(:Usuario)-[:SEGUE]->(:Usuario)
(:Usuario)-[:PUBLICOU]->(:Post)
(:Usuario)-[:COMENTOU]->(:Comentario)
(:Comentario)-[:EM_POST]->(:Post)
(:Usuario)-[:CURTIU]->(:Post)
(:Usuario)-[:CURTIU]->(:Comentario)
```

### Usuários

Representados como nós `Usuario`.

Propriedades:

- `id`
- `nome`
- `username`
- `email`
- `cidade`
- `criadoEm`

Justificativa: o usuário é o centro das conexões sociais. Ele publica, comenta, curte e segue outros usuários.

### Posts

Representados como nós `Post`.

Propriedades:

- `id`
- `texto`
- `tags`
- `criadoEm`

Relacionamento principal:

```cypher
(:Usuario)-[:PUBLICOU]->(:Post)
```

Justificativa: posts precisam ser consultados por autor, data, tags, curtidas e comentários.

### Comentários

Representados como nós `Comentario`.

Propriedades:

- `id`
- `texto`
- `criadoEm`

Relacionamentos:

```cypher
(:Usuario)-[:COMENTOU]->(:Comentario)
(:Comentario)-[:EM_POST]->(:Post)
```

Justificativa: comentário é conteúdo próprio, com autor, data e possibilidade de curtida.

### Curtidas

Representadas como relacionamento `CURTIU`.

```cypher
(:Usuario)-[:CURTIU {em: datetime()}]->(:Post)
(:Usuario)-[:CURTIU {em: datetime()}]->(:Comentario)
```

Justificativa: curtida é uma interação entre usuário e conteúdo. Como relacionamento, facilita contagem e consulta de engajamento.

### Constraints e índices

Arquivo: `cypher/01_schema.cypher`

Foram criadas restrições de unicidade:

- `Usuario.id`
- `Usuario.username`
- `Usuario.email`
- `Post.id`
- `Comentario.id`

Índices:

- `Post.criadoEm`
- `Comentario.criadoEm`

### Justificativa geral

Neo4j foi escolhido porque redes sociais são naturalmente grafos. O valor principal está nas conexões: quem segue quem, quem publicou, quem comentou e quem curtiu. Em vez de várias junções relacionais, o grafo percorre relações diretamente.

---

# Etapa 3 — Implementação inicial

## Entrega 3 — Base funcional

### Inserção de dados

Arquivo principal:

- `cypher/02_seed.cypher`

O script cria:

- 10 usuários
- 20 posts
- 20 comentários
- 25 curtidas
- 33 relações `SEGUE`

### Estrutura funcionando

A base foi criada no Aura com:

```powershell
npm run seed:aura
```

Esse script executa:

1. `cypher/01_schema.cypher`
2. `cypher/02_seed.cypher`
3. `cypher/05_validacao.cypher`

### Validação

Arquivo:

- `cypher/05_validacao.cypher`

Valida contagens e existência dos principais relacionamentos.

### Integração com aplicação

Arquivos:

- `server.js`
- `neo4j-connection.js`
- `app.js`

O backend Node conecta ao Aura usando `neo4j-driver`. O frontend consome os dados pelo endpoint:

```text
GET /api/social-data
```

---

# Etapa 4 — Consultas e operações

## Entrega 4 — Funcionalidades

### Listar posts de um usuário

Arquivo:

- `cypher/03_consultas.cypher`

Consulta:

```cypher
MATCH (usuario:Usuario {username: "ana.silva"})-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH usuario, post, count(curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
RETURN usuario.nome, usuario.username, post.id, post.texto, post.tags, post.criadoEm,
       totalCurtidas, count(comentario) AS totalComentarios
ORDER BY post.criadoEm DESC;
```

### Listar comentários

Consulta:

```cypher
MATCH (post:Post {id: "p01"})
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
OPTIONAL MATCH (autor:Usuario)-[:COMENTOU]->(comentario)
RETURN post.id, comentario.id, autor.nome, autor.username, comentario.texto, comentario.criadoEm
ORDER BY comentario.criadoEm ASC;
```

### Simular feed

Feed cronológico:

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
RETURN autor.nome, autor.username, post.id, post.texto, post.criadoEm
ORDER BY post.criadoEm DESC
LIMIT 10;
```

Feed por engajamento:

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH leitor, autor, post, count(DISTINCT curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
WITH autor, post, totalCurtidas, count(DISTINCT comentario) AS totalComentarios
RETURN autor.nome, post.id, post.texto, totalCurtidas, totalComentarios,
       (totalCurtidas * 2 + totalComentarios * 3) AS pontuacaoFeed
ORDER BY pontuacaoFeed DESC, post.criadoEm DESC
LIMIT 10;
```

### Operações implementadas na interface

- Criar usuário.
- Criar postagem.
- Comentar post.
- Curtir post ou comentário.
- Seguir/deixar de seguir.
- Alternar feed recente/engajamento.

Endpoints:

- `POST /api/users`
- `POST /api/posts`
- `POST /api/comments`
- `POST /api/likes/toggle`
- `POST /api/follows/toggle`

---

# Etapa 5 — Distribuição e arquitetura

## Entrega 5 — Visão distribuída

### Como aplicar sharding

Sharding divide os dados em partes menores.

Estratégias possíveis:

- Por hash de `Usuario.id`.
- Por região/cidade.
- Por comunidade social.
- Por volume de atividade.

Exemplo:

```text
Shard A: usuarios u01 a u100000
Shard B: usuarios u100001 a u200000
Shard C: usuarios de uma regiao especifica
```

Cada shard mantém o subgrafo mais acessado localmente:

- usuário;
- posts do usuário;
- comentários;
- curtidas;
- seguidores próximos.

Relacionamentos entre shards usam IDs globais.

### Como aplicar replicação

Replicação mantém cópias dos dados para leitura e tolerância a falhas.

Modelo proposto:

- líder para escritas;
- réplicas para leitura;
- failover automático;
- backups periódicos.

Aplicação:

- posts, comentários e curtidas vão para o líder;
- feed, consultas e listagens podem usar réplicas;
- se uma réplica falhar, outra assume as leituras.

### Como garantir disponibilidade

Medidas:

- Neo4j Aura gerenciado.
- Réplicas em zonas diferentes.
- Health check em `/api/health`.
- Retry no backend.
- Balanceador de carga.
- Backups.
- Separação entre frontend, backend e banco.

### Como garantir escalabilidade

Medidas:

- Escalar múltiplas instâncias Node.js.
- Separar leitura e escrita.
- Usar réplicas de leitura.
- Criar índices.
- Paginar feed.
- Cachear feeds recentes.
- Pré-processar ranking de engajamento quando necessário.

## Relação com os 5Vs

### Volume

A rede social gera grande quantidade de usuários, posts, comentários, curtidas e follows.

### Velocidade

Curtidas, comentários e novos posts precisam aparecer rapidamente no feed.

### Variedade

O sistema possui textos, tags, datas, usuários, posts, comentários e relacionamentos.

### Veracidade

Constraints, índices e `MERGE` ajudam a evitar duplicidade e inconsistência.

### Valor

O grafo permite gerar feed, medir engajamento, identificar comunidades e recomendar conteúdo.

## Pontos fortes do Neo4j

- Excelente para dados altamente conectados.
- Cypher é expressivo para consultas de rede.
- Relacionamentos podem ter propriedades.
- Modelagem visual fica clara.
- Aura reduz trabalho operacional.
- Bom para feed social e recomendação.

## Limitações

- Sharding em grafos é complexo.
- Consultas profundas podem ser caras.
- Exige planejamento de índices.
- Pode ter custo maior em nuvem.
- Alto volume pode exigir cache e pré-processamento.
- Cypher exige curva de aprendizado.

---

# Etapa final — Apresentação completa

## Entrega Final — Projeto completo

### 1. Ferramenta

Neo4j Aura com `neo4j-driver` em backend Node.js. A aplicação não expõe senha no navegador.

### 2. Modelagem

Modelo de grafo com nós `Usuario`, `Post` e `Comentario`, e relacionamentos `SEGUE`, `PUBLICOU`, `COMENTOU`, `EM_POST` e `CURTIU`.

### 3. Sistema funcionando

Funcionalidades demonstráveis:

- Login.
- Feed.
- Posts.
- Comentários.
- Curtidas.
- Seguidores.
- Consultas.
- Visualização de modelagem.
- Visão distribuída.

### 4. Arquitetura distribuída

O documento apresenta sharding, replicação, disponibilidade, escalabilidade e relação com os 5Vs.

### 5. Análise crítica

Neo4j é forte para redes sociais porque o dado principal é a conexão. O projeto mostra que NoSQL também exige estrutura, validação e decisões de arquitetura. Para produção real, seriam adicionados cache, paginação avançada, observabilidade, autenticação real e estratégia formal de particionamento.

## Roteiro de apresentação: 25 a 30 minutos

1. Contexto do projeto e ferramenta.
2. Explicação do modelo de grafo.
3. Demonstração do login.
4. Demonstração do feed.
5. Curtir, comentar e seguir.
6. Consultas da Etapa 4.
7. Aba Modelagem.
8. Etapa 5: sharding, replicação e escalabilidade.
9. 5Vs.
10. Pontos fortes e limitações.
11. Conclusão.

## Arquivos relacionados

### Interface

- `index.html`
- `styles.css`
- `app.js`
- `assets/logonexo.png`

### Backend

- `server.js`
- `neo4j-connection.js`
- `package.json`
- `.env.example`

### Scripts

- `scripts/check-aura.js`
- `scripts/seed-aura.js`

### Cypher

- `cypher/01_schema.cypher`
- `cypher/02_seed.cypher`
- `cypher/03_consultas.cypher`
- `cypher/04_operacoes.cypher`
- `cypher/05_validacao.cypher`

### Documentação

- `README.md`
- `docs/modelagem.md`
- `docs/identidade-visual.md`
- `docs/entrega-final-notion.md`
- `docs/notion-entregas-2-3-4-5-final.md`

## Conclusão

A Nexo entrega um sistema funcional de rede social em grafo com Neo4j Aura, interface web moderna, dados iniciais, consultas, operações e análise de arquitetura distribuída. O projeto atende às entregas 2, 3, 4, 5 e à entrega final.
