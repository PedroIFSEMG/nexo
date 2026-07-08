import { db, state } from "../data/store.js";
import { icon } from "../components/icons.js";
import { renderComposer, renderPostCard } from "../components/post-card.js";
import { persistNeo4j } from "../services/api.js";
import { avatar, escapeHtml, normalizeImageUrl } from "../utils/format.js";
import { feedPosts, getUser, userSnapshot } from "../utils/social.js";

function renderStories() {
  const followedIds = db.follows
    .filter((follow) => follow.from === state.currentUserId)
    .map((follow) => follow.to);
  const storyUsers = [getUser(state.currentUserId)]
    .concat(followedIds.map(getUser).filter(Boolean))
    .slice(0, 8);

  return `
    <div class="social-rail" aria-label="Perfis conectados">
      ${storyUsers.map((user, index) => {
        const snapshot = userSnapshot(user.id);
        return `
          <button class="story-node ${index === 0 ? "active" : ""}" data-profile="${user.id}" type="button" title="Abrir perfil de ${escapeHtml(user.nome)}">
            ${avatar(user)}
            <span>${escapeHtml(user.nome.split(" ")[0])}</span>
            <small>${snapshot.posts} posts</small>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

export function renderFeed(render) {
  const current = getUser(state.currentUserId);
  const list = feedPosts();

  document.querySelector("#appView").innerHTML = `
    <div class="section-toolbar social-header">
      <div>
        <h2>Para voce, @${escapeHtml(current.username)}</h2>
        <p class="muted">${db.follows.filter((follow) => follow.from === current.id).length} perfis seguidos - ${list.length} publicacoes no grafo</p>
      </div>
      <div class="segmented">
        <button class="${state.feedMode === "cronologico" ? "active" : ""}" data-feed-mode="cronologico" type="button">Recentes</button>
        <button class="${state.feedMode === "engajamento" ? "active" : ""}" data-feed-mode="engajamento" type="button">Engajamento</button>
      </div>
    </div>
    ${renderStories()}
    ${renderComposer(current)}
    <div class="feed-list">
      ${list.length ? list.map(renderPostCard).join("") : `<div class="empty-state">Nenhum post no feed.</div>`}
    </div>
  `;

  document.querySelectorAll("[data-feed-mode]").forEach((button) => {
    button.onclick = () => {
      state.feedMode = button.dataset.feedMode;
      render();
    };
  });

  document.querySelector("#composerForm").onsubmit = (event) => {
    event.preventDefault();
    const text = document.querySelector("#postText").value.trim();
    const tags = document.querySelector("#postTags").value.split(",").map((tag) => tag.trim()).filter(Boolean);
    const imagemUrl = normalizeImageUrl(document.querySelector("#postImageUrl").value);
    if (!text) return;

    const id = `p${String(db.posts.length + 1).padStart(2, "0")}`;
    const criadoEm = new Date().toISOString();
    const post = {
      id,
      authorId: state.currentUserId,
      texto: text,
      tags: tags.length ? tags : ["postagem"],
      imagemUrl,
      criadoEm
    };

    db.posts.unshift(post);
    persistNeo4j("/api/posts", post);
    state.selectedPostId = id;
    render();
  };
}
