import Phaser from "phaser";
import { PLAYER, NPCS, SHIFT_GOAL } from "./content.js";
import {
  BREAK_STATION,
  BREAK_ZONE,
  FLOOR_LABELS,
  NPC_ROUTES,
  PLAYER_SPAWN,
  PROP_TEXTURES,
  PROP_INTERACTIONS,
  PROPS,
  SOLIDS,
  WORLD,
  WORKSTATION,
} from "./map.js";

const DIRECTIONS = ["down", "left", "right", "up"];
const NPC_IDS = ["michael", "sarah", "jessica", "alex"];
const FOOT_ORIGIN_Y = 30 / 32;

function animationKey(id, state, direction) {
  return `${id}-${state}-${direction}`;
}

function overlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export class OfficeScene extends Phaser.Scene {
  constructor({ state, ui }) {
    super({ key: "OfficeScene" });
    this.state = state;
    this.ui = ui;
    this.touch = { up: false, down: false, left: false, right: false };
    this.currentTarget = null;
    this.snapshot = null;
    this.npcRuntime = {};
    this.playerMoving = false;
    this.lastPlayerDirection = "down";
  }

  preload() {
    this.load.image("office-shell", "Generated/office_shell.png");
    this.load.spritesheet("player", PLAYER.sprite, { frameWidth: 32, frameHeight: 32 });
    for (const id of NPC_IDS) {
      this.load.spritesheet(id, NPCS[id].sprite, { frameWidth: 32, frameHeight: 32 });
    }
    for (const [key, path] of Object.entries(PROP_TEXTURES)) {
      this.load.image(`prop_${key}`, path);
    }
  }

  create() {
    this.cameras.main.setBackgroundColor("#080f20");
    this.cameras.main.setBounds(0, 0, WORLD.width, WORLD.height);
    this.cameras.main.setZoom(1.3);
    this.cameras.main.setRoundPixels(true);

    this.add.image(0, 0, "office-shell").setOrigin(0, 0).setDepth(-1000);

    for (const label of FLOOR_LABELS) {
      this.add
        .text(label.x, label.y, label.text, {
          fontFamily: '"Courier New", monospace',
          fontSize: "9px",
          fontStyle: "bold",
          color: label.color,
          resolution: 2,
        })
        .setOrigin(0.5)
        .setAlpha(label.alpha)
        .setDepth(1);
    }

    for (const prop of PROPS) {
      this.add.image(prop.x, prop.y, `prop_${prop.tex}`).setOrigin(0, 0).setDepth(prop.depth);
    }

    this.awarenessGraphics = this.add.graphics().setDepth(2);
    this._createAnimations();
    this._createCharacters();
    this._createMarker();
    this._createInput();
    this._resetRuntime();

    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
    this.ui.attachScene(this);
    document.getElementById("boot-screen")?.remove();
  }

  _createAnimations() {
    for (const id of ["player", ...NPC_IDS]) {
      DIRECTIONS.forEach((direction, row) => {
        this.anims.create({
          key: animationKey(id, "idle", direction),
          frames: this.anims.generateFrameNumbers(id, { start: row * 4, end: row * 4 + 3 }),
          frameRate: 4,
          repeat: -1,
        });
        this.anims.create({
          key: animationKey(id, "walk", direction),
          frames: this.anims.generateFrameNumbers(id, { start: (row + 4) * 4, end: (row + 4) * 4 + 3 }),
          frameRate: 8,
          repeat: -1,
        });
      });
    }
  }

  _createCharacters() {
    this.player = this.add
      .sprite(PLAYER_SPAWN.x, PLAYER_SPAWN.y, "player", 0)
      .setOrigin(0.5, FOOT_ORIGIN_Y)
      .setDepth(PLAYER_SPAWN.y);
    this.playerLabel = this.add
      .text(PLAYER_SPAWN.x, PLAYER_SPAWN.y - 36, "YOU", {
        fontFamily: '"Arial Narrow", Arial, sans-serif',
        fontSize: "9px",
        fontStyle: "bold",
        color: "#1a2235",
        backgroundColor: "#f4bd55",
        padding: { x: 4, y: 2 },
        resolution: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(6500);

    this.npcs = {};
    for (const id of NPC_IDS) {
      const def = NPCS[id];
      const sprite = this.add
        .sprite(def.spawn.x, def.spawn.y, id, 0)
        .setOrigin(0.5, FOOT_ORIGIN_Y)
        .setDepth(def.spawn.y);
      sprite.label = this.add
        .text(sprite.x, sprite.y - 36, `${def.name.toUpperCase()} · ${def.role}`, {
          fontFamily: '"Arial Narrow", Arial, sans-serif',
          fontSize: "9px",
          fontStyle: "bold",
          color: "#f6ecd8",
          backgroundColor: "rgba(10,17,34,0.82)",
          padding: { x: 4, y: 2 },
          resolution: 2,
        })
        .setOrigin(0.5, 1)
        .setDepth(6400);
      this.npcs[id] = sprite;
    }

    this.npcs.alex.setFrame(0);
    this.player.anims.play(animationKey("player", "idle", "down"), true);
  }

  _createMarker() {
    this.markerRing = this.add.graphics().setDepth(4).setVisible(false);
    this.markerRing.fillStyle(0xf4bd55, 0.12);
    this.markerRing.fillCircle(0, 0, 22);
    this.markerRing.lineStyle(2, 0xf4bd55, 0.95);
    this.markerRing.strokeCircle(0, 0, 22);
    this.markerRing.lineStyle(1, 0xfff3c7, 0.5);
    this.markerRing.strokeCircle(0, 0, 28);
    this.markerArrow = this.add
      .text(0, 0, "▼", {
        fontFamily: "Arial, sans-serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#f4bd55",
        stroke: "#0a1122",
        strokeThickness: 5,
        resolution: 2,
      })
      .setOrigin(0.5)
      .setDepth(6401)
      .setVisible(false);
    this.markerLabel = this.add
      .text(0, 0, "NEXT", {
        fontFamily: '"Arial Narrow", Arial, sans-serif',
        fontSize: "8px",
        fontStyle: "bold",
        color: "#10192e",
        backgroundColor: "#f4bd55",
        padding: { x: 4, y: 2 },
        resolution: 2,
      })
      .setOrigin(0.5, 1)
      .setDepth(6402)
      .setVisible(false);
    this.tweens.add({
      targets: this.markerRing,
      scale: { from: 0.88, to: 1.12 },
      alpha: { from: 0.95, to: 0.42 },
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  _createInput() {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });
  }

  _resetRuntime() {
    this.player.setPosition(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
    this.player.setDepth(Math.round(PLAYER_SPAWN.y));
    this.player.play(animationKey("player", "idle", "down"), true);
    this.lastPlayerDirection = "down";
    this.currentTarget = null;
    this.playerMoving = false;

    NPC_IDS.forEach((id, index) => {
      const sprite = this.npcs[id];
      sprite.setPosition(NPCS[id].spawn.x, NPCS[id].spawn.y);
      sprite.setDepth(Math.round(sprite.y));
      sprite.play(animationKey(id, "idle", "down"), true);
      this.npcRuntime[id] = { routeIndex: 0, wait: 0.9 + index * 0.45 };
    });
    this.touch = { up: false, down: false, left: false, right: false };
    this._positionLabels();
    this.cameras.main.stopFollow();
    this.cameras.main.centerOn(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
    this.cameras.main.startFollow(this.player, true, 0.09, 0.09);
  }

  resetScene() {
    this._resetRuntime();
    this.cameras.main.fadeIn(450, 8, 15, 32);
  }

  setTouch(direction, pressed) {
    if (direction in this.touch) this.touch[direction] = Boolean(pressed);
  }

  _directionBetween(fromX, fromY, toX, toY, fallback = "down") {
    const dx = toX - fromX;
    const dy = toY - fromY;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return fallback;
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
    return dy < 0 ? "up" : "down";
  }

  _play(id, sprite, mode, direction, force = false) {
    const key = animationKey(id, mode, direction);
    if (force) sprite.play(key, true);
    else sprite.play(key, true);
  }

  _tryMovePlayer(dx, dy) {
    const foot = () => ({ x: this.player.x - 6, y: this.player.y - 7, width: 12, height: 10 });
    if (dx !== 0) {
      const previousX = this.player.x;
      this.player.x += dx;
      if (SOLIDS.some((solid) => overlap(foot(), solid))) this.player.x = previousX;
    }
    if (dy !== 0) {
      const previousY = this.player.y;
      this.player.y += dy;
      if (SOLIDS.some((solid) => overlap(foot(), solid))) this.player.y = previousY;
    }
  }

  _updatePlayer(dt) {
    let dx = 0;
    let dy = 0;
    const canMove = this.ui.canPlayerMove();

    if (canMove) {
      const left = this.cursors?.left?.isDown || this.wasd?.left?.isDown || this.touch.left;
      const right = this.cursors?.right?.isDown || this.wasd?.right?.isDown || this.touch.right;
      const up = this.cursors?.up?.isDown || this.wasd?.up?.isDown || this.touch.up;
      const down = this.cursors?.down?.isDown || this.wasd?.down?.isDown || this.touch.down;
      dx = (right ? 1 : 0) - (left ? 1 : 0);
      dy = (down ? 1 : 0) - (up ? 1 : 0);
    }

    this.playerMoving = dx !== 0 || dy !== 0;
    if (this.playerMoving) {
      const length = Math.hypot(dx, dy);
      dx /= length;
      dy /= length;
      const speed = 128;
      this._tryMovePlayer(dx * speed * dt, 0);
      this._tryMovePlayer(0, dy * speed * dt);
      const direction = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
      this.lastPlayerDirection = direction;
      this._play("player", this.player, "walk", direction, true);
    } else {
      this._play("player", this.player, "idle", this.lastPlayerDirection, true);
    }
    this.player.setDepth(Math.round(this.player.y));
  }

  _moveNpcToward(id, sprite, target, speed, dt) {
    const dx = target.x - sprite.x;
    const dy = target.y - sprite.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 2.5) {
      sprite.x = target.x;
      sprite.y = target.y;
      return true;
    }
    const step = Math.min(distance, speed * dt);
    sprite.x += (dx / distance) * step;
    sprite.y += (dy / distance) * step;
    const direction = this._directionBetween(sprite.x - dx / distance, sprite.y - dy / distance, sprite.x, sprite.y, "down");
    this._play(id, sprite, "walk", direction, true);
    return false;
  }

  _idleFacingPlayer(id, sprite) {
    const direction = this._directionBetween(sprite.x, sprite.y, this.player.x, this.player.y, "down");
    this._play(id, sprite, "idle", direction, true);
  }

  _updateNpc(id, dt) {
    const sprite = this.npcs[id];
    const definition = NPCS[id];
    const runtime = this.npcRuntime[id];
    const active = this.state.running && !this.state.ended && !this.state.clockPaused;

    if (!active) {
      this._play(id, sprite, "idle", this._directionBetween(sprite.x, sprite.y, this.player.x, this.player.y), true);
      return;
    }

    if (!this.state.introComplete) {
      if (id === "alex" && this.state.introStage === "alex") {
        const arrived = this._moveNpcToward(id, sprite, { x: 356, y: 616 }, 74, dt);
        if (arrived) this._idleFacingPlayer(id, sprite);
      } else {
        this._idleFacingPlayer(id, sprite);
      }
      return;
    }

    const route = NPC_ROUTES[id];
    if (runtime.wait > 0) {
      runtime.wait = Math.max(0, runtime.wait - dt);
      this._idleFacingPlayer(id, sprite);
      return;
    }

    const waypoint = route[runtime.routeIndex];
    const arrived = this._moveNpcToward(id, sprite, waypoint, definition.speed * (this.state.clock >= 840 ? 1.12 : 1), dt);
    if (arrived) {
      runtime.routeIndex = (runtime.routeIndex + 1) % route.length;
      runtime.wait = waypoint.wait ?? 1;
      this._idleFacingPlayer(id, sprite);
    }
  }

  _updateNpcs(dt) {
    for (const id of NPC_IDS) {
      this._updateNpc(id, dt);
      this.npcs[id].setDepth(Math.round(this.npcs[id].y));
    }
  }

  _positionLabels() {
    if (!this.playerLabel) return;
    this.playerLabel.setPosition(this.player.x, this.player.y - 36);
    for (const id of NPC_IDS) {
      const sprite = this.npcs[id];
      sprite.label.setPosition(sprite.x, sprite.y - 36);
    }
  }

  _distanceTo(x, y) {
    return Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
  }

  _buildContext() {
    const awarenessScale = this.state.twist?.modifiers?.awarenessScale ?? 1;
    const managerAwarenessScale = awarenessScale * (this.state.twist?.modifiers?.managerAwarenessScale ?? 1);
    const managerSees =
      this._distanceTo(this.npcs.michael.x, this.npcs.michael.y) <= NPCS.michael.awareness * managerAwarenessScale;
    const jessicaSees = this._distanceTo(this.npcs.jessica.x, this.npcs.jessica.y) <= NPCS.jessica.awareness * awarenessScale;
    const atWorkstation = this._distanceTo(WORKSTATION.x, WORKSTATION.y) <= WORKSTATION.radius;
    const inBreakZone =
      this.player.x >= BREAK_ZONE.x &&
      this.player.x <= BREAK_ZONE.x + BREAK_ZONE.width &&
      this.player.y >= BREAK_ZONE.y &&
      this.player.y <= BREAK_ZONE.y + BREAK_ZONE.height;
    return {
      managerSees,
      jessicaSees,
      atWorkstation,
      inBreakZone,
      isMoving: this.playerMoving,
      busy: Boolean(this.ui.minigameOpen),
    };
  }

  _drawAwareness(context) {
    const graphics = this.awarenessGraphics;
    graphics.clear();
    if (!this.state.running || this.state.ended) return;
    for (const id of NPC_IDS) {
      const definition = NPCS[id];
      const sprite = this.npcs[id];
      const managerScale = (this.state.twist?.modifiers?.awarenessScale ?? 1) * (this.state.twist?.modifiers?.managerAwarenessScale ?? 1);
      const awareness = definition.awareness * (id === "michael" ? managerScale : (this.state.twist?.modifiers?.awarenessScale ?? 1));
      const baseColor = parseInt(definition.color.replace("#", ""), 16);
      let color = baseColor;
      let alpha = id === "michael" || id === "jessica" ? 0.2 : 0.11;
      if (id === "michael" && context.managerSees) {
        color = 0xf15c67;
        alpha = context.inBreakZone ? 0.62 : 0.32;
      }
      if (id === "jessica" && context.jessicaSees) {
        color = 0xc18df1;
        alpha = 0.34;
      }
      graphics.fillStyle(color, alpha * 0.13);
      graphics.fillCircle(sprite.x, sprite.y - 4, awareness);
      graphics.lineStyle(1.5, color, alpha);
      graphics.strokeCircle(sprite.x, sprite.y - 4, awareness);
    }
  }

  _markerPosition() {
    if (!this.state.running || this.state.ended) return null;
    if (!this.state.introComplete) {
      if (this.state.introStage === "michael") return { x: this.npcs.michael.x, y: this.npcs.michael.y };
      if (this.state.introStage === "alex") return { x: this.npcs.alex.x, y: this.npcs.alex.y };
      if (this.state.introStage === "assignment") return { x: this.npcs.michael.x, y: this.npcs.michael.y };
      return null;
    }
    if (this.state.stress >= SHIFT_GOAL.stress) return { x: BREAK_STATION.x, y: BREAK_STATION.y };
    if (this.state.suspicion >= SHIFT_GOAL.suspicion) return null;
    if (this.state.idleSeconds >= 4) return null;
    const automationNeedsDesk = this.state.automationAssigned && !this.state.automationDone && !this.state.automationFailed;
    if (automationNeedsDesk) return { x: WORKSTATION.x, y: WORKSTATION.y };
    return null;
  }

  _updateMarker() {
    const position = this._markerPosition();
    if (!position) {
      this.markerRing.setVisible(false);
      this.markerArrow.setVisible(false);
      this.markerLabel.setVisible(false);
      return;
    }
    this.markerRing.setVisible(true).setPosition(position.x, position.y);
    this.markerLabel.setVisible(true).setPosition(position.x, position.y - 59);
    this.markerArrow
      .setVisible(true)
      .setPosition(position.x, position.y - 48 + Math.sin(this.time.now / 210) * 4);
  }

  _findNearbyTarget() {
    if (!this.state.running || this.state.ended) return null;
    const candidates = [];

    for (const id of NPC_IDS) {
      const sprite = this.npcs[id];
      const distance = this._distanceTo(sprite.x, sprite.y);
      if (distance <= 58) {
        let label = `Talk to ${NPCS[id].name}`;
        if (!this.state.introComplete && id === "michael" && this.state.introStage === "michael") {
          label = "Check in with Michael";
        }
        if (!this.state.introComplete && id === "alex" && this.state.introStage === "alex") {
          label = "Answer Alex's question";
        }
        candidates.push({ id, kind: "npc", label, priority: distance / 58, x: sprite.x, y: sprite.y });
      }
    }

    const deskDistance = this._distanceTo(WORKSTATION.x, WORKSTATION.y);
    if (deskDistance <= WORKSTATION.radius) {
      candidates.push({
        id: "workstation",
        kind: "station",
        label: this.state.introComplete ? "Open workstation" : "Your workstation (check in first)",
        priority: deskDistance / WORKSTATION.radius + 0.08,
        x: WORKSTATION.x,
        y: WORKSTATION.y,
      });
    }

    const breakDistance = this._distanceTo(BREAK_STATION.x, BREAK_STATION.y);
    if (breakDistance <= BREAK_STATION.radius) {
      candidates.push({
        id: "breakroom",
        kind: "station",
        label: "Visit break station",
        priority: breakDistance / BREAK_STATION.radius + 0.08,
        x: BREAK_STATION.x,
        y: BREAK_STATION.y,
      });
    }

    for (const prop of PROP_INTERACTIONS) {
      const distance = this._distanceTo(prop.x, prop.y);
      if (distance <= prop.radius) {
        candidates.push({
          id: prop.id,
          kind: "prop",
          label: prop.id === this.state.hotProp ? `${prop.label} · HOT SPOT` : prop.label,
          priority: distance / prop.radius + 0.14,
          x: prop.x,
          y: prop.y,
        });
      }
    }

    candidates.sort((a, b) => a.priority - b.priority);
    const best = candidates[0] ?? null;
    if (!best) return null;
    return { id: best.id, kind: best.kind, label: best.label, x: best.x, y: best.y };
  }

  _makeSnapshot(context, target) {
    const npcs = {};
    for (const id of NPC_IDS) {
      npcs[id] = { x: this.npcs[id].x, y: this.npcs[id].y, color: NPCS[id].color };
    }
    return {
      player: { x: this.player.x, y: this.player.y, direction: this.lastPlayerDirection },
      npcs,
      target,
      context,
      marker: this._markerPosition(),
    };
  }

  update(_time, delta) {
    if (!this.ui || !this.ui.attached) return;
    const dt = Math.min(delta / 1000, 0.05);
    this._updatePlayer(dt);
    this._updateNpcs(dt);
    this._positionLabels();
    const context = this._buildContext();
    this._drawAwareness(context);
    this._updateMarker();
    const target = this._findNearbyTarget();
    this.currentTarget = target;
    this.snapshot = this._makeSnapshot(context, target);
    this.ui.setNearbyTarget(target);
    this.ui.onSceneUpdate(dt, context, this.snapshot);
  }
}
