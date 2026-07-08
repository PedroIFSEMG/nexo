import { db, state } from "../data/store.js";
import { persistNeo4j } from "../services/api.js";

function toggleLike(targetId, render) {
  const index = db.likes.findIndex((like) => like.userId === state.currentUserId && like.targetId === targetId);
  if (index >= 0) {
    db.likes.splice(index, 1);
  } else {
    db.likes.push({ userId: state.currentUserId, targetId, criadoEm: new Date().toISOString() });
  }

  persistNeo4j("/api/likes/toggle", { userId: state.currentUserId, targetId });
  state.recentAction = `like:${targetId}`;
  render();
  window.setTimeout(() => {
    if (state.recentAction === `like:${targetId}`) state.recentAction = "";
  }, 420);
}

function toggleFollow(targetId, render) {
  const index = db.follows.findIndex((follow) => follow.from === state.currentUserId && follow.to === targetId);
  if (index >= 0) {
    db.follows.splice(index, 1);
  } else if (targetId !== state.currentUserId) {
    db.follows.push({ from: state.currentUserId, to: targetId, desde: new Date().toISOString().slice(0, 10) });
  }

  persistNeo4j("/api/follows/toggle", { from: state.currentUserId, to: targetId });
  state.recentAction = `follow:${targetId}`;
  render();
  window.setTimeout(() => {
    if (state.recentAction === `follow:${targetId}`) state.recentAction = "";
  }, 420);
}

export function attachGlobalActions(render) {
  document.querySelectorAll("[data-like]").forEach((button) => {
    button.onclick = () => toggleLike(button.dataset.like, render);
  });

  document.querySelectorAll("[data-open-post]").forEach((button) => {
    button.onclick = () => {
      state.selectedPostId = button.dataset.openPost;
      render();
    };
  });

  document.querySelectorAll("[data-profile]").forEach((button) => {
    button.onclick = () => {
      state.profileUserId = button.dataset.profile;
      state.queryUserId = button.dataset.profile;
      state.profileConnectionView = "followers";
      state.view = "perfil";
      render();
    };
  });

  document.querySelectorAll("[data-profile-connection]").forEach((button) => {
    button.onclick = () => {
      state.profileConnectionView = button.dataset.profileConnection;
      render();
      document.querySelector(".profile-connections")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
  });

  document.querySelectorAll("[data-follow]").forEach((button) => {
    button.onclick = () => toggleFollow(button.dataset.follow, render);
  });
}
