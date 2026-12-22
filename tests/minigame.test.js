import test from "node:test";
import assert from "node:assert/strict";
import { TASK_ORDER, TASKS } from "../src/game/content.js";
import {
  TaskMinigames,
  getSequenceTuning,
  getSortTuning,
  getSpinTuning,
  getTimingTuning,
  isTimingHit,
} from "../src/ui/TaskMinigames.js";

test("six floor tasks cover timing, sequence, sort, and spin minigames", () => {
  assert.deepEqual(TASK_ORDER, ["automation", "projector", "filing", "snoop", "caper", "spin"]);
  assert.equal(TASKS.automation.minigame, "timing");
  assert.equal(TASKS.projector.minigame, "sequence");
  assert.equal(TASKS.filing.minigame, "sort");
  assert.equal(TASKS.snoop.minigame, "timing");
  assert.equal(TASKS.caper.minigame, "sequence");
  assert.equal(TASKS.spin.minigame, "spin");
  for (const taskId of TASK_ORDER) {
    const task = TASKS[taskId];
    assert.ok(task.target > 0, taskId);
    assert.ok(task.duration > 0, taskId);
    assert.ok(task.instruction, taskId);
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
  assert.ok(panicked.zoneWidth >= 18);
  assert.ok(panicked.speed <= 6.31);
});

test("higher difficulty shortens sequence recall and increases minigame penalties", () => {
  const easySequence = getSequenceTuning(0);
  const hardSequence = getSequenceTuning(1);
  assert.ok(easySequence.revealMs > hardSequence.revealMs);
  assert.ok(easySequence.penalty < hardSequence.penalty);

  const easySort = getSortTuning(0);
  const hardSort = getSortTuning(1);
  assert.ok(easySort.penalty < hardSort.penalty);

  const easySpin = getSpinTuning(0);
  const hardSpin = getSpinTuning(1);
  assert.ok(easySpin.penalty < hardSpin.penalty);
});

test("cabinet caper sequence uses folder wording instead of projector ports", () => {
  assert.deepEqual(TASKS.caper.sequence, ["REVIEWS", "PAYROLL", "PIZZA", "LAWSUIT"]);
  const cabinetHtml = TaskMinigames.prototype._template.call(
    {},
    { task: TASKS.caper, mode: "sequence", difficulty: 0.3, target: 4 },
  );
  assert.match(cabinetHtml, /Folder 1: REVIEWS/);
  assert.match(cabinetHtml, /folder order/i);
  assert.doesNotMatch(cabinetHtml, /Port 1/);

  const projectorHtml = TaskMinigames.prototype._template.call(
    {},
    { task: TASKS.projector, mode: "sequence", difficulty: 0.3, target: 4 },
  );
  assert.match(projectorHtml, /Port 1: BLUE/);
  assert.match(projectorHtml, /port sequence/i);
});
