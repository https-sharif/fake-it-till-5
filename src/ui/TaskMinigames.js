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
      }

      this.active = true;
      this.session = session;
      this.layer.style.setProperty("--mini-accent", task.accent);
      this.layer.innerHTML = this._template(session);
      this.layer.classList.remove("hidden");
      window.addEventListener("keydown", this._boundKeyDown);
      this._renderSession(session, true);
      const focusTarget = this.layer.querySelector("[data-mini-action='lock'], [data-sequence-choice], [data-sort-category]");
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
    } else {
      stageHtml = `
        <div class="spin-stage">
          <div class="spin-card" data-spin-card></div>
          <div class="spin-options" data-spin-options></div>
          <p class="mini-helper">Pick the spin that sounds most employable. Number keys 1–3 also work.</p>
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
    } else {
      this._renderSpin(session);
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
    }
  }
}
