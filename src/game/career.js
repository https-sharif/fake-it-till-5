import { ENDINGS } from "./content.js";

export const CAREER_KEY = "fakeItTill5.career.v1";

const GRADE_RANK = { F: 0, D: 1, C: 2, B: 3, A: 4, S: 5 };

function emptyCareer() {
  return {
    shifts: 0,
    bestScore: 0,
    bestGrade: null,
    endingsSeen: [],
    propsMastered: [],
    totals: {
      larpBits: 0,
      tasks: 0,
      directives: 0,
      aiPrompts: 0,
      cabinetCapers: 0,
      chatMessages: 0,
    },
    daily: {
      date: null,
      best: 0,
      streak: 0,
    },
  };
}

function normalizeCareer(raw) {
  const base = emptyCareer();
  if (!raw || typeof raw !== "object") return base;
  return {
    ...base,
    ...raw,
    endingsSeen: Array.isArray(raw.endingsSeen) ? [...new Set(raw.endingsSeen)] : [],
    propsMastered: Array.isArray(raw.propsMastered) ? [...new Set(raw.propsMastered)] : [],
    totals: { ...base.totals, ...(raw.totals ?? {}) },
    daily: { ...base.daily, ...(raw.daily ?? {}) },
  };
}

export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function previousDateKey(dateKey) {
  if (!dateKey) return null;
  const date = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setDate(date.getDate() - 1);
  return formatDateKey(date);
}

export function loadCareer(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem?.(CAREER_KEY);
    return normalizeCareer(raw ? JSON.parse(raw) : null);
  } catch {
    return emptyCareer();
  }
}

export function saveCareer(career, storage = globalThis.localStorage) {
  try {
    storage?.setItem?.(CAREER_KEY, JSON.stringify(normalizeCareer(career)));
    return true;
  } catch {
    return false;
  }
}

export const CAREER_ACHIEVEMENTS = [
  {
    id: "first_shift",
    name: "Badge Printed",
    description: "Survive and finish a complete shift.",
    progress: (career) => `${Math.min(career.shifts, 1)}/1`,
    complete: (career) => career.shifts >= 1,
  },
  {
    id: "method_actor",
    name: "Method Actor",
    description: "Perform 10 LARP bits across all your shifts.",
    progress: (career) => `${Math.min(career.totals.larpBits, 10)}/10`,
    complete: (career) => career.totals.larpBits >= 10,
  },
  {
    id: "task_runner",
    name: "Floor Runner",
    description: "Complete 10 side jobs.",
    progress: (career) => `${Math.min(career.totals.tasks, 10)}/10`,
    complete: (career) => career.totals.tasks >= 10,
  },
  {
    id: "boss_drawer",
    name: "Boss's Drawer",
    description: "Successfully fiddle with Michael's filing cabinet.",
    progress: (career) => `${Math.min(career.totals.cabinetCapers, 1)}/1`,
    complete: (career) => career.totals.cabinetCapers >= 1,
  },
  {
    id: "prompt_engineer",
    name: "Prompt Engineer",
    description: "Spend 10 credits on NORTHSTAR AI.",
    progress: (career) => `${Math.min(career.totals.aiPrompts, 10)}/10`,
    complete: (career) => career.totals.aiPrompts >= 10,
  },
  {
    id: "directive_runner",
    name: "Directive Runner",
    description: "Complete 5 randomized shift directives.",
    progress: (career) => `${Math.min(career.totals.directives, 5)}/5`,
    complete: (career) => career.totals.directives >= 5,
  },
  {
    id: "ending_hunter",
    name: "Résumé Builder",
    description: "Discover 4 different endings.",
    progress: (career) => `${Math.min(career.endingsSeen.length, 4)}/4`,
    complete: (career) => career.endingsSeen.length >= 4,
  },
  {
    id: "floor_legend",
    name: "Floor Legend",
    description: "Complete 5 shifts. The office starts telling stories.",
    progress: (career) => `${Math.min(career.shifts, 5)}/5`,
    complete: (career) => career.shifts >= 5,
  },
];

export function getCareerAchievements(career) {
  return CAREER_ACHIEVEMENTS.map((achievement) => ({
    ...achievement,
    done: achievement.complete(career),
    progressLabel: achievement.progress(career),
  }));
}

export function recordCareerRun(state, storage = globalThis.localStorage) {
  const before = loadCareer(storage);
  const ending = state?.ending;
  if (!ending) {
    return { career: before, newBest: false, newEnding: false, newAchievements: [] };
  }

  const stats = ending.stats ?? {};
  const career = normalizeCareer(before);
  career.shifts += 1;
  const newBest = ending.total > career.bestScore;
  career.bestScore = Math.max(career.bestScore, ending.total);
  if (!career.bestGrade || GRADE_RANK[ending.grade] > (GRADE_RANK[career.bestGrade] ?? 0)) {
    career.bestGrade = ending.grade;
  }

  const newEnding = !career.endingsSeen.includes(ending.id);
  if (newEnding) career.endingsSeen.push(ending.id);
  for (const propId of Object.keys(state.larpUses ?? {})) {
    if (state.larpUses[propId] > 0 && !career.propsMastered.includes(propId)) career.propsMastered.push(propId);
  }

  career.totals.larpBits += stats.larpBits ?? 0;
  career.totals.tasks += stats.sideTasksCompleted ?? 0;
  career.totals.directives += stats.directivesCompleted ?? 0;
  career.totals.aiPrompts += stats.aiUses ?? 0;
  career.totals.chatMessages += stats.chatMessages ?? 0;
  career.totals.cabinetCapers += stats.sideTasks?.caper === "done" ? 1 : 0;

  if (state.mode === "daily" && state.dailyKey) {
    if (career.daily.date === state.dailyKey) {
      career.daily.best = Math.max(career.daily.best, ending.total);
    } else {
      const consecutive = previousDateKey(state.dailyKey) === career.daily.date;
      career.daily = {
        date: state.dailyKey,
        best: ending.total,
        streak: consecutive ? career.daily.streak + 1 : 1,
      };
    }
  }

  const beforeAchievements = new Set(getCareerAchievements(before).filter((item) => item.done).map((item) => item.id));
  const newAchievements = getCareerAchievements(career).filter((item) => item.done && !beforeAchievements.has(item.id));
  saveCareer(career, storage);
  return { career, newBest, newEnding, newAchievements };
}

export function getEndingDiscovery(career) {
  const seen = new Set(career?.endingsSeen ?? []);
  return Object.values(ENDINGS).map((ending) => ({
    id: ending.id,
    title: ending.title,
    accent: ending.accent,
    discovered: seen.has(ending.id),
  }));
}
