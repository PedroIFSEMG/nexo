# Identidade Visual: Nexo

## Conceito

Nexo e uma rede social tecnologica baseada no conceito de **grafo vivo**: cada usuario, post, comentario, curtida e follow cria uma conexao que vira contexto.

O posicionamento visual combina produto social, inteligencia de dados e infraestrutura Neo4j. A interface usa dark theme, alto contraste, gradientes de IA e estados claros para parecer uma plataforma moderna, premium e funcional.

## Logo

Arquivo: `assets/logonexo.png`

Uso:

- marca principal no login
- sidebar da aplicacao
- area de identidade visual na aba Modelagem
- favicon

## Paleta oficial

| Token | Nome | HEX | Uso |
| --- | --- | --- | --- |
| Ink | Preto Profundo | `#090B10` | fundo principal |
| Surface | Cinza Grafite | `#131722` | cards, menus e superficies |
| Signal | Azul Eletrico | `#2F6BFF` | CTA, links e estados ativos |
| Lime | Verde Lime | `#C7FF1A` | online, sucesso, crescimento |
| Coral | Coral | `#FF6B6B` | notificacoes, alertas e curtidas |
| Violet | Roxo Vibrante | `#8B5CF6` | IA, conexoes inteligentes e destaque |
| White | Branco Neve | `#F8FAFC` | texto principal |
| Gray | Cinza Claro | `#94A3B8` | texto secundario |
| Border | Cinza Escuro | `#2A3142` | bordas e divisorias |

## Gradientes

Gradiente principal:

```css
linear-gradient(135deg, #2F6BFF 0%, #8B5CF6 50%, #FF6B6B 100%);
```

Uso:

- CTA principal
- destaques do login
- bordas visuais de posts
- acoes de alto impacto

Gradiente secundario:

```css
linear-gradient(135deg, #C7FF1A 0%, #2F6BFF 100%);
```

Uso:

- estado online/conectado
- status de sucesso
- avatares e elementos de crescimento

## Tipografia

Fontes:

- `Space Grotesk` para titulos, marca, numeros e destaques.
- `Inter` para texto de interface, formularios e conteudo.

Diretriz:

- titulos curtos, densos e fortes;
- texto secundario em `#94A3B8`;
- sem letter spacing negativo;
- componentes compactos e escaneaveis.

## Iconografia

Os icones seguem estilo linear e funcional:

- feed
- usuarios
- consultas
- grafo
- curtidas
- comentarios
- publicar
- seguir
- sair

## Componentes

O redesign padroniza:

- login em dark theme com grid tecnologico;
- sidebar com sessao ativa, sem dropdown de troca de usuario;
- topbar com status de conexao Aura e entregas;
- posts em cards grafite com gradiente principal;
- botoes primarios com gradiente IA + conexoes;
- estados de curtir e seguir com cores de status;
- selects e inputs escuros com foco azul eletrico;
- cards de arquitetura distribuida e 5Vs consistentes com o produto.

## UX/UI

Principios aplicados:

- login realista em vez de escolha direta de usuario;
- fluxo de rede social apos autenticacao;
- hierarquia visual clara;
- dark theme consistente em todas as telas;
- contraste alto para leitura;
- estados ativos e hover evidentes;
- layout responsivo sem overflow em mobile;
- integracao visual entre sistema, modelagem e documentacao.

## Performance visual

O redesign evita efeitos pesados e mantem movimento discreto:

- sem blur pesado;
- sem animacoes infinitas caras;
- sombras controladas;
- microinteracoes apenas em acoes como curtir, seguir e botoes.
