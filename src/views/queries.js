import { db, state } from "../data/store.js";
import { escapeHtml } from "../utils/format.js";
import { feedPosts, getUser, postComments, searchUsers, targetLikes } from "../utils/social.js";

function renderPostsTable(list) {
  if (!list.length) return `<div class="empty-state">Sem resultados.</div>`;
  return `
    <table class="result-table">
      <thead>
        <tr><th>Post</th><th>Autor</th><th>Texto</th><th>Curtidas</th><th>Comentarios</th></tr>
      </thead>
      <tbody>
        ${list.map((post) => {
          const author = getUser(post.authorId);
          return `
            <tr>
              <td>${post.id}</td>
              <td>@${escapeHtml(author.username)}</td>
              <td>${escapeHtml(post.texto)}</td>
              <td>${targetLikes(post.id).length}</td>
              <td>${postComments(post.id).length}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

function renderCommentsTable(list) {
  if (!list.length) return `<div class="empty-state">Sem comentarios.</div>`;
  return `
    <table class="result-table">
      <thead>
        <tr><th>Comentario</th><th>Autor</th><th>Texto</th><th>Curtidas</th></tr>
      </thead>
      <tbody>
        ${list.map((comment) => {
          const author = getUser(comment.authorId);
          return `
            <tr>
              <td>${comment.id}</td>
              <td>@${escapeHtml(author.username)}</td>
              <td>${escapeHtml(comment.texto)}</td>
              <td>${targetLikes(comment.id).length}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

function renderUsersTable(list) {
  if (!list.length) return `<div class="empty-state">Nenhum usuário encontrado.</div>`;
  return `
    <div class="result-table-wrap">
      <table class="result-table">
        <thead>
          <tr><th>Usuário</th><th>@username</th><th>E-mail</th><th>Cidade</th><th>Ação</th></tr>
        </thead>
        <tbody>
          ${list.map((user) => `
            <tr>
              <td>${escapeHtml(user.nome)}</td>
              <td>@${escapeHtml(user.username)}</td>
              <td>${escapeHtml(user.email)}</td>
              <td>${escapeHtml(user.cidade)}</td>
              <td><button class="ghost-button" data-query-profile="${user.id}" type="button">Ver perfil</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function bindUserResultActions(render) {
  document.querySelectorAll("[data-query-profile]").forEach((button) => {
    button.onclick = () => {
      state.profileUserId = button.dataset.queryProfile;
      state.queryUserId = button.dataset.queryProfile;
      state.view = "perfil";
      render();
    };
  });
}

export function renderConsultas(render) {
  const userOptions = db.users.map((user) => `<option value="${user.id}">${escapeHtml(user.nome)}</option>`).join("");
  const postOptions = db.posts.map((post) => `<option value="${post.id}">${post.id} - ${escapeHtml(post.texto.slice(0, 34))}</option>`).join("");
  const postsByUser = db.posts
    .filter((post) => post.authorId === state.queryUserId)
    .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
  const usersFound = searchUsers(state.querySearchTerm);

  document.querySelector("#appView").innerHTML = `
    <section class="query-panel">
      <h2>Descobrir conversas</h2>
      <div class="query-controls">
        <label>
          <span class="field-label">Buscar usuários</span>
          <input id="queryUserSearch" class="text-input" value="${escapeHtml(state.querySearchTerm)}" placeholder="nome, @username, e-mail ou cidade">
        </label>
        <label>
          <span class="field-label">Perfil</span>
          <select id="queryUser" class="select-control">${userOptions}</select>
        </label>
        <label>
          <span class="field-label">Post em destaque</span>
          <select id="queryPost" class="select-control">${postOptions}</select>
        </label>
        <label>
          <span class="field-label">Feed</span>
          <select id="queryFeedMode" class="select-control">
            <option value="cronologico">Recentes</option>
            <option value="engajamento">Engajamento</option>
          </select>
        </label>
      </div>
    </section>
    <section class="query-panel">
      <h2>Busca de usuários</h2>
      <p id="userSearchSummary" class="query-summary">${usersFound.length} resultado(s) para ${state.querySearchTerm ? `“${escapeHtml(state.querySearchTerm)}”` : "todos os usuários"}.</p>
      <div id="userSearchResults">${renderUsersTable(usersFound)}</div>
    </section>
    <section class="query-panel">
      <h2>Publicacoes do perfil</h2>
      ${renderPostsTable(postsByUser)}
    </section>
    <section class="query-panel">
      <h2>Comentarios em destaque</h2>
      ${renderCommentsTable(postComments(state.queryPostId))}
    </section>
    <section class="query-panel">
      <h2>Feed recomendado</h2>
      ${renderPostsTable(feedPosts())}
    </section>
  `;

  document.querySelector("#queryUser").value = state.queryUserId;
  document.querySelector("#queryPost").value = state.queryPostId;
  document.querySelector("#queryFeedMode").value = state.feedMode;
  bindUserResultActions(render);

  document.querySelector("#queryUserSearch").oninput = (event) => {
    state.querySearchTerm = event.target.value;
    const matches = searchUsers(state.querySearchTerm);
    document.querySelector("#userSearchSummary").textContent = `${matches.length} resultado(s) para ${state.querySearchTerm ? `“${state.querySearchTerm}”` : "todos os usuários"}.`;
    document.querySelector("#userSearchResults").innerHTML = renderUsersTable(matches);
    bindUserResultActions(render);
  };

  document.querySelector("#queryUser").onchange = (event) => {
    state.queryUserId = event.target.value;
    render();
  };
  document.querySelector("#queryPost").onchange = (event) => {
    state.queryPostId = event.target.value;
    state.selectedPostId = event.target.value;
    render();
  };
  document.querySelector("#queryFeedMode").onchange = (event) => {
    state.feedMode = event.target.value;
    render();
  };
}
