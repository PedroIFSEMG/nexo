import { state } from "../data/store.js";
import { icon } from "./icons.js";
import { avatar, escapeHtml, formatDate, postImageUrl } from "../utils/format.js";
import { getPost, getUser, isFollowing, likedByCurrentUser, postComments, targetLikes, userSnapshot } from "../utils/social.js";

export function renderProfilePostTile(post) {
  const mediaUrl = postImageUrl(post);
  return `
    <article class="profile-post-tile" data-open-post="${post.id}">
      <div class="profile-post-media">
        ${mediaUrl ? `<img src="${escapeHtml(mediaUrl)}" alt="Imagem da publicacao" loading="lazy">` : `<span>${icon("post")}</span>`}
      </div>
      <div class="profile-post-copy">
        <p>${escapeHtml(post.texto)}</p>
        <div class="profile-post-meta">
          <span>${icon("heart")} ${targetLikes(post.id).length}</span>
          <span>${icon("message")} ${postComments(post.id).length}</span>
        </div>
      </div>
    </article>
  `;
}

export function renderProfileCommentTile(comment) {
  const post = getPost(comment.postId);
  const postAuthor = post ? getUser(post.authorId) : null;
  const liked = likedByCurrentUser(comment.id);
  const likeAction = state.recentAction === `like:${comment.id}` ? "interaction-pop" : "";

  return `
    <article class="profile-comment-tile">
      <div class="profile-comment-top">
        <span class="status-pill">${formatDate(comment.criadoEm)}</span>
        <button class="icon-button like-button ${liked ? "active" : ""} ${likeAction}" data-like="${comment.id}" type="button" title="Curtir comentario" aria-pressed="${liked}">${icon("heart")} <strong>${targetLikes(comment.id).length}</strong></button>
      </div>
      <p>${escapeHtml(comment.texto)}</p>
      ${post ? `<button class="profile-comment-origin" data-open-post="${post.id}" type="button">${icon("message")} Em post de @${escapeHtml(postAuthor.username)}</button>` : ""}
    </article>
  `;
}

export function renderConnectionCard(user) {
  const snapshot = userSnapshot(user.id);
  const current = user.id === state.currentUserId;
  const following = isFollowing(state.currentUserId, user.id);
  const followAction = state.recentAction === `follow:${user.id}` ? "interaction-pop" : "";

  return `
    <article class="connection-card">
      <button class="connection-user" data-profile="${user.id}" type="button">
        ${avatar(user, "small")}
        <span>
          <strong>${escapeHtml(user.nome)}</strong>
          <small>@${escapeHtml(user.username)} - ${snapshot.posts} posts</small>
        </span>
      </button>
      ${current ? `<span class="status-pill">${icon("activity")} Voce</span>` : `<button class="chip-button follow-button ${following ? "active" : ""} ${followAction}" data-follow="${user.id}" type="button" aria-pressed="${following}">${icon("follow")} ${following ? "Seguindo" : "Seguir"}</button>`}
    </article>
  `;
}
