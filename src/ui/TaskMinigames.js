import { TASKS } from "../game/content.js";
import { icon } from "./icons.js";

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const SEQUENCE_PORTS = ["BLUE", "AMBER", "GREEN", "RED"];
const SORT_TEAMS = ["HR", "FINANCE", "LEGAL"];

export function isTimingHit(position, zoneStart, zoneWidth) {
  return position >= zoneStart && position <= zoneStart + zoneWidth;
}

export function getTimingTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    zoneWidth: 32 - level * 14,
    speed: 3.7 + level * 2.6,
  };
}

export function getSequenceTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    revealMs: Math.round(3400 - level * 2000),
    penalty: 0.65 + level * 0.55,
  };
}

export function getSortTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    penalty: 0.6 + level * 0.65,
  };
}

export function getSpinTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    penalty: 0.7 + level * 0.65,
  };
}

export function getScanTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    penalty: 0.55 + level * 0.55,
  };
}

export function getDialTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    penalty: 0.75 + level * 0.65,
  };
}

export function getWaterTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    overwaterPenalty: 0.45 + level * 0.55,
  };
}

export function getMatchTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    penalty: 0.65 + level * 0.65,
  };
}

export function getMashTuning(difficulty = 0) {
  const level = clamp(Number(difficulty) || 0, 0, 1);
  return {
    requiredBoost: Math.round(level * 4),
  };
}

export class TaskMinigames {
  constructor({ layer, playSound = () => {}, onProgress = () => {}, rng = Math.random }) {
    this.layer = layer;
    this.playSound = playSound;
    this.onProgress = onProgress;
    this.rng = rng;
    this.active = false;
    this.session = null;
    this._boundKeyDown = (event) => this._handleKeyDown(event);
    this.layer?.addEventListener("click", (event) => this._handleClick(event));
  }

  start(taskId, { difficulty = 0 } = {}) {
    if (this.active) this.cancel();
    const task = TASKS[taskId];
    if (!this.layer || !task) return Promise.resolve(null);

    return new Promise((resolve) => {
      const level = clamp(Number(difficulty) || 0, 0, 1);
      const mode = task.minigame ?? "timing";
      const tuning = this._tuning(mode, level);
      const target = task.target ?? 4;
      const session = {
        taskId,
        task,
        mode,
        difficulty: level,
        tuning,
        target,
        hits: 0,
        phase: 0,
        cursor: 50,
        duration: task.duration,
        remaining: task.duration,
        finished: false,
        resolve,
        raf: 0,
        lastTime: performance.now(),
        lastRevealed: null,
      };

      if (mode === "timing") {
        session.zone = this._newZone(tuning.zoneWidth);
      } else if (mode === "sequence") {
        session.sequenceLabels = task.sequence ?? SEQUENCE_PORTS;
        session.sequenceColors = task.sequenceColors ?? ["#70c5ec", "#f4bd55", "#66d69d", "#f15c67"];
        session.sequence = this._newSequence(task, target);
        session.inputIndex = 0;
        session.revealed = true;
        session.revealRemaining = tuning.revealMs / 1000;
      } else if (mode === "sort") {
        session.files = this._pickFiles(task, target);
        session.sortIndex = 0;
      } else if (mode === "spin") {
        session.prompts = this._pickPrompts(task, target);
        session.promptIndex = 0;
      } else if (mode === "scan") {
        session.scanRounds = this._buildScanRounds(task, target);
        session.scanIndex = 0;
      } else if (mode === "dial") {
        session.dialCode = [...(task.dialCode ?? [4, 2, 7])];
        session.dialValues = session.dialCode.map(() => 0);
        session.activeDial = 0;
      } else if (mode === "water") {
        session.plants = (task.plants ?? []).map((plant) => ({ ...plant, poured: 0 }));
      } else if (mode === "match") {
        session.pairs = this._pickPairs(task, target);
        session.leftPairs = this._shuffle(session.pairs);
        session.rightPairs = this._shuffle(session.pairs);
        session.selectedLeft = null;
        session.matched = [];
      } else if (mode === "mash") {
        session.required = target + tuning.requiredBoost;
      }

      this.active = true;
      this.session = session;
      this.layer.style.setProperty("--mini-accent", task.accent);
      this.layer.innerHTML = this._template(session);
      this.layer.classList.remove("hidden");
      window.addEventListener("keydown", this._boundKeyDown);
      this._renderSession(session, true);
      const focusTarget = this.layer.querySelector(
        "[data-mini-action='lock'], [data-mini-action='pump'], [data-mini-action='dial'], [data-sequence-choice], [data-sort-category], [data-scan-choice], [data-dial-step], [data-water-plant], [data-match-left]",
      );
      focusTarget?.focus({ preventScroll: true });
      session.raf = window.requestAnimationFrame((now) => this._frame(now));
    });
  }

  cancel() {
    this._end(null);
  }

  _tuning(mode, level) {
    if (mode === "sequence") return getSequenceTuning(level);
    if (mode === "sort") return getSortTuning(level);
    if (mode === "spin") return getSpinTuning(level);
    if (mode === "scan") return getScanTuning(level);
    if (mode === "dial") return getDialTuning(level);
    if (mode === "water") return getWaterTuning(level);
    if (mode === "match") return getMatchTuning(level);
    if (mode === "mash") return getMashTuning(level);
    return getTimingTuning(level);
  }

  _end(outcome) {
    const session = this.session;
    if (!session || session.finished) return;
    session.finished = true;
    window.cancelAnimationFrame(session.raf);
    window.removeEventListener("keydown", this._boundKeyDown);
    this.session = null;
    this.active = false;
    this.layer.classList.add("hidden");
    this.layer.innerHTML = "";
    this.onProgress(null);
    session.resolve(outcome);
  }

  _finish(performance, reason) {
    const session = this.session;
    if (!session || session.finished) return;
    this._end({ taskId: session.taskId, performance: clamp(performance), reason });
  }

  _frame(now) {
    const session = this.session;
    if (!session || session.finished) return;
    const delta = Math.min(0.1, Math.max(0, (now - session.lastTime) / 1000));
    session.lastTime = now;
    session.remaining = Math.max(0, session.remaining - delta);

    const timeLabel = this.layer.querySelector("[data-mini-time]");
    if (timeLabel) timeLabel.textContent = session.remaining.toFixed(1);
    const progress = this.layer.querySelector("[data-mini-progress]");
    if (progress) progress.style.width = `${(session.remaining / session.duration) * 100}%`;
    this.onProgress({ taskId: session.taskId, remaining: session.remaining });

    if (session.mode === "timing") {
      session.phase += delta * session.tuning.speed;
      session.cursor = 50 + 43 * Math.sin(session.phase);
      const cursor = this.layer.querySelector("[data-timing-cursor]");
      if (cursor) cursor.style.left = `${session.cursor}%`;
    } else if (session.mode === "sequence" && session.revealed) {
      session.revealRemaining -= delta;
      if (session.revealRemaining <= 0) {
        session.revealed = false;
        this._renderSequence(session);
      }
    }

    if (session.remaining <= 0) {
      this._finish(session.hits / session.target, "timeout");
      return;
    }
    session.raf = window.requestAnimationFrame((next) => this._frame(next));
  }

  _newZone(width) {
    const start = 7 + this.rng() * (86 - width);
    return { start, width };
  }

  _newSequence(task, target) {
    const labels = task.sequence ?? SEQUENCE_PORTS;
    const sequence = [];
    for (let index = 0; index < target; index += 1) {
      let port = Math.floor(this.rng() * labels.length);
      if (index > 0 && port === sequence[index - 1]) port = (port + 1 + Math.floor(this.rng() * (labels.length - 1))) % labels.length;
      sequence.push(port);
    }
    return sequence;
  }

  _pickFiles(task, target) {
    const files = [...(task.files ?? [])];
    for (let index = files.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(this.rng() * (index + 1));
      [files[index], files[swap]] = [files[swap], files[index]];
    }
    return files.slice(0, target);
  }

  _pickPrompts(task, target) {
    const prompts = [...(task.prompts ?? [])];
    for (let index = prompts.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(this.rng() * (index + 1));
      [prompts[index], prompts[swap]] = [prompts[swap], prompts[index]];
    }
    return prompts.slice(0, target);
  }

  _shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(this.rng() * (index + 1));
      [copy[index], copy[swap]] = [copy[swap], copy[index]];
    }
    return copy;
  }

  _pickPairs(task, target) {
    return this._shuffle(task.pairs ?? []).slice(0, target);
  }

  _buildScanRounds(task, target) {
    const targets = task.scanTargets?.length ? task.scanTargets : ["2:00 PM · Consequences"];
    const decoys = task.scanDecoys ?? [];
    return Array.from({ length: target }, (_, index) => {
      const targetLabel = targets[index % targets.length];
      const options = this._shuffle([
        { label: targetLabel, good: true },
        ...this._shuffle(decoys).slice(0, 8).map((label) => ({ label, good: false })),
      ]);
      return { target: targetLabel, options };
    });
  }

  _template(session) {
    const { task, mode, difficulty, target } = session;
    const stressClass = difficulty >= 0.68 ? "is-high" : "";
    const stressLabel = difficulty >= 0.68 ? "HIGH STRESS · SHAKY HANDS" : difficulty >= 0.48 ? "PRESSURE RISING" : "FOCUSED";
    let stageHtml = "";

    if (mode === "timing") {
      stageHtml = `
        <div class="timing-stage">
          <div class="timing-track">
            <div class="timing-zone" data-timing-zone></div>
            <div class="timing-cursor" data-timing-cursor></div>
          </div>
          <div class="timing-pips mini-pips" data-mini-pips>${Array.from({ length: target }, () => "<i></i>").join("")}</div>
          <button class="mini-action-btn" type="button" data-mini-action="lock"><span>LOCK SCRIPT</span><kbd>SPACE</kbd></button>
        </div>`;
    } else if (mode === "sequence") {
      const labels = task.sequence ?? SEQUENCE_PORTS;
      const isCabinet = task.id === "caper";
      const itemName = isCabinet ? "Folder" : "Port";
      const helperCopy = isCabinet
        ? "Repeat the folder order in sequence. Number keys 1–4 also work."
        : "Repeat the port sequence in order. Number keys 1–4 also work.";
      stageHtml = `
        <div class="sequence-stage">
          <div class="sequence-code" data-sequence-code></div>
          <div class="sequence-grid">
            ${labels.map((port, index) => `
              <button class="sequence-btn seq-${index}" type="button" data-sequence-choice="${index}" aria-label="${itemName} ${index + 1}: ${port}">
                <span>${index + 1}</span><small>${port}</small>
              </button>`).join("")}
          </div>
          <p class="mini-helper">${helperCopy}</p>
        </div>`;
    } else if (mode === "sort") {
      stageHtml = `
        <div class="sort-stage">
          <div class="sort-file" data-sort-file></div>
          <div class="sort-grid">
            ${SORT_TEAMS.map((team, index) => `
              <button class="sort-btn" type="button" data-sort-category="${team}">
                <kbd>${index + 1}</kbd><b>${team}</b>
              </button>`).join("")}
          </div>
          <p class="mini-helper">File the document under the right team. Number keys 1–3 also work.</p>
        </div>`;
    } else if (mode === "spin") {
      stageHtml = `
        <div class="spin-stage">
          <div class="spin-card" data-spin-card></div>
          <div class="spin-options" data-spin-options></div>
          <p class="mini-helper">Pick the spin that sounds most employable. Number keys 1–3 also work.</p>
        </div>`;
    } else if (mode === "scan") {
      stageHtml = `
        <div class="scan-stage">
          <div class="scan-grid" data-scan-grid></div>
          <p class="mini-helper">Pick the real deadline. Wrong calendar entries burn time.</p>
        </div>`;
    } else if (mode === "dial") {
      stageHtml = `
        <div class="dial-stage">
          <div class="dial-note">FOLDER NOTE · ${task.dialNote ?? "Fourth folder · second shelf · seventh file"}</div>
          <div class="dial-bank" data-dial-bank></div>
          <button class="mini-action-btn" type="button" data-mini-action="dial"><span>TRY LOCK</span><kbd>ENTER</kbd></button>
          <p class="mini-helper">Turn each dial with the arrows, or use Left/Right and Up/Down.</p>
        </div>`;
    } else if (mode === "water") {
      stageHtml = `
        <div class="water-stage">
          <div class="plant-grid" data-plant-grid></div>
          <p class="mini-helper">Click each plant until its drops are full. Overwatering costs time.</p>
        </div>`;
    } else if (mode === "match") {
      stageHtml = `
        <div class="match-stage">
          <div class="match-columns" data-match-columns></div>
          <p class="mini-helper">Pick an error, then its matching fix. Click or use 1–3 twice.</p>
        </div>`;
    } else {
      const required = session.required ?? target;
      stageHtml = `
        <div class="mash-stage">
          <div class="mash-gauge"><i data-mash-fill></i><b data-mash-count>0 / ${required}</b></div>
          <button class="pump-btn" type="button" data-mini-action="pump"><span>PUMP</span><kbd>SPACE</kbd></button>
          <p class="mini-helper">Mash PUMP or press Space to refill the cooler before time runs out.</p>
        </div>`;
    }

    return `
      <div class="mini-card">
        <div class="mini-head">
          <div>
            <div class="eyebrow">${task.core ? "CORE DELIVERABLE" : "SIDE JOB"} · ${task.name}</div>
            <h2>${task.minigameName}</h2>
          </div>
          <div class="mini-timer">${icon("clock")}<b data-mini-time>${task.duration.toFixed(1)}</b><small>SEC</small></div>
        </div>
        <p class="mini-instruction">${task.instruction}</p>
        <div class="mini-stress ${stressClass}" data-mini-stress>
          <span>${icon("bolt")}</span>
          <b>${stressLabel}</b>
          <small>${Math.round(difficulty * 100)}% difficulty</small>
        </div>
        <div class="mini-stage" data-mini-stage>${stageHtml}</div>
        <div class="mini-foot">
          <div class="mini-progress-track"><i data-mini-progress></i></div>
          <span class="mini-status" data-mini-status></span>
          <button class="mini-cancel" type="button" data-mini-cancel>ESC</button>
        </div>
      </div>
    `;
  }

  _renderSession(session) {
    const pips = this.layer.querySelectorAll("[data-mini-pips] i");
    pips.forEach((pip, index) => pip.classList.toggle("is-hit", index < session.hits));
    if (session.mode === "timing") {
      const zone = this.layer.querySelector("[data-timing-zone]");
      const cursor = this.layer.querySelector("[data-timing-cursor]");
      if (zone) {
        zone.style.left = `${session.zone.start}%`;
        zone.style.width = `${session.zone.width}%`;
      }
      if (cursor) cursor.style.left = `${session.cursor}%`;
      this._setStatus(`${session.hits} / ${session.target} LOCKED`);
    } else if (session.mode === "sequence") {
      this._renderSequence(session);
    } else if (session.mode === "sort") {
      this._renderSort(session);
    } else if (session.mode === "spin") {
      this._renderSpin(session);
    } else if (session.mode === "scan") {
      this._renderScan(session);
    } else if (session.mode === "dial") {
      this._renderDial(session);
    } else if (session.mode === "water") {
      this._renderWater(session);
    } else if (session.mode === "match") {
      this._renderMatch(session);
    } else if (session.mode === "mash") {
      this._renderMash(session);
    }
  }

  _renderSequence(session) {
    const code = this.layer.querySelector("[data-sequence-code]");
    const isCabinet = session.taskId === "caper";
    if (code && session.lastRevealed !== session.revealed) {
      session.lastRevealed = session.revealed;
      code.classList.toggle("is-hidden", !session.revealed);
      code.innerHTML = session.revealed
        ? session.sequence
            .map(
              (port) =>
                `<span class="seq-chip seq-${port}" style="--seq-color:${session.sequenceColors[port] ?? "#f4bd55"}">${session.sequenceLabels[port] ?? port + 1}</span>`,
            )
            .join("<b>→</b>")
        : `<span>${session.sequence.map(() => "?").join(" ")}</span>`;
    }
    const sequenceUnit = isCabinet ? "FOLDERS" : "PORTS";
    const progressUnit = isCabinet ? "ORDERED" : "CONNECTED";
    this._setStatus(
      session.revealed
        ? `MEMORIZE · ${session.target} ${sequenceUnit}`
        : `${session.hits} / ${session.target} ${progressUnit}`,
    );
  }

  _renderSort(session) {
    const file = session.files[session.sortIndex];
    const card = this.layer.querySelector("[data-sort-file]");
    if (card && file) {
      card.innerHTML = `<small>DOCUMENT ${session.sortIndex + 1} / ${session.target}</small><strong>${file.label}</strong>`;
    }
    this._setStatus(`${session.hits} / ${session.target} FILED`);
  }

  _renderSpin(session) {
    const prompt = session.prompts[session.promptIndex];
    const card = this.layer.querySelector("[data-spin-card]");
    const options = this.layer.querySelector("[data-spin-options]");
    if (card && prompt) {
      card.innerHTML = `<small>ALARMING METRIC ${session.promptIndex + 1} / ${session.target}</small><strong>${prompt.stat}</strong>`;
    }
    if (options && prompt) {
      options.innerHTML = prompt.options
        .map(
          (option, index) => `
            <button class="spin-btn" type="button" data-spin-choice="${index}">
              <kbd>${index + 1}</kbd><span>${option.label}</span>
            </button>`,
        )
        .join("");
    }
    this._setStatus(`${session.hits} / ${session.target} SPUN`);
  }

  _renderScan(session) {
    const round = session.scanRounds?.[session.scanIndex];
    const grid = this.layer.querySelector("[data-scan-grid]");
    if (grid && round) {
      grid.innerHTML = round.options
        .map(
          (option, index) => `
            <button class="scan-option" type="button" data-scan-choice="${index}">
              <span>${String(index + 1).padStart(2, "0")}</span>
              <strong>${option.label}</strong>
            </button>`,
        )
        .join("");
    }
    this._setStatus(`${session.hits} / ${session.target} VERIFIED`);
  }

  _renderDial(session) {
    const bank = this.layer.querySelector("[data-dial-bank]");
    if (!bank) return;
    bank.innerHTML = session.dialCode
      .map(
        (_, index) => `
          <div class="dial-unit ${session.activeDial === index ? "is-active" : ""}" data-dial-unit="${index}">
            <small>DIAL ${index + 1}</small>
            <button type="button" data-dial-step="1" data-dial-index="${index}" aria-label="Turn dial ${index + 1} up">▲</button>
            <strong data-dial-value="${index}">${session.dialValues[index]}</strong>
            <button type="button" data-dial-step="-1" data-dial-index="${index}" aria-label="Turn dial ${index + 1} down">▼</button>
          </div>`,
      )
      .join("");
    this._setStatus("SET THE FOLDER CODE");
  }

  _renderWater(session) {
    const grid = this.layer.querySelector("[data-plant-grid]");
    if (grid) {
      grid.innerHTML = session.plants
        .map((plant, index) => {
          const full = plant.poured >= plant.needs;
          const pips = Array.from({ length: plant.needs }, (_, pip) => `<i class="${pip < plant.poured ? "is-full" : ""}"></i>`).join("");
          return `
            <button class="plant-card ${full ? "is-done" : ""}" type="button" data-water-plant="${index}">
              <span class="plant-icon">${icon("leaf")}</span>
              <strong>${plant.name}</strong>
              <span class="plant-pips">${pips}</span>
              <small>${full ? "HYDRATED" : `${plant.poured}/${plant.needs} WATER`}</small>
            </button>`;
        })
        .join("");
    }
    this._setStatus(`${session.hits} / ${session.target} WATERED`);
  }

  _renderMatch(session) {
    const wrap = this.layer.querySelector("[data-match-columns]");
    if (!wrap) return;
    const renderSide = (pairs, side) =>
      pairs
        .map((pair) => {
          const matched = session.matched.includes(pair.id);
          const selected = side === "left" && session.selectedLeft === pair.id;
          return `
            <button class="match-btn ${matched ? "is-matched" : ""} ${selected ? "is-selected" : ""}" type="button" data-match-${side}="${pair.id}" ${matched ? "disabled" : ""}>
              ${side === "left" ? pair.left : pair.right}
            </button>`;
        })
        .join("");
    wrap.innerHTML = `
      <div class="match-column">
        <small>PRINTER ERROR</small>
        ${renderSide(session.leftPairs, "left")}
      </div>
      <div class="match-column">
        <small>THE FIX</small>
        ${renderSide(session.rightPairs, "right")}
      </div>`;
    this._setStatus(
      session.selectedLeft
        ? `${session.hits} / ${session.target} MATCHED · PICK A FIX`
        : `${session.hits} / ${session.target} MATCHED`,
    );
  }

  _renderMash(session) {
    const required = session.required ?? session.target;
    const fill = this.layer.querySelector("[data-mash-fill]");
    const count = this.layer.querySelector("[data-mash-count]");
    if (fill) fill.style.width = `${clamp(session.hits / required) * 100}%`;
    if (count) count.textContent = `${session.hits} / ${required}`;
    this._setStatus(`${session.hits} / ${required} PUMPED`);
  }

  _setStatus(text) {
    const status = this.layer.querySelector("[data-mini-status]");
    if (status) status.textContent = text;
  }

  _lockTiming() {
    const session = this.session;
    if (!session || session.finished || session.mode !== "timing") return;
    if (isTimingHit(session.cursor, session.zone.start, session.zone.width)) {
      session.hits += 1;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      session.zone = this._newZone(session.tuning.zoneWidth);
      this._renderSession(session);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - 0.55);
    const pips = this.layer.querySelectorAll("[data-mini-pips] i");
    pips.forEach((pip, index) => pip.classList.toggle("is-hit", index < session.hits));
    this._setStatus("MISS · −0.55s");
    const track = this.layer.querySelector(".timing-track");
    track?.classList.add("mini-shake");
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      track?.classList.remove("mini-shake");
      this._setStatus(`${session.hits} / ${session.target} LOCKED`);
    }, 260);
  }

  _sequenceInput(choice) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "sequence") return;
    const expected = session.sequence[session.inputIndex];
    if (Number(choice) === expected) {
      session.inputIndex += 1;
      session.hits = session.inputIndex;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      this._renderSession(session);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    session.inputIndex = 0;
    session.hits = 0;
    session.revealed = true;
    session.revealRemaining = Math.min(1.1, session.tuning.revealMs / 2000);
    this._renderSession(session);
    this._setStatus(`MISMATCH · −${session.tuning.penalty.toFixed(1)}s · CODE BACK`);
    const grid = this.layer.querySelector(".sequence-grid");
    grid?.classList.add("mini-shake");
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      grid?.classList.remove("mini-shake");
      this._renderSequence(session);
    }, 260);
  }

  _sortInput(category) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "sort") return;
    const file = session.files[session.sortIndex];
    if (!file) return;
    if (category === file.category) {
      session.hits += 1;
      session.sortIndex += 1;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      this._renderSession(session);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    const card = this.layer.querySelector(".sort-file");
    card?.classList.add("mini-shake");
    this._setStatus(`MISFILED · −${session.tuning.penalty.toFixed(1)}s`);
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      card?.classList.remove("mini-shake");
      this._renderSort(session);
    }, 260);
  }

  _spinInput(choice) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "spin") return;
    const prompt = session.prompts[session.promptIndex];
    const option = prompt?.options[Number(choice)];
    if (!option) return;
    if (option.good) {
      session.hits += 1;
      session.promptIndex += 1;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      this._renderSession(session);
      this._setStatus(`${option.reply} ${session.hits} / ${session.target} SPUN`);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    const card = this.layer.querySelector(".spin-card");
    card?.classList.add("mini-shake");
    this._setStatus(`BAD SPIN · −${session.tuning.penalty.toFixed(1)}s · ${option.reply}`);
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      card?.classList.remove("mini-shake");
      this._renderSpin(session);
    }, 420);
  }

  _scanInput(choice) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "scan") return;
    const round = session.scanRounds?.[session.scanIndex];
    const option = round?.options?.[Number(choice)];
    if (!option) return;
    if (option.good) {
      session.hits += 1;
      session.scanIndex += 1;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      this._renderSession(session);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    this._setStatus(`DECOY · −${session.tuning.penalty.toFixed(1)}s`);
    const grid = this.layer.querySelector(".scan-grid");
    grid?.classList.add("mini-shake");
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      grid?.classList.remove("mini-shake");
      this._renderScan(session);
    }, 260);
  }

  _dialInput(index, delta) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "dial") return;
    const dialIndex = Math.max(0, Math.min(session.dialCode.length - 1, Number(index) || 0));
    session.activeDial = dialIndex;
    session.dialValues[dialIndex] = (session.dialValues[dialIndex] + Number(delta || 0) + 10) % 10;
    this.playSound("click");
    this._renderSession(session);
  }

  _tryDial() {
    const session = this.session;
    if (!session || session.finished || session.mode !== "dial") return;
    const unlocked = session.dialCode.every((value, index) => Number(value) === Number(session.dialValues[index]));
    if (unlocked) {
      this.playSound("success");
      this._finish(1, "success");
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    this._setStatus(`WRONG CODE · −${session.tuning.penalty.toFixed(1)}s`);
    const bank = this.layer.querySelector(".dial-bank");
    bank?.classList.add("mini-shake");
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      bank?.classList.remove("mini-shake");
      this._setStatus("SET THE FOLDER CODE");
    }, 320);
  }

  _waterPlant(index) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "water") return;
    const plant = session.plants?.[Number(index)];
    if (!plant) return;
    if (plant.poured >= plant.needs) {
      this.playSound("error");
      const penalty = session.tuning.overwaterPenalty;
      session.remaining = Math.max(0.1, session.remaining - penalty);
      this._setStatus(`OVERWATERED · −${penalty.toFixed(1)}s`);
      const card = this.layer.querySelector(`[data-water-plant="${Number(index)}"]`);
      card?.classList.add("mini-shake");
      window.setTimeout(() => {
        if (this.session !== session || session.finished) return;
        card?.classList.remove("mini-shake");
        this._renderWater(session);
      }, 260);
      return;
    }
    plant.poured += 1;
    const justFinished = plant.poured >= plant.needs;
    if (justFinished) session.hits += 1;
    this.playSound(justFinished ? "task" : "click");
    this._renderSession(session);
    if (session.hits >= session.target) {
      this.playSound("success");
      this._finish(1, "success");
    }
  }

  _matchLeft(pairId) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "match") return;
    if (!pairId || session.matched.includes(pairId)) return;
    session.selectedLeft = pairId;
    this.playSound("click");
    this._renderMatch(session);
  }

  _matchRight(pairId) {
    const session = this.session;
    if (!session || session.finished || session.mode !== "match") return;
    if (!pairId || session.matched.includes(pairId)) return;
    if (!session.selectedLeft) {
      this._setStatus("PICK AN ERROR FIRST");
      return;
    }
    if (pairId === session.selectedLeft) {
      session.matched.push(pairId);
      session.hits = session.matched.length;
      session.selectedLeft = null;
      this.playSound("task");
      if (session.hits >= session.target) {
        this.playSound("success");
        this._finish(1, "success");
        return;
      }
      this._renderMatch(session);
      return;
    }
    this.playSound("error");
    session.remaining = Math.max(0.1, session.remaining - session.tuning.penalty);
    session.selectedLeft = null;
    this._renderMatch(session);
    this._setStatus(`WRONG FIX · −${session.tuning.penalty.toFixed(1)}s`);
    const columns = this.layer.querySelector(".match-columns");
    columns?.classList.add("mini-shake");
    window.setTimeout(() => {
      if (this.session !== session || session.finished) return;
      columns?.classList.remove("mini-shake");
    }, 260);
  }

  _mashPump() {
    const session = this.session;
    if (!session || session.finished || session.mode !== "mash") return;
    session.hits += 1;
    this.playSound("click");
    const required = session.required ?? session.target;
    if (session.hits >= required) {
      this.playSound("success");
      this._finish(1, "success");
      return;
    }
    this._renderMash(session);
  }

  _handleClick(event) {
    if (!this.active) return;
    if (event.target.closest("[data-mini-cancel]")) {
      this.cancel();
      return;
    }
    if (event.target.closest("[data-mini-action='lock']")) {
      this._lockTiming();
      return;
    }
    if (event.target.closest("[data-mini-action='dial']")) {
      this._tryDial();
      return;
    }
    if (event.target.closest("[data-mini-action='pump']")) {
      this._mashPump();
      return;
    }
    const dialStep = event.target.closest("[data-dial-step]");
    if (dialStep) {
      this._dialInput(Number(dialStep.dataset.dialIndex), Number(dialStep.dataset.dialStep));
      return;
    }
    const scanChoice = event.target.closest("[data-scan-choice]");
    if (scanChoice) {
      this._scanInput(Number(scanChoice.dataset.scanChoice));
      return;
    }
    const waterPlant = event.target.closest("[data-water-plant]");
    if (waterPlant) {
      this._waterPlant(Number(waterPlant.dataset.waterPlant));
      return;
    }
    const matchLeft = event.target.closest("[data-match-left]");
    if (matchLeft) {
      this._matchLeft(matchLeft.dataset.matchLeft);
      return;
    }
    const matchRight = event.target.closest("[data-match-right]");
    if (matchRight) {
      this._matchRight(matchRight.dataset.matchRight);
      return;
    }
    const sequenceChoice = event.target.closest("[data-sequence-choice]");
    if (sequenceChoice) {
      this._sequenceInput(Number(sequenceChoice.dataset.sequenceChoice));
      return;
    }
    const sortChoice = event.target.closest("[data-sort-category]");
    if (sortChoice) {
      this._sortInput(sortChoice.dataset.sortCategory);
      return;
    }
    const spinChoice = event.target.closest("[data-spin-choice]");
    if (spinChoice) this._spinInput(Number(spinChoice.dataset.spinChoice));
  }

  _handleKeyDown(event) {
    const session = this.session;
    if (!session || session.finished) return;
    if (event.key === "Escape") {
      event.preventDefault();
      this.cancel();
      return;
    }
    if (event.repeat) return;
    if (session.mode === "mash" && (event.key === " " || event.key === "Enter")) {
      if (event.target?.tagName === "BUTTON") return;
      event.preventDefault();
      this._mashPump();
      return;
    }
    if (session.mode === "timing" && (event.key === " " || event.key === "Enter")) {
      if (event.target?.tagName === "BUTTON") return;
      event.preventDefault();
      this._lockTiming();
      return;
    }
    if (session.mode === "sequence" && /^[1-4]$/.test(event.key)) {
      event.preventDefault();
      this._sequenceInput(Number(event.key) - 1);
      return;
    }
    if (session.mode === "sort" && /^[1-3]$/.test(event.key)) {
      event.preventDefault();
      this._sortInput(SORT_TEAMS[Number(event.key) - 1]);
      return;
    }
    if (session.mode === "spin" && /^[1-3]$/.test(event.key)) {
      event.preventDefault();
      this._spinInput(Number(event.key) - 1);
      return;
    }
    if (session.mode === "scan" && /^[1-9]$/.test(event.key)) {
      event.preventDefault();
      this._scanInput(Number(event.key) - 1);
      return;
    }
    if (session.mode === "dial") {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        session.activeDial = (session.activeDial + direction + session.dialCode.length) % session.dialCode.length;
        this.playSound("click");
        this._renderDial(session);
        return;
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        this._dialInput(session.activeDial, event.key === "ArrowUp" ? 1 : -1);
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        this._tryDial();
        return;
      }
    }
    if (session.mode === "water" && /^[1-6]$/.test(event.key)) {
      event.preventDefault();
      this._waterPlant(Number(event.key) - 1);
      return;
    }
    if (session.mode === "match" && /^[1-3]$/.test(event.key)) {
      event.preventDefault();
      const index = Number(event.key) - 1;
      if (!session.selectedLeft) {
        const pair = session.leftPairs[index];
        if (pair) this._matchLeft(pair.id);
      } else {
        const pair = session.rightPairs[index];
        if (pair) this._matchRight(pair.id);
      }
    }
  }
}
