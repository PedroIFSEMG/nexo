# Entrega 3 — Base funcional

## Objetivo

Criar a estrutura da Nexo e inserir uma base inicial suficiente para demonstrar o sistema. A carga é repetível: o script limpa os dados, recria a massa e executa consultas de validação.

## Componentes da implementação

| Arquivo | Responsabilidade |
| --- | --- |
| `cypher/01_schema.cypher` | Cria constraints e índices. |
| `cypher/02_seed.cypher` | Limpa a base e insere dados e relacionamentos. |
| `cypher/05_validacao.cypher` | Confere a estrutura e as quantidades carregadas. |
| `scripts/seed-aura.js` | Executa os três arquivos anteriores no Aura. |
| `server.js` | Expõe a API consumida pela interface. |
| `neo4j-connection.js` | Lê `.env`, cria sessões do driver e fecha a conexão. |

## Como carregar a base

1. Crie o `.env` usando `.env.example`.
2. Informe uma senha válida em `NEO4J_PASSWORD`.
3. Execute:

```powershell
npm install
npm run check:aura
npm run seed:aura
```

O `seed:aura` executa, nesta ordem:

1. `01_schema.cypher`;
2. `02_seed.cypher`;
3. `05_validacao.cypher`.

> Atenção: o início de `02_seed.cypher` contém `MATCH (n) DETACH DELETE n`. Portanto, a carga reinicializa os dados da instância selecionada. Use uma instância destinada ao projeto.

## Dados inseridos

| Item | Quantidade | Requisito mínimo | Situação |
| --- | ---: | ---: | --- |
| Usuários | 10 | 10 | Atendido |
| Posts | 20 | 20 | Atendido |
| Comentários | 20 | Não especificado | Complementar |
| Relações `CURTIU` | 25 | Não especificado | Complementar |
| Relações `SEGUE` | 33 | Não especificado | Complementar |

Os usuários estão distribuídos por dez cidades e cada um publica dois posts. A massa também cria comentários, curtidas em posts e comentários e relações de seguir para tornar as consultas de feed significativas.

## Estrutura funcionando

A aplicação pode ser iniciada após a carga:

```powershell
npm start
```

Ela disponibiliza, entre outros, os endpoints abaixo:

| Método e rota | Uso |
| --- | --- |
| `GET /api/health` | Verifica se a aplicação e o Aura estão configurados. |
| `GET /api/social-data` | Carrega a visão inicial usada pela interface. |
| `POST /api/users` | Cria usuário. |
| `POST /api/posts` | Cria post. |
| `POST /api/comments` | Cria comentário. |
| `POST /api/likes/toggle` | Curte ou descurte conteúdo. |
| `POST /api/follows/toggle` | Segue ou deixa de seguir usuário. |

Para demonstração, abra a URL exibida no terminal e entre com `ana.silva` / `nexo123`.

## Consulta de validação

O arquivo `cypher/05_validacao.cypher` inclui, por exemplo:

```cypher
MATCH (u:Usuario)
RETURN "usuarios" AS item, count(u) AS quantidade;

MATCH (p:Post)
RETURN "posts" AS item, count(p) AS quantidade;
```

Também são verificadas as quantidades de comentários, relações `SEGUE`, relações `CURTIU`, autorias de posts e comentários ligados a posts. Esses resultados constituem a evidência de que a estrutura e a massa estão funcionando.
