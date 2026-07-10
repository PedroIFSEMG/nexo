# Entrega Final — Nexo: rede social com Neo4j

## 1. Identificação e objetivo

**Projeto:** Nexo — Rede Social Simplificada  
**Banco de dados:** Neo4j Aura  
**Tipo de banco:** NoSQL orientado a grafos (grafo de propriedades)  
**Tecnologias:** Neo4j Aura, Cypher, Node.js, `neo4j-driver`, HTML, CSS e JavaScript

O objetivo da Nexo é aplicar, em um sistema funcional de rede social, os conceitos de banco de dados NoSQL, modelagem em grafos, consultas, operações de escrita e arquitetura distribuída. A aplicação permite autenticar uma conta de demonstração, criar posts e comentários, curtir conteúdos, seguir usuários, consultar os dados da rede e visualizar o feed.

Este documento é autossuficiente e reúne os detalhes das Etapas 1 a 5, além do roteiro da apresentação final.

## Acesso ao projeto

- **Repositório:** [PedroIFSEMG/nexo](https://github.com/PedroIFSEMG/nexo.git)
- **Aplicação hospedada:** [https://nexo-production-e55d.up.railway.app/](https://nexo-production-e55d.up.railway.app/)

---

# Parte I — Fundamentos da ferramenta

## 2. O que é o Neo4j?

Neo4j é um sistema de banco de dados NoSQL orientado a grafos. Em vez de organizar a informação em tabelas, ele armazena entidades como **nós** e as conexões entre elas como **relacionamentos**. Nós e relacionamentos podem possuir propriedades.

Exemplo na Nexo: Ana é um nó `Usuario`; uma publicação é um nó `Post`; a ação de Ana seguir Bruno é o relacionamento `SEGUE` entre os dois nós.

## 3. Tipo de NoSQL

O Neo4j implementa o modelo de **grafo de propriedades** (*property graph*):

- **Nós** representam entidades: `Usuario`, `Post` e `Comentario`.
- **Relacionamentos** representam conexões: `SEGUE`, `PUBLICOU`, `COMENTOU`, `EM_POST` e `CURTIU`.
- **Rótulos** classificam nós, por exemplo `Usuario`.
- **Propriedades** guardam atributos, como `nome`, `texto`, `tags` e `criadoEm`.
- **Cypher** é a linguagem declarativa utilizada para criar, consultar e alterar o grafo.

Esse modelo é apropriado para uma rede social porque o valor principal está nas conexões: quem segue quem, quem publicou, quem comentou e quem curtiu.

## 4. Aplicações do Neo4j

Banco de grafos é indicado quando relacionamentos são tão relevantes quanto os dados isolados. Exemplos de uso incluem redes sociais, recomendações, detecção de fraude, gestão de identidade e acesso, redes de telecomunicações, conhecimento corporativo e cadeias de suprimentos. Neste projeto, a tecnologia é usada para formar feed, contar engajamento e navegar entre perfis e conteúdos.

## 5. Instalação e configuração no Neo4j Aura

O Neo4j Aura é o serviço em nuvem utilizado. O navegador não acessa o banco diretamente: ele chama o backend Node.js, que usa o `neo4j-driver` e mantém a senha no arquivo `.env`.

### Pré-requisitos

- Conta no Neo4j Aura e uma instância de banco criada.
- Node.js instalado.
- URI, usuário, senha e banco da instância.

### Configuração

1. Criar uma instância no Neo4j Aura.
2. Copiar `.env.example` para `.env` na raiz do projeto.
3. Preencher as credenciais reais, sem enviar o arquivo `.env` ao repositório.
4. Instalar dependências, testar a conexão, carregar a base e iniciar a aplicação.

```env
NEO4J_URI=neo4j+s://<id-da-instancia>.databases.neo4j.io
NEO4J_USERNAME=<usuario>
NEO4J_PASSWORD=<senha>
NEO4J_DATABASE=neo4j
PORT=3000
```

```powershell
npm install
npm run check:aura
npm run seed:aura
npm start
```

Após iniciar, abrir a URL exibida no terminal — normalmente `http://localhost:3000`. Se a porta inicial estiver ocupada, o servidor procura uma porta disponível até `3020`.

> Segurança: `.env` contém segredo. A senha do Aura nunca é enviada ao frontend.

## 6. Inserção simples e consulta simples

Exemplo de inserção de dois usuários e uma relação de seguir:

```cypher
MERGE (ana:Usuario {id: "u01"})
SET ana.nome = "Ana Silva", ana.username = "ana.silva",
    ana.email = "ana@rede.local", ana.criadoEm = datetime()
MERGE (bruno:Usuario {id: "u02"})
SET bruno.nome = "Bruno Costa", bruno.username = "bruno.costa",
    bruno.email = "bruno@rede.local", bruno.criadoEm = datetime()
MERGE (ana)-[:SEGUE {desde: date()}]->(bruno);
```

Consulta simples que lista quem Ana segue:

```cypher
MATCH (:Usuario {username: "ana.silva"})-[:SEGUE]->(seguido:Usuario)
RETURN seguido.nome, seguido.username, seguido.cidade
ORDER BY seguido.nome;
```

Exemplo real de uso: o feed percorre as relações `SEGUE`, inclui os posts da própria leitora e devolve os mais recentes.

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH collect(seguido) + [leitor] AS autores
UNWIND autores AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
RETURN autor.nome, post.texto, post.criadoEm
ORDER BY post.criadoEm DESC
LIMIT 10;
```

---

# Parte II — Modelagem da rede social

## 7. Estrutura dos dados

```mermaid
graph TD
  U1["Usuário"] -->|"SEGUE"| U2["Usuário"]
  U1 -->|"PUBLICOU"| P["Post"]
  U2 -->|"COMENTOU"| C["Comentário"]
  C -->|"EM_POST"| P
  U1 -->|"CURTIU"| P
  U2 -->|"CURTIU"| C
```

| Elemento | Propriedades principais | Papel no sistema |
| --- | --- | --- |
| `Usuario` | `id`, `nome`, `username`, `email`, `cidade`, `criadoEm` | Conta que publica, comenta, curte e segue. |
| `Post` | `id`, `texto`, `tags`, `criadoEm` | Publicação com autor, comentários e curtidas. |
| `Comentario` | `id`, `texto`, `criadoEm` | Conteúdo próprio ligado a um post e a seu autor. |
| `SEGUE` | `desde` | Relação direcionada de acompanhamento entre usuários. |
| `PUBLICOU` | — | Liga autor e post. |
| `COMENTOU` e `EM_POST` | — | Ligam autor, comentário e post comentado. |
| `CURTIU` | `em` | Interação entre usuário e post ou comentário. |

## 8. Representação e justificativas

### Usuários

```cypher
(:Usuario {
  id: "u01", nome: "Ana Silva", username: "ana.silva",
  email: "ana@rede.local", cidade: "São Paulo",
  criadoEm: datetime("2026-06-01T09:00:00")
})
```

O usuário é o centro do grafo. Modelá-lo como nó permite percorrer diretamente seus posts, comentários, curtidas, seguidores e pessoas seguidas.

### Posts

```cypher
(:Usuario)-[:PUBLICOU]->(:Post {
  id: "p01", texto: "Estudando grafos com Neo4j.",
  tags: ["neo4j", "nosql"], criadoEm: datetime()
})
```

O post é um nó porque recebe comentários e curtidas e pode ser consultado por autor, data, tags e engajamento sem duplicar seus dados.

### Comentários

```cypher
(:Usuario)-[:COMENTOU]->(:Comentario)-[:EM_POST]->(:Post)
```

Comentário é um nó independente, pois possui autor, data, texto e curtidas. Armazená-lo somente como texto dentro do post impediria essas relações e dificultaria a evolução do sistema.

### Curtidas

```cypher
(:Usuario)-[:CURTIU {em: datetime()}]->(:Post)
(:Usuario)-[:CURTIU {em: datetime()}]->(:Comentario)
```

Curtida é uma relação, e não um nó, porque representa uma ação entre uma pessoa e um conteúdo. Essa decisão facilita contar curtidas, checar se uma pessoa já curtiu e calcular engajamento.

### Seguimento

```cypher
(:Usuario)-[:SEGUE {desde: date()}]->(:Usuario)
```

A direção tem significado: `A → B` quer dizer que A acompanha B. O feed de A é formado pelos posts de B e das demais pessoas seguidas por A, além dos próprios posts de A.

## 9. Integridade e desempenho

`cypher/01_schema.cypher` cria constraints e índices:

| Regra | Objetivo |
| --- | --- |
| Unicidade em `Usuario.id`, `Usuario.username` e `Usuario.email` | Evitar contas duplicadas. |
| Unicidade em `Post.id` e `Comentario.id` | Garantir identificadores estáveis. |
| Índices em `Post.criadoEm` e `Comentario.criadoEm` | Apoiar consultas e ordenação por data. |

As operações usam `MERGE` quando precisam ser idempotentes, evitando duplicidade caso uma mesma ação seja repetida.

---

# Parte III — Implementação prática

## 10. Componentes e execução da base

| Arquivo | Responsabilidade |
| --- | --- |
| `cypher/01_schema.cypher` | Constraints e índices. |
| `cypher/02_seed.cypher` | Limpeza da base e inserção dos dados. |
| `cypher/03_consultas.cypher` | Consultas obrigatórias. |
| `cypher/04_operacoes.cypher` | Operações de escrita. |
| `cypher/05_validacao.cypher` | Conferência das quantidades e relações. |
| `scripts/check-aura.js` | Verificação da conexão com Aura. |
| `scripts/seed-aura.js` | Execução automática de schema, carga e validação. |
| `server.js` | API HTTP e arquivos estáticos. |
| `neo4j-connection.js` | Conexão segura e sessões do driver. |

`npm run seed:aura` executa `01_schema.cypher`, `02_seed.cypher` e `05_validacao.cypher`, nessa ordem.

> Atenção: `02_seed.cypher` inicia com `MATCH (n) DETACH DELETE n`; portanto, ele apaga os dados da instância selecionada antes de inserir a massa. Deve ser executado em uma instância destinada à atividade.

## 11. Dados iniciais e validação

| Item | Quantidade | Requisito mínimo | Situação |
| --- | ---: | ---: | --- |
| Usuários | 10 | 10 | Atendido |
| Posts | 20 | 20 | Atendido |
| Comentários | 20 | Não exigido | Complementar |
| Relações `CURTIU` | 25 | Não exigido | Complementar |
| Relações `SEGUE` | 33 | Não exigido | Complementar |

Cada um dos dez usuários possui dois posts. Há comentários, curtidas em posts e comentários e relações `SEGUE` suficientes para demonstrar feed e engajamento.

Exemplo de validação:

```cypher
MATCH (u:Usuario)
RETURN "usuarios" AS item, count(u) AS quantidade;

MATCH (p:Post)
RETURN "posts" AS item, count(p) AS quantidade;
```

O script de validação também confere comentários, relações `SEGUE`, `CURTIU`, autorias de posts e comentários corretamente ligados aos posts.

## 12. Sistema web e API

Funcionalidades implementadas na interface:

- Login demonstrativo com `ana.silva` / `nexo123`.
- Feed cronológico e feed por engajamento.
- Criação de post.
- Criação de comentário em post.
- Curtir e descurtir posts e comentários.
- Seguir e deixar de seguir usuários.
- Listagem de posts por usuário.
- Listagem de comentários de um post.
- Busca de usuários por nome, `username`, e-mail ou cidade, com abertura do perfil retornado.
- Visualização da modelagem e da visão distribuída.

| Método e rota | Função |
| --- | --- |
| `GET /api/health` | Informa se a aplicação e o Aura estão configurados. |
| `GET /api/social-data` | Carrega usuários, posts, comentários, curtidas e relações. |
| `POST /api/users` | Cria usuário. |
| `POST /api/posts` | Cria post e relação `PUBLICOU`. |
| `POST /api/comments` | Cria comentário, `COMENTOU` e `EM_POST`. |
| `POST /api/likes/toggle` | Cria ou remove `CURTIU`. |
| `POST /api/follows/toggle` | Cria ou remove `SEGUE`. |

---

# Parte IV — Consultas e operações

## 13. Listar posts de um usuário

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

## 14. Listar comentários de um post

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

## 15. Mostrar feed recente

```cypher
MATCH (leitor:Usuario {username: "ana.silva"})
OPTIONAL MATCH (leitor)-[:SEGUE]->(seguido:Usuario)
WITH leitor, collect(seguido) + [leitor] AS autoresFeed
UNWIND autoresFeed AS autor
MATCH (autor)-[:PUBLICOU]->(post:Post)
OPTIONAL MATCH (post)<-[curtida:CURTIU]-(:Usuario)
WITH leitor, autor, post, count(DISTINCT curtida) AS totalCurtidas
OPTIONAL MATCH (comentario:Comentario)-[:EM_POST]->(post)
RETURN leitor.username AS feedDe, autor.nome AS autor,
       autor.username AS usernameAutor, post.id AS postId,
       post.texto AS texto, post.criadoEm AS criadoEm,
       totalCurtidas, count(DISTINCT comentario) AS totalComentarios
ORDER BY post.criadoEm DESC
LIMIT 10;
```

## 16. Mostrar feed por engajamento

A regra didática atribui dois pontos por curtida e três por comentário.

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

## 17. Buscar usuários

```cypher
MATCH (usuario:Usuario)
WHERE toLower(usuario.nome) CONTAINS toLower($termo)
   OR toLower(usuario.username) CONTAINS toLower($termo)
   OR toLower(usuario.email) CONTAINS toLower($termo)
RETURN usuario.id AS id, usuario.nome AS nome,
       usuario.username AS username, usuario.email AS email,
       usuario.cidade AS cidade
ORDER BY usuario.nome
LIMIT 20;
```

No Neo4j Browser, exemplo de parâmetro: `:param termo => "ana"`. Na interface, a aba **Descobrir** realiza a busca pelos campos nome, `username`, e-mail e cidade e permite abrir o perfil encontrado.

## 18. Operações de escrita

| Ação | Alteração no grafo |
| --- | --- |
| Cadastrar usuário | Cria nó `Usuario`. |
| Seguir usuário | Cria `SEGUE` com a data. |
| Criar postagem | Cria `Post` e `PUBLICOU`. |
| Comentar post | Cria `Comentario`, `COMENTOU` e `EM_POST`. |
| Curtir post/comentário | Cria ou remove `CURTIU`. |

Exemplo de criação de post:

```cypher
MATCH (autor:Usuario {username: "marina.souza"})
MERGE (post:Post {id: "p21"})
SET post.texto = "Testando a inserção de um novo post.",
    post.tags = ["operações", "neo4j"],
    post.criadoEm = datetime()
MERGE (autor)-[:PUBLICOU]->(post)
RETURN autor.username, post.id, post.texto;
```

---

# Parte V — Arquitetura distribuída e análise crítica

## 19. Escopo atual e arquitetura proposta

O projeto utiliza Neo4j Aura como banco em nuvem, backend Node.js e interface web. A base acadêmica não exige cluster próprio. A arquitetura abaixo descreve a evolução para uma rede social em produção; não afirma que o Aura usado nesta atividade já opera com sharding.

```mermaid
flowchart LR
  C["Navegador"] --> LB["Balanceador"]
  LB --> A1["API Node.js 1"]
  LB --> A2["API Node.js 2"]
  A1 --> R["Driver Neo4j com roteamento"]
  A2 --> R
  R --> P["Primários: escritas e quorum"]
  R --> S["Secundários: leituras do feed"]
  A1 -. "cache de feed" .-> Cache["Cache"]
  A2 -. "cache de feed" .-> Cache
```

## 20. Replicação, disponibilidade e consistência

Em uma implantação Neo4j Enterprise compatível, uma base pode ter múltiplas alocações primárias e secundárias. As primárias mantêm consistência e elegem uma líder para ordenar escritas; secundárias acrescentam capacidade de leitura. Com três primárias distribuídas entre zonas de disponibilidade, a escrita continua disponível enquanto a maioria permanecer ativa.

Medidas propostas:

- Primárias em zonas ou regiões diferentes, com failover.
- Secundárias para feed, perfil e relatórios de leitura intensa.
- Driver com roteamento, sem fixar uma única instância do banco.
- Duas ou mais instâncias stateless do backend atrás de balanceador.
- Health check em `/api/health`, monitoramento de latência, erros, memória e atraso de réplica.
- Backups periódicos, teste de restauração e plano de recuperação de desastre.

Uma réplica secundária pode ficar temporariamente atrasada após uma escrita. Quando for necessário “ler a própria escrita”, a aplicação deve usar consistência causal ou consultar a primária no fluxo crítico.

## 21. Sharding

Particionar um grafo é mais complexo que particionar dados tabulares, pois uma relação pode atravessar a fronteira entre shards. Para a Nexo, uma evolução possível é particionar por hash de `Usuario.id`, região/cidade ou comunidade, mantendo IDs globais.

| Estratégia | Vantagem | Cuidado |
| --- | --- | --- |
| Hash de `Usuario.id` | Distribui usuários de forma uniforme. | Seguidores podem estar em vários shards. |
| Região/cidade | Aproxima usuários e dados geograficamente. | Pode concentrar carga em regiões populares. |
| Comunidade/tenant | Mantém relações internas próximas. | Comunidades mudam com o tempo. |
| Tempo para eventos antigos | Facilita arquivamento de histórico. | Não resolve sozinho consultas centradas no usuário. |

Cada partição deve manter o subgrafo de maior afinidade: usuário, posts próprios, comentários e relações mais frequentes. Relações entre shards usam IDs globais e uma camada de federação ou aplicação resolve a partição de destino. A escolha de produto, plano e estratégia deve ser validada antes de produção.

## 22. Escalabilidade

1. Escalar horizontalmente o Node.js, sem guardar estado de sessão apenas em memória.
2. Distribuir leituras de feed em secundárias e paginar por data e `id`.
3. Manter constraints e índices e analisar planos de execução das consultas mais usadas.
4. Cachear páginas recentes do feed e calcular ranking de engajamento de modo assíncrono em alto volume.
5. Enfileirar tarefas não críticas, como notificações e atualização de métricas.
6. Introduzir sharding ou federação somente após medir gargalos e travessias entre partições.

## 23. Os 5Vs aplicados à Nexo

| V | Relação com a rede social | Resposta técnica |
| --- | --- | --- |
| Volume | Crescimento de usuários, posts, comentários, curtidas e relações. | Índices, cache, armazenamento escalável e particionamento planejado. |
| Velocidade | Eventos de post, curtida e comentário ocorrem continuamente. | Escritas curtas, filas e réplicas de leitura. |
| Variedade | Perfis, textos, tags, datas e relações distintas. | Grafo com propriedades flexíveis. |
| Veracidade | Duplicidades e relações inválidas prejudicam as consultas. | Constraints, IDs estáveis, `MERGE` e validações. |
| Valor | Conexões permitem feed, ranking, comunidades e recomendação. | Consultas Cypher e métricas de engajamento. |

## 24. Pontos fortes, limitações e mitigação

### Pontos fortes do Neo4j

- Representa relações como elementos de primeira classe.
- Facilita consultas de rede, como seguidores, feed e recomendações.
- Cypher expressa padrões de grafo de forma legível.
- Permite propriedades em nós e relacionamentos.
- Oferece constraints e índices para governança.
- Aura reduz o trabalho operacional no contexto acadêmico.

| Limitação | Impacto | Mitigação |
| --- | --- | --- |
| Particionar grafos é complexo | Relações entre shards elevam a latência. | Escolher chave por afinidade e limitar travessias globais. |
| Travessias profundas | Podem consumir muitos recursos. | Limitar profundidade, filtrar, paginar e analisar planos. |
| Usuários muito populares | Feed pode gerar muitas leituras. | Cache, fan-out assíncrono e ranking pré-calculado. |
| Atraso de secundárias | A escrita pode não aparecer imediatamente na leitura. | Consistência causal ou leitura da primária. |
| Recursos dependem de edição/plano | Clustering e sharding variam entre produtos. | Validar SLA, custo e funcionalidades antes de migrar. |

---

# Parte VI — Arquivos e apresentação

## 25. Arquivos relacionados à implementação

```text
cypher/
├── 01_schema.cypher
├── 02_seed.cypher
├── 03_consultas.cypher
├── 04_operacoes.cypher
└── 05_validacao.cypher

scripts/
├── check-aura.js
└── seed-aura.js

Interface e backend/
├── index.html
├── styles.css e styles/
├── src/
├── assets/
├── server.js
├── neo4j-connection.js
├── package.json
└── .env.example
```

## 27. Conclusão

A Nexo atende aos requisitos da atividade: apresenta a ferramenta NoSQL em grafo, modela usuários, posts, comentários e curtidas, cria uma base funcional com pelo menos 10 usuários e 20 posts, executa todas as consultas obrigatórias e discute uma evolução distribuída responsável. O projeto evidencia que bancos NoSQL não dispensam modelagem, integridade, validação e planejamento de escala.

## 28. Referências técnicas

- [Neo4j Operations Manual — Clustering](https://neo4j.com/docs/operations-manual/current/clustering/)
- [Neo4j — Introdução à arquitetura de cluster](https://neo4j.com/docs/operations-manual/current/clustering/introduction/)
- [Neo4j — Scaling with Neo4j](https://neo4j.com/docs/operations-manual/current/scalability/scaling-with-neo4j/)
- [Neo4j — Property sharding / Infinigraph](https://neo4j.com/docs/operations-manual/current/scalability/sharded-property-databases/overview/)
