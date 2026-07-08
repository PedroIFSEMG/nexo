import { db, state, viewTitles } from "../data/store.js";
import { icon } from "../components/icons.js";
import { avatar, escapeHtml } from "../utils/format.js";
import { getUser, userSnapshot } from "../utils/social.js";

export function renderConnectionStatus() {
  const target = document.querySelector("#neo4jStatus");
  if (!target) return;
  target.textContent = state.dataSource === "neo4j-aura" ? "Online" : "Modo local";
  target.title = state.neo4jStatus;
  target.classList.toggle("is-live", state.dataSource === "neo4j-aura");
  target.classList.toggle("is-local", state.dataSource !== "neo4j-aura");
}

export function renderUserSelect(onLogout) {
  const target = document.querySelector("#currentUserSelect");
  const current = getUser(state.currentUserId);
  const snapshot = userSnapshot(current.id);

  target.innerHTML = `
    <div class="session-card">
      <div class="session-user">
        ${avatar(current, "small")}
        <span>
          <strong>${escapeHtml(current.nome)}</strong>
          <small>@${escapeHtml(current.username)}</small>
        </span>
      </div>
      <div class="session-stats">
        <span>${snapshot.posts} posts</span>
        <span>${snapshot.followers} seguidores</span>
      </div>
      <button class="ghost-button session-logout" id="logoutButton" type="button">${icon("logout")} Sair</button>
    </div>
  `;

  document.querySelector("#logoutButton").onclick = onLogout;
}

export function renderNav(render) {
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
    button.onclick = () => {
      state.view = button.dataset.view;
      render();
    };
  });
}

export function renderStats() {
  const current = getUser(state.currentUserId);
  const snapshot = userSnapshot(current.id);
  const stats = [
    ["users", "Pessoas", db.users.length],
    ["post", "Publicacoes", db.posts.length],
    ["comments", "Comentarios", db.comments.length],
    ["heart", "Curtidas", db.likes.length],
    ["follow", "Seguindo", snapshot.following],
    ["nodes", "Seguidores", snapshot.followers]
  ];

  document.querySelector("#statsPanel").innerHTML = stats
    .map(([iconName, label, value]) => `
      <div class="stat-row">
        <span class="stat-icon">${icon(iconName)}</span>
        <span>${label}</span>
        <strong>${value}</strong>
      </div>
    `)
    .join("");
}

export function renderViewTitle() {
  document.querySelector("#viewTitle").textContent = viewTitles[state.view];
}
