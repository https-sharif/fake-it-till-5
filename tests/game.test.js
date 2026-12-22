import test from "node:test";
import assert from "node:assert/strict";
import { GameState, formatClock } from "../src/game/GameState.js";
import {
  ENDINGS,
  EVENT_DRAW_COUNT,
  EVENT_IDS,
  EVENTS,
  NPCS,
  OFFICE_PRANKS,
  SIDE_TASK_IDS,
} from "../src/game/content.js";
import { loadLeaderboard, saveToLeaderboard, sanitizeInitials } from "../src/game/leaderboard.js";
import { GameUI } from "../src/ui/GameUI.js";

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

function completeIntro(state, { lie = "lie", alex = "stall", assignment = "accept" } = {}) {
  state.chooseIntroMichael(lie);
  state.chooseIntroAlex(alex);
  state.chooseIntroAssignment(assignment);
  state.pendingEventId = null;
}

test("the scripted opening creates a Python lie and assigns automation", () => {
  const state = new GameState(42);
  state.startRun(42);
  assert.equal(state.introStage, "michael");

  const first = state.chooseIntroMichael("lie");
  assert.match(first.text, /Python|comprehension/i);
  assert.equal(state.introStage, "alex");
  assert.equal(state.hasActiveLie("python"), true);
  assert.equal(state.stress, 29);

  const second = state.chooseIntroAlex("send_it");
  assert.equal(state.introStage, "assignment");
  assert.equal(state.flags.alexAsked, true);
  assert.equal(state.stress, 33);

  const third = state.chooseIntroAssignment("accept");
  assert.equal(state.introComplete, true);
  assert.equal(state.automationAssigned, true);
  assert.equal(third.clockStarted, true);
  assert.equal(state.stress, 40);
});

test("choice dialogues close after selecting an option", async () => {
  const ui = new GameUI({ state: {}, audio: { play() {} }, root: {} });
  ui.dialogueBox = { querySelectorAll: () => [] };
  ui._openDialogueLayer = function openDialogueLayer(_html, mode) {
    this.dialogueOpen = true;
    this.dialogueMode = mode;
  };
  let closeCount = 0;
  ui._hardCloseDialogue = function hardCloseDialogue() {
    closeCount += 1;
    this.dialogueOpen = false;
    this.dialogueMode = "idle";
    this.dialogueResolve = null;
  };

  const choice = ui._chooseDialogue({
    speaker: "michael",
    eyebrow: "STEP 1 · MICHAEL",
    text: "You know Python, right?",
    choices: [{ id: "lie", label: "\"Absolutely.\"", tag: "LIE", hint: "+Stress" }],
  });
  ui._resolveDialogue("lie");

  assert.equal(await choice, "lie");
  assert.equal(closeCount, 1);
  assert.equal(ui.dialogueOpen, false);
});

test("each run draws five distinct complications from sixteen", () => {
  assert.equal(Object.keys(EVENTS).length, 16);
  assert.equal(EVENT_DRAW_COUNT, 5);
  for (let seed = 1; seed <= 30; seed += 1) {
    const state = new GameState(seed);
    assert.equal(state.eventDeck.length, EVENT_DRAW_COUNT);
    assert.equal(new Set(state.eventDeck).size, EVENT_DRAW_COUNT);
    for (const id of state.eventDeck) assert.ok(EVENT_IDS.includes(id));
  }
});

test("clock pauses during dialogue and runs until 5 PM", () => {
  const state = new GameState(7);
  state.startRun(7);
  completeIntro(state);
  state.clockPaused = true;
  state.tick(0.1, { atWorkstation: true, busy: true });
  assert.equal(state.clock, 540);
  state.clockPaused = false;
  for (let i = 0; i < 1900; i += 1) {
    state.tick(0.1, { atWorkstation: true, busy: true });
    if (state.ended) break;
  }
  assert.equal(state.ended, true);
  assert.ok(state.ending.total >= 0 && state.ending.total <= 1000);
  assert.equal(formatClock(state.clock), "5:00 PM");
});

test("shift clock keeps running while a minigame is open", () => {
  const state = new GameState(8);
  state.startRun(8);
  completeIntro(state, { alex: "confess" });
  const ui = Object.create(GameUI.prototype);
  Object.assign(ui, {
    minigameOpen: true,
    dialogueOpen: false,
    pauseOpen: false,
    shiftModalOpen: false,
    endingOpen: false,
    state,
  });
  ui._refreshPauseState();
  assert.equal(state.clockPaused, false);
  const before = state.clock;
  state.tick(0.1, { atWorkstation: true, busy: true });
  assert.ok(state.clock > before);
});

test("idling at the desk burns stress and fails the shift before 5 PM", () => {
  const state = new GameState(40);
  state.startRun(40);
  completeIntro(state, { alex: "confess" });
  for (let index = 0; index < 1500 && !state.ended; index += 1) {
    state.tick(0.1, { atWorkstation: true, busy: false });
  }
  assert.equal(state.ended, true);
  assert.equal(state.ending.id, "burnout");
  assert.ok(state.ending.finalMinute < 17 * 60, `Ended at ${formatClock(state.ending.finalMinute)}`);
});

test("automation delivery resolves the Python lie and earns deception score", () => {
  const state = new GameState(9);
  state.startRun(9);
  completeIntro(state, { alex: "send_it" });
  const result = state.resolveAutomation("stackoverflow");
  assert.equal(state.automationDone, true);
  assert.equal(state.automationFailed, false);
  assert.equal(state.successfulDeceptions, 1);
  assert.equal(state.getLie("python").status, "held");
  assert.ok(result.changes.some((change) => change.key === "productivity"));
});

test("deception attempts count exactly one success or caught flag", () => {
  const won = new GameState(20);
  won.startRun(20);
  won.productivity = 20;
  won.rng = () => 0;
  const success = won.attemptDeception({
    label: "Test bluff",
    baseChance: 0.5,
    success: { productivity: 4 },
    failure: { productivity: -4, flags: { caught: true } },
    successText: "It worked.",
    failureText: "It did not.",
  });
  assert.equal(success.won, true);
  assert.equal(won.successfulDeceptions, 1);
  assert.equal(won.flags.caught, undefined);
  assert.equal(won.productivity, 24);

  const lost = new GameState(21);
  lost.startRun(21);
  lost.productivity = 20;
  lost.rng = () => 0.999;
  const failure = lost.attemptDeception({
    label: "Test bluff",
    baseChance: 0.5,
    success: { productivity: 4 },
    failure: { productivity: -4, flags: { caught: true } },
    successText: "It worked.",
    failureText: "It did not.",
  });
  assert.equal(failure.won, false);
  assert.equal(lost.successfulDeceptions, 0);
  assert.equal(lost.flags.caught, true);
  assert.equal(lost.productivity, 16);
});

test("missing the 2 PM deadline creates a caught flag and blows the Python lie", () => {
  const state = new GameState(12);
  state.startRun(12);
  completeIntro(state);
  state.eventCursor = 3;
  state.clock = 13 * 60 + 59;
  for (let i = 0; i < 15; i += 1) state.tick(0.1, { atWorkstation: true });
  assert.equal(state.automationFailed, true);
  assert.equal(state.automationDone, false);
  assert.equal(state.flags.caught, true);
  assert.equal(state.getLie("python").status, "blown");
});

test("automation minigame tiers decide whether the report is actually delivered", () => {
  const state = new GameState(15);
  state.startRun(15);
  completeIntro(state, { alex: "confess" });
  state.eventCursor = 3;
  const partial = state.resolveAutomation("stackoverflow", 0.5);
  assert.equal(partial.tier, "partial");
  assert.equal(state.automationDone, true);
  assert.equal(state.automationFailed, false);
  assert.equal(state.productivity, 22);
  assert.ok(partial.changes.some((change) => change.key === "stress"));

  const retry = new GameState(18);
  retry.startRun(18);
  completeIntro(retry, { alex: "confess" });
  retry.eventCursor = 3;
  const stressBefore = retry.stress;
  const failed = retry.resolveAutomation("copy_code", 0);
  assert.equal(failed.tier, "failed");
  assert.equal(retry.automationDone, false);
  assert.equal(retry.automationFailed, false);
  assert.equal(retry.flags.caught, true);
  assert.ok(retry.stress > stressBefore);

  const recovered = retry.resolveAutomation("no_code", 1);
  assert.equal(recovered.tier, "clear");
  assert.equal(retry.automationDone, true);
  assert.equal(retry.automationFailed, false);
});

test("clearing automation as the Python expert resolves the lie and earns deception score", () => {
  const state = new GameState(19);
  state.startRun(19);
  completeIntro(state, { lie: "lie", alex: "send_it", assignment: "accept" });
  state.eventCursor = 3;
  const result = state.resolveAutomation("stackoverflow", 1);
  assert.equal(result.tier, "clear");
  assert.equal(state.automationDone, true);
  assert.equal(state.successfulDeceptions, 1);
  assert.equal(state.getLie("python").status, "held");
});

test("stress rises from lies and deadlines, and breaks release it", () => {
  const state = new GameState(16);
  state.startRun(16);
  completeIntro(state, { lie: "lie", alex: "send_it", assignment: "accept" });
  state.eventCursor = 3;
  const calmDifficulty = state.getAutomationDifficulty("stackoverflow");
  const stressBefore = state.stress;

  for (let index = 0; index < 20; index += 1) state.tick(0.1, { atWorkstation: true });
  assert.ok(state.stress > stressBefore, "lying through the shift should raise stress");

  const stressBeforeBreak = state.stress;
  state.takeBreak("water");
  assert.ok(state.stress < stressBeforeBreak, "a break should lower stress");

  state.stress = 80;
  assert.ok(state.getAutomationDifficulty("stackoverflow") > calmDifficulty);
});

test("shift goal tracks automation, productivity, and stress", () => {
  const state = new GameState(16);
  state.startRun(16);
  completeIntro(state);
  let goal = state.getGoalProgress();
  assert.equal(goal.automationMet, false);
  assert.equal(goal.productivityMet, false);
  assert.equal(goal.productivity, 0);
  assert.equal(goal.productivityLimit, 60);
  assert.equal(goal.stressMet, true);
  assert.equal(goal.stressLimit, 75);
  assert.equal(goal.complete, false);

  state.automationDone = true;
  state.productivity = 60;
  state.stress = 74;
  goal = state.getGoalProgress();
  assert.equal(goal.automationMet, true);
  assert.equal(goal.productivityMet, true);
  assert.equal(goal.stressMet, true);
  assert.equal(goal.complete, true);
  assert.match(state.getObjective().title, /Survive until 5:00/);
  assert.equal(state.getObjective().tag, "STEP 5 / 5");

  state.stress = 75;
  assert.equal(state.getGoalProgress().stressMet, false);
  assert.match(state.getObjective().title, /Take a break/);
  assert.equal(state.getObjective().tag, "COOL DOWN");

  state.stress = 74;
  state.productivity = 59;
  assert.equal(state.getGoalProgress().productivityMet, false);
  assert.match(state.getObjective().title, /Build Productivity/);
  assert.equal(state.getObjective().tag, "STEP 5 / 5");

  state.productivity = 60;
  state.finish("finish");
  assert.equal(state.ending.goalMet, true);
});

test("opening objective walks through three intro steps before the report", () => {
  const state = new GameState(161);
  state.startRun(161);
  assert.deepEqual([state.getObjective().tag, state.getObjective().title], ["STEP 1 / 5", "Talk to Michael"]);
  state.chooseIntroMichael("lie");
  assert.deepEqual([state.getObjective().tag, state.getObjective().title], ["STEP 2 / 5", "Answer Alex"]);
  state.chooseIntroAlex("confess");
  assert.deepEqual([state.getObjective().tag, state.getObjective().title], ["STEP 3 / 5", "Get your assignment"]);
  state.chooseIntroAssignment("accept");
  assert.deepEqual([state.getObjective().tag, state.getObjective().title], ["STEP 4 / 5", "Patch the report"]);
  state.automationDone = true;
  state.productivity = 60;
  state.stress = 20;
  assert.deepEqual([state.getObjective().tag, state.getObjective().title], ["STEP 5 / 5", "Survive until 5:00"]);
  state.idleSeconds = 10;
  state.stress = 75;
  assert.equal(state.getObjective().title, "Take a break");
});

test("automation completed after the shift ends cannot change the result", () => {
  const state = new GameState(17);
  state.startRun(17);
  completeIntro(state);
  state.eventCursor = 3;
  state.finish("finish");
  const productivityBefore = state.productivity;
  const totalBefore = state.ending.total;

  const result = state.resolveAutomation("stackoverflow", 1);
  assert.equal(result.changes.length, 0);
  assert.equal(state.productivity, productivityBefore);
  assert.equal(state.ending.total, totalBefore);
});

test("burnout and perfect scoring are bounded correctly", () => {
  const burnout = new GameState(1);
  burnout.startRun(1);
  completeIntro(burnout);
  burnout.stress = 99.999;
  burnout.tick(0.1, { atWorkstation: true });
  assert.equal(burnout.ended, true);
  assert.equal(burnout.ending.id, "burnout");

  const perfect = new GameState(3);
  perfect.startRun(3);
  completeIntro(perfect);
  perfect.directiveIds = ["ai_whisperer", "cabinet_fiddler"];
  perfect.aiUses = 3;
  perfect.sideTasks = Object.fromEntries(SIDE_TASK_IDS.map((id) => [id, "done"]));
  Object.assign(perfect, {
    automationDone: true,
    productivity: 100,
    stress: 0,
    successfulDeceptions: 4,
  });
  perfect.finish("finish");
  assert.equal(perfect.ending.total, 1000);
  assert.equal(perfect.ending.grade, "S");
  assert.equal(perfect.ending.breakdown.deception.points, 60);
  assert.equal(perfect.ending.id, "office_legend");
});

test("all ten endings are defined and reachable through score state", () => {
  assert.deepEqual(Object.keys(ENDINGS).sort(), [
    "burnout",
    "caught_red_handed",
    "clock_out_hero",
    "coffee_survivor",
    "corporate_actor",
    "employee_of_the_month",
    "green_thumb",
    "office_legend",
    "professional_fraud",
    "quiet_achiever",
  ]);

  const makeState = (seed, overrides = {}) => {
    const state = new GameState(seed);
    state.startRun(seed);
    completeIntro(state, { alex: "confess" });
    state.twist = { id: "none", modifiers: {} };
    Object.assign(state, overrides);
    return state;
  };

  const cases = [
    ["burnout", 41, (state) => {
      state.stress = 100;
      state.finish("finish");
    }],
    ["caught_red_handed", 42, (state) => {
      state.flags.caught = true;
      state.automationFailed = true;
      state.productivity = 40;
      state.finish("finish");
    }],
    ["office_legend", 43, (state) => {
      state.sideTasks = Object.fromEntries(SIDE_TASK_IDS.map((id) => [id, "done"]));
      state.automationDone = true;
      state.productivity = 70;
      state.stress = 20;
      state.finish("finish");
    }],
    ["green_thumb", 44, (state) => {
      state.sideTasks.watering = "done";
      state.flags.wateredPlants = true;
      state.automationDone = true;
      state.productivity = 50;
      state.stress = 20;
      state.finish("finish");
    }],
    ["professional_fraud", 45, (state) => {
      state.successfulDeceptions = 2;
      state.automationDone = true;
      state.productivity = 80;
      state.stress = 20;
      state.finish("finish");
    }],
    ["employee_of_the_month", 46, (state) => {
      state.automationDone = true;
      state.productivity = 80;
      state.stress = 20;
      state.finish("finish");
    }],
    ["corporate_actor", 47, (state) => {
      state.sideTasks.spin = "done";
      state.productivity = 40;
      state.stress = 20;
      state.finish("finish");
    }],
    ["coffee_survivor", 48, (state) => {
      state.productivity = 40;
      state.stress = 80;
      state.finish("finish");
    }],
    ["quiet_achiever", 49, (state) => {
      state.automationDone = true;
      state.productivity = 60;
      state.stress = 50;
      state.finish("finish");
    }],
    ["clock_out_hero", 50, (state) => {
      state.productivity = 30;
      state.stress = 30;
      state.finish("finish");
    }],
  ];

  for (const [expectedId, seed, prepare] of cases) {
    const state = makeState(seed);
    prepare(state);
    assert.equal(state.ending.id, expectedId, expectedId);
  }
});

test("dialogue context stays internal for AI", () => {
  const state = new GameState(30);
  state.startRun(30);
  completeIntro(state, { alex: "confess" });
  assert.ok(Array.isArray(state.aiContext));
  assert.ok(state.aiContext.some((entry) => entry.source === "michael"));
  assert.ok(state.aiContext.some((entry) => entry.source === "alex"));

  const before = state.aiContext.length;
  const summary = state.askAi("Summarize my shift");
  assert.ok(state.aiContext.length > before);
  assert.ok(state.aiContext.some((entry) => entry.role === "user" && entry.text === "Summarize my shift"));
  assert.ok(state.aiContext.some((entry) => entry.role === "assistant" && entry.text === summary.text));
});

test("dialogue meter deltas stay whole numbers after passive fractional pressure", () => {
  const state = new GameState(32);
  state.startRun(32);
  completeIntro(state, { alex: "confess" });
  state.twist = { id: "none", modifiers: {} };
  state.stress = 57.483;
  state.productivity = 12.999;

  const result = state.applyEffects({ stress: 4, productivity: -3 }, "Clean numbers.");
  const deltas = Object.fromEntries(result.changes.map((change) => [change.key, change.value]));
  assert.deepEqual(deltas, { stress: 4, productivity: -3 });
  for (const change of result.changes) assert.equal(Number.isInteger(change.value), true);

  const ui = Object.create(GameUI.prototype);
  const html = ui._deltaChips([{ key: "stress", label: "Stress", value: 3.000000000000014 }]);
  assert.match(html, />\+3</);
  assert.doesNotMatch(html, /\.\d/);
});

test("cabinet caper pays intel when clear and catches you when Michael watches", () => {
  const clear = new GameState(33);
  clear.startRun(33);
  completeIntro(clear, { alex: "confess" });
  clear.twist = { id: "none", modifiers: {} };
  clear.lastContext = { ...clear.lastContext, managerSees: false, jessicaSees: false };
  clear.rng = () => 0.99;
  const clearResult = clear.resolveSideTask("caper", 1);
  assert.equal(clear.sideTasks.caper, "done");
  assert.equal(clear.flags.fiddledCabinet, true);
  assert.equal(clear.flags.managerIntel, true);
  assert.equal(clear.lastPrank, OFFICE_PRANKS.at(-1));
  assert.match(clearResult.text, /Next risk:/);

  const caught = new GameState(34);
  caught.startRun(34);
  completeIntro(caught, { alex: "confess" });
  caught.twist = { id: "none", modifiers: {} };
  caught.lastContext = { ...caught.lastContext, managerSees: true, jessicaSees: false };
  caught.rng = () => 0;
  const caughtResult = caught.resolveSideTask("caper", 1);
  assert.equal(caught.sideTasks.caper, "failed");
  assert.equal(caught.flags.fiddledCabinet, undefined);
  assert.equal(caught.flags.caught, true);
  assert.equal(caughtResult.speaker, "michael");
  assert.match(caughtResult.text, /alphabetized/i);
});

test("watering, printer, cooler, and snoop jobs update their props and meters", () => {
  const state = new GameState(331);
  state.startRun(331);
  completeIntro(state, { alex: "confess" });
  state.twist = { id: "none", modifiers: {} };
  state.lastContext = { ...state.lastContext, managerSees: false, jessicaSees: false };
  const startingStress = state.stress;

  state.resolveSideTask("watering", 1);
  assert.equal(state.sideTasks.watering, "done");
  assert.equal(state.flags.wateredPlants, true);
  assert.equal(state.productivity, 14);
  assert.ok(state.stress < startingStress);

  state.resolveSideTask("printer", 1);
  assert.equal(state.sideTasks.printer, "done");
  assert.equal(state.flags.printerUnjammed, true);
  assert.equal(state.productivity, 26);

  state.resolveSideTask("cooler", 1);
  assert.equal(state.sideTasks.cooler, "done");
  assert.equal(state.flags.coolerRefilled, true);
  assert.equal(state.productivity, 32);

  state.resolveSideTask("snoop", 1);
  assert.equal(state.sideTasks.snoop, "done");
  assert.equal(state.flags.managerIntel, true);
  assert.equal(state.flags.caught, undefined);

  const partial = new GameState(332);
  partial.startRun(332);
  completeIntro(partial, { alex: "confess" });
  partial.twist = { id: "none", modifiers: {} };
  partial.resolveSideTask("watering", 0.5);
  assert.equal(partial.sideTasks.watering, "done");
  assert.equal(partial.flags.wateredPlants, undefined);
  assert.equal(partial.getDirectiveProgress("green_thumb"), 0);
});

test("plant stash and water-cooler rumours supply stress relief and intel", () => {
  const state = new GameState(35);
  state.startRun(35);
  completeIntro(state, { alex: "confess" });
  state.twist = { id: "none", modifiers: {} };
  state.stress = 60;

  const stash = state.searchPlantStash();
  assert.equal(state.flags.plantStashUsed, true);
  assert.equal(state.stress, 50);
  assert.match(stash.text, /granola bar/i);

  const emptyStash = state.searchPlantStash();
  assert.equal(emptyStash.changes.length, 0);
  assert.match(emptyStash.text, /given all it has/i);

  state.lastContext = { ...state.lastContext, managerSees: true, jessicaSees: false };
  state.stress = 50;
  const watchedRumor = state.workRumor();
  assert.equal(state.flags.rumorIntel, true);
  assert.equal(state.stress, 48);
  assert.equal(watchedRumor.speaker, "michael");

  const cooling = state.workRumor();
  assert.equal(cooling.changes.length, 0);
  assert.match(cooling.text, /needs 5s|needs 4s|needs 3s|needs 2s|needs 1s/i);

  state.rumorCooldown = 0;
  state.lastContext = { ...state.lastContext, managerSees: false, jessicaSees: false };
  state.stress = 50;
  const unseenRumor = state.workRumor();
  assert.equal(state.stress, 45);
  assert.match(unseenRumor.text, /Next risk:/);
});

test("AI prompts respond locally and keep both sides in internal context", () => {
  const state = new GameState(36);
  state.startRun(36);
  completeIntro(state, { alex: "confess" });
  const contextBefore = state.aiContext.length;

  const summary = state.askAi("Summarize my shift");
  assert.match(summary.text, /Productivity/);
  assert.equal(state.aiUses, 1);
  assert.equal(state.aiLogs.at(-1).actionId, "prompt");
  assert.equal(state.aiContext.length, contextBefore + 2);
  assert.ok(state.aiContext.some((entry) => entry.role === "user" && /Summarize my shift/.test(entry.text)));
  assert.ok(state.aiContext.some((entry) => entry.role === "assistant" && entry.text === summary.text));

  const roast = state.askAi("Roast my productivity");
  assert.match(roast.text, /Confidence: 94%/);
  assert.equal(state.aiUses, 2);

  const blank = state.askAi(" ");
  assert.equal(blank.ok, false);
  assert.equal(state.aiUses, 2);
});

test("the third AI use queues an audit even after the complication deck is exhausted", () => {
  const state = new GameState(37);
  state.startRun(37);
  completeIntro(state, { alex: "confess" });
  state.aiUses = 2;
  state.eventDeck = ["unexpected_meeting", "coworker_help"];
  state.eventCursor = 2;
  state.pendingEventId = null;
  state.eventHistory = [];

  const result = state.useAi("scan");
  assert.ok(result);
  assert.equal(state.aiUses, 3);
  assert.equal(state.flags.aiAuditQueued, true);
  assert.equal(state.pendingEventId, "ai_audit");
  assert.equal(state.getNextEventPreview().id, "ai_audit");
  assert.ok(state.notices.some((notice) => /AI usage flagged/i.test(notice.title)));
});

test("shift directives complete from AI use, social chats, and side jobs", () => {
  const directState = new GameState(38);
  directState.startRun(38);
  completeIntro(directState, { alex: "confess" });
  directState.directiveIds = ["ai_whisperer", "cabinet_fiddler"];
  assert.equal(directState.getDirectiveCounts().completed, 0);
  directState.aiUses = 3;
  directState.sideTasks.caper = "done";
  directState._checkDirectives();
  assert.equal(directState.getDirectiveProgress("ai_whisperer"), 3);
  assert.equal(directState.getDirectiveProgress("cabinet_fiddler"), 1);
  assert.equal(directState.getDirectiveCounts().completed, 2);
  assert.equal(directState.getDirectiveCounts().progress, 4);
  assert.equal(directState.getDirectiveCounts().target, 4);
  assert.equal(directState.notices.filter((notice) => notice.title.startsWith("Directive complete")).length, 2);

  const socialState = new GameState(39);
  socialState.startRun(39);
  completeIntro(socialState, { alex: "confess" });
  socialState.directiveIds = ["social_glue", "green_thumb"];
  socialState.stress = 30;
  for (const npcId of Object.keys(NPCS)) {
    while (socialState.getFreeTalkChoices(npcId).length) {
      const [choice] = socialState.getFreeTalkChoices(npcId);
      socialState.freeTalk(npcId, choice.id);
    }
  }
  socialState.sideTasks.watering = "done";
  socialState.flags.wateredPlants = true;
  assert.equal(socialState.getDirectiveProgress("social_glue"), 4);
  assert.equal(socialState.getDirectiveProgress("green_thumb"), 1);
  assert.equal(socialState.getDirectiveCounts().completed, 2);
});

test("keyboard interaction ignores typed letters and has no conversation-browser shortcut", () => {
  const ui = Object.create(GameUI.prototype);
  ui.minigameOpen = false;
  ui.minigames = null;
  ui.dialogueOpen = false;
  ui.sidePanel = null;
  ui.pauseOpen = false;
  ui.careerModal = { classList: { contains: () => true } };
  ui.leaderboardModal = { classList: { contains: () => true } };
  ui.state = { running: true, ended: false, introComplete: true };
  ui.canPlayerMove = () => true;
  let interacted = 0;
  ui.interact = () => {
    interacted += 1;
  };
  ui.nearbyTarget = { id: "michael", kind: "npc" };

  GameUI.prototype._onKeyDown.call(ui, {
    key: "e",
    repeat: false,
    target: { tagName: "INPUT" },
    preventDefault() {},
  });
  assert.equal(interacted, 0);

  GameUI.prototype._onKeyDown.call(ui, {
    key: "e",
    repeat: false,
    target: { tagName: "DIV" },
    preventDefault() {},
  });
  assert.equal(interacted, 1);

  GameUI.prototype._onKeyDown.call(ui, {
    key: "c",
    repeat: false,
    target: { tagName: "DIV" },
    preventDefault() {},
  });
  assert.equal(interacted, 1);
});

test("leaderboard sanitizes initials, sorts high scores, and keeps only top ten", () => {
  const storage = createMemoryStorage();
  assert.equal(sanitizeInitials(" a!b-c "), "ABC");
  assert.equal(sanitizeInitials(""), "YOU");
  for (let i = 0; i < 12; i += 1) {
    saveToLeaderboard({ initials: `p${i}`, score: i * 50, ending: "Quiet Achiever", date: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00Z` }, storage);
  }
  const entries = loadLeaderboard(storage);
  assert.equal(entries.length, 10);
  assert.equal(entries[0].score, 550);
  assert.equal(entries[0].initials, "P11");
  assert.equal(entries[9].score, 100);
});
