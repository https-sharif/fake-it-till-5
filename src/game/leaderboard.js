import { LEADERBOARD_KEY } from "./content.js";

function safeStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function sanitizeInitials(value) {
  const cleaned = String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 3);
  return cleaned || "YOU";
}

export function normalizeEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const score = Math.round(Number(entry.score));
  if (!Number.isFinite(score) || score < 0) return null;
  return {
    initials: sanitizeInitials(entry.initials),
    score: Math.min(1000, score),
    ending: String(entry.ending ?? "Shift Complete").slice(0, 60),
    endingId: String(entry.endingId ?? "quiet_achiever").slice(0, 40),
    date: String(entry.date ?? new Date().toISOString()),
  };
}

export function sortLeaderboard(entries) {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return String(a.date).localeCompare(String(b.date));
  });
}

export function loadLeaderboard(storage = null) {
  const store = safeStorage(storage);
  if (!store) return [];
  try {
    const raw = store.getItem(LEADERBOARD_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return sortLeaderboard(parsed.map(normalizeEntry).filter(Boolean)).slice(0, 10);
  } catch {
    return [];
  }
}

export function saveToLeaderboard(entry, storage = null) {
  const store = safeStorage(storage);
  const normalized = normalizeEntry(entry);
  if (!normalized) return { entries: loadLeaderboard(store), rank: -1, saved: false };
  const current = loadLeaderboard(store);
  const entries = sortLeaderboard([...current, normalized]).slice(0, 10);
  if (store) {
    try {
      store.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
    } catch {
      return { entries: current, rank: -1, saved: false };
    }
  }
  const rank = entries.findIndex(
    (item) => item.date === normalized.date && item.score === normalized.score && item.initials === normalized.initials,
  );
  return { entries, rank, saved: rank >= 0 };
}
