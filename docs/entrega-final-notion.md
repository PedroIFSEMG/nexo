# Nexo: Rede Social Simplificada com Neo4j

## Entrega Final

**Projeto:** Nexo  
**Tema:** Sistema de uma rede social simplificada  
**Ferramenta:** Neo4j Aura + Neo4j Driver para Node.js  
**Interface:** Web app com login, feed, postagens, curtidas, comentários, usuários e visualização da modelagem  
**Objetivo:** Aplicar conceitos de NoSQL, Big Data, bancos distribuídos e modelagem em grafos em um sistema prático.

---

## 1. Ferramenta

O projeto utiliza **Neo4j Aura**, banco NoSQL orientado a grafos, acessado pelo backend Node.js através do pacote `neo4j-driver`.

### Tecnologias usadas

- Neo4j Aura como banco de dados em nuvem.
- Cypher para criação da estrutura, inserção de dados e consultas.
- Node.js para backend HTTP e conexão segura com o Aura.
- `neo4j-driver` para comunicação com o banco.
- HTML, CSS e JavaScript para a interface web.
- Logo oficial em `assets/logonexo.png`.

### Configuração Aura

```env
NEO4J_URI=neo4j+s://5933edbc.databases.neo4j.io
NEO4J_USERNAME=5933edbc
NEO4J_PASSWORD=<senha-real>
NEO4J_DATABASE=5933edbc
AURA_INSTANCEID=5933edbc
AURA_INSTANCENAME=redesocial
```

### Scripts principais

```powershell
npm i neo4j-driver
npm run check:aura
npm run seed:aura
npm start
```

### Validação realizada

O script `npm run check:aura` estabeleceu conexão com o Neo4j Aura.

Após executar `npm run seed:aura`, a API confirmou:

- 10 usuários
- 20 postagens
- 20 comentários
- 25 curtidas
- 33 relacionamentos `SEGUE`

---

## 2. Modelagem

A rede social foi modelada como um grafo porque usuários, postagens, comentários e interações são naturalmente conectados.

### Nós

#### `Usuario`

Representa uma conta da rede social.

Propriedades:

- `id`
- `nome`
- `username`
- `email`
- `cidade`
- `criadoEm`

#### `Post`

Representa uma publicação feita por um usuário.

Propriedades:

- `id`
- `texto`
- `tags`
- `criadoEm`

#### `Comentario`

Representa um comentário criado por um usuário em uma postagem.

Propriedades:

- `id`
- `texto`
- `criadoEm`

### Relacionamentos

#### `(:Usuario)-[:SEGUE]->(:Usuario)`

Representa uma relação social entre usuários.

Propriedades:

- `desde`

#### `(:Usuario)-[:PUBLICOU]->(:Post)`

Representa autoria de post.

#### `(:Usuario)-[:COMENTOU]->(:Comentario)`

Representa autoria de comentário.

#### `(:Comentario)-[:EM_POST]->(:Post)`

Liga comentário ao post comentado.

#### `(:Usuario)-[:CURTIU]->(:Post | :Comentario)`

Representa curtida em uma postagem ou comentário.

Propriedades:

- `em`

### Restrições e índices

Foram criadas constraints para garantir unicidade:

- `Usuario.id`
- `Usuario.username`
- `Usuario.email`
- `Post.id`
- `Comentario.id`

Também foram criados índices para campos usados em ordenação e consultas:

- `Post.criadoEm`
- `Comentario.criadoEm`

### Justificativa da modelagem

O Neo4j é adequado porque a principal informação da rede social está nas conexões. Listar feed, seguidores, curtidas e comentários exige percorrer relações entre usuários e conteúdos. Em um banco relacional, essas consultas dependeriam de muitas junções; em grafo, elas são representadas diretamente por relacionamentos.

---

## 3. Sistema Funcionando

O sistema web possui fluxo de login, interface moderna e integração com o Neo4j Aura.

### Login

A tela inicial não usa mais seleção direta de usuário. O usuário entra por login.

Credenciais demo:

- Usuário: `ana.silva`
- Senha: `nexo123`

Todos os usuários prontos da base podem ser acessados pelo `username` ou `email`, usando a senha demo `nexo123`.

### Funcionalidades implementadas

- Login de usuário.
- Feed cronológico.
- Feed por engajamento.
- Criação de post.
- Listagem de usuários.
- Cadastro de usuário.
- Seguir e deixar de seguir.
- Curtir e descurtir posts.
- Curtir e descurtir comentários.
- Visualizar comentários de um post.
- Criar comentários.
- Consultar posts por usuário.
- Consultar comentários por post.
- Visualizar modelagem em grafo.
- Visualizar arquitetura distribuída e 5Vs.

### Integração com Aura

O navegador não se conecta diretamente ao banco. A arquitetura correta usa:

1. Frontend web.
2. Backend Node.js.
3. `neo4j-driver`.
4. Neo4j Aura.

Endpoints principais:

- `GET /api/health`
- `GET /api/social-data`
- `POST /api/users`
- `POST /api/posts`
- `POST /api/comments`
- `POST /api/likes/toggle`
- `POST /api/follows/toggle`
- `POST /api/bootstrap`

### Fallback local

Se o site for aberto diretamente pelo `index.html`, ele continua funcionando com dados locais em memória. Quando executado via `npm start`, ele carrega e grava dados no Neo4j Aura.

---

## 4. Arquitetura Distribuída

### Arquitetura geral

```text
Usuário
  |
  v
Interface Web Nexo
  |
  v
Backend Node.js
  |
  v
Neo4j Driver
  |
  v
Neo4j Aura
```

### Como aplicar sharding

Sharding consiste em dividir os dados em partes menores para distribuir carga e armazenamento.

Para a Nexo, o sharding pode ser aplicado por:

- Hash de `Usuario.id`.
- Região do usuário.
- Comunidade social.
- Volume de atividade.

Exemplo:

- Shard A: usuários `u01` a `u100000`.
- Shard B: usuários `u100001` a `u200000`.
- Shard C: usuários de uma região específica.

Cada shard armazena o subgrafo mais acessado localmente:

- Usuário.
- Posts do usuário.
- Comentários do usuário.
- Relações de seguidores mais próximas.

Relacionamentos entre shards podem ser resolvidos com IDs globais. Por exemplo, se `u01` segue `u200010`, o sistema mantém a relação com referência global e consulta o shard correto quando precisar montar o feed.

### Como aplicar replicação

Replicação consiste em manter cópias dos dados para leitura, tolerância a falhas e recuperação.

No Neo4j, a replicação pode seguir um modelo com:

- Um nó líder para escritas.
- Réplicas/followers para leituras.
- Failover automático.
- Backups e snapshots.

Aplicação no sistema:

- Escritas como postagens, comentários e curtidas vão para o líder.
- Leituras de feed, listagens e consultas podem ir para réplicas.
- Se uma réplica falhar, o balanceador redireciona para outra.
- Se o líder falhar, outro nó assume a escrita.

### Como garantir disponibilidade

Medidas propostas:

- Uso do Neo4j Aura, que já fornece infraestrutura gerenciada.
- Réplicas em zonas diferentes.
- Health check em `/api/health`.
- Retry controlado no backend.
- Fallback local para demonstração da interface.
- Backups periódicos.
- Separação entre frontend, backend e banco.

### Como garantir escalabilidade

Medidas propostas:

- Escalar múltiplas instâncias do backend Node.js.
- Usar balanceador de carga.
- Usar réplicas de leitura para consultas frequentes.
- Criar índices em campos consultados com frequência.
- Usar paginação no feed.
- Cachear feeds recentes.
- Processar ranking de engajamento de forma assíncrona quando houver alto volume.
- Separar leitura e escrita.

---

## 5. Relação com Big Data: 5Vs

### Volume

Redes sociais geram muitos dados:

- Usuários.
- Postagens.
- Curtidas.
- Comentários.
- Relações de seguidores.
- Eventos de navegação.

Mesmo uma rede pequena cresce rapidamente quando interações passam a ser registradas continuamente.

### Velocidade

As interações acontecem em alta frequência:

- Curtidas em tempo quase real.
- Comentários aparecendo rapidamente.
- Feed sendo recalculado a cada nova postagem.
- Novos seguidores alterando o conteúdo exibido.

O sistema precisa processar leituras e escritas com baixa latência.

### Variedade

O sistema mistura diferentes tipos de dados:

- Dados cadastrais.
- Textos de postagens.
- Listas de tags.
- Datas.
- Relacionamentos sociais.
- Métricas de engajamento.

Essa variedade se encaixa bem em um modelo flexível de grafo.

### Veracidade

A veracidade é tratada com:

- Constraints de unicidade.
- IDs únicos.
- `MERGE` para evitar duplicidades.
- Relacionamentos explícitos.
- Consultas de validação.

Isso reduz inconsistência, duplicidade de usuário e relações inválidas.

### Valor

O valor aparece quando as conexões viram informação útil:

- Simulação de feed.
- Ranking por engajamento.
- Identificação de usuários influentes.
- Possibilidade de recomendação.
- Entendimento de comunidades.

---

## 6. Pontos Fortes do Neo4j

- Modelo natural para redes sociais.
- Relacionamentos são cidadãos de primeira classe.
- Consultas de caminhos são simples com Cypher.
- Boa leitura para feed baseado em conexões.
- Permite propriedades em nós e relacionamentos.
- Facilita visualizar a modelagem.
- Constraints e índices ajudam na integridade.
- Neo4j Aura reduz trabalho de infraestrutura.

---

## 7. Limitações

- Sharding em grafos é mais complexo que em bancos chave-valor.
- Consultas muito profundas podem ficar custosas.
- Requer bom planejamento de índices.
- Pode haver custo maior em ambiente gerenciado.
- Dados altamente agregados podem exigir cache ou pré-processamento.
- Operações entre shards exigem estratégia de IDs globais.
- O Cypher exige aprendizado específico.

---

## 8. Análise Crítica

O Neo4j foi uma boa escolha para o projeto porque a rede social é centrada em conexões. O feed depende de quem o usuário segue, comentários estão ligados a posts e curtidas podem acontecer tanto em posts quanto em comentários. Esse tipo de consulta fica direto no modelo de grafo.

O projeto também mostra que bancos NoSQL não significam ausência de estrutura. Pelo contrário: constraints, índices e relacionamentos bem definidos são fundamentais para garantir qualidade e veracidade.

Para um cenário real de grande escala, o sistema precisaria evoluir com cache, filas, paginação robusta, observabilidade e estratégia de sharding. Ainda assim, a base criada já demonstra os conceitos centrais de NoSQL, Big Data e bancos distribuídos.

---

## 9. Arquivos Relacionados à Implementação

### Interface

- `index.html`
- `styles.css`
- `app.js`
- `assets/logonexo.png`

### Backend e conexão Aura

- `server.js`
- `neo4j-connection.js`
- `package.json`
- `package-lock.json`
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

---

## 10. Como Apresentar

1. Mostrar a ferramenta: Neo4j Aura conectado via `neo4j-driver`.
2. Mostrar a tela de login da Nexo.
3. Entrar com `ana.silva` e senha `nexo123`.
4. Demonstrar o feed.
5. Curtir uma publicação.
6. Abrir comentários e comentar.
7. Ir para Pessoas e seguir alguém.
8. Ir para Consultas e mostrar:
   - posts de um usuário;
   - comentários de um post;
   - feed por data;
   - feed por engajamento.
9. Ir para Modelagem e explicar nós/relacionamentos.
10. Explicar a Etapa 5: sharding, replicação, disponibilidade, escalabilidade e 5Vs.
11. Fechar com pontos fortes e limitações.

---

## 11. Conclusão

A Nexo entrega uma rede social funcional, visualmente consistente e conectada ao Neo4j Aura. O projeto cobre modelagem NoSQL em grafo, operações práticas, consultas Cypher, integração web e análise de arquitetura distribuída.

O resultado final atende às etapas solicitadas:

- Ferramenta.
- Modelagem.
- Sistema funcionando.
- Arquitetura distribuída.
- Análise crítica.
