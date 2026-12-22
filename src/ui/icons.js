const PATHS = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h3M13 14h3M8 17h3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.6 2.6 0 1 1 4.1 2.1c-1 .7-1.7 1.2-1.7 2.4M12 17h.01"/>',
  shield: '<path d="M12 3 4.5 6v5.6c0 4.5 3.1 7.7 7.5 9.4 4.4-1.7 7.5-4.9 7.5-9.4V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7V2Z"/>',
  chat: '<path d="M4 5h16v12H9l-5 4V5Z"/><path d="M8 9h8M8 13h5"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 8h6M7 11h4"/>',
  coffee: '<path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8ZM17 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 2v3M16 3v2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2M12 2v1M22 12h-1M12 22v-1M2 12h1"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4ZM8 6H4v2a3 3 0 0 0 3 3M16 6h4v2a3 3 0 0 1-3 3M12 13v5M8 21h8M9 18h6"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10h2v4H7Z"/>',
  mask: '<path d="M4 5c4 1 12 1 16 0v6c0 4-2.6 7-5 8-1.3.5-2 .5-3 0-2.4-1-5-4-5-8V5Z"/><path d="M8 10c1-.7 2-.7 3 0M13 10c1-.7 2-.7 3 0M9 15c2 1 4 1 6 0"/>',
  alert: '<path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  volume: '<path d="M4 10v4h4l5 4V6l-5 4H4ZM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h4l5 4V6l-5 4H4ZM16 9l6 6M22 9l-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  printer: '<path d="M7 8V3h10v5M7 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3"/><rect x="7" y="14" width="10" height="7"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.4-5 6-5s6 2 6 5M16 5a3 3 0 0 1 0 6M17 15c2.4.4 4 2 4 5"/>',
  terminal: '<path d="m4 6 5 5-5 5M11 17h8"/>',
  leaf: '<path d="M20 4C11 4 5 8 5 15c0 2.5 1.5 5 4 5 7 0 11-6 11-16Z"/><path d="M4 20c3-5 7-8 12-11"/>',
};

export function icon(name, className = "") {
  const paths = PATHS[name] ?? PATHS.alert;
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
