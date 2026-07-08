import { applyRemoteData, ensureSelectedIdsExist, state } from "./data/store.js";
import { attachGlobalActions } from "./actions/events.js";
import { apiRequest, canUseApi } from "./services/api.js";
import { renderDetailPanel } from "./views/detail-panel.js";
import { renderFeed } from "./views/feed.js";
import { renderIdentityGate, showLogin } from "./views/login.js";
import { renderModelagem } from "./views/modeling.js";
import { renderProfile } from "./views/profile.js";
import { renderConsultas } from "./views/queries.js";
import { renderConnectionStatus, renderNav, renderStats, renderUserSelect, renderViewTitle } from "./views/shell.js";
import { renderUsuarios } from "./views/users.js";

function logout() {
  showLogin(render);
}

async function loadNeo4jData() {
  if (!canUseApi()) {
    renderConnectionStatus();
    return;
  }

  try {
    const health = await apiRequest("/api/health");
    if (!health.ok) {
      state.dataSource = "local";
      state.neo4jStatus = "Aura sem senha";
      renderConnectionStatus();
      return;
    }

    const data = await apiRequest("/api/social-data");
    if (Array.isArray(data.users) && data.users.length) {
      applyRemoteData(data);
      state.dataSource = "neo4j-aura";
      state.neo4jStatus = "Aura conectado";
      renderIdentityGate(render);
      render();
      return;
    }

    state.dataSource = "local";
    state.neo4jStatus = "Aura sem dados";
    renderConnectionStatus();
  } catch (error) {
    state.dataSource = "local";
    state.neo4jStatus = "Modo local";
    renderConnectionStatus();
    console.warn(error.message);
  }
}

export function render() {
  ensureSelectedIdsExist();
  renderViewTitle();
  renderConnectionStatus();
  renderUserSelect(logout);
  renderNav(render);
  renderStats();

  if (state.view === "feed") renderFeed(render);
  if (state.view === "perfil") renderProfile();
  if (state.view === "usuarios") renderUsuarios(render);
  if (state.view === "consultas") renderConsultas(render);
  if (state.view === "modelagem") renderModelagem();

  renderDetailPanel(render);
  attachGlobalActions(render);
}

renderIdentityGate(render);
render();
loadNeo4jData();
