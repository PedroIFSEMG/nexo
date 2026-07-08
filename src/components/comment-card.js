import { state } from "../data/store.js";
import { icon } from "./icons.js";
import { avatar, escapeHtml, formatDate } from "../utils/format.js";
import { getUser, likedByCurrentUser, targetLikes } from "../utils/social.js";

export function renderComment(comment) {
  const author = getUser(comment.authorId);
  const liked = likedByCurrentUser(comment.id);
  const likeAction = state.recentAction === `like:${comment.id}` ? "interaction-pop" : "";

  return `
    <div class="comment-row">
      <button class="avatar-button" data-profile="${author.id}" type="button">${avatar(author, "small")}</button>
      <div class="comment-body">
        <button class="author-name text-link" data-profile="${author.id}" type="button">${escapeHtml(author.nome)}</button>
        <p>${escapeHtml(comment.texto)}</p>
        <div class="inline-actions">
          <span class="meta">${formatDate(comment.criadoEm)}</span>
          <button class="icon-button like-button ${liked ? "active" : ""} ${likeAction}" data-like="${comment.id}" type="button" title="Curtir comentario" aria-pressed="${liked}">${icon("heart")} <strong>${targetLikes(comment.id).length}</strong></button>
        </div>
      </div>
    </div>
  `;
}
