import { db, state } from "../data/store.js";
import { icon } from "../components/icons.js";
import { persistNeo4j } from "../services/api.js";
import { avatar, escapeHtml } from "../utils/format.js";
import { isFollowing } from "../utils/social.js";

function renderUserRow(user) {
  const userPosts = db.posts.filter((post) => post.authorId === user.id).length;
  const followers = db.follows.filter((follow) => follow.to === user.id).length;
  const current = user.id === state.currentUserId;
  const following = isFollowing(state.currentUserId, user.id);
  const followAction = state.recentAction === `follow:${user.id}` ? "interaction-pop" : "";

  return `
    <div class="user-row">
      <button class="user-main author-link" data-profile="${user.id}" type="button">
        ${avatar(user)}
        <span>
          <span class="author-name">${escapeHtml(user.nome)}</span>
          <span class="meta">@${escapeHtml(user.username)} - ${escapeHtml(user.cidade)} - ${userPosts} posts - ${followers} seguidores</span>
        </span>
      </button>
      <div class="inline-actions">
        <button class="secondary-button" data-profile="${user.id}" type="button">${icon("post")} Perfil</button>
        ${current ? `<span class="status-pill">${icon("activity")} Ativo</span>` : `<button class="chip-button follow-button ${following ? "active" : ""} ${followAction}" data-follow="${user.id}" type="button" aria-pressed="${following}">${icon("follow")} ${following ? "Seguindo" : "Seguir"}</button>`}
      </div>
    </div>
  `;
}

function addUser(render) {
  const name = document.querySelector("#newName").value.trim();
  const username = document.querySelector("#newUsername").value.trim().replace(/^@/, "");
  const cidade = document.querySelector("#newCity").value.trim();
  const email = document.querySelector("#newEmail").value.trim();
  if (!name || !username || !cidade || !email) return;

  const exists = db.users.some((user) => user.username === username || user.email === email);
  if (exists) return;

  const id = `u${String(db.users.length + 1).padStart(2, "0")}`;
  const criadoEm = new Date().toISOString();
  const user = {
    id,
    nome: name,
    username,
    email,
    cidade,
    criadoEm,
    color: ["#0f766e", "#c2410c", "#2f855a", "#805ad5", "#b7791f"][db.users.length % 5]
  };

  db.users.push(user);
  persistNeo4j("/api/users", user);
  state.profileUserId = id;
  state.view = "perfil";
  render();
}

export function renderUsuarios(render) {
  document.querySelector("#appView").innerHTML = `
    <div class="user-tools">
      <div class="metric-grid">
        <div class="metric-card"><strong>${db.users.length}</strong><span>${icon("users")} Pessoas</span></div>
        <div class="metric-card"><strong>${db.posts.length}</strong><span>${icon("post")} Publicacoes</span></div>
        <div class="metric-card"><strong>${db.comments.length}</strong><span>${icon("comments")} Comentarios</span></div>
        <div class="metric-card"><strong>${db.follows.length}</strong><span>${icon("graph")} Relacoes SEGUE</span></div>
      </div>
      <form id="newUserForm" class="user-form">
        <input class="text-input" id="newName" placeholder="Nome">
        <input class="text-input" id="newUsername" placeholder="username">
        <input class="text-input" id="newCity" placeholder="cidade">
        <input class="text-input" id="newEmail" placeholder="email">
        <button class="primary-button" type="submit">${icon("plus")} Adicionar</button>
      </form>
    </div>
    <div class="user-list">
      ${db.users.map(renderUserRow).join("")}
    </div>
  `;

  document.querySelector("#newUserForm").onsubmit = (event) => {
    event.preventDefault();
    addUser(render);
  };
}
