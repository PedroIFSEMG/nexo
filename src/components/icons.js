// Biblioteca local de icones SVG lineares usados em botoes e cards.
const iconPaths = {
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  comments: '<path d="M5 6.5h14v9H9l-4 4v-13Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  database: '<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3Zm0 0v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  follow: '<path d="M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-5 9c0-2.8 2.2-5 5-5h1.5M18 8v8M14 12h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  graph: '<path d="M7 7h10M8 17h8M7 7l4 10M17 7l-4 10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="7" r="3" fill="currentColor"/><circle cx="17" cy="7" r="3" fill="currentColor"/><circle cx="12" cy="17" r="3" fill="currentColor"/>',
  heart: '<path d="M20.5 7.5c0 5.4-8.5 10.5-8.5 10.5S3.5 12.9 3.5 7.5A4.5 4.5 0 0 1 12 5.4a4.5 4.5 0 0 1 8.5 2.1Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  chevron: '<path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-7 9 7 4 7-4M5 16l7 4 7-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3M21 4v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  message: '<path d="M5 6.5h14v9H9l-4 4v-13Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  nodes: '<path d="M7 8h10M8 17l8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="8" r="3" fill="currentColor"/><circle cx="17" cy="8" r="3" fill="currentColor"/><circle cx="8" cy="17" r="3" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  post: '<path d="M6 4h12v16H6V4Zm3 5h6M9 13h6M9 17h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  send: '<path d="m4 12 16-8-5 16-3-7-8-1Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  spark: '<path d="M12 2v5M12 17v5M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M2 12h5M17 12h5M4.9 19.1l3.5-3.5M15.6 8.4l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  users: '<path d="M16 19c0-2.2-1.8-4-4-4H8c-2.2 0-4 1.8-4 4M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 20v-1.5a3.5 3.5 0 0 0-2.4-3.3M16 4.2a3.5 3.5 0 0 1 0 6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
};

export function icon(name) {
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[name] || iconPaths.activity}</svg>`;
}
