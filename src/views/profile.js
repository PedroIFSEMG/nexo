import { state } from "../data/store.js";
import { icon } from "../components/icons.js";
import { renderConnectionCard, renderProfileCommentTile, renderProfilePostTile } from "../components/profile-card.js";
import { avatar, escapeHtml, formatDate } from "../utils/format.js";
import { commentsByUser, followersOf, followingOf, getUser, isFollowing, profilePosts } from "../utils/social.js";

export function renderProfile() {
  const profile = getUser(state.profileUserId) || getUser(state.currentUserId);
  state.profileUserId = profile.id;
  const posts = profilePosts(profile.id);
  const comments = commentsByUser(profile.id);
  const followers = followersOf(profile.id);
  const following = followingOf(profile.id);
  const selectedConnections = state.profileConnectionView === "following" ? following : followers;
  const isCurrentUser = profile.id === state.currentUserId;
  const followingProfile = isFollowing(state.currentUserId, profile.id);
  const followAction = state.recentAction === `follow:${profile.id}` ? "interaction-pop" : "";

  document.querySelector("#appView").innerHTML = `
    <section class="profile-hero">
      <div class="profile-cover" aria-hidden="true"></div>
      <div class="profile-identity">
        ${avatar(profile, "profile-avatar")}
        <div class="profile-title-block">
          <p class="eyebrow">Perfil Nexo</p>
          <h2>${escapeHtml(profile.nome)}</h2>
          <p class="meta">@${escapeHtml(profile.username)} - ${escapeHtml(profile.cidade)} - entrou em ${formatDate(profile.criadoEm)}</p>
        </div>
        ${isCurrentUser ? `<span class="status-pill">${icon("activity")} Perfil ativo</span>` : `<button class="chip-button follow-button ${followingProfile ? "active" : ""} ${followAction}" data-follow="${profile.id}" type="button" aria-pressed="${followingProfile}">${icon("follow")} ${followingProfile ? "Seguindo" : "Seguir"}</button>`}
      </div>
      <div class="profile-stats-grid">
        <div class="profile-stat-card"><strong>${posts.length}</strong><span>publicacoes</span></div>
        <div class="profile-stat-card"><strong>${comments.length}</strong><span>comentarios</span></div>
        <button class="profile-stat-card action ${state.profileConnectionView === "following" ? "active" : ""}" data-profile-connection="following" type="button"><strong>${following.length}</strong><span>seguindo</span></button>
        <button class="profile-stat-card action ${state.profileConnectionView === "followers" ? "active" : ""}" data-profile-connection="followers" type="button"><strong>${followers.length}</strong><span>seguidores</span></button>
      </div>
    </section>

    <section class="profile-section">
      <div class="section-heading">
        <div><p class="eyebrow">Publicacoes</p><h2>Grade de posts</h2></div>
        <span class="status-pill">${posts.length} itens</span>
      </div>
      <div class="profile-post-grid">
        ${posts.length ? posts.map(renderProfilePostTile).join("") : `<div class="empty-state">Este perfil ainda nao publicou.</div>`}
      </div>
    </section>

    <section class="profile-section">
      <div class="section-heading">
        <div><p class="eyebrow">Comentarios</p><h2>Interacoes em posts</h2></div>
        <span class="status-pill">${comments.length} comentarios</span>
      </div>
      <div class="profile-comment-grid">
        ${comments.length ? comments.map(renderProfileCommentTile).join("") : `<div class="empty-state">Este perfil ainda nao comentou.</div>`}
      </div>
    </section>

    <section class="profile-section profile-connections">
      <div class="section-heading">
        <div><p class="eyebrow">Conexoes</p><h2>${state.profileConnectionView === "following" ? "Seguindo" : "Seguidores"}</h2></div>
        <div class="segmented">
          <button class="${state.profileConnectionView === "followers" ? "active" : ""}" data-profile-connection="followers" type="button">Seguidores</button>
          <button class="${state.profileConnectionView === "following" ? "active" : ""}" data-profile-connection="following" type="button">Seguindo</button>
        </div>
      </div>
      <div class="connection-grid">
        ${selectedConnections.length ? selectedConnections.map(renderConnectionCard).join("") : `<div class="empty-state">Nenhuma conexao nesta lista.</div>`}
      </div>
    </section>
  `;
}
