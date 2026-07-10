# Entrega 5 — Visão distribuída e análise crítica

## Escopo atual e evolução proposta

O projeto utiliza Neo4j Aura como banco em nuvem, um backend Node.js e uma interface web. A base da atividade é pequena e não exige um cluster próprio. Esta entrega descreve como a solução evoluiria para uma rede social em produção, distinguindo claramente o que já existe do que é uma proposta de arquitetura.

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

## Replicação e disponibilidade

Em uma implantação Neo4j Enterprise gerenciada ou auto-hospedada, a base pode ter múltiplas alocações primárias e secundárias. As primárias mantêm consistência e elegem uma líder para ordenar escritas; secundárias acrescentam capacidade de leitura. Com três primárias em zonas de disponibilidade distintas, a base mantém a capacidade de escrita enquanto a maioria das primárias estiver disponível.

Medidas propostas:

- Distribuir primárias por zonas/regiões diferentes e configurar failover.
- Usar secundárias para leituras pesadas, como feed, perfil e relatórios.
- Conectar o backend com URI de roteamento e reutilizar o driver, sem fixar uma instância específica.
- Manter ao menos duas instâncias stateless do backend atrás de um balanceador.
- Monitorar `/api/health`, latência, erros de driver, uso de memória e atraso de réplica.
- Fazer backups, testar restauração e manter plano de recuperação de desastre.

Há um cuidado importante: uma leitura em secundária pode ficar temporariamente atrás de uma escrita recém-confirmada. Para fluxos que exigem “ler a própria escrita”, o backend deve usar roteamento causal/consistência causal ou ler da primária imediatamente após a ação.

## Sharding

Grafos são mais difíceis de particionar do que dados puramente tabulares porque uma relação pode atravessar a partição. Portanto, **não se deve afirmar que o Aura atual do projeto está shardado**: sharding é uma evolução de arquitetura e depende do produto/plano escolhido.

Uma alternativa de particionamento é segmentar usuários por região, comunidade ou faixa de hash do `Usuario.id`. Cada partição armazena o subgrafo de maior afinidade: usuário, posts próprios, comentários e relações mais frequentes. Relações que cruzam fronteiras conservam IDs globais; a aplicação ou uma camada de federação resolve em qual partição consultar o destino.

| Estratégia | Vantagem | Cuidado |
| --- | --- | --- |
| Hash de `Usuario.id` | Distribui usuários de maneira uniforme. | Seguidores de um usuário podem estar em vários shards. |
| Região/cidade | Aproxima dados e usuários geograficamente. | Pode concentrar carga em regiões populares. |
| Comunidade/tenant | Mantém relações internas próximas. | Identificar comunidades muda com o tempo. |
| Tempo, para eventos antigos | Facilita arquivamento de histórico. | Não é suficiente para consultas centradas em usuário. |

Para escala horizontal de leitura e escrita, o Neo4j documenta o uso de clustering e bancos compostos/federação em ofertas compatíveis. Para distribuição de propriedades com o grafo logicamente íntegro, há também o Infinigraph; esse recurso não está disponível no Aura. A escolha deve ser validada conforme a edição e o contrato antes de ser implementada.

## Escalabilidade

1. **Aplicação:** escalar horizontalmente o Node.js, que não deve guardar sessão nem estado somente em memória.
2. **Leituras:** rotear consultas de feed a secundárias e paginar resultados por data e `id`.
3. **Banco:** manter constraints e índices; analisar planos de execução das consultas mais usadas.
4. **Feed:** cachear páginas recentes e calcular rankings de engajamento de forma assíncrona quando o volume crescer.
5. **Escritas:** enfileirar tarefas não críticas, como notificações e atualização de métricas, sem bloquear a criação de post ou comentário.
6. **Particionamento:** introduzir sharding/federação somente depois de medir gargalos e mapear travessias entre partições.

## Os 5Vs aplicados à Nexo

| V | Relação com a rede social | Resposta técnica |
| --- | --- | --- |
| Volume | Muitos usuários, posts, comentários, curtidas e relações. | Índices, armazenamento escalável, cache e particionamento planejado. |
| Velocidade | Eventos de feed, curtida e comentário ocorrem continuamente. | Escritas curtas, filas para processamento secundário e réplicas de leitura. |
| Variedade | Perfis, textos, tags, datas e relações de vários tipos. | Modelo de grafo com propriedades flexíveis. |
| Veracidade | Duplicidade e relações inválidas comprometem o resultado. | Constraints, IDs globais, `MERGE`, validação e auditoria. |
| Valor | Conexões geram feed, ranking, comunidades e recomendações. | Consultas Cypher e métricas de engajamento. |

## Pontos fortes do Neo4j

- Representa relações como elementos de primeira classe.
- Torna naturais consultas de rede, como feed, seguidores e recomendações.
- Cypher expressa padrões de grafo de forma legível.
- Permite propriedades em nós e relacionamentos.
- Oferece constraints e índices para governança dos dados.
- Neo4j Aura reduz a responsabilidade operacional para o projeto acadêmico.

## Limitações e mitigação

| Limitação | Impacto | Mitigação |
| --- | --- | --- |
| Particionar um grafo é complexo | Relações entre shards podem aumentar latência. | Escolher chave de partição baseada em afinidade e limitar travessias globais. |
| Travessias profundas ou sem limite | Podem consumir muitos recursos. | Definir profundidade, filtros, paginação e analisar planos. |
| Feed de usuários muito populares | Pode gerar alta carga de leitura. | Cache, fan-out assíncrono e ranking pré-calculado. |
| Réplicas secundárias podem atrasar | Após escrever, o usuário pode não ver a alteração de imediato. | Consistência causal ou leitura da primária no fluxo crítico. |
| Dependência de edição/plano | Clustering e sharding não existem da mesma forma em todos os produtos. | Validar recursos, custos e SLA antes da migração. |

## Referências técnicas

- [Neo4j Operations Manual — Clustering](https://neo4j.com/docs/operations-manual/current/clustering/)
- [Neo4j — introdução à arquitetura de cluster](https://neo4j.com/docs/operations-manual/current/clustering/introduction/)
- [Neo4j — Scaling with Neo4j](https://neo4j.com/docs/operations-manual/current/scalability/scaling-with-neo4j/)
- [Neo4j — Property sharding / Infinigraph](https://neo4j.com/docs/operations-manual/current/scalability/sharded-property-databases/overview/)
