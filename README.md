# Nexo: Rede Social Simplificada com Neo4j

Projeto pratico de Banco de Dados NoSQL orientado a grafos. A entrega contem documentacao, scripts Cypher para Neo4j e uma interface web funcional.

## Como abrir a interface

Modo conectado ao Neo4j Aura:

1. Configure as variaveis em `.env` usando `.env.example` como referencia.
2. Rode `npm start`.
3. Abra `http://localhost:3000`.

Modo local para apresentacao sem internet/senha:

- Abra o arquivo `index.html` no navegador.
- A interface usa dados em memoria espelhados nos scripts Cypher da base Neo4j.

## Neo4j Aura

Configuracao usada pelo projeto:

```env
NEO4J_URI=neo4j+s://5933edbc.databases.neo4j.io
NEO4J_USER=5933edbc
NEO4J_PASSWORD=<password>
NEO4J_DATABASE=neo4j
PORT=3000
```

Comandos:

```powershell
npm i neo4j-driver
npm run check:aura
npm run seed:aura
npm start
```

O driver fica no backend Node. O navegador consome `/api/social-data`, `/api/posts`, `/api/comments`, `/api/likes/toggle` e `/api/follows/toggle`.

## Funcionalidades da interface

- Login com usuarios prontos
- Feed cronologico
- Feed por engajamento
- Cadastro de usuario
- Criacao de post
- Curtidas em posts e comentarios
- Comentarios em posts
- Listagem de posts por usuario
- Listagem de comentarios por post
- Visualizacao da modelagem em grafo
- Visualizacao da arquitetura distribuida
- Analise dos 5Vs
- Identidade visual com logo, paleta, icones e animacoes
- Cards com gradientes e microinteracoes
- Indicadores da base inicial

Credencial demo:

```text
usuario: ana.silva
senha: nexo123
```

## Estrutura do projeto

```text
.
+-- index.html
+-- styles.css
+-- app.js
+-- server.js
+-- neo4j-connection.js
+-- package.json
+-- .env.example
+-- assets/
|   +-- logonexo.png
+-- cypher/
|   +-- 01_schema.cypher
|   +-- 02_seed.cypher
|   +-- 03_consultas.cypher
|   +-- 04_operacoes.cypher
|   +-- 05_validacao.cypher
+-- docs/
|   +-- identidade-visual.md
|   +-- modelagem.md
|   +-- entrega-final-notion.md
+-- scripts/
|   +-- check-aura.js
|   +-- seed-aura.js
+-- README.md
```

## Entrega 2: Modelagem da Rede Social

Arquivo principal: `docs/modelagem.md`.
Identidade visual: `docs/identidade-visual.md`.

Inclui:

- Estrutura dos dados
- Representacao de usuarios
- Representacao de posts
- Representacao de comentarios
- Representacao de curtidas
- Justificativa das decisoes
- Relacao com NoSQL, Big Data 5Vs e bancos distribuidos

A interface tambem possui a aba `Modelagem`, com uma representacao visual do grafo.

## Entrega 3: Base funcional

Arquivos principais:

- `cypher/01_schema.cypher`
- `cypher/02_seed.cypher`
- `cypher/05_validacao.cypher`

A base inicial possui:

- 10 usuarios
- 20 posts
- 20 comentarios
- 25 curtidas
- 33 relacoes `SEGUE`

## Entrega 4: Consultas e operacoes

Arquivos principais:

- `cypher/03_consultas.cypher`
- `cypher/04_operacoes.cypher`

Consultas implementadas:

- Listar posts de um usuario
- Listar comentarios de um post
- Simular feed cronologico
- Simular feed por engajamento

Operacoes implementadas:

- Cadastrar usuario
- Seguir usuario
- Criar postagem
- Comentar post
- Curtir post

A aba `Consultas` da interface executa essas consultas sobre os dados da aplicacao.

## Etapa 5: Distribuicao e arquitetura

A aba `Modelagem` tambem apresenta:

- Como aplicar sharding
- Como aplicar replicacao
- Como garantir disponibilidade
- Como garantir escalabilidade
- Relacao com Volume, Velocidade, Variedade, Veracidade e Valor
- Pontos fortes e limitacoes do Neo4j

## Entrega Final

Documento completo para importacao no Notion: