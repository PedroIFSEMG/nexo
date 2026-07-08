import { state } from "../data/store.js";

export function canUseApi() {
  return window.location.protocol === "http:" || window.location.protocol === "https:";
}

export async function apiRequest(path, options = {}) {
  if (!canUseApi()) throw new Error("Abra pelo servidor Node para usar o Neo4j Aura.");

  const response = await fetch(path, {
    method: options.method || "GET",
    headers: { "Content-Type": "application/json" },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Falha na API.");
  return payload;
}

export async function persistNeo4j(path, body) {
  if (state.dataSource !== "neo4j-aura") return;

  try {
    await apiRequest(path, {
      method: "POST",
      body
    });
  } catch (error) {
    state.dataSource = "local";
    state.neo4jStatus = "Aura offline";
    console.warn(error.message);
  }
}
