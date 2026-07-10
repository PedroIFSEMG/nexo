# Entrega 1 — Fundamentos da ferramenta

## Objetivo

Apresentar o Neo4j por meio de um tutorial prático aplicado à Nexo, uma rede social simplificada. O banco é executado em nuvem pelo Neo4j Aura e acessado por uma aplicação Node.js.

## 1. O que é o Neo4j?

Neo4j é um sistema de banco de dados NoSQL orientado a grafos. Em vez de organizar a informação em tabelas, ele armazena entidades como nós e as conexões entre elas como relacionamentos. Tanto nós quanto relacionamentos podem possuir propriedades.

Exemplo: Ana é um nó `Usuario`; um post é um nó `Post`; a ação de Ana seguir Bruno é um relacionamento `SEGUE` entre os dois nós.

## 2. Tipo de NoSQL

O Neo4j é um banco NoSQL de **grafo de propriedades** (*property graph*).

- **Nós** representam entidades, como usuários, posts e comentários.
- **Relacionamentos** representam conexões, como seguir, publicar, comentar e curtir.
- **Rótulos** classificam os nós: `Usuario`, `Post` e `Comentario`.
- **Propriedades** guardam atributos: `nome`, `texto`, `criadoEm` e `tags`.
- **Cypher** é a linguagem usada para criar, consultar e alterar o grafo.

Esse modelo é adequado a redes sociais porque o dado mais importante são as conexões: quem segue quem, quem publicou, quem comentou e quem curtiu.

## 3. Quem usa?

Neo4j é usado em cenários nos quais relacionamentos têm papel central, como redes sociais, mecanismos de recomendação, detecção de fraude, gestão de identidade e acesso, conhecimento corporativo, redes de telecomunicações e cadeias de suprimentos. No projeto, ele é usado para construir feed e navegar entre usuários e conteúdos.

## 4. Instalação e configuração no Neo4j Aura

O Neo4j Aura é a opção em nuvem adotada para este projeto. O Aura fornece a instância do banco; a aplicação se conecta a ela pelo driver oficial do Neo4j para Node.js.

### Pré-requisitos

- Conta no Neo4j Aura e uma instância de banco criada.
- Node.js instalado.
- Credenciais da instância (URI, usuário, senha e nome do banco).

### Passo a passo

1. Crie uma instância no Neo4j Aura e copie os dados de conexão.
2. Na raiz do projeto, crie o arquivo `.env` a partir de `.env.example`.
3. Preencha a senha real sem publicá-la no repositório.
4. Instale as dependências e valide a conexão.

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

Após iniciar, abra `http://localhost:3000`. Caso essa porta esteja ocupada, o servidor tenta as próximas portas até `3020` e informa a URL usada no terminal.

> Segurança: o arquivo `.env` contém segredo e não deve ser anexado à entrega nem enviado ao Git. O navegador se comunica somente com o backend; a senha do Aura não é exposta no frontend.

## 5. Organização dos dados

Na Nexo, a estrutura básica é:

```mermaid
graph LR
  U1["Usuário"] -->|"SEGUE"| U2["Usuário"]
  U1 -->|"PUBLICOU"| P["Post"]
  U2 -->|"COMENTOU"| C["Comentário"]
  C -->|"EM_POST"| P
  U2 -->|"CURTIU"| P
```

| Elemento | Propriedades principais | Papel |
| --- | --- | --- |
| `Usuario` | `id`, `nome`, `username`, `email`, `cidade`, `criadoEm` | Conta da rede social. |
| `Post` | `id`, `texto`, `tags`, `criadoEm` | Conteúdo publicado. |
| `Comentario` | `id`, `texto`, `criadoEm` | Resposta a um post. |
| `SEGUE` | `desde` | Relação entre usuários. |
| `PUBLICOU`, `COMENTOU`, `EM_POST` | — | Autoria e vínculo do comentário. |
| `CURTIU` | `em` | Interação entre um usuário e um post ou comentário. |

As restrições de unicidade e os índices estão em `cypher/01_schema.cypher`. Eles evitam identificadores repetidos e ajudam nas consultas ordenadas por data.

## 6. Inserção de dados

O trecho a seguir cria dois usuários e uma relação de seguir. A aplicação usa o mesmo princípio, com parâmetros e `MERGE` nas operações.

```cypher
MERGE (ana:Usuario {id: "u01"})
SET ana.nome = "Ana Silva", ana.username = "ana.silva",
    ana.email = "ana@rede.local", ana.criadoEm = datetime()
MERGE (bruno:Usuario {id: "u02"})
SET bruno.nome = "Bruno Costa", bruno.username = "bruno.costa",
    bruno.email = "bruno@rede.local", bruno.criadoEm = datetime()
MERGE (ana)-[:SEGUE {desde: date()}]->(bruno);
```

A massa completa do projeto está em `cypher/02_seed.cypher`. Para carregá-la, execute `npm run seed:aura`; o script aplica schema, dados iniciais e validações nessa ordem.

## 7. Consulta simples

Esta consulta lista os usuários que Ana segue:

```cypher
MATCH (:Usuario {username: "ana.silva"})-[:SEGUE]->(seguido:Usuario)
RETURN seguido.nome, seguido.username, seguido.cidade
ORDER BY seguido.nome;
```

## 8. Exemplo real: feed da usuária Ana

O feed é um caso real de uso de grafo. A consulta percorre as relações `SEGUE`, inclui os posts da própria leitora e devolve os mais recentes.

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

Na interface, esse fluxo pode ser mostrado ao fazer login com `ana.silva` / `nexo123` e abrir o feed cronológico.