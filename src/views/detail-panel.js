import { db, state } from "../data/store.js";
import { icon } from "../components/icons.js";
import { renderComment } from "../components/comment-card.js";
import { persistNeo4j } from "../services/api.js";
import { escapeHtml, formatDate } from "../utils/format.js";
import { getPost, getUser, postComments } from "../utils/social.js";

export function renderDetailPanel(render) {
  const panel = document.querySelector("#detailPanel");

  if (state.view === "modelagem") {
    panel.innerHTML = `
      <div class="detail-card">
        <h2>Nexo DNA</h2>
        <p class="meta">Identidade visual</p>
        <div class="logo-showcase">
          <img src="assets/logonexo.png" alt="Logo Nexo">
          <strong>Nexo</strong>
          <span>Social graph platform</span>
        </div>
      </div>
    `;
    return;
  }

  const post = getPost(state.selectedPostId) || db.posts[0];
  if (!post) {
    panel.innerHTML = `<div class="detail-empty">Sem post selecionado.</div>`;
    return;
  }

  state.selectedPostId = post.id;
  const author = getUser(post.authorId);
  const list = postComments(post.id);

  panel.innerHTML = `
    <div class="detail-card">
      <h2>Post selecionado</h2>
      <button class="detail-author text-link" data-profile="${author.id}" type="button">@${escapeHtml(author.username)} - ${formatDate(post.criadoEm)}</button>
      <p class="post-text">${escapeHtml(post.texto)}</p>
      <div class="tag-row">${(post.tags || []).map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join("")}</div>
    </div>
    <div class="detail-card">
      <h2>Comentarios</h2>
      <div class="comment-list">
        ${list.length ? list.map(renderComment).join("") : `<div class="empty-state">Sem comentarios.</div>`}
      </div>
      <form id="commentForm" class="comment-form">
        <textarea id="commentText" class="text-area" maxlength="180" placeholder="Novo comentario"></textarea>
        <button class="primary-button" type="submit">${icon("send")} Comentar</button>
      </form>
    </div>
  `;

  document.querySelector("#commentForm").onsubmit = (event) => {
    event.preventDefault();
    const text = document.querySelector("#commentText").value.trim();
    if (!text) return;

    const id = `c${String(db.comments.length + 1).padStart(2, "0")}`;
    const criadoEm = new Date().toISOString();
    const comment = {
      id,
      authorId: state.currentUserId,
      postId: post.id,
      texto: text,
      criadoEm
    };

    db.comments.push(comment);
    persistNeo4j("/api/comments", comment);
    render();
  };
}
