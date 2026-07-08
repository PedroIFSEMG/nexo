import { db, state } from "../data/store.js";
import { icon } from "../components/icons.js";
import { avatar, escapeHtml } from "../utils/format.js";
import { getUser, userSnapshot } from "../utils/social.js";

function findLoginUser(login, password) {
  const normalized = login.trim().toLowerCase().replace(/^@/, "");
  if (password !== "nexo123") return null;
  return db.users.find((user) => user.username.toLowerCase() === normalized || user.email.toLowerCase() === normalized);
}

export function renderIdentityGate(onSuccess, message = "") {
  const gate = document.querySelector("#identityGate");
  const featured = db.users[0] || { id: "u01", nome: "Ana Silva", username: "ana.silva", cidade: "Sao Paulo", color: "#0f766e" };
  const snapshot = userSnapshot(featured.id);

  gate.innerHTML = `
    <div class="identity-bg" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="identity-card">
      <div class="identity-copy">
        <div class="identity-brand">
          <img src="assets/logonexo.png" alt="Logo Nexo">
          <span>Nexo</span>
        </div>
        <p class="eyebrow">Nexo social</p>
        <h1>Converse, descubra e acompanhe sua rede.</h1>
        <p class="identity-lead">Uma experiencia social inteligente para publicar ideias, acompanhar pessoas, descobrir conversas e transformar conexoes em contexto.</p>
        <div class="identity-steps">
          <span class="active">1. Login</span>
          <span>2. Feed vivo</span>
          <span>3. Perfis conectados</span>
        </div>
      </div>

      <div class="identity-panel">
        <form id="loginForm" class="login-form">
          <label>
            <span class="field-label">Usuario ou email</span>
            <input id="loginUser" class="text-input" autocomplete="username" placeholder="ana.silva">
          </label>
          <label>
            <span class="field-label">Senha</span>
            <input id="loginPassword" class="text-input" type="password" autocomplete="current-password" placeholder="nexo123">
          </label>
          ${message ? `<p class="login-error">${escapeHtml(message)}</p>` : ""}
          <button id="enterNetworkButton" class="primary-button enter-button" type="submit">${icon("spark")} Entrar</button>
        </form>

        <div class="identity-preview">
          <div class="identity-orbit">
            ${avatar(featured)}
            <span></span><span></span><span></span>
          </div>
          <div>
            <strong>Conta demo</strong>
            <p>@${escapeHtml(featured.username)} - senha nexo123</p>
          </div>
        </div>

        <div class="identity-metrics">
          <div><strong>${snapshot.posts}</strong><span>posts</span></div>
          <div><strong>${snapshot.followers}</strong><span>seguidores</span></div>
          <div><strong>${snapshot.following}</strong><span>seguindo</span></div>
        </div>
      </div>
    </div>
  `;

  document.querySelector("#loginForm").onsubmit = (event) => {
    event.preventDefault();
    const user = findLoginUser(document.querySelector("#loginUser").value, document.querySelector("#loginPassword").value);
    if (!user) {
      renderIdentityGate(onSuccess, "Credenciais invalidas. Use uma conta cadastrada e a senha demo.");
      return;
    }

    state.currentUserId = user.id;
    state.pendingUserId = user.id;
    state.profileUserId = user.id;
    state.queryUserId = user.id;
    state.identityConfirmed = true;
    document.querySelector("#identityGate").classList.add("is-hidden");
    document.querySelector(".app-shell").classList.remove("is-hidden");
    onSuccess();
  };
}

export function showLogin(onSuccess) {
  state.identityConfirmed = false;
  state.openDropdown = null;
  document.querySelector("#identityGate").classList.remove("is-hidden");
  document.querySelector(".app-shell").classList.add("is-hidden");
  renderIdentityGate(onSuccess);
}

export function currentUser() {
  return getUser(state.currentUserId);
}
