import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ENDINGS,
  EVENT_DRAW_COUNT,
  EVENTS,
  NPCS,
  PLAYER,
  PROP_META,
  SHIFT_DIRECTIVES,
  SHIFT_TWISTS,
  SIDE_TASK_IDS,
  TASKS,
} from "../src/game/content.js";
import {
  BREAK_STATION,
  NPC_ROUTES,
  PLAYER_SPAWN,
  PROP_INTERACTIONS,
  PROP_TEXTURES,
  PROPS,
  SOLIDS,
  WORKSTATION,
  WORLD,
} from "../src/game/map.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FOOT = { offsetX: -6, offsetY: -7, width: 12, height: 10 };

function overlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function footBox(point) {
  return { x: point.x + FOOT.offsetX, y: point.y + FOOT.offsetY, width: FOOT.width, height: FOOT.height };
}

function collidesSolid(point) {
  const foot = footBox(point);
  return SOLIDS.some((solid) => overlap(foot, solid));
}

function canStand(point) {
  const foot = footBox(point);
  const insideWorld =
    foot.x >= 0 && foot.y >= 0 && foot.x + foot.width <= WORLD.width && foot.y + foot.height <= WORLD.height;
  return insideWorld && !collidesSolid(point);
}

function reachesRadius(start, target, radius, step = 4) {
  const key = (x, y) => `${x},${y}`;
  const queue = [[start.x, start.y]];
  const seen = new Set([key(start.x, start.y)]);
  let cursor = 0;
  while (cursor < queue.length) {
    const [x, y] = queue[cursor];
    cursor += 1;
    if (Math.hypot(x - target.x, y - target.y) <= radius) return true;
    for (const [dx, dy] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ]) {
      const nextX = x + dx;
      const nextY = y + dy;
      const nextKey = key(nextX, nextY);
      if (!seen.has(nextKey) && canStand({ x: nextX, y: nextY })) {
        seen.add(nextKey);
        queue.push([nextX, nextY]);
      }
    }
  }
  return false;
}

test("content provides sixteen three-choice events, nine tasks, eight side jobs, nine props, and ten endings", () => {
  assert.equal(Object.keys(EVENTS).length, 16);
  assert.equal(EVENT_DRAW_COUNT, 5);
  for (const [id, event] of Object.entries(EVENTS)) {
    assert.equal(event.id, id);
    assert.equal(event.choices.length, 3);
    assert.equal(new Set(event.choices.map((choice) => choice.id)).size, 3);
  }
  assert.equal(Object.keys(SHIFT_TWISTS).length, 8);
  assert.equal(Object.keys(SHIFT_DIRECTIVES).length, 6);
  assert.equal(Object.keys(TASKS).length, 9);
  assert.equal(SIDE_TASK_IDS.length, 8);
  for (const id of SIDE_TASK_IDS) assert.equal(TASKS[id]?.side, true, id);
  assert.equal(Object.keys(PROP_META).length, 9);
  assert.equal(Object.keys(ENDINGS).length, 10);
});

test("all referenced asset files exist", () => {
  assert.ok(existsSync(path.join(ROOT, "assets", "Generated", "office_shell.png")));
  assert.ok(existsSync(path.join(ROOT, "assets", PLAYER.sprite)));
  for (const npc of Object.values(NPCS)) assert.ok(existsSync(path.join(ROOT, "assets", npc.sprite)), npc.sprite);
  for (const [key, file] of Object.entries(PROP_TEXTURES)) {
    assert.ok(existsSync(path.join(ROOT, "assets", file)), key);
  }
  for (const prop of PROPS) assert.ok(prop.tex in PROP_TEXTURES, prop.tex);
});

test("player spawn is clear and the opening prompt favors Michael over the workstation", () => {
  assert.ok(canStand(PLAYER_SPAWN));
  const michaelDistance = Math.hypot(PLAYER_SPAWN.x - NPCS.michael.spawn.x, PLAYER_SPAWN.y - NPCS.michael.spawn.y);
  const deskDistance = Math.hypot(PLAYER_SPAWN.x - WORKSTATION.x, PLAYER_SPAWN.y - WORKSTATION.y);
  assert.ok(michaelDistance <= 58, `Michael distance ${michaelDistance}`);
  assert.ok(deskDistance > WORKSTATION.radius, `Workstation distance ${deskDistance}`);
});

test("NPC routes stay inside walkable space and Michael patrols within sight of the break room", () => {
  assert.deepEqual(Object.keys(NPC_ROUTES).sort(), Object.keys(NPCS).sort());
  for (const [id, route] of Object.entries(NPC_ROUTES)) {
    assert.ok(route.length > 1, id);
    assert.ok(canStand(NPCS[id].spawn), `${id} spawn`);
    for (const point of route) assert.ok(canStand(point), `${id} waypoint ${JSON.stringify(point)}`);
    for (let index = 0; index < route.length; index += 1) {
      const from = route[index];
      const to = route[(index + 1) % route.length];
      const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 2);
      for (let step = 0; step <= steps; step += 1) {
        const point = {
          x: from.x + ((to.x - from.x) * step) / steps,
          y: from.y + ((to.y - from.y) * step) / steps,
        };
        assert.equal(collidesSolid(point), false, `${id} route ${index}->${(index + 1) % route.length}`);
      }
    }
  }
  const closest = Math.min(
    ...NPC_ROUTES.michael.map((point) => Math.hypot(point.x - BREAK_STATION.x, point.y - BREAK_STATION.y)),
  );
  assert.ok(closest <= NPCS.michael.awareness, `Michael break-room distance ${closest}`);
});

test("workstation and break station are reachable from the player spawn", () => {
  assert.equal(reachesRadius(PLAYER_SPAWN, WORKSTATION, WORKSTATION.radius), true);
  assert.equal(reachesRadius(PLAYER_SPAWN, BREAK_STATION, BREAK_STATION.radius), true);
});

test("every prop serves a side job or utility and is reachable from the player spawn", () => {
  assert.deepEqual(PROP_INTERACTIONS.map((prop) => prop.id).sort(), Object.keys(PROP_META).sort());
  for (const [id, meta] of Object.entries(PROP_META)) {
    assert.equal(meta.actScene, undefined, `${id} should not have a prop performance scene`);
    assert.ok(meta.taskId || meta.utility, `${id} should provide a side job or utility`);
    if (meta.taskId) assert.equal(TASKS[meta.taskId]?.side, true, `${id} side task`);
  }
  for (const prop of PROP_INTERACTIONS) {
    assert.equal(reachesRadius(PLAYER_SPAWN, prop, prop.radius), true, `${prop.id} should be reachable`);
  }
});
