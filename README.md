# Nexo: Rede Social Simplificada com Neo4j

Projeto pratico de Banco de Dados NoSQL orientado a grafos. A entrega contem documentacao, scripts Cypher para Neo4j e uma interface web funcional.

**Repositório:** [PedroIFSEMG/nexo](https://github.com/PedroIFSEMG/nexo.git)
**Aplicação hospedada:** [nexo-production-e55d.up.railway.app](https://nexo-production-e55d.up.railway.app/)

## Como abrir a interface

Modo conectado ao Neo4j Aura:

1. Configure as variaveis em `.env` usando `.env.example` como referencia.
2. Rode `npm start`.
3. Abra `http://localhost:3000`.

Modo local para apresentacao sem internet/senha:

- Abra o arquivo `index.html` no navegador.
- A interface usa dados em memoria espelhados nos scripts Cypher da base Neo4j.

## Neo4j Aura

Crie `.env` a partir de `.env.example` e informe as credenciais da sua instância:

```env
NEO4J_URI=neo4j+s://<id-da-instancia>.databases.neo4j.io
NEO4J_USERNAME=<usuario>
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
- Busca de usuarios por nome, username, email ou cidade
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
|   +-- README.md
|   +-- entrega-01-fundamentos.md
|   +-- entrega-02-modelagem.md
|   +-- entrega-03-base-funcional.md
|   +-- entrega-04-consultas-operacoes.md
|   +-- entrega-05-arquitetura-distribuida.md
|   +-- entrega-final.md
|   +-- identidade-visual.md
+-- scripts/
|   +-- check-aura.js
|   +-- seed-aura.js
+-- README.md
```

## Documentação das entregas

A documentação foi organizada por etapa em [`docs/README.md`](docs/README.md):

- `docs/entrega-01-fundamentos.md`
- `docs/entrega-02-modelagem.md`
- `docs/entrega-03-base-funcional.md`
- `docs/entrega-04-consultas-operacoes.md`
- `docs/entrega-05-arquitetura-distribuida.md`
- `docs/entrega-final.md` — documento consolidado e roteiro de apresentação

Os arquivos podem ser copiados ou importados no Notion. A interface também possui as telas de Modelagem e Consultas para apoiar a demonstração.
