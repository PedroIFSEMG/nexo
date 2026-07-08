import { demoPostImages } from "../data/store.js";

export const $ = (selector) => document.querySelector(selector);

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function initials(name) {
  return String(name)
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

export function normalizeImageUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^(https?:\/\/|assets\/|\/assets\/|data:image\/)/i.test(raw)) return raw;
  return "";
}

export function postImageUrl(post) {
  const provided = normalizeImageUrl(post.imagemUrl || post.imageUrl || post.imagem || post.image);
  if (provided) return provided;
  const numeric = Number(String(post.id || "").replace(/\D/g, "")) || 1;
  return demoPostImages[(numeric - 1) % demoPostImages.length];
}

export function avatar(user, size = "") {
  return `<span class="avatar ${size}" style="--avatar-color:${user.color}"><span class="avatar-initials">${initials(user.nome)}</span></span>`;
}
