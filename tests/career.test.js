import test from "node:test";
import assert from "node:assert/strict";
import { GameState } from "../src/game/GameState.js";
import { ENDINGS } from "../src/game/content.js";
import {
  CAREER_KEY,
  formatDateKey,
  getCareerAchievements,
  getEndingDiscovery,
  loadCareer,
  recordCareerRun,
  saveCareer,
} from "../src/game/career.js";

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function startedState(seed) {
  const state = new GameState(seed);
  state.startRun(seed);
  state.chooseIntroMichael("lie");
  state.chooseIntroAlex("confess");
  state.chooseIntroAssignment("accept");
  state.pendingEventId = null;
  return state;
}

test("career runs persist totals, ending discovery, props, and achievements", () => {
  const storage = createMemoryStorage();
  const state = startedState(101);
  state.larpUses = { office_plant: 4, hr_filing: 4, manager_pc: 2 };
  state.sideTasks = { projector: "done", filing: "done", snoop: "done", caper: "done", spin: "done" };
  state.directiveIds = ["hot_act", "cabinet_fiddler"];
  state.flags.hotBitWatched = true;
  state.flags.fiddledCabinet = true;
  state.automationDone = true;
  state.finish("finish");

  const record = recordCareerRun(state, storage);
  assert.equal(record.newBest, true);
  assert.equal(record.newEnding, true);
  assert.equal(record.career.shifts, 1);
  assert.equal(record.career.bestScore, state.ending.total);
  assert.equal(record.career.bestGrade, state.ending.grade);
  assert.deepEqual(record.career.endingsSeen, [state.ending.id]);
  assert.deepEqual([...record.career.propsMastered].sort(), ["hr_filing", "manager_pc", "office_plant"]);
  assert.equal(record.career.totals.larpBits, 10);
  assert.equal(record.career.totals.tasks, 5);
  assert.equal(record.career.totals.directives, 2);
  assert.equal(record.career.totals.cabinetCapers, 1);
  assert.ok(record.career.totals.chatMessages > 0);
  assert.deepEqual(
    record.newAchievements.map((achievement) => achievement.id),
    ["first_shift", "method_actor", "boss_drawer"],
  );

  const persisted = loadCareer(storage);
  assert.deepEqual(persisted, record.career);
  const achievements = getCareerAchievements(persisted);
  assert.equal(achievements.find((achievement) => achievement.id === "task_runner").progressLabel, "5/10");
  const discovery = getEndingDiscovery(persisted);
  assert.equal(discovery.length, Object.keys(ENDINGS).length);
  assert.equal(discovery.filter((ending) => ending.discovered).length, 1);
});

test("later runs add new endings without duplicating discovery entries", () => {
  const storage = createMemoryStorage();
  const firstState = startedState(102);
  firstState.finish("finish");
  const first = recordCareerRun(firstState, storage);

  const burnoutRun = {
    ending: { ...firstState.ending, id: "burnout", title: ENDINGS.burnout.title, total: 0, grade: "F" },
    larpUses: {},
    mode: "standard",
    dailyKey: null,
  };
  const second = recordCareerRun(burnoutRun, storage);
  assert.equal(second.newEnding, true);
  assert.equal(second.newBest, false);
  assert.equal(second.career.shifts, 2);
  assert.equal(second.career.bestScore, first.career.bestScore);
  assert.equal(new Set(second.career.endingsSeen).size, 2);

  const repeated = recordCareerRun(burnoutRun, storage);
  assert.equal(repeated.newEnding, false);
  assert.equal(repeated.career.shifts, 3);
  assert.equal(repeated.career.endingsSeen.length, 2);
});

test("daily shifts keep the day's best score and advance consecutive-day streaks", () => {
  const storage = createMemoryStorage();
  const base = startedState(103);
  base.finish("finish");
  const ending = base.ending;

  const dayOne = recordCareerRun(
    { ending: { ...ending, total: 620 }, larpUses: {}, mode: "daily", dailyKey: "2026-03-10" },
    storage,
  );
  assert.deepEqual(dayOne.career.daily, { date: "2026-03-10", best: 620, streak: 1 });

  const dayOneRetry = recordCareerRun(
    { ending: { ...ending, total: 700 }, larpUses: {}, mode: "daily", dailyKey: "2026-03-10" },
    storage,
  );
  assert.deepEqual(dayOneRetry.career.daily, { date: "2026-03-10", best: 700, streak: 1 });

  const dayTwo = recordCareerRun(
    { ending: { ...ending, total: 500 }, larpUses: {}, mode: "daily", dailyKey: "2026-03-11" },
    storage,
  );
  assert.deepEqual(dayTwo.career.daily, { date: "2026-03-11", best: 500, streak: 2 });
});

test("daily runs use a shared date seed and career storage recovers from corrupt data", () => {
  const first = new GameState();
  first.startRun("2026-03-10", { mode: "daily", dailyKey: "2026-03-10" });
  const second = new GameState();
  second.startRun("2026-03-10", { mode: "daily", dailyKey: "2026-03-10" });
  assert.equal(first.mode, "daily");
  assert.equal(first.dailyKey, "2026-03-10");
  assert.deepEqual(first.eventDeck, second.eventDeck);
  assert.deepEqual(first.directiveIds, second.directiveIds);
  assert.equal(first.twist.id, second.twist.id);

  const storage = createMemoryStorage();
  storage.setItem(CAREER_KEY, "{not-json");
  const fallback = loadCareer(storage);
  assert.equal(fallback.shifts, 0);
  assert.deepEqual(fallback.endingsSeen, []);
  assert.equal(formatDateKey(new Date(2026, 0, 5)), "2026-01-05");

  assert.equal(saveCareer({ shifts: 2, endingsSeen: ["exposed", "exposed"], totals: { larpBits: 4 } }, storage), true);
  const normalized = loadCareer(storage);
  assert.equal(normalized.shifts, 2);
  assert.deepEqual(normalized.endingsSeen, ["exposed"]);
  assert.equal(normalized.totals.larpBits, 4);
  assert.equal(normalized.totals.tasks, 0);
});
