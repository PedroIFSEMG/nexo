import { icon } from "../components/icons.js";

export function renderModelagem() {
  document.querySelector("#appView").innerHTML = `
    <section class="model-layout">
      <div class="model-hero">
        <div class="model-stage" aria-label="Modelo de grafo da rede social">
          <svg class="model-diagram" viewBox="0 0 620 430" role="img" aria-labelledby="schemaTitle schemaDesc">
            <title id="schemaTitle">Schema do grafo Nexo</title>
            <desc id="schemaDesc">Usuarios publicam posts, comentam, curtem conteudos e seguem outros usuarios.</desc>
            <defs>
              <marker id="arrowSignal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2F6BFF"/></marker>
              <marker id="arrowCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#FF6B6B"/></marker>
              <marker id="arrowViolet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8B5CF6"/></marker>
            </defs>
            <path class="diagram-link" d="M190 104C260 42 350 42 420 104" stroke="#2F6BFF" marker-end="url(#arrowSignal)"/>
            <path class="diagram-link" d="M190 300C260 375 330 375 405 300" stroke="#FF6B6B" marker-end="url(#arrowCoral)"/>
            <path class="diagram-link" d="M485 260C525 205 530 160 500 143" stroke="#C7FF1A" marker-end="url(#arrowCoral)"/>
            <path class="diagram-link" d="M190 143C250 220 315 238 420 250" stroke="#8B5CF6" marker-end="url(#arrowViolet)"/>
            <path class="diagram-link" d="M120 143C76 190 78 228 120 260" stroke="#2F6BFF" marker-end="url(#arrowSignal)"/>
            <text class="diagram-label" x="314" y="75" text-anchor="middle">PUBLICOU</text>
            <text class="diagram-label" x="305" y="375" text-anchor="middle">COMENTOU</text>
            <text class="diagram-label" x="559" y="201" text-anchor="middle">EM_POST</text>
            <text class="diagram-label" x="319" y="235" text-anchor="middle">CURTIU</text>
            <text class="diagram-label" x="78" y="211" text-anchor="middle">SEGUE</text>
            <g class="diagram-node"><rect class="node-user-fill" x="50" y="72" width="154" height="78" rx="18"/><text x="127" y="118" text-anchor="middle">Usuario</text></g>
            <g class="diagram-node"><rect class="node-post-fill" x="420" y="72" width="154" height="78" rx="18"/><text x="497" y="118" text-anchor="middle">Post</text></g>
            <g class="diagram-node"><rect class="node-comment-fill" x="405" y="246" width="166" height="78" rx="18"/><text x="488" y="292" text-anchor="middle">Comentario</text></g>
            <g class="diagram-node"><rect class="node-user-fill" x="50" y="264" width="154" height="78" rx="18"/><text x="127" y="310" text-anchor="middle">Usuario</text></g>
          </svg>
        </div>
        <div class="model-copy">
            <h2>Mapa da rede</h2>
          <p class="muted">A Nexo organiza pessoas, publicacoes, comentarios, curtidas e seguidores como conexoes vivas para revelar contexto social.</p>
          <div class="model-badges">
            <span class="status-pill">${icon("database")} Dados conectados</span>
            <span class="status-pill">${icon("activity")} Feed inteligente</span>
            <span class="status-pill">${icon("layers")} Comunidades</span>
          </div>
        </div>
      </div>

      <div class="schema-grid">
        <div class="schema-chip"><strong>${icon("users")} Pessoas</strong><code>perfil, cidade, nome de usuario e conexoes</code></div>
        <div class="schema-chip"><strong>${icon("post")} Publicacoes</strong><code>texto, tags, imagem e data</code></div>
        <div class="schema-chip"><strong>${icon("comments")} Conversas</strong><code>comentarios ligados aos posts</code></div>
        <div class="schema-chip"><strong>${icon("heart")} Interacoes</strong><code>curtidas, seguidores e sinais do feed</code></div>
      </div>

      <section class="architecture-panel">
        <div class="section-toolbar">
          <div>
            <h2>Rede pronta para crescer</h2>
            <p class="muted">Arquitetura pensada para manter feed, perfis, comentarios e interacoes responsivos mesmo com a comunidade crescendo.</p>
          </div>
          <span class="status-pill">${icon("layers")} Escala social</span>
        </div>
        <div class="architecture-grid">
          <article class="architecture-card"><strong>Comunidades</strong><p>Separar grupos de perfis por proximidade social, regiao ou volume de interacoes.</p></article>
          <article class="architecture-card"><strong>Leitura rapida</strong><p>Distribuir consultas de feed, perfis e comentarios em replicas para reduzir espera.</p></article>
          <article class="architecture-card"><strong>Disponibilidade</strong><p>Balanceador, verificacao de saude e fallback visual mantem a experiencia estavel.</p></article>
          <article class="architecture-card"><strong>Escalabilidade</strong><p>API horizontal, cache de feed recente e indices para busca de perfis e publicacoes.</p></article>
        </div>
        <div class="five-v-grid">
          <div><strong>Volume</strong><span>Usuarios, posts, comentarios, curtidas e follows crescem continuamente.</span></div>
          <div><strong>Velocidade</strong><span>Curtidas e comentarios aparecem no feed quase em tempo real.</span></div>
          <div><strong>Variedade</strong><span>Nos, relacionamentos, tags, datas e midias.</span></div>
          <div><strong>Veracidade</strong><span>Constraints, ids unicos e MERGE reduzem duplicidade.</span></div>
          <div><strong>Valor</strong><span>O grafo permite recomendacao e leitura de comunidades.</span></div>
        </div>
      </section>
    </section>
  `;
}
