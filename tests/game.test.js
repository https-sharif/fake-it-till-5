import test from "node:test";
import assert from "node:assert/strict";
import { GameState, formatClock } from "../src/game/GameState.js";
import {
  ENDINGS,
  EVENT_DRAW_COUNT,
  EVENT_IDS,
  EVENTS,
  NPC_PROFILES,
  OFFICE_PRANKS,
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
  assert.equal(state.reputation, 66);

  const second = state.chooseIntroAlex("send_it");
  assert.equal(state.introStage, "assignment");
  assert.equal(state.flags.alexAsked, true);
  assert.ok(state.suspicion > 14);

  const third = state.chooseIntroAssignment("accept");
  assert.equal(state.introComplete, true);
  assert.equal(state.automationAssigned, true);
  assert.equal(third.clockStarted, true);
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

test("automation delivery resolves the Python lie and earns deception credit", () => {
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

test("deception attempts count exactly one success or exposure", () => {
  const won = new GameState(20);
  won.startRun(20);
  won.rng = () => 0;
  const success = won.attemptDeception({
    label: "Test bluff",
    baseChance: 0.5,
    success: { reputation: 2 },
    failure: { suspicion: 10, exposure: 1 },
    successText: "It worked.",
    failureText: "It did not.",
  });
  assert.equal(success.won, true);
  assert.equal(won.successfulDeceptions, 1);
  assert.equal(won.exposureEvents, 0);

  const lost = new GameState(21);
  lost.startRun(21);
  lost.rng = () => 0.999;
  const failure = lost.attemptDeception({
    label: "Test bluff",
    baseChance: 0.5,
    success: { reputation: 2 },
    failure: { suspicion: 10, exposure: 1 },
    successText: "It worked.",
    failureText: "It did not.",
  });
  assert.equal(failure.won, false);
  assert.equal(lost.successfulDeceptions, 0);
  assert.equal(lost.exposureEvents, 1);
});

test("missing the 2 PM deadline creates a consequence and exposure", () => {
  const state = new GameState(12);
  state.startRun(12);
  completeIntro(state);
  state.eventCursor = 3;
  state.clock = 13 * 60 + 59;
  for (let i = 0; i < 15; i += 1) state.tick(0.1, { atWorkstation: true });
  assert.equal(state.automationFailed, true);
  assert.equal(state.automationDone, false);
  assert.ok(state.exposureEvents >= 1);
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
  assert.equal(retry.exposureEvents, 1);
  assert.ok(retry.stress > stressBefore);

  const recovered = retry.resolveAutomation("no_code", 1);
  assert.equal(recovered.tier, "clear");
  assert.equal(retry.automationDone, true);
  assert.equal(retry.automationFailed, false);
});

test("clearing automation as the Python expert resolves the lie and earns credit", () => {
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

test("shift goal tracks automation, suspicion, and stress", () => {
  const state = new GameState(16);
  state.startRun(16);
  completeIntro(state);
  let goal = state.getGoalProgress();
  assert.equal(goal.automationMet, false);
  assert.equal(goal.suspicionMet, true);
  assert.equal(goal.stressMet, true);
  assert.equal(goal.stressLimit, 75);
  assert.equal(goal.complete, false);

  state.automationDone = true;
  state.suspicion = 79;
  state.stress = 74;
  goal = state.getGoalProgress();
  assert.equal(goal.automationMet, true);
  assert.equal(goal.suspicionMet, true);
  assert.equal(goal.stressMet, true);
  assert.equal(goal.complete, true);
  assert.match(state.getObjective().title, /Survive until 5:00/);
  assert.equal(state.getObjective().tag, "STEP 5 / 5");

  state.stress = 75;
  assert.equal(state.getGoalProgress().stressMet, false);
  assert.match(state.getObjective().title, /Take a break/);
  assert.equal(state.getObjective().tag, "COOL DOWN");

  state.stress = 74;
  state.suspicion = 80;
  assert.equal(state.getGoalProgress().suspicionMet, false);
  assert.match(state.getObjective().title, /Lay low/);
  assert.equal(state.getObjective().tag, "LAY LOW");

  state.suspicion = 79;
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
  state.suspicion = 20;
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

test("burnout, exposure, and perfect scoring are bounded correctly", () => {
  const burnout = new GameState(1);
  burnout.startRun(1);
  completeIntro(burnout);
  burnout.stress = 99.999;
  burnout.tick(0.1, { atWorkstation: true });
  assert.equal(burnout.ended, true);
  assert.equal(burnout.ending.id, "burnout");

  const exposed = new GameState(2);
  exposed.startRun(2);
  completeIntro(exposed);
  exposed.suspicion = 99.9;
  exposed.tick(0.1, { inBreakZone: true, managerSees: true });
  assert.equal(exposed.ended, true);
  assert.equal(exposed.ending.id, "exposed");
  assert.ok(exposed.ending.breakdown.exposure.points >= -300);

  const perfect = new GameState(3);
  perfect.startRun(3);
  completeIntro(perfect);
  perfect.directiveIds = ["hot_act", "cabinet_fiddler"];
  perfect.flags = { ...perfect.flags, hotSpotWatched: true };
  perfect.sideTasks = { ...perfect.sideTasks, caper: "done" };
  Object.assign(perfect, {
    automationDone: true,
    productivity: 100,
    reputation: 100,
    suspicion: 0,
    stress: 0,
    successfulDeceptions: 4,
  });
  perfect.finish("finish");
  assert.equal(perfect.ending.total, 1000);
  assert.equal(perfect.ending.grade, "S");
  assert.equal(perfect.ending.breakdown.deception.points, 150);
  assert.equal(perfect.ending.id, "corporate_actor");
});

test("all six endings are defined and reachable through score state", () => {
  assert.deepEqual(Object.keys(ENDINGS).sort(), [
    "burnout",
    "corporate_actor",
    "employee_of_the_month",
    "exposed",
    "professional_fraud",
    "quiet_achiever",
  ]);
  const state = new GameState(4);
  state.startRun(4);
  completeIntro(state);
  state.directiveIds = ["hot_act", "cabinet_fiddler"];
  state.flags = { ...state.flags, hotSpotWatched: true };
  state.sideTasks = { ...state.sideTasks, caper: "done" };
  Object.assign(state, {
    automationDone: true,
    productivity: 90,
    reputation: 90,
    suspicion: 20,
    stress: 30,
    successfulDeceptions: 1,
  });
  state.finish("finish");
  assert.equal(state.ending.id, "employee_of_the_month");
  assert.equal(state.ending.total, 810);
  assert.equal(state.ending.grade, "A");
});

test("seeded chat histories give every character a past and a present opener", () => {
  const state = new GameState(30);
  state.startRun(30);
  for (const [id, profile] of Object.entries(NPC_PROFILES)) {
    const thread = state.chatHistory[id];
    assert.ok(thread.length >= profile.history.length + 1, id);
    for (const seeded of profile.history) {
      assert.ok(thread.some((message) => message.text === seeded.text), `${id} missing seeded message`);
    }
    assert.ok(thread.some((message) => message.stamp?.startsWith("TODAY")), `${id} missing opener`);
  }
  assert.ok(state.chatHistory.ai.length >= 3);
});

test("cover acts reward watched approaches, mark hot spots, chain props, and respect cooldown", () => {
  const state = new GameState(32);
  state.startRun(32);
  completeIntro(state, { alex: "confess" });
  state.twist = { id: "none", modifiers: {} };
  state.hotProp = "office_plant";
  state.reputation = 50;
  state.suspicion = 40;
  state.stress = 40;
  state.lastContext = { ...state.lastContext, managerSees: true, jessicaSees: false };
  const michaelMessages = state.chatHistory.michael.length;

  const watched = state.performAct("office_plant", "consultant");
  assert.equal(watched.act.watched, true);
  assert.equal(watched.act.hot, true);
  assert.equal(watched.act.approachId, "consultant");
  assert.equal(watched.act.streak, 1);
  assert.equal(state.flags.hotSpotWatched, true);
  assert.ok(state.reputation > 50);
  assert.ok(state.suspicion < 40);
  assert.equal(state.chatHistory.michael.length, michaelMessages + 1);
  assert.match(state.chatHistory.michael.at(-1).text, /brief the fern/i);

  state.actCooldown = 0;
  state.lastContext = { ...state.lastContext, managerSees: false, jessicaSees: false };
  const stressBefore = state.stress;
  const unseen = state.performAct("hr_filing", "decoy");
  assert.equal(unseen.act.watched, false);
  assert.equal(unseen.act.streak, 2);
  assert.equal(state.bestActStreak, 2);
  assert.ok(state.stress < stressBefore);

  state.actCooldown = 0;
  const repeat = state.performAct("hr_filing", "decoy");
  assert.equal(repeat.act.streak, 1);
  assert.equal(repeat.tone, "neutral");

  state.actCooldown = 1.8;
  const usesBefore = state.actUses.office_plant;
  const cooldown = state.performAct("office_plant", "consultant");
  assert.match(cooldown.text, /second to breathe/i);
  assert.equal(state.actUses.office_plant, usesBefore);
});

test("cabinet caper pays intel and AI credit when clear and exposes you when Michael watches", () => {
  const clear = new GameState(33);
  clear.startRun(33);
  completeIntro(clear, { alex: "confess" });
  clear.twist = { id: "none", modifiers: {} };
  clear.lastContext = { ...clear.lastContext, managerSees: false, jessicaSees: false };
  clear.rng = () => 0.99;
  const clearCredits = clear.aiCredits;
  const clearResult = clear.resolveSideTask("caper", 1);
  assert.equal(clear.sideTasks.caper, "done");
  assert.equal(clear.flags.fiddledCabinet, true);
  assert.equal(clear.flags.managerIntel, true);
  assert.equal(clear.lastPrank, OFFICE_PRANKS.at(-1));
  assert.equal(clear.aiCredits, clearCredits + 1);
  assert.match(clearResult.text, /Next risk:/);

  const caught = new GameState(34);
  caught.startRun(34);
  completeIntro(caught, { alex: "confess" });
  caught.twist = { id: "none", modifiers: {} };
  caught.lastContext = { ...caught.lastContext, managerSees: true, jessicaSees: false };
  caught.rng = () => 0;
  const caughtCredits = caught.aiCredits;
  const caughtResult = caught.resolveSideTask("caper", 1);
  assert.equal(caught.sideTasks.caper, "failed");
  assert.equal(caught.flags.fiddledCabinet, undefined);
  assert.equal(caught.exposureEvents, 1);
  assert.equal(caught.aiCredits, caughtCredits);
  assert.equal(caughtResult.speaker, "michael");
  assert.match(caughtResult.text, /alphabetized/i);
});

test("plant stash and water-cooler rumours supply credits, stress relief, and intel", () => {
  const state = new GameState(35);
  state.startRun(35);
  completeIntro(state, { alex: "confess" });
  state.twist = { id: "none", modifiers: {} };
  state.aiCredits = 2;
  state.stress = 60;
  state.suspicion = 40;

  const stash = state.searchPlantStash();
  assert.equal(state.flags.plantStashUsed, true);
  assert.equal(state.aiCredits, 3);
  assert.equal(state.stress, 50);
  assert.equal(state.suspicion, 39);
  assert.match(stash.text, /NORTHSTAR AI credit/i);

  const emptyStash = state.searchPlantStash();
  assert.equal(emptyStash.changes.length, 0);
  assert.equal(state.aiCredits, 3);
  assert.match(emptyStash.text, /given all it has/i);

  state.lastContext = { ...state.lastContext, managerSees: true, jessicaSees: false };
  state.reputation = 50;
  state.stress = 50;
  state.suspicion = 40;
  const watchedRumor = state.workRumor();
  assert.equal(state.flags.rumorIntel, true);
  assert.equal(state.reputation, 52);
  assert.equal(state.stress, 48);
  assert.equal(state.suspicion, 38);
  assert.equal(watchedRumor.speaker, "michael");

  const cooling = state.workRumor();
  assert.equal(cooling.changes.length, 0);
  assert.match(cooling.text, /needs 5s|needs 4s|needs 3s|needs 2s|needs 1s/i);

  state.rumorCooldown = 0;
  state.lastContext = { ...state.lastContext, managerSees: false, jessicaSees: false };
  state.stress = 50;
  state.suspicion = 40;
  const unseenRumor = state.workRumor();
  assert.equal(state.stress, 45);
  assert.equal(state.suspicion, 41);
  assert.ok(unseenRumor.text.includes(state.getHotPropName()));
});

test("AI prompts respond locally, log both sides of the chat, and spend credits", () => {
  const state = new GameState(36);
  state.startRun(36);
  completeIntro(state, { alex: "confess" });
  state.aiCredits = 3;
  const chatBefore = state.chatHistory.ai.length;

  const summary = state.askAi("Summarize my shift");
  assert.match(summary.text, /Productivity/);
  assert.equal(state.aiCredits, 2);
  assert.equal(state.aiUses, 1);
  assert.equal(state.aiLogs.at(-1).actionId, "prompt");
  assert.equal(state.chatHistory.ai.length, chatBefore + 2);
  assert.ok(state.chatHistory.ai.some((message) => message.from === "you" && /Summarize my shift/.test(message.text)));
  assert.ok(state.chatHistory.ai.some((message) => message.from === "ai" && message.text === summary.text));

  const roast = state.askAi("Roast my productivity");
  assert.match(roast.text, /Confidence: 94%/);
  assert.equal(state.aiCredits, 1);
  assert.equal(state.aiUses, 2);

  const blank = state.askAi(" ");
  assert.equal(blank.ok, false);
  assert.equal(state.aiCredits, 1);
  assert.equal(state.aiUses, 2);

  state.aiCredits = 0;
  const empty = state.askAi("Summarize my shift");
  assert.equal(empty.ok, false);
  assert.match(empty.text, /No AI credits/i);
  assert.equal(state.aiUses, 2);
});

test("the third AI use queues an audit even after the complication deck is exhausted", () => {
  const state = new GameState(37);
  state.startRun(37);
  completeIntro(state, { alex: "confess" });
  state.aiCredits = 5;
  state.aiUses = 2;
  state.eventDeck = ["unexpected_meeting", "coworker_help"];
  state.eventCursor = 2;
  state.pendingEventId = null;
  state.eventHistory = [];

  const result = state.useAi("scan");
  assert.ok(result);
  assert.equal(state.aiUses, 3);
  assert.equal(state.aiCredits, 4);
  assert.equal(state.flags.aiAuditQueued, true);
  assert.equal(state.pendingEventId, "ai_audit");
  assert.equal(state.getNextEventPreview().id, "ai_audit");
  assert.ok(state.notices.some((notice) => /AI usage flagged/i.test(notice.title)));
});

test("shift directives complete from watched cover acts, social chats, and side jobs", () => {
  const actState = new GameState(38);
  actState.startRun(38);
  completeIntro(actState, { alex: "confess" });
  actState.directiveIds = ["hot_act", "method_actor"];
  assert.equal(actState.getDirectiveCounts().completed, 0);
  actState.flags.hotSpotWatched = true;
  actState.actStreak = 3;
  actState.bestActStreak = 3;
  actState._checkDirectives();
  assert.equal(actState.getDirectiveProgress("hot_act"), 1);
  assert.equal(actState.getDirectiveProgress("method_actor"), 3);
  assert.equal(actState.getDirectiveCounts().completed, 2);
  assert.equal(actState.getDirectiveCounts().progress, 4);
  assert.equal(actState.getDirectiveCounts().target, 4);
  assert.equal(actState.notices.filter((notice) => notice.title.startsWith("Directive complete")).length, 2);

  const socialState = new GameState(39);
  socialState.startRun(39);
  completeIntro(socialState, { alex: "confess" });
  socialState.directiveIds = ["social_glue", "spin_doctor"];
  socialState.suspicion = 20;
  socialState.stress = 30;
  socialState.reputation = 60;
  for (const npcId of Object.keys(NPC_PROFILES)) {
    while (socialState.getFreeTalkChoices(npcId).length) {
      const [choice] = socialState.getFreeTalkChoices(npcId);
      socialState.freeTalk(npcId, choice.id);
    }
  }
  socialState.sideTasks.spin = "done";
  assert.equal(socialState.getDirectiveProgress("social_glue"), 4);
  assert.equal(socialState.getDirectiveProgress("spin_doctor"), 1);
  assert.equal(socialState.getDirectiveCounts().completed, 2);
});

test("keyboard shortcuts ignore typed letters while an input is focused", () => {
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
  let opened = 0;
  ui.openThreads = () => {
    opened += 1;
  };

  GameUI.prototype._onKeyDown.call(ui, {
    key: "c",
    repeat: false,
    target: { tagName: "INPUT" },
    preventDefault() {},
  });
  assert.equal(opened, 0);

  GameUI.prototype._onKeyDown.call(ui, {
    key: "c",
    repeat: false,
    target: { tagName: "DIV" },
    preventDefault() {},
  });
  assert.equal(opened, 1);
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
