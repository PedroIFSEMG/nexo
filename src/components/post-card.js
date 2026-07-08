import { state } from "../data/store.js";
import { icon } from "./icons.js";
import { avatar, escapeHtml, formatDate, postImageUrl } from "../utils/format.js";
import { engagementScore, getUser, likedByCurrentUser, postComments, targetLikes } from "../utils/social.js";

export function renderPostCard(post) {
  const author = getUser(post.authorId);
  const commentTotal = postComments(post.id).length;
  const likeTotal = targetLikes(post.id).length;
  const liked = likedByCurrentUser(post.id);
  const likeAction = state.recentAction === `like:${post.id}` ? "interaction-pop" : "";
  const mediaUrl = postImageUrl(post);

  return `
    <article class="post-card" data-post-id="${post.id}">
      <header class="post-head">
        <button class="author-block author-link" data-profile="${author.id}" type="button" title="Abrir perfil de ${escapeHtml(author.nome)}">
          ${avatar(author)}
          <span>
            <span class="author-name">${escapeHtml(author.nome)}</span>
            <span class="meta">@${escapeHtml(author.username)} - ${formatDate(post.criadoEm)}</span>
          </span>
        </button>
        <span class="score-pill">${icon("spark")} ${engagementScore(post)} pts</span>
      </header>
      <p class="post-text">${escapeHtml(post.texto)}</p>
      ${mediaUrl ? `
        <figure class="post-media">
          <img src="${escapeHtml(mediaUrl)}" alt="Imagem da publicacao de ${escapeHtml(author.nome)}" loading="lazy">
        </figure>
      ` : ""}
      <div class="tag-row">
        ${(post.tags || []).map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join("")}
      </div>
      <div class="post-social-meta">
        <span>${engagementScore(post)} pontos de grafo</span>
      </div>
      <footer class="post-actions">
        <div class="inline-actions">
          <button class="icon-button social-action like-button ${liked ? "active" : ""} ${likeAction}" data-like="${post.id}" type="button" title="Curtir" aria-pressed="${liked}">${icon("heart")} <span>${liked ? "Curtido" : "Curtir"}</span><strong>${likeTotal}</strong></button>
          <button class="ghost-button social-action" data-open-post="${post.id}" type="button" title="Comentarios">${icon("message")} <span>Comentar</span><strong>${commentTotal}</strong></button>
        </div>
        <button class="secondary-button social-action" data-profile="${author.id}" type="button">${icon("post")} <span>Perfil</span></button>
      </footer>
    </article>
  `;
}

export function renderComposer(current) {
  return `
    <form id="composerForm" class="composer">
      <div class="composer-identity">
        ${avatar(current)}
        <div>
          <strong>${escapeHtml(current.nome)}</strong>
          <span>@${escapeHtml(current.username)}</span>
        </div>
      </div>
      <div class="composer-fields">
        <textarea id="postText" class="text-area" maxlength="240" placeholder="Compartilhe uma ideia, descoberta ou conexao..."></textarea>
        <div class="composer-footer">
          <input id="postTags" class="text-input" placeholder="tags: ia, neo4j, socialgraph">
          <input id="postImageUrl" class="text-input" placeholder="link da imagem da publicacao">
          <button class="primary-button" type="submit">${icon("send")} Publicar</button>
        </div>
      </div>
    </form>
  `;
}
