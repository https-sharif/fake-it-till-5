import test from "node:test";
import assert from "node:assert/strict";
import { TASK_ORDER, TASKS } from "../src/game/content.js";
import {
  TaskMinigames,
  getMashTuning,
  getTimingTuning,
  isTimingHit,
} from "../src/ui/TaskMinigames.js";

function renderTemplate(taskId, overrides = {}) {
  const task = TASKS[taskId];
  return TaskMinigames.prototype._template.call(
    {},
    {
      task,
      mode: task.minigame,
      difficulty: 0.3,
      target: task.target,
      required: task.target,
      ...overrides,
    },
  );
}

test("nine floor tasks cover nine distinct minigame modes", () => {
  assert.deepEqual(TASK_ORDER, [
    "automation",
    "projector",
    "filing",
    "snoop",
    "caper",
    "spin",
    "watering",
    "printer",
    "cooler",
  ]);
  const modes = TASK_ORDER.map((taskId) => TASKS[taskId].minigame);
  assert.deepEqual(modes, ["timing", "sequence", "sort", "scan", "dial", "spin", "water", "match", "mash"]);
  assert.equal(new Set(modes).size, 9);
  for (const taskId of TASK_ORDER) {
    const task = TASKS[taskId];
    assert.ok(task.target > 0, taskId);
    assert.ok(task.instruction, taskId);
    assert.equal("duration" in task, false, taskId);
  }
});

test("timing hit check includes the green zone boundaries", () => {
  assert.equal(isTimingHit(40, 40, 20), true);
  assert.equal(isTimingHit(50, 40, 20), true);
  assert.equal(isTimingHit(60, 40, 20), true);
  assert.equal(isTimingHit(39.9, 40, 20), false);
  assert.equal(isTimingHit(60.1, 40, 20), false);
});

test("higher stress narrows the timing zone and speeds up the cursor", () => {
  const calm = getTimingTuning(0);
  const pressured = getTimingTuning(0.5);
  const panicked = getTimingTuning(1);

  assert.ok(calm.zoneWidth > pressured.zoneWidth);
  assert.ok(pressured.zoneWidth > panicked.zoneWidth);
  assert.ok(calm.speed < pressured.speed);
  assert.ok(pressured.speed < panicked.speed);
  assert.ok(panicked.zoneWidth >= 24);
  assert.ok(panicked.speed <= 4.61);
});

test("higher difficulty only adds pressure to timing and cooler output", () => {
  assert.equal(getMashTuning(0).requiredBoost, 0);
  assert.equal(getMashTuning(1).requiredBoost, 4);
});

test("projector sequence, calendar scan, and cabinet dial use their own interfaces", () => {
  const projectorHtml = renderTemplate("projector");
  assert.match(projectorHtml, /Port 1: BLUE/);
  assert.match(projectorHtml, /Repeat the port order/i);

  const scanHtml = renderTemplate("snoop");
  assert.match(scanHtml, /data-scan-grid/);
  assert.match(scanHtml, /Pick the real deadline/i);

  assert.deepEqual(TASKS.caper.dialCode, [4, 2, 7]);
  const cabinetHtml = renderTemplate("caper");
  assert.match(cabinetHtml, /FOLDER NOTE · Fourth folder · second shelf · seventh file/);
  assert.match(cabinetHtml, /data-dial-bank/);
  assert.doesNotMatch(cabinetHtml, /Port 1/);
});

test("plant, printer, and cooler minigames render distinct controls", () => {
  const waterHtml = renderTemplate("watering");
  assert.match(waterHtml, /data-plant-grid/);
  assert.match(waterHtml, /Fill every plant's water drops/i);

  const matchHtml = renderTemplate("printer");
  assert.match(matchHtml, /data-match-columns/);
  assert.match(matchHtml, /Match each error to its fix/i);

  const mashHtml = renderTemplate("cooler");
  assert.match(mashHtml, /data-mash-fill/);
  assert.match(mashHtml, /data-mini-action="pump"/);
  assert.match(mashHtml, /Tap PUMP until the gauge is full/i);
});

test("minigames have no local countdown and never time out", async () => {
  const previousWindow = globalThis.window;
  globalThis.window = {
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame() {
      return 1;
    },
    cancelAnimationFrame() {},
  };
  const layer = {
    style: { setProperty() {} },
    classList: { add() {}, remove() {} },
    innerHTML: "",
    addEventListener() {},
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
  };

  try {
    const minigames = new TaskMinigames({ layer, rng: () => 0.5 });
    const filing = minigames.start("filing");
    assert.equal("duration" in minigames.session, false);
    assert.equal("remaining" in minigames.session, false);
    assert.doesNotMatch(layer.innerHTML, /mini-timer|data-mini-time|mini-progress|mini-stress/);
    minigames.cancel();
    assert.equal(await filing, null);

    const timing = minigames.start("automation");
    minigames.session.lastTime = 0;
    minigames._frame(100000);
    assert.equal(minigames.session.finished, false);
    assert.equal("remaining" in minigames.session, false);
    minigames.cancel();
    assert.equal(await timing, null);
  } finally {
    globalThis.window = previousWindow;
  }
});

test("cooler pumping ignores held-key repeats and requires separate taps", () => {
  const minigames = new TaskMinigames({
    layer: { addEventListener() {}, querySelector: () => null },
    playSound() {},
  });
  minigames.active = true;
  minigames.session = { mode: "mash", finished: false, hits: 0, required: 5 };
  const keyEvent = (repeat) => ({ key: " ", repeat, target: { tagName: "DIV" }, preventDefault() {} });

  minigames._handleKeyDown(keyEvent(true));
  assert.equal(minigames.session.hits, 0);
  minigames._handleKeyDown(keyEvent(false));
  assert.equal(minigames.session.hits, 1);
});
