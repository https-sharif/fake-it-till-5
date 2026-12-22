import {
  AI_ACTIONS,
  AI_PROMPT_SUGGESTIONS,
  AI_PROFILE,
  AUTOMATION_OPTIONS,
  CHOICE_TAGS,
  ENDINGS,
  EVENTS,
  FREE_TALK,
  INITIALS_KEY,
  NPCS,
  NPC_PROFILES,
  PROP_META,
  SIDE_TASK_IDS,
  SHIFT_END,
  SHIFT_GOAL,
  SHIFT_MINUTES,
  SHIFT_START,
  TASKS,
} from "../game/content.js";
import { formatClock, formatShortTime } from "../game/GameState.js";
import {
  formatDateKey,
  getCareerAchievements,
  getEndingDiscovery,
  loadCareer,
  recordCareerRun,
} from "../game/career.js";
import { WORLD } from "../game/map.js";
import { loadLeaderboard, sanitizeInitials, saveToLeaderboard } from "../game/leaderboard.js";
import { icon } from "./icons.js";
import { TaskMinigames } from "./TaskMinigames.js";

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const TAG_STYLE = (tag) => {
  const meta = CHOICE_TAGS[tag] ?? CHOICE_TAGS.SAFE;
  return { label: meta.label, color: meta.color };
};

const START_TEMPLATE = `
  <div class="start-grid">
    <div class="start-copy">
      <div class="eyebrow"><span class="eyebrow-dot"></span> NORTHSTAR SOLUTIONS · TEMP CONTRACT #0451</div>
      <h1 class="hero-title"><span>FAKE IT</span><strong>TILL 5<span class="hero-period">.</span></strong></h1>
      <p class="hero-tagline">Patch one report by 2:00 PM. Stay calm. Stay hidden. Survive until 5:00.</p>
      <div class="hero-facts">
        <div class="fact-card">
          <span class="fact-icon">${icon("clock")}</span>
          <div><b>3 MINUTES</b><small>One full 9–5 shift.</small></div>
        </div>
        <div class="fact-card">
          <span class="fact-icon">${icon("monitor")}</span>
          <div><b>REPORT BY 2:00</b><small>Follow the next step at the top of the screen.</small></div>
        </div>
        <div class="fact-card">
          <span class="fact-icon">${icon("alert")}</span>
          <div><b>STAY CALM, STAY HIDDEN</b><small>Stress 100 = burnout. Suspicion 100 = exposed.</small></div>
        </div>
      </div>
      <div class="hero-actions">
        <button class="btn btn-primary btn-xl" id="btn-start" type="button">
          <span>START SHIFT</span>${icon("arrow")}
        </button>
        <button class="btn btn-ghost btn-xl" id="btn-daily" type="button">
          ${icon("calendar")}<span id="daily-shift-label">DAILY SHIFT</span>
        </button>
        <button class="btn btn-ghost btn-xl" id="btn-career" type="button">
          ${icon("star")}<span>CAREER FILE</span>
        </button>
        <button class="btn btn-ghost btn-xl" id="btn-leaderboard" type="button">
          ${icon("trophy")}<span>LEADERBOARD</span>
        </button>
      </div>
      <div class="hero-controls">
        <span><kbd>WASD</kbd> / <kbd>ARROWS</kbd> Move</span>
        <span><kbd>E</kbd> Interact</span>
        <span><kbd>1–3</kbd> Choices</span>
        <span><kbd>C</kbd> Threads</span>
        <span><kbd>SPACE</kbd> Lock script</span>
      </div>
    </div>
    <div class="start-side-note" aria-hidden="true">
      <span>PERFORMANCE REVIEW</span>
      <b>PENDING</b>
      <small>Q4 · PROBATIONARY</small>
    </div>
  </div>
  <footer class="start-footer">
    <span>Office Pixel Art by <a href="https://imersastudios.itch.io/office-pixel-art" target="_blank" rel="noreferrer">Imersa Studios</a></span>
    <span>Original NPC variants built from the supplied sprite</span>
  </footer>
`;

const OBJECTIVE_TEMPLATE = `
  <div class="objective-lead">
    <span class="objective-step" id="objective-tag">STEP 1 / 5</span>
    <strong id="objective-title">Talk to Michael</strong>
  </div>
  <span class="objective-hint" id="objective-hint">Walk to Michael and press E.</span>
  <div class="objective-chips">
    <span class="goal-chip" id="goal-step-report"><i></i><span>Report by 2:00</span></span>
    <span class="goal-chip" id="goal-step-stress"><i></i><span>Stress 24/${SHIFT_GOAL.stress}</span></span>
    <span class="goal-chip" id="goal-step-suspicion"><i></i><span>Suspicion 14/${SHIFT_GOAL.suspicion}</span></span>
  </div>
`;

const HUD_TEMPLATE = `
  <div class="hud-row">
    <div class="brand-block">
      <div class="brand-mark" aria-hidden="true"><span>F</span><span>5</span></div>
      <div class="brand-copy">
        <strong>FAKE IT TILL 5</strong>
        <small>FLOOR 3</small>
      </div>
    </div>
    <div class="clock-card" aria-label="Workday clock">
      <div class="clock-main">
        <span class="clock-icon">${icon("clock")}</span>
        <strong id="clock-time">9:00</strong>
        <span id="clock-period">AM</span>
      </div>
      <div class="shift-track" aria-hidden="true"><i id="shift-fill"></i></div>
      <div class="shift-caption"><span>SHIFT 9–5</span><span id="shift-remaining">480 MIN LEFT</span></div>
    </div>
    <div class="meters" id="meters">
      <div class="meter" data-meter="reputation">
        <div class="meter-top"><span class="meter-name">REPUTATION</span><strong class="meter-value">58</strong></div>
        <div class="meter-track"><i class="meter-fill"></i></div>
      </div>
      <div class="meter" data-meter="suspicion">
        <div class="meter-top"><span class="meter-name">SUSPICION</span><strong class="meter-value">14</strong></div>
        <div class="meter-track"><i class="meter-fill"></i></div>
      </div>
      <div class="meter" data-meter="stress">
        <div class="meter-top"><span class="meter-name">STRESS</span><strong class="meter-value">24</strong></div>
        <div class="meter-track"><i class="meter-fill"></i></div>
      </div>
      <div class="meter" data-meter="productivity">
        <div class="meter-top"><span class="meter-name">PRODUCTIVITY</span><strong class="meter-value">0</strong></div>
        <div class="meter-track"><i class="meter-fill"></i></div>
      </div>
    </div>
    <div class="hud-actions">
      <button class="hud-text-btn" id="btn-shift" type="button" aria-label="Open shift details">${icon("list")}<span>SHIFT</span></button>
      <button class="hud-icon-btn" id="btn-threads" type="button" aria-label="Office threads">${icon("chat")}</button>
      <button class="hud-icon-btn" id="btn-sound" type="button" aria-label="Toggle sound"></button>
      <button class="hud-icon-btn" id="btn-menu" type="button" aria-label="Pause menu">${icon("menu")}</button>
    </div>
  </div>
  <div class="hud-stage">
    <div class="objective-strip" id="objective-card">${OBJECTIVE_TEMPLATE}</div>
    <div class="hud-notice hidden" id="hud-notice" role="status" aria-live="polite"></div>
  </div>
`;

const AGENDA_TEMPLATE = `
  <div class="card-kicker">TODAY AT A GLANCE</div>
  <div class="agenda-automation" id="agenda-automation">
    <div class="agenda-row"><span class="agenda-icon">${icon("monitor")}</span><div><b>Report automation</b><small id="agenda-automation-copy">Not assigned</small></div><span class="agenda-badge" id="agenda-automation-badge">LOCKED</span></div>
  </div>
  <div class="agenda-divider"></div>
  <div class="agenda-complications">
    <div class="agenda-row"><span class="agenda-icon">${icon("alert")}</span><div><b>Complications</b><small id="agenda-events-copy">0 of 5 handled</small></div><div class="event-pips" id="event-pips"><i></i><i></i><i></i><i></i><i></i></div></div>
  </div>
  <div class="agenda-divider"></div>
  <div class="agenda-directives">
    <div class="agenda-row"><span class="agenda-icon directive">${icon("star")}</span><div><b>Shift directives</b><small id="agenda-directives-copy">0 of 2 complete</small></div></div>
    <div class="directive-list" id="directive-list"></div>
  </div>
  <div class="agenda-divider"></div>
  <div class="agenda-twist">
    <div class="agenda-row"><span class="agenda-icon twist">${icon("star")}</span><div><b id="agenda-twist-title">Office twist</b><small id="agenda-twist-copy">Loading…</small></div></div>
    <div class="agenda-row"><span class="agenda-icon hot">${icon("eye")}</span><div><b>Hot spot</b><small id="agenda-hot-copy">Reading the room…</small></div></div>
  </div>
  <div class="agenda-divider"></div>
  <div class="agenda-stats">
    <span><i class="stat-dot lie"></i><b id="agenda-deceptions">0</b> lies held</span>
    <span><i class="stat-dot caught"></i><b id="agenda-exposures">0</b> times caught</span>
    <span><i class="stat-dot side"></i><b id="agenda-side-count">0/5</b> side jobs</span>
    <span><i class="stat-dot ai"></i><b id="agenda-ai-credits">2</b> AI credits</span>
    <span><i class="stat-dot act"></i><b id="agenda-act-chain">0</b> act chain</span>
  </div>
`;

const PAUSE_TEMPLATE = `
  <div class="pause-card">
    <div class="eyebrow">SHIFT PAUSED</div>
    <h2>Hold that thought.</h2>
    <p>The clock stops while you're in here. The rent does not.</p>
    <div class="pause-actions">
      <button class="btn btn-primary btn-wide" id="btn-resume" type="button">${icon("arrow")}<span>RESUME SHIFT</span></button>
      <button class="btn btn-ghost btn-wide" id="btn-restart" type="button">RESTART DAY</button>
    </div>
    <div class="pause-help"><kbd>WASD</kbd> Move <kbd>E</kbd> Interact <kbd>C</kbd> Threads <kbd>ESC</kbd> Pause</div>
  </div>
`;

export class GameUI {
  constructor({ state, audio, root = document.getElementById("ui-root") }) {
    this.state = state;
    this.audio = audio;
    this.root = root;
    this.scene = null;
    this.attached = false;
    this.started = false;
    this.flowLocked = false;
    this.dialogueOpen = false;
    this.dialogueMode = "idle";
    this.dialogueResolve = null;
    this._dialoguePromise = null;
    this.pauseOpen = false;
    this.shiftModalOpen = false;
    this.endingOpen = false;
    this.endingSaved = false;
    this.minigameOpen = false;
    this.minigames = null;
    this.sidePanel = null;
    this.activeProp = null;
    this.activeThread = "ai";
    this.nearbyTarget = null;
    this.targetKey = "";
    this.snapshot = null;
    this.lastHudPaint = 0;
    this.lastObjectiveKey = "";
    this.lastAgendaKey = "";
    this.lastPromptKey = "";
    this.lastBreakCooldown = 0;
    this.lastRumorCooldown = 0;
    this.lastHeartbeatAt = 0;
    this.noticeQueue = [];
    this.noticeTimer = null;
    this.runMode = "standard";
    this.endingRecord = null;
    this.endingRecorded = false;
    this.startTime = performance.now();
  }

  mount() {
    this.root.innerHTML = `
      <div class="danger-vignette" id="vignette" aria-hidden="true"></div>
      <header class="hud hidden" id="hud">${HUD_TEMPLATE}</header>
      <button class="prompt hidden" id="prompt" type="button"><span class="keycap">E</span><span id="prompt-label">Interact</span></button>
      <div class="touch-controls hidden" id="touch-controls" aria-label="Movement controls">
        <button type="button" data-dir="up" aria-label="Move up">▲</button>
        <button type="button" data-dir="left" aria-label="Move left">◀</button>
        <span class="dpad-center"></span>
        <button type="button" data-dir="right" aria-label="Move right">▶</button>
        <button type="button" data-dir="down" aria-label="Move down">▼</button>
      </div>
      <button class="touch-interact hidden" id="touch-interact" type="button"><span>E</span><small>USE</small></button>
      <section class="side-panel hidden" id="side-panel" aria-live="polite"></section>
      <section class="minigame-layer hidden" id="minigame-layer" role="dialog" aria-modal="true" aria-label="Report automation minigame"></section>
      <section class="dialogue-layer hidden" id="dialogue-layer" role="dialog" aria-modal="true">
        <div class="dialogue-box" id="dialogue-box"></div>
      </section>
      <section class="pause-layer hidden" id="pause-layer" role="dialog" aria-modal="true">${PAUSE_TEMPLATE}</section>
      <section class="ending-layer hidden" id="ending-layer" role="dialog" aria-modal="true"></section>
      <section class="start-layer" id="start-layer">${START_TEMPLATE}</section>
      <section class="modal-layer hidden" id="shift-modal" role="dialog" aria-modal="true" aria-label="Shift details">
        <div class="modal-card shift-card">
          <div class="modal-head"><div><div class="eyebrow">SHIFT DETAILS</div><h2>Today's Shift</h2></div><button class="hud-icon-btn" id="shift-close" type="button" aria-label="Close shift details">${icon("x")}</button></div>
          <div class="shift-goal-strip">
            <span><b>GOAL</b> Patch the report by 2:00 PM</span>
            <span><b>LIMITS</b> Stress &lt; ${SHIFT_GOAL.stress} · Suspicion &lt; ${SHIFT_GOAL.suspicion}</span>
          </div>
          <div class="shift-body">
            <div class="shift-agenda" id="agenda-card">${AGENDA_TEMPLATE}</div>
            <aside class="shift-map" id="minimap-card" aria-label="Office minimap">
              <div class="minimap-head"><span>FLOOR 3</span><span class="minimap-legend"><i></i>YOU</span></div>
              <canvas id="minimap" width="576" height="352"></canvas>
              <p>Yellow ring = next step.</p>
            </aside>
          </div>
        </div>
      </section>
      <section class="modal-layer hidden" id="leaderboard-modal" role="dialog" aria-modal="true">
        <div class="modal-card">
          <div class="modal-head"><div><div class="eyebrow">LOCAL HALL OF FAME</div><h2>Top Performers</h2></div><button class="hud-icon-btn" id="leaderboard-close" type="button" aria-label="Close leaderboard">${icon("x")}</button></div>
          <ol class="board-list" id="leaderboard-list"></ol>
          <p class="modal-footnote">Scores are saved on this device only. Top ten shifts make the board.</p>
        </div>
      </section>
      <section class="modal-layer hidden" id="career-modal" role="dialog" aria-modal="true">
        <div class="modal-card career-card">
          <div class="modal-head"><div><div class="eyebrow">PERSISTENT OFFICE RECORD</div><h2>Career File</h2></div><button class="hud-icon-btn" id="career-close" type="button" aria-label="Close career file">${icon("x")}</button></div>
          <div id="career-body"></div>
        </div>
      </section>
    `;

    if (navigator.maxTouchPoints > 0 || "ontouchstart" in window) this.root.classList.add("touch-device");
    this._cacheElements();
    this.minigames = new TaskMinigames({
      layer: this.minigameLayer,
      playSound: (name) => this.audio.play(name),
      rng: Math.random,
    });
    this._bindEvents();
    this._renderSoundButton();
    this._updateDailyLabel();
    this._refreshPauseState();
  }

  _cacheElements() {
    const q = (selector) => this.root.querySelector(selector);
    this.hudEl = q("#hud");
    this.startLayer = q("#start-layer");
    this.pauseLayer = q("#pause-layer");
    this.endingLayer = q("#ending-layer");
    this.dialogueLayer = q("#dialogue-layer");
    this.dialogueBox = q("#dialogue-box");
    this.minigameLayer = q("#minigame-layer");
    this.sidePanelEl = q("#side-panel");
    this.objectiveCard = q("#objective-card");
    this.minimapCanvas = q("#minimap");
    this.minimapContext = this.minimapCanvas.getContext("2d");
    this.vignetteEl = q("#vignette");
    this.promptEl = q("#prompt");
    this.promptLabel = q("#prompt-label");
    this.hudNotice = q("#hud-notice");
    this.touchControls = q("#touch-controls");
    this.touchInteract = q("#touch-interact");
    this.btnDaily = q("#btn-daily");
    this.dailyShiftLabel = q("#daily-shift-label");
    this.btnCareer = q("#btn-career");
    this.shiftModal = q("#shift-modal");
    this.btnShift = q("#btn-shift");
    this.shiftClose = q("#shift-close");
    this.leaderboardModal = q("#leaderboard-modal");
    this.leaderboardList = q("#leaderboard-list");
    this.careerModal = q("#career-modal");
    this.careerBody = q("#career-body");
    this.clockTime = q("#clock-time");
    this.clockPeriod = q("#clock-period");
    this.shiftFill = q("#shift-fill");
    this.shiftRemaining = q("#shift-remaining");
    this.objectiveTag = q("#objective-tag");
    this.objectiveTitle = q("#objective-title");
    this.objectiveHint = q("#objective-hint");
    this.goalStepReport = q("#goal-step-report");
    this.goalStepSuspicion = q("#goal-step-suspicion");
    this.goalStepStress = q("#goal-step-stress");
    this.agendaAutomation = q("#agenda-automation");
    this.agendaAutomationCopy = q("#agenda-automation-copy");
    this.agendaAutomationBadge = q("#agenda-automation-badge");
    this.agendaEventsCopy = q("#agenda-events-copy");
    this.eventPips = q("#event-pips");
    this.agendaDirectivesCopy = q("#agenda-directives-copy");
    this.directiveList = q("#directive-list");
    this.agendaTwistTitle = q("#agenda-twist-title");
    this.agendaTwistCopy = q("#agenda-twist-copy");
    this.agendaHotCopy = q("#agenda-hot-copy");
    this.agendaSideCount = q("#agenda-side-count");
    this.agendaDeceptions = q("#agenda-deceptions");
    this.agendaExposures = q("#agenda-exposures");
    this.agendaAiCredits = q("#agenda-ai-credits");
    this.agendaActChain = q("#agenda-act-chain");
    this.btnThreads = q("#btn-threads");
    this.btnSound = q("#btn-sound");
    this.btnMenu = q("#btn-menu");
    this.meters = {};
    this.root.querySelectorAll(".meter").forEach((element) => {
      this.meters[element.dataset.meter] = {
        root: element,
        value: element.querySelector(".meter-value"),
        fill: element.querySelector(".meter-fill"),
      };
    });
  }

  _bindEvents() {
    this.root.querySelector("#btn-start").addEventListener("click", () => this.startShift("standard"));
    this.btnDaily.addEventListener("click", () => this.startShift("daily"));
    this.btnCareer.addEventListener("click", () => this.openCareerModal());
    this.btnShift.addEventListener("click", () => this.openShiftModal());
    this.shiftClose.addEventListener("click", () => this.closeShiftModal());
    this.shiftModal.addEventListener("click", (event) => {
      if (event.target === this.shiftModal) this.closeShiftModal();
    });
    this.hudNotice.addEventListener("click", () => this._skipNotice());
    this.root.querySelector("#btn-leaderboard").addEventListener("click", () => this.openLeaderboardModal());
    this.root.querySelector("#leaderboard-close").addEventListener("click", () => this.closeLeaderboardModal());
    this.root.querySelector("#career-close").addEventListener("click", () => this.closeCareerModal());
    this.leaderboardModal.addEventListener("click", (event) => {
      if (event.target === this.leaderboardModal) this.closeLeaderboardModal();
    });
    this.careerModal.addEventListener("click", (event) => {
      if (event.target === this.careerModal) this.closeCareerModal();
    });
    this.btnSound.addEventListener("click", () => {
      this.audio.toggleMuted();
      this._renderSoundButton();
    });
    this.btnThreads.addEventListener("click", () => this.openThreads());
    this.btnMenu.addEventListener("click", () => this.openPause());
    this.root.querySelector("#btn-resume").addEventListener("click", () => this.closePause());
    this.root.querySelector("#btn-restart").addEventListener("click", () => this.restartShift());

    this.promptEl.addEventListener("click", () => this.interact());
    this.touchInteract.addEventListener("click", () => this.interact());

    this.touchControls.querySelectorAll("[data-dir]").forEach((button) => {
      const direction = button.dataset.dir;
      const release = (event) => {
        if (event) event.preventDefault();
        this.scene?.setTouch(direction, false);
      };
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        this.scene?.setTouch(direction, true);
      });
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    });

    this.dialogueBox.addEventListener("click", (event) => {
      const choice = event.target.closest("[data-choice-id]");
      if (choice) {
        this._resolveDialogue(choice.dataset.choiceId);
        return;
      }
      if (event.target.closest("[data-continue]")) this._resolveDialogue(null);
    });

    this.sidePanelEl.addEventListener("click", (event) => {
      if (event.target.closest("[data-panel-close]")) {
        this.closeSidePanel();
        return;
      }
      const threadTab = event.target.closest("[data-thread-tab]");
      if (threadTab) {
        this.activeThread = threadTab.dataset.threadTab;
        this.renderThreadsPanel();
        this.audio.play("click");
        return;
      }
      const aiSuggestion = event.target.closest("[data-ai-suggestion]");
      if (aiSuggestion) {
        this._handleAiPrompt(aiSuggestion.dataset.aiSuggestion);
        return;
      }
      const aiButton = event.target.closest("[data-ai-action]");
      if (aiButton) {
        this._handleAiAction(aiButton.dataset.aiAction);
        return;
      }
      const utilityButton = event.target.closest("[data-prop-utility]");
      if (utilityButton) {
        this._handlePropUtility(utilityButton.dataset.propUtility);
        return;
      }
      const propTaskButton = event.target.closest("[data-prop-task]");
      if (propTaskButton) {
        this._handlePropTask(propTaskButton.dataset.propId);
        return;
      }
      const propActButton = event.target.closest("[data-prop-act]");
      if (propActButton) {
        this._handlePropAct(propActButton.dataset.propAct);
        return;
      }
      const automationButton = event.target.closest("[data-automation-option]");
      if (automationButton) {
        this._handleAutomationOption(automationButton.dataset.automationOption);
        return;
      }
      const breakButton = event.target.closest("[data-break-kind]");
      if (breakButton) this._handleBreak(breakButton.dataset.breakKind);
    });
    this.sidePanelEl.addEventListener("submit", (event) => {
      const form = event.target.closest("[data-ai-prompt-form]");
      if (!form) return;
      event.preventDefault();
      const input = form.querySelector("#ai-prompt-input");
      this._handleAiPrompt(input?.value ?? "");
    });

    this.endingLayer.addEventListener("click", (event) => {
      if (event.target.closest("#ending-save")) this._saveEndingScore();
      if (event.target.closest("#ending-again")) this.startShift(this.runMode);
      if (event.target.closest("#ending-career")) this.openCareerModal();
      if (event.target.closest("#ending-title")) this.returnToTitle();
    });
    this.endingLayer.addEventListener("input", (event) => {
      if (event.target.id === "initials-input") {
        event.target.value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3);
      }
    });
    this.endingLayer.addEventListener("keydown", (event) => {
      if (event.target.id === "initials-input" && event.key === "Enter") {
        event.preventDefault();
        this._saveEndingScore();
      }
    });

    window.addEventListener("keydown", (event) => this._onKeyDown(event));
  }

  attachScene(scene) {
    this.scene = scene;
    this.attached = true;
    this.updateMinimap();
  }

  _refreshPauseState() {
    this.state.clockPaused = Boolean(this.dialogueOpen || this.pauseOpen || this.shiftModalOpen || !this.state.running || this.endingOpen);
  }

  canPlayerMove() {
    return Boolean(
      this.state.running &&
      !this.state.ended &&
      !this.clockPausedSafe() &&
      !this.dialogueOpen &&
      !this.pauseOpen &&
      !this.shiftModalOpen &&
      !this.minigameOpen &&
      !this.sidePanel &&
      !this.flowLocked,
    );
  }

  clockPausedSafe() {
    return this.state.clockPaused;
  }

  isInputLocked() {
    return !this.canPlayerMove();
  }

  _onKeyDown(event) {
    if (this.minigameOpen || this.minigames?.active) return;
    const key = event.key;
    if (this.dialogueOpen) {
      if (/^[1-9]$/.test(key)) {
        const button = this.dialogueBox.querySelector(`[data-choice-index="${Number(key) - 1}"]`);
        if (button && !button.disabled) {
          event.preventDefault();
          button.click();
        }
      }
      return;
    }
    if (key === "Escape") {
      if (!this.careerModal.classList.contains("hidden")) {
        this.closeCareerModal();
        return;
      }
      if (!this.leaderboardModal.classList.contains("hidden")) {
        this.closeLeaderboardModal();
        return;
      }
      if (this.shiftModalOpen) {
        this.closeShiftModal();
        return;
      }
      if (this.pauseOpen) {
        this.closePause();
        return;
      }
      if (this.sidePanel) {
        this.closeSidePanel();
        return;
      }
      if (this.state.running && !this.state.ended && this.state.introComplete) this.openPause();
      return;
    }
    const activeElement = typeof document !== "undefined" ? document.activeElement : null;
    const editing = [event.target, activeElement].some(
      (element) =>
        element &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName) || element.isContentEditable),
    );
    if (editing) return;
    if ((key === "c" || key === "C") && !event.repeat && this.canPlayerMove()) {
      this.openThreads();
      return;
    }
    if ((key === "e" || key === "E" || key === " ") && !event.repeat && this.canPlayerMove()) {
      const active = document.activeElement;
      if (active && ["INPUT", "TEXTAREA"].includes(active.tagName)) return;
      if (key === " " && active && ["BUTTON", "A"].includes(active.tagName)) return;
      if (this.nearbyTarget) {
        event.preventDefault();
        this.interact();
      }
    }
  }

  startShift(mode = "standard") {
    this.runMode = mode === "daily" ? "daily" : "standard";
    this.minigames?.cancel();
    this.minigameOpen = false;
    this.audio.unlock();
    this.audio.play("start");
    if (this.runMode === "daily") {
      const dailyKey = formatDateKey();
      this.state.startRun(dailyKey, { mode: "daily", dailyKey });
    } else {
      this.state.startRun(Date.now(), { mode: "standard", dailyKey: null });
    }
    this.started = true;
    this.flowLocked = false;
    this.endingOpen = false;
    this.endingSaved = false;
    this.endingRecord = null;
    this.endingRecorded = false;
    this.pauseOpen = false;
    this.shiftModalOpen = false;
    this.sidePanel = null;
    this.activeProp = null;
    this.activeThread = "ai";
    this.nearbyTarget = null;
    this.targetKey = "";
    this.lastHudPaint = 0;
    this.lastObjectiveKey = "";
    this.lastAgendaKey = "";
    this.lastPromptKey = "";
    this.lastBreakCooldown = 0;
    this.lastRumorCooldown = 0;

    this._hardCloseDialogue();
    this.pauseLayer.classList.add("hidden");
    this.shiftModal.classList.add("hidden");
    this.endingLayer.classList.add("hidden");
    this.endingLayer.innerHTML = "";
    this.sidePanelEl.classList.add("hidden");
    this.startLayer.classList.add("hidden");
    this.leaderboardModal.classList.add("hidden");
    this.careerModal.classList.add("hidden");
    this._clearNotices();
    this.hudEl.classList.remove("hidden");
    const touch = this.root.classList.contains("touch-device");
    this.touchControls.classList.toggle("hidden", !touch);
    this.scene?.resetScene();
    this._refreshPauseState();
    this._renderPrompt();
    this._renderSoundButton();
    this._updateDailyLabel();
    this._drainNotices();
    this.refreshHud(true);
    this.updateMinimap();
  }

  restartShift() {
    this.pauseOpen = false;
    this.pauseLayer.classList.add("hidden");
    this.startShift(this.runMode);
  }

  returnToTitle() {
    this.minigames?.cancel();
    this.minigameOpen = false;
    this.root.classList.remove("is-tense", "is-panicking", "danger-flash");
    this.state.returnToTitle();
    this.started = false;
    this.endingOpen = false;
    this.pauseOpen = false;
    this.shiftModalOpen = false;
    this.sidePanel = null;
    this.activeProp = null;
    this.activeThread = "ai";
    this.flowLocked = false;
    this.nearbyTarget = null;
    this.targetKey = "";
    this._hardCloseDialogue();
    this.endingLayer.classList.add("hidden");
    this.endingLayer.innerHTML = "";
    this.pauseLayer.classList.add("hidden");
    this.shiftModal.classList.add("hidden");
    this.sidePanelEl.classList.add("hidden");
    this.hudEl.classList.add("hidden");
    this.touchControls.classList.add("hidden");
    this.touchInteract.classList.add("hidden");
    this.promptEl.classList.add("hidden");
    this._clearNotices();
    this.startLayer.classList.remove("hidden");
    this.leaderboardModal.classList.add("hidden");
    this.careerModal.classList.add("hidden");
    this.scene?.resetScene();
    this._refreshPauseState();
    this._renderSoundButton();
    this._updateDailyLabel();
  }

  openPause() {
    if (!this.state.running || this.state.ended || this.pauseOpen || this.dialogueOpen || this.minigameOpen || this.shiftModalOpen || this.flowLocked) return;
    this.pauseOpen = true;
    this.pauseLayer.classList.remove("hidden");
    this._refreshPauseState();
    this._renderPrompt();
    this.audio.play("open");
    window.setTimeout(() => this.root.querySelector("#btn-resume")?.focus(), 30);
  }

  closePause() {
    if (!this.pauseOpen) return;
    this.pauseOpen = false;
    this.pauseLayer.classList.add("hidden");
    this._refreshPauseState();
    this._renderPrompt();
    this.audio.play("click");
  }

  openShiftModal() {
    if (!this.state.running || this.state.ended || this.shiftModalOpen || this.dialogueOpen || this.minigameOpen || this.pauseOpen || this.flowLocked) return;
    this.closeSidePanel(false);
    this.shiftModalOpen = true;
    this.shiftModal.classList.remove("hidden");
    this._refreshPauseState();
    this._renderPrompt();
    this.refreshHud(true);
    this.updateMinimap();
    this.audio.play("open");
    window.setTimeout(() => this.shiftClose?.focus(), 30);
  }

  closeShiftModal() {
    if (!this.shiftModalOpen) return;
    this.shiftModalOpen = false;
    this.shiftModal.classList.add("hidden");
    this._refreshPauseState();
    this._renderPrompt();
    this.audio.play("click");
  }

  _renderSoundButton() {
    if (!this.btnSound) return;
    this.btnSound.innerHTML = icon(this.audio.muted ? "mute" : "volume");
    this.btnSound.setAttribute("aria-pressed", String(this.audio.muted));
    this.btnSound.setAttribute("aria-label", this.audio.muted ? "Unmute sound" : "Mute sound");
  }

  _updateDailyLabel() {
    if (!this.dailyShiftLabel) return;
    const dateKey = formatDateKey();
    const career = loadCareer();
    const [, month, day] = dateKey.split("-");
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const shortDate = `${months[Number(month) - 1] ?? "TODAY"} ${Number(day)}`;
    const playedToday = career.daily.date === dateKey && career.daily.best > 0;
    const suffix = playedToday
      ? ` · BEST ${career.daily.best}`
      : career.daily.streak > 1
        ? ` · ${career.daily.streak}D STREAK`
        : "";
    this.dailyShiftLabel.textContent = `DAILY · ${shortDate}${suffix}`;
  }

  openCareerModal() {
    this._renderCareerModal();
    this.careerModal.classList.remove("hidden");
    this.audio.play("open");
    window.setTimeout(() => this.root.querySelector("#career-close")?.focus(), 30);
  }

  closeCareerModal() {
    if (!this.careerModal || this.careerModal.classList.contains("hidden")) return;
    this.careerModal.classList.add("hidden");
    this.audio.play("click");
  }

  _renderCareerModal() {
    const career = loadCareer();
    const achievements = getCareerAchievements(career);
    const endings = getEndingDiscovery(career);
    const achievementsDone = achievements.filter((achievement) => achievement.done).length;
    const totalProps = Object.keys(PROP_META).length;
    const dailyStatus = career.daily.date
      ? `${career.daily.date} · best ${career.daily.best} · ${career.daily.streak} day streak`
      : "No daily shift recorded yet";
    const summary = [
      ["Shifts worked", String(career.shifts)],
      ["Career best", career.bestScore ? `${career.bestScore} · ${career.bestGrade ?? "—"}` : "—"],
      ["Props mastered", `${career.propsMastered.length} / ${totalProps}`],
      ["Daily shift", dailyStatus],
    ];
    const totals = [
      ["Cover acts", career.totals.actBits],
      ["Side jobs", career.totals.tasks],
      ["Directives", career.totals.directives],
      ["AI prompts", career.totals.aiPrompts],
      ["Cabinet capers", career.totals.cabinetCapers],
      ["Chat messages", career.totals.chatMessages],
    ];
    const endingsHtml = endings
      .map(
        (ending) => `
          <div class="ending-card ${ending.discovered ? "is-found" : ""}" style="--ending-color:${ending.accent}">
            <span>${ending.discovered ? icon("check") : icon("eye")}</span>
            <b>${escapeHtml(ending.title)}</b>
            <small>${ending.discovered ? "DISCOVERED" : "UNDISCOVERED"}</small>
          </div>`,
      )
      .join("");
    const achievementsHtml = achievements
      .map(
        (achievement) => `
          <div class="achievement-row ${achievement.done ? "is-done" : ""}">
            <span class="achievement-mark">${achievement.done ? icon("check") : icon("star")}</span>
            <div><b>${escapeHtml(achievement.name)}</b><small>${escapeHtml(achievement.description)}</small></div>
            <strong>${escapeHtml(achievement.progressLabel)}</strong>
          </div>`,
      )
      .join("");

    this.careerBody.innerHTML = `
      <div class="career-summary">
        ${summary
          .map(
            ([label, value]) => `
          <div class="career-summary-card"><small>${escapeHtml(label)}</small><b>${escapeHtml(value)}</b></div>`,
          )
          .join("")}
      </div>
      <div class="career-section">
        <div class="career-section-head"><span>Lifetime totals</span><small>Every shift adds to the file</small></div>
        <div class="career-totals">
          ${totals
            .map(
              ([label, value]) => `
            <div><small>${escapeHtml(label)}</small><b>${value}</b></div>`,
            )
            .join("")}
        </div>
      </div>
      <div class="career-section">
        <div class="career-section-head"><span>Ending discovery</span><small>${career.endingsSeen.length} / ${endings.length} found</small></div>
        <div class="ending-discovery">${endingsHtml}</div>
      </div>
      <div class="career-section">
        <div class="career-section-head"><span>Achievements</span><small>${achievementsDone} / ${achievements.length} unlocked</small></div>
        <div class="achievement-list">${achievementsHtml}</div>
      </div>
      <p class="modal-footnote">Career files and daily streaks are stored on this device under fakeItTill5.career.v1.</p>
    `;
  }

  openLeaderboardModal() {
    const entries = loadLeaderboard();
    this.leaderboardList.innerHTML = this._leaderboardRows(entries);
    this.leaderboardModal.classList.remove("hidden");
    this.audio.play("open");
    window.setTimeout(() => this.root.querySelector("#leaderboard-close")?.focus(), 30);
  }

  closeLeaderboardModal() {
    this.leaderboardModal.classList.add("hidden");
    this.audio.play("click");
  }

  _leaderboardRows(entries, highlightRank = -1) {
    if (!entries.length) {
      return `<li class="board-empty"><span>${icon("trophy")}</span><b>No shifts on record yet.</b><small>Survive until 5:00 and claim the first spot.</small></li>`;
    }
    return entries
      .map((entry, index) => {
        const rank = index + 1;
        const highlight = index === highlightRank ? " is-highlight" : "";
        return `
          <li class="board-row${highlight}">
            <span class="board-rank">${String(rank).padStart(2, "0")}</span>
            <span class="board-initials">${escapeHtml(entry.initials)}</span>
            <span class="board-ending">${escapeHtml(entry.ending)}</span>
            <strong class="board-score">${entry.score}</strong>
          </li>
        `;
      })
      .join("");
  }

  setNearbyTarget(target) {
    const key = target ? `${target.id}:${target.label}` : "";
    if (key === this.targetKey) return;
    this.targetKey = key;
    this.nearbyTarget = target;
    this._renderPrompt();
  }

  _renderPrompt() {
    const show = Boolean(
      this.nearbyTarget &&
      this.canPlayerMove() &&
      !this.state.pendingEventId &&
      !this.dialogueOpen &&
      !this.sidePanel &&
      !this.pauseOpen,
    );
    this.promptEl.classList.toggle("hidden", !show);
    this.touchInteract.classList.toggle("hidden", !show || !this.root.classList.contains("touch-device"));
    this.touchInteract.disabled = !show;
    if (show) {
      this.promptLabel.textContent = this.nearbyTarget.label;
      this.promptEl.setAttribute("aria-label", `Interact: ${this.nearbyTarget.label}`);
    }
  }

  async interact() {
    if (!this.canPlayerMove() || !this.nearbyTarget || this.flowLocked) return;
    const target = this.nearbyTarget;
    this.flowLocked = true;
    this.audio.play("click");
    this._renderPrompt();
    try {
      if (target.kind === "npc") await this._handleNpc(target.id);
      else if (target.id === "workstation") await this._openWorkstation();
      else if (target.id === "breakroom") this._openBreakroom();
      else if (target.kind === "prop") await this._openPropPanel(target.id);
    } catch (error) {
      console.error("Interaction failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
      this.afterStateChange();
      this._renderPrompt();
    }
  }

  async _handleNpc(npcId) {
    if (!this.state.introComplete) {
      if (npcId === "michael" && this.state.introStage === "michael") {
        await this._introMichaelFlow();
        return;
      }
      if (npcId === "alex" && this.state.introStage === "alex") {
        await this._introAlexFlow();
        return;
      }
      const blocked = this.state.freeTalk(npcId);
      await this._messageDialogue({ speaker: npcId, eyebrow: "NOT YET", text: blocked.text, label: "Got it" });
      return;
    }

    const talk = FREE_TALK[npcId];
    if (!talk) return;
    if (!this.state.canFreeTalk(npcId)) {
      const done = this.state.freeTalk(npcId);
      await this._messageDialogue({ speaker: npcId, eyebrow: "ALREADY CAUGHT UP", text: done.text, label: "Back to work" });
      return;
    }

    const choices = this.state.getFreeTalkChoices(npcId);
    const choiceId = await this._chooseDialogue({
      speaker: npcId,
      eyebrow: `QUICK CHAT · ${choices.length} TOPIC${choices.length === 1 ? "" : "S"} LEFT`,
      text: talk.prompt,
      choices,
    });
    if (!choiceId) return;
    const result = this.state.freeTalk(npcId, choiceId);
    this._playResultSound(result);
    await this._resultDialogue(result);
  }

  async _introMichaelFlow() {
    const choiceId = await this._chooseDialogue({
      speaker: "michael",
      eyebrow: "STEP 1 · MICHAEL",
      text: "We're moving reporting to Python. You know it, right?",
      choices: [
        {
          id: "lie",
          label: "\"Absolutely.\"",
          tag: "LIE",
          hint: "+Reputation · +Suspicion · +Stress",
        },
        {
          id: "dabble",
          label: "\"A little.\"",
          tag: "RISKY",
          hint: "Small lie · small risk",
        },
        {
          id: "honest",
          label: "\"No. Excel.\"",
          tag: "SAFE",
          hint: "Safe · −Reputation",
        },
      ],
    });
    if (!choiceId) return;
    const result = this.state.chooseIntroMichael(choiceId);
    this._playResultSound(result);
    this._drainNotices();
    this.refreshHud(true);
    this._toast({
      title: "Alex is coming",
      message: result.text,
      tone: result.tone === "good" ? "warning" : "info",
      icon: "chat",
    });
    this.audio.play("alert");
  }

  async _introAlexFlow() {
    const choiceId = await this._chooseDialogue({
      speaker: "alex",
      eyebrow: "STEP 2 · ALEX",
      text: "Perfect! Can you debug this script?",
      choices: [
        {
          id: "send_it",
          label: "\"Send it.\"",
          tag: "BOLD",
          hint: "Keep the lie alive",
        },
        {
          id: "stall",
          label: "\"In ten minutes.\"",
          tag: "LIE",
          hint: "Lie · +Stress · risky",
        },
        {
          id: "confess",
          label: "\"I'm still learning.\"",
          tag: "SAFE",
          hint: "Confess · −Reputation, −Suspicion",
        },
      ],
    });
    if (!choiceId) return;
    const result = this.state.chooseIntroAlex(choiceId);
    this._playResultSound(result);
    this._drainNotices();
    this.refreshHud(true);
    await wait(360);
    if (this.state.introStage === "assignment" && this.state.running && !this.state.ended) {
      await this._introAssignmentFlow();
    }
  }

  async _introAssignmentFlow() {
    const choiceId = await this._chooseDialogue({
      speaker: "michael",
      eyebrow: "STEP 3 · DEADLINE",
      text: "Then automate the weekly report. Due 2:00 PM.",
      choices: [
        {
          id: "accept",
          label: "\"Done.\"",
          tag: "BOLD",
          hint: "+Reputation · +Stress",
        },
        {
          id: "caveat",
          label: "\"I'll need access.\"",
          tag: "SAFE",
          hint: "Cautious",
        },
        {
          id: "refuse",
          label: "\"Give it to someone else.\"",
          tag: "RISKY",
          hint: "−Reputation · +Stress",
        },
      ],
    });
    if (!choiceId) return;
    const result = this.state.chooseIntroAssignment(choiceId);
    this._playResultSound(result);
    this._drainNotices();
    this.audio.play("alert");
    this._toast({
      title: "Clock started",
      message: result.text,
      tone: "warning",
      icon: "clock",
    });
    this._toast({
      title: "Goal: automate the report",
      message: `Patch the script by 2:00. Keep Stress under ${SHIFT_GOAL.stress} and Suspicion under ${SHIFT_GOAL.suspicion}.`,
      tone: "info",
      icon: "monitor",
    });
    this.refreshHud(true);
  }

  _speakerInfo(speaker) {
    if (NPCS[speaker]) return NPCS[speaker];
    if (speaker === "ai") return { name: "NORTHSTAR AI", role: "Office Copilot", color: "#66d69b" };
    if (speaker === "narrator") return { name: "Floor 3", role: "Office Gossip", color: "#f4bd55" };
    if (speaker === "terminal") return { name: "Workstation", role: "Your Terminal", color: "#f4bd55" };
    return { name: "Northstar Solutions", role: "Office Memo", color: "#f4bd55" };
  }

  _portraitHtml(speaker) {
    if (speaker === "ai") {
      return `<div class="portrait-frame portrait-terminal portrait-ai"><span>${icon("terminal")}</span><small>AI</small></div>`;
    }
    if (speaker === "narrator") {
      return `<div class="portrait-frame portrait-terminal portrait-narrator"><span>${icon("eye")}</span><small>FLOOR</small></div>`;
    }
    const info = NPCS[speaker];
    if (!info) {
      return `<div class="portrait-frame portrait-terminal"><span>${icon("terminal")}</span><small>WORK</small></div>`;
    }
    return `<div class="portrait-frame" style="--speaker-color:${info.color}"><div class="portrait-sprite" style="background-image:url('${info.sprite}')"></div></div>`;
  }

  _dialogueShell(speaker, eyebrow, bodyHtml) {
    const info = this._speakerInfo(speaker);
    return `
      <aside class="dialogue-portrait">${this._portraitHtml(speaker)}</aside>
      <div class="dialogue-content">
        <div class="dialogue-context">
          <span class="dialogue-eyebrow">${escapeHtml(eyebrow ?? "OFFICE CHAT")}</span>
          <span class="speaker-chip"><b>${escapeHtml(info.name)}</b> · ${escapeHtml(info.role)}</span>
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  _openDialogueLayer(html, mode, focusSelector) {
    this.dialogueBox.innerHTML = html;
    this.dialogueMode = mode;
    this.dialogueOpen = true;
    this.dialogueLayer.classList.remove("hidden");
    this._refreshPauseState();
    this._renderPrompt();
    this.audio.play("open");
    window.setTimeout(() => {
      const focusTarget = this.dialogueBox.querySelector(focusSelector) || this.dialogueBox.querySelector("button");
      focusTarget?.focus({ preventScroll: true });
    }, 40);
  }

  _resolveDialogue(value) {
    if (!this.dialogueResolve || this.dialogueMode === "locked") return;
    const resolve = this.dialogueResolve;
    this.dialogueResolve = null;
    this.dialogueMode = "locked";
    this.dialogueBox.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
    this.audio.play("choice");
    resolve(value);
  }

  _hardCloseDialogue() {
    this.dialogueOpen = false;
    this.dialogueMode = "idle";
    this.dialogueResolve = null;
    this.dialogueLayer.classList.add("hidden");
    this.dialogueBox.innerHTML = "";
    this._refreshPauseState();
  }

  _chooseDialogue({ speaker, eyebrow, text, choices }) {
    return new Promise((resolve) => {
      this.dialogueResolve = resolve;
      const choiceHtml = choices
        .map((choice, index) => {
          const tag = TAG_STYLE(choice.tag);
          return `
            <button class="choice-btn" type="button" data-choice-id="${escapeHtml(choice.id)}" data-choice-index="${index}">
              <span class="choice-key">${index + 1}</span>
              <span class="choice-copy">
                <span class="choice-main">${escapeHtml(choice.label)}</span>
                <span class="choice-hint">${escapeHtml(choice.hint ?? "")}</span>
              </span>
              <span class="tag-chip" style="--tag-color:${tag.color}">${tag.label}</span>
            </button>
          `;
        })
        .join("");
      const html = this._dialogueShell(
        speaker,
        eyebrow,
        `<p class="dialogue-text">${escapeHtml(text)}</p><div class="choice-list">${choiceHtml}</div>`,
      );
      this._openDialogueLayer(html, "choice", ".choice-btn");
    }).then((value) => {
      this._hardCloseDialogue();
      return value;
    });
  }

  _messageDialogue({ speaker, eyebrow, text, label = "Continue" }) {
    return new Promise((resolve) => {
      this.dialogueResolve = resolve;
      const html = this._dialogueShell(
        speaker,
        eyebrow,
        `<p class="dialogue-text">${escapeHtml(text)}</p>
         <div class="dialogue-actions"><button class="continue-btn" type="button" data-continue><span>${escapeHtml(label)}</span><kbd>Enter</kbd></button></div>`,
      );
      this._openDialogueLayer(html, "message", ".continue-btn");
    }).then((value) => {
      this._hardCloseDialogue();
      return value;
    });
  }

  _resultMeta(result) {
    if (result?.won === true) {
      return { eyebrow: "DECEPTION SUCCEEDED", tone: "good", badge: "LIE HELD", icon: "mask" };
    }
    if (result?.won === false) {
      return { eyebrow: "CAUGHT IN THE LIE", tone: "bad", badge: "LIE FAILED", icon: "alert" };
    }
    if (result?.tone === "good") return { eyebrow: "OUTCOME · IN YOUR FAVOR", tone: "good", badge: null, icon: "check" };
    if (result?.tone === "bad") return { eyebrow: "OUTCOME · NOT GOOD", tone: "bad", badge: null, icon: "alert" };
    return { eyebrow: "OUTCOME · NOTED", tone: "neutral", badge: null, icon: "arrow" };
  }

  _deltaChips(changes = []) {
    if (!changes.length) return "";
    return `<div class="delta-row">${changes
      .map((change) => {
        const lowerIsBetter = ["suspicion", "exposure", "stress"].includes(change.key);
        const isGood =
          lowerIsBetter ? change.value < 0 : change.value > 0;
        const sign = change.value > 0 ? "+" : "";
        return `<span class="delta-chip ${isGood ? "is-good" : "is-bad"}"><small>${escapeHtml(change.label)}</small><b>${sign}${change.value}</b></span>`;
      })
      .join("")}</div>`;
  }

  _resultDialogue(result, { continueLabel = "Continue" } = {}) {
    return new Promise((resolve) => {
      this.dialogueResolve = resolve;
      const meta = this._resultMeta(result);
      const speaker = result.speaker ?? "narrator";
      const badge = meta.badge ? `<span class="result-badge tone-${meta.tone}">${icon(meta.icon)} ${meta.badge}</span>` : "";
      const html = this._dialogueShell(
        speaker,
        meta.eyebrow,
        `<div class="result-headline tone-${meta.tone}">${badge}<span>${escapeHtml(result.text ?? "")}</span></div>
         ${this._deltaChips(result.changes)}
         <div class="dialogue-actions"><button class="continue-btn" type="button" data-continue><span>${escapeHtml(continueLabel)}</span><kbd>Enter</kbd></button></div>`,
      );
      this._openDialogueLayer(html, "result", ".continue-btn");
    }).then((value) => {
      this._hardCloseDialogue();
      return value;
    });
  }

  _playResultSound(result) {
    if (!result) return;
    if (result.won === true) this.audio.play("goodLie");
    else if (result.won === false || result.tone === "bad") this.audio.play("error");
    else if (result.tone === "good") this.audio.play("success");
    else this.audio.play("choice");
  }

  async _openWorkstation() {
    if (!this.state.introComplete) {
      await this._messageDialogue({
        speaker: "terminal",
        eyebrow: "WORKSTATION LOCKED",
        text: "Michael is waiting for your check-in by your pod.",
        label: "Step away",
      });
      return;
    }
    this.sidePanel = "work";
    this.activeProp = null;
    this.renderWorkPanel();
    this.sidePanelEl.classList.remove("hidden");
    this.audio.play("open");
    this._renderPrompt();
  }

  _openBreakroom() {
    this.sidePanel = "break";
    this.activeProp = null;
    this.renderBreakPanel();
    this.sidePanelEl.classList.remove("hidden");
    this.audio.play("open");
    this._renderPrompt();
  }

  async _openPropPanel(propId) {
    const meta = PROP_META[propId];
    if (!meta) return;
    this.sidePanel = "prop";
    this.activeProp = propId;
    this.renderPropPanel();
    this.sidePanelEl.classList.remove("hidden");
    this.audio.play("open");
    this._renderPrompt();
  }

  closeSidePanel(withSound = true) {
    if (!this.sidePanel) return;
    this.sidePanel = null;
    this.activeProp = null;
    this.sidePanelEl.classList.add("hidden");
    this.sidePanelEl.innerHTML = "";
    if (withSound) this.audio.play("click");
    this._renderPrompt();
  }

  _aiPromptFormHtml() {
    const disabled = this.state.aiCredits <= 0;
    const suggestions = AI_PROMPT_SUGGESTIONS.map(
      (suggestion) =>
        `<button type="button" class="ai-suggestion" data-ai-suggestion="${escapeHtml(suggestion)}" ${disabled ? "disabled" : ""}>${escapeHtml(suggestion)}</button>`,
    ).join("");
    return `
      <form class="ai-prompt-form" data-ai-prompt-form>
        <div class="ai-prompt-row">
          <input id="ai-prompt-input" type="text" maxlength="160" placeholder="Ask NORTHSTAR AI…" autocomplete="off" spellcheck="false" ${disabled ? "disabled" : ""}>
          <button class="btn btn-primary ai-prompt-send" type="submit" ${disabled ? "disabled" : ""}>${icon("arrow")}<span>ASK</span></button>
        </div>
        <div class="ai-suggestions">${suggestions}</div>
        <small class="ai-prompt-note">${disabled ? "Out of credits · search the office plant or raid Michael's cabinet" : "1 credit · every prompt is logged in your shift audit trail"}</small>
      </form>
    `;
  }

  renderWorkPanel() {
    const status = this.state.getAutomationStatus();
    const automationOptions = AUTOMATION_OPTIONS.map((option) => {
      const tag = TAG_STYLE(option.tag);
      return `
        <button class="automation-option" type="button" data-automation-option="${option.id}">
          <span class="choice-key">${icon(tag.label === "LIE" ? "mask" : tag.label === "SOCIAL" ? "users" : tag.label === "WORK" ? "monitor" : "check")}</span>
          <span class="choice-copy"><span class="choice-main">${escapeHtml(option.label)}</span><span class="choice-hint">${escapeHtml(option.hint)}</span></span>
          <span class="tag-chip" style="--tag-color:${tag.color}">${tag.label}</span>
        </button>
      `;
    }).join("");

    let automationHtml = "";
    if (status.state === "locked") {
      automationHtml = `<div class="automation-box is-locked"><div class="automation-head"><span class="eyebrow">REPORT AUTOMATION</span><span class="status-pill">LOCKED</span></div><strong>Automate the weekly report</strong><p>Talk to Michael first.</p></div>`;
    } else if (status.state === "due") {
      automationHtml = `
        <div class="automation-box is-due">
          <div class="automation-head"><span class="eyebrow">REPORT AUTOMATION</span><span class="status-pill is-warn">DUE 2:00 PM</span></div>
          <strong>Patch the script before 2:00</strong>
          <p>Pick an approach, then time the patch. High Stress makes it harder.</p>
          <div class="automation-options">${automationOptions}</div>
        </div>`;
    } else if (status.state === "done") {
      automationHtml = `<div class="automation-box is-done"><div class="automation-head"><span class="eyebrow">REPORT AUTOMATION</span><span class="status-pill is-good">${icon("check")} DONE</span></div><strong>Report automated</strong><p>Deadline cleared. Everything else today is conversation.</p></div>`;
    } else {
      automationHtml = `<div class="automation-box is-failed"><div class="automation-head"><span class="eyebrow">REPORT AUTOMATION</span><span class="status-pill is-bad">LATE</span></div><strong>Deadline missed</strong><p>Keep Stress and Suspicion low until 5:00.</p></div>`;
    }

    const aiActions = AI_ACTIONS.map((action) => {
      const tag = TAG_STYLE(action.tag);
      const disabled = this.state.aiCredits <= 0 || (action.id === "status" && this.state.aiStatusSent);
      const badge = action.id === "status" && this.state.aiStatusSent ? "SENT" : tag.label;
      const actionIcon = { alibi: "mask", scan: "eye", status: "chat", prep: "shield", email: "terminal" }[action.id] ?? "terminal";
      return `
        <button class="automation-option ai-option" type="button" data-ai-action="${action.id}" ${disabled ? "disabled" : ""}>
          <span class="choice-key">${icon(actionIcon)}</span>
          <span class="choice-copy"><span class="choice-main">${escapeHtml(action.label)}</span><span class="choice-hint">${escapeHtml(action.hint)}</span></span>
          <span class="tag-chip" style="--tag-color:${tag.color}">${badge}</span>
        </button>
      `;
    }).join("");

    const sideDone = SIDE_TASK_IDS.filter((id) => this.state.getSideTaskStatus(id) === "done").length;
    const sideFailed = SIDE_TASK_IDS.filter((id) => this.state.getSideTaskStatus(id) === "failed").length;
    const sideRows = SIDE_TASK_IDS.map((id) => {
      const task = TASKS[id];
      const taskStatus = this.state.getSideTaskStatus(id);
      return `<span class="side-job-pill is-${taskStatus}"><b>${escapeHtml(task.short)}</b> ${taskStatus === "available" ? "OPEN" : taskStatus.toUpperCase()}</span>`;
    }).join("");

    this.sidePanelEl.innerHTML = `
      <div class="panel-head">
        <div><div class="eyebrow">CORE DELIVERABLE & COPILOT</div><h2>${icon("monitor")} Workstation</h2></div>
        <button class="hud-icon-btn" type="button" data-panel-close aria-label="Close workstation">${icon("x")}</button>
      </div>
      <div class="panel-scroll">
        ${automationHtml}
        <div class="automation-box side-box">
          <div class="automation-head"><span class="eyebrow">PROP SIDE JOBS</span><span class="status-pill ${sideFailed ? "is-bad" : sideDone ? "is-good" : ""}">${sideDone}/${SIDE_TASK_IDS.length} DONE</span></div>
          <strong>Work the floor for extra score</strong>
          <p>Projector, filing, Michael's desk, his cabinet, and the flip chart. Each can be tried once.</p>
          <div class="side-job-list">${sideRows}</div>
        </div>
        <div class="automation-box ai-box">
          <div class="automation-head"><span class="eyebrow">NORTHSTAR AI · IN-WORLD COPILOT</span><span class="status-pill ${this.state.aiCredits <= 0 ? "is-bad" : "is-warn"}">${this.state.aiCredits} CREDIT${this.state.aiCredits === 1 ? "" : "S"}</span></div>
          <strong>Ask the office AI</strong>
          <p>Type a question or pick a quick action. Scripted locally, not a live model. Every prompt is logged${this.state.aiCredits <= 0 ? "—no credits left, try the plant or Michael's cabinet." : " and three uses trigger an audit."}</p>
          ${this._aiPromptFormHtml()}
          <div class="ai-quick-head">QUICK ACTIONS</div>
          <div class="automation-options">${aiActions}</div>
        </div>
        <div class="panel-footnote">${icon("clock")}<span>Tasks and cover acts reset idle pressure. The shift clock keeps moving.</span></div>
      </div>
    `;
  }

  renderPropPanel() {
    const propId = this.activeProp;
    const meta = PROP_META[propId];
    if (!meta) return;
    const task = meta.taskId ? TASKS[meta.taskId] : null;
    const taskStatus = task ? this.state.getSideTaskStatus(task.id) : null;
    const uses = this.state.actUses[propId] ?? 0;
    const hot = this.state.hotProp === propId;
    const managerSees = this.state.lastContext.managerSees;
    const jessicaSees = this.state.lastContext.jessicaSees;

    let utilityHtml = "";
    if (meta.utility === "stash") {
      const used = Boolean(this.state.flags.plantStashUsed);
      utilityHtml = `
        <div class="automation-box utility-box ${used ? "is-done" : "is-due"}">
          <div class="automation-head"><span class="eyebrow">PROP UTILITY · EMERGENCY STASH</span><span class="status-pill ${used ? "is-good" : "is-warn"}">${used ? "EMPTY" : "HIDDEN"}</span></div>
          <strong>${escapeHtml(meta.utilityShort)}</strong>
          <p>${escapeHtml(used ? "Only granola crumbs remain. The fern has started setting boundaries." : meta.utilityCopy)}</p>
          ${used ? "" : `<button class="prop-action-btn is-utility" type="button" data-prop-utility="stash" data-prop-id="${propId}">${icon("bolt")}<span>${escapeHtml(meta.utilityShort.toUpperCase())}</span></button>`}
        </div>`;
    } else if (meta.utility === "rumor") {
      const cooldown = Math.ceil(this.state.rumorCooldown);
      utilityHtml = `
        <div class="automation-box utility-box ${cooldown > 0 ? "is-locked" : "is-due"}">
          <div class="automation-head"><span class="eyebrow">PROP UTILITY · INTEL MILL</span><span class="status-pill ${cooldown > 0 ? "" : "is-warn"}">${cooldown > 0 ? `COOLING ${cooldown}S` : "READY"}</span></div>
          <strong>${escapeHtml(meta.utilityShort)}</strong>
          <p>${escapeHtml(meta.utilityCopy)}</p>
          <button class="prop-action-btn is-utility" type="button" data-prop-utility="rumor" data-prop-id="${propId}" ${cooldown > 0 ? "disabled" : ""}>${icon("chat")}<span data-rumor-label>${cooldown > 0 ? `RUMOUR MILL · ${cooldown}S` : "WORK THE RUMOUR MILL"}</span></button>
        </div>`;
    }

    let taskHtml = "";
    if (task && taskStatus === "available") {
      const keyHint = task.minigame === "timing" ? "SPACE" : task.minigame === "sequence" ? "1–4" : "1–3";
      taskHtml = `
        <div class="automation-box is-due">
          <div class="automation-head"><span class="eyebrow">SIDE JOB · ${escapeHtml(task.short)}</span><span class="status-pill is-warn">OPEN</span></div>
          <strong>${escapeHtml(task.name)}</strong>
          <p>${escapeHtml(task.description)}</p>
          <button class="prop-action-btn is-task" type="button" data-prop-task="${task.id}" data-prop-id="${propId}">
            ${icon("bolt")}<span>START ${escapeHtml(task.short.toUpperCase())}</span><kbd>${keyHint}</kbd>
          </button>
        </div>`;
    } else if (task) {
      const failed = taskStatus === "failed";
      taskHtml = `
        <div class="automation-box ${failed ? "is-failed" : "is-done"}">
          <div class="automation-head"><span class="eyebrow">SIDE JOB · ${escapeHtml(task.short)}</span><span class="status-pill ${failed ? "is-bad" : "is-good"}">${failed ? "FAILED" : "DONE"}</span></div>
          <strong>${escapeHtml(task.name)}</strong>
          <p>${failed ? "The attempt is spent. Try a different prop or salvage the score elsewhere." : "Completed. The extra output or intel is already in your totals."}</p>
        </div>`;
    }

    const watcherCopy = managerSees
      ? "Michael is watching. A cover act earns Reputation and clears Suspicion."
      : jessicaSees
        ? "Jessica is watching. A cover act earns cover."
        : "Nobody official is watching. A cover act relieves Stress.";
    const usageCopy = uses === 0
      ? "Fresh act. Full effect."
      : uses === 1
        ? "Stale act. Weaker effect and a little risk."
        : "Overused. This act now creates Suspicion.";

    this.sidePanelEl.innerHTML = `
      <div class="panel-head">
        <div><div class="eyebrow">PROP INTERACTION${hot ? " · HOT SPOT" : ""}</div><h2>${icon(hot ? "star" : "mask")} ${escapeHtml(meta.name)}</h2></div>
        <button class="hud-icon-btn" type="button" data-panel-close aria-label="Close prop panel">${icon("x")}</button>
      </div>
      <div class="panel-scroll">
        ${taskHtml}
        ${utilityHtml}
        <div class="automation-box prop-act-box ${hot ? "is-hot" : ""}">
          <div class="automation-head"><span class="eyebrow">COVER ACT</span><span class="status-pill ${hot ? "is-warn" : ""}">${hot ? "HOT" : `USED ${uses}`}</span></div>
          <strong>${escapeHtml(meta.actShort)}</strong>
          <p>${escapeHtml(meta.actScene?.prompt ?? meta.act)}</p>
          <p class="prop-usage-copy">${escapeHtml(usageCopy)} Watched acts build cover; unseen acts melt Stress. Different props chain a streak.</p>
          <button class="prop-action-btn is-act" type="button" data-prop-act="${propId}">
            ${icon("mask")}<span>CHOOSE COVER ACT</span>
          </button>
        </div>
        <div class="panel-footnote">${icon("eye")}<span>${escapeHtml(watcherCopy)} Risk: ${escapeHtml(meta.risk)}.</span></div>
      </div>
    `;
  }

  openThreads(threadId = this.activeThread || "ai") {
    if (!this.state.running || this.state.ended || this.dialogueOpen || this.minigameOpen || this.pauseOpen || this.shiftModalOpen || this.flowLocked) return;
    this.activeThread = threadId;
    this.activeProp = null;
    this.sidePanel = "threads";
    this.renderThreadsPanel();
    this.sidePanelEl.classList.remove("hidden");
    this.audio.play("open");
    this._renderPrompt();
  }

  renderThreadsPanel() {
    const threadIds = ["ai", ...Object.keys(NPCS)];
    const active = threadIds.includes(this.activeThread) ? this.activeThread : "ai";
    this.activeThread = active;
    const isAi = active === "ai";
    const info = isAi
      ? { name: AI_PROFILE.name, role: AI_PROFILE.role, color: "#66d69b" }
      : NPCS[active];
    const profile = isAi ? AI_PROFILE : NPC_PROFILES[active];
    const mood = this.state.npcMoods?.[active];
    const trust = this.state.trust?.[active] ?? 0;
    const credits = this.state.aiCredits;
    const profileLine = isAi
      ? `${credits} credit${credits === 1 ? "" : "s"} left · ${this.state.aiUses} prompt${this.state.aiUses === 1 ? "" : "s"} logged · All prompts are auditable.`
      : `${mood?.label ?? "Unknown mood"} · Trust ${trust >= 0 ? "+" : ""}${trust} · ${mood?.intel ?? ""}`;
    const profileDetails = isAi
      ? `<p class="thread-bio">${escapeHtml(profile.role)}. Deterministic and local, not a live model. Three uses flag your account for an audit.</p>`
      : `<p class="thread-bio">${escapeHtml(profile.bio)}</p>
         <div class="thread-clues">
           <span><b>TELL</b>${escapeHtml(profile.tell)}</span>
           <span><b>AGENDA</b>${escapeHtml(profile.agenda)}</span>
         </div>`;
    const tabs = threadIds.map((id) => {
      const label = id === "ai" ? "AI" : NPCS[id].name;
      const count = this.state.chatHistory?.[id]?.length ?? 0;
      return `<button class="thread-tab ${id === active ? "is-active" : ""}" type="button" data-thread-tab="${id}">${escapeHtml(label)}<span>${count}</span></button>`;
    }).join("");
    const messages = this.state.chatHistory?.[active] ?? [];
    const messagesHtml = messages.length
      ? messages.map((message) => {
          const fromClass = message.from === "you" ? "is-you" : message.from === "ai" ? "is-ai" : "is-them";
          const who = message.from === "you" ? "YOU" : message.from === "ai" ? "NORTHSTAR AI" : info.name.toUpperCase();
          const timeLabel = message.stamp ?? (Number.isFinite(message.clock) ? formatShortTime(message.clock) : "LOGGED");
          return `<article class="thread-msg ${fromClass}"><span class="thread-meta">${escapeHtml(who)} · ${escapeHtml(timeLabel)}</span><p>${escapeHtml(message.text)}</p></article>`;
        }).join("")
      : `<p class="thread-empty">No messages in this thread yet.</p>`;

    this.sidePanelEl.innerHTML = `
      <div class="panel-head">
        <div><div class="eyebrow">SHIFT MEMORY & CHAT HISTORY</div><h2>${icon("chat")} Office Threads</h2></div>
        <button class="hud-icon-btn" type="button" data-panel-close aria-label="Close threads">${icon("x")}</button>
      </div>
      <div class="thread-tabs">${tabs}</div>
      <div class="thread-profile" style="--thread-color:${info.color}">
        <div><b>${escapeHtml(info.name)}</b><small>${escapeHtml(info.role)}</small></div>
        <p>${escapeHtml(profileLine)}</p>
        ${profileDetails}
      </div>
      <div class="thread-notes">
        <span>TWIST · ${escapeHtml(this.state.twist.title)}</span>
        <span>HOT SPOT · ${escapeHtml(this.state.getHotPropName())}</span>
      </div>
      <div class="panel-scroll thread-scroll">${messagesHtml}</div>
      ${isAi ? `<div class="thread-ai-composer">${this._aiPromptFormHtml()}</div>` : ""}
      <div class="panel-footnote">${icon("chat")}<span>${isAi ? "Prompts and quick actions share credits. Three uses trigger an AI Audit." : "Threads record intro choices, quick chats, events, and watched cover acts. Press C anytime."}</span></div>
    `;
  }

  async _handleAutomationOption(optionId) {
    if (this.flowLocked || this.minigameOpen) return;
    if (!this.state.automationAssigned || this.state.automationDone || this.state.automationFailed) return;
    this.flowLocked = true;
    this.minigameOpen = true;
    this.closeSidePanel(false);
    this.audio.play("click");
    const difficulty = this.state.getAutomationDifficulty(optionId);
    this.refreshHud(true);
    try {
      const outcome = await this.minigames.start("automation", { difficulty });
      if (outcome) {
        const result = this.state.resolveAutomation(optionId, outcome.performance);
        this._playResultSound(result);
        this.refreshHud(true);
        await this._resultDialogue(result);
        this._hardCloseDialogue();
      } else {
        const abandoned = this.state.abandonAutomation();
        if (abandoned) {
          this.refreshHud(true);
          this._toast({ title: "Patch paused", message: abandoned.text, tone: "warning", icon: "clock" });
        }
      }
      this._drainNotices();
    } catch (error) {
      console.error("Automation resolution failed", error);
      this._hardCloseDialogue();
    } finally {
      this.minigameOpen = false;
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended) {
      this.sidePanel = "work";
      this.renderWorkPanel();
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  async _handleAiAction(actionId) {
    if (this.flowLocked || this.minigameOpen) return;
    const result = this.state.useAi(actionId);
    if (!result) return;
    this.flowLocked = true;
    this.closeSidePanel(false);
    this._playResultSound(result);
    this._drainNotices();
    this.refreshHud(true);
    try {
      await this._resultDialogue(result);
      this._hardCloseDialogue();
    } catch (error) {
      console.error("AI action failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended) {
      this.sidePanel = "work";
      this.renderWorkPanel();
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  async _handleAiPrompt(rawPrompt) {
    if (this.flowLocked || this.minigameOpen) return;
    const result = this.state.askAi(rawPrompt);
    if (!result) return;
    if (result.ok === false) {
      this._playResultSound(result);
      await this._resultDialogue(result);
      this._hardCloseDialogue();
      this._renderPrompt();
      return;
    }
    const source = this.sidePanel;
    this.flowLocked = true;
    this.closeSidePanel(false);
    this._playResultSound(result);
    this._drainNotices();
    this.refreshHud(true);
    try {
      await this._resultDialogue(result);
      this._hardCloseDialogue();
    } catch (error) {
      console.error("AI prompt failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended && this.state.running) {
      if (source === "threads") {
        this.activeThread = "ai";
        this.sidePanel = "threads";
        this.renderThreadsPanel();
      } else {
        this.sidePanel = "work";
        this.activeProp = null;
        this.renderWorkPanel();
      }
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  async _handlePropUtility(kind) {
    if (this.flowLocked || this.minigameOpen) return;
    const propId = this.activeProp;
    const result = kind === "stash" ? this.state.searchPlantStash() : kind === "rumor" ? this.state.workRumor() : null;
    if (!result) return;
    this.flowLocked = true;
    this.closeSidePanel(false);
    this._playResultSound(result);
    this._drainNotices();
    this.refreshHud(true);
    try {
      await this._resultDialogue(result);
      this._hardCloseDialogue();
    } catch (error) {
      console.error("Prop utility failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended && this.state.running && PROP_META[propId]) {
      this.activeProp = propId;
      this.sidePanel = "prop";
      this.renderPropPanel();
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  async _handlePropTask(propId) {
    if (this.flowLocked || this.minigameOpen) return;
    const meta = PROP_META[propId];
    const task = meta?.taskId ? TASKS[meta.taskId] : null;
    if (!task || this.state.getSideTaskStatus(task.id) !== "available") return;
    this.flowLocked = true;
    this.minigameOpen = true;
    this.closeSidePanel(false);
    this.audio.play("click");
    const difficulty = this.state.getSideTaskDifficulty(task.id);
    this.refreshHud(true);
    try {
      const outcome = await this.minigames.start(task.id, { difficulty });
      if (outcome) {
        const result = this.state.resolveSideTask(task.id, outcome.performance);
        this._playResultSound(result);
        this.refreshHud(true);
        await this._resultDialogue(result);
        this._hardCloseDialogue();
      } else {
        const abandoned = this.state.abandonSideTask(task.id);
        if (abandoned) {
          this.refreshHud(true);
          this._toast({ title: "Side job paused", message: abandoned.text, tone: "warning", icon: "clock" });
        }
      }
      this._drainNotices();
    } catch (error) {
      console.error("Side task failed", error);
      this._hardCloseDialogue();
    } finally {
      this.minigameOpen = false;
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended) {
      this.activeProp = propId;
      this.sidePanel = "prop";
      this.renderPropPanel();
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  async _handlePropAct(propId) {
    if (this.flowLocked || this.minigameOpen) return;
    const meta = PROP_META[propId];
    if (!meta) return;
    this.flowLocked = true;
    this.closeSidePanel(false);
    const hot = this.state.hotProp === propId;
    try {
      if (this.state.actCooldown > 0) {
        const cooldownResult = this.state.performAct(propId);
        if (cooldownResult) {
          this._playResultSound(cooldownResult);
          this._drainNotices();
          this.refreshHud(true);
          await this._resultDialogue(cooldownResult);
          this._hardCloseDialogue();
        }
      } else {
        const scene = meta.actScene;
        let choiceId = null;
        if (scene?.choices?.length) {
          choiceId = await this._chooseDialogue({
            speaker: "narrator",
            eyebrow: `COVER ACT · ${meta.name.toUpperCase()}${hot ? " · HOT" : ""}`,
            text: scene.prompt,
            choices: scene.choices,
          });
        }
        if (!scene?.choices?.length || choiceId) {
          const result = this.state.performAct(propId, choiceId);
          if (result) {
            this._playResultSound(result);
            this._drainNotices();
            this.refreshHud(true);
            await this._resultDialogue(result);
            this._hardCloseDialogue();
          }
        }
      }
    } catch (error) {
      console.error("Cover act failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
      this.refreshHud(true);
    }
    if (!this.state.ended && this.state.running) {
      this.activeProp = propId;
      this.sidePanel = "prop";
      this.renderPropPanel();
      this.sidePanelEl.classList.remove("hidden");
      this.audio.play("open");
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  renderBreakPanel() {
    const cooldown = Math.ceil(this.state.breakCooldown);
    const blocked = cooldown > 0;
    this.sidePanelEl.innerHTML = `
      <div class="panel-head">
        <div><div class="eyebrow">BREAK ROOM</div><h2>${icon("coffee")} Break Station</h2></div>
        <button class="hud-icon-btn" type="button" data-panel-close aria-label="Close break station">${icon("x")}</button>
      </div>
      <div class="panel-scroll">
        <p class="break-intro">Shake off the stress. Michael and Jessica still watch this area.</p>
        <div class="break-grid">
          <button class="break-option" type="button" data-break-kind="water" ${blocked ? "disabled" : ""}>
            <span class="break-icon water">${icon("coffee")}</span>
            <span><strong>Refill water</strong><small>−18 stress · +1 suspicion · 5s cooldown</small></span>
          </button>
          <button class="break-option" type="button" data-break-kind="coffee" ${blocked ? "disabled" : ""}>
            <span class="break-icon coffee">${icon("coffee")}</span>
            <span><strong>Brew coffee</strong><small>−28 stress · +3 suspicion · +1 rep · 6s cooldown</small></span>
          </button>
        </div>
        <div class="panel-footnote">${blocked ? `${icon("clock")}<span>Cooldown: ${cooldown}s</span>` : `${icon("eye")}<span>${this.state.lastContext.managerSees ? "Michael is watching." : "Coast is clear."}</span>`}</div>
      </div>
    `;
  }

  _handleBreak(kind) {
    if (this.state.breakCooldown > 0) return;
    const result = this.state.takeBreak(kind);
    this.audio.play("break");
    this.lastBreakCooldown = this.state.breakCooldown;
    this.closeSidePanel(false);
    this._drainNotices();
    this.refreshHud(true);
    this.afterStateChange();
    this._renderPrompt();
    return result;
  }

  onSceneUpdate(dt, context, snapshot) {
    this.snapshot = snapshot;
    if (!this.started) return;
    this.state.tick(dt, context);
    if (this.state.automationFailed && this.minigameOpen) this.minigames?.cancel();
    this._drainNotices();
    this.refreshHud(false);
    this.updateMinimap();

    if (this.state.ended) {
      if (this.minigameOpen) this.minigames?.cancel();
      if (!this.endingOpen && !this.flowLocked && !this.dialogueOpen) this.showEnding();
      return;
    }
    if (this.state.pendingEventId && !this.flowLocked && !this.dialogueOpen && !this.pauseOpen && !this.minigameOpen) {
      this.openScheduledEvent();
    }
  }

  afterStateChange() {
    this.refreshHud(true);
    this.updateMinimap();
    if (!this.state.running) return;
    if (this.state.ended) {
      if (!this.endingOpen && !this.dialogueOpen && !this.flowLocked) this.showEnding();
      return;
    }
    if (this.state.pendingEventId && !this.flowLocked && !this.dialogueOpen && !this.pauseOpen && !this.minigameOpen) {
      this.openScheduledEvent();
    }
  }

  async openScheduledEvent() {
    if (!this.state.pendingEventId || this.flowLocked || this.dialogueOpen || this.pauseOpen || !this.state.running || this.state.ended) return;
    this.closeSidePanel(false);
    this.flowLocked = true;
    const eventId = this.state.consumePendingEvent();
    this.audio.play("alert");
    try {
      const event = EVENTS[eventId];
      if (!event) return;
      const totalEvents = this.state.eventDeck.length;
      const eventNumber = Math.min(totalEvents, this.state.getEventsHandled() + 1);
      const prompt = typeof event.prompt === "function" ? event.prompt(this.state) : event.prompt;
      const choiceId = await this._chooseDialogue({
        speaker: event.speaker,
        eyebrow: `COMPLICATION ${eventNumber} / ${totalEvents} · ${event.title}`,
        text: prompt,
        choices: event.choices,
      });
      if (!choiceId) return;
      const result = this.state.resolveEvent(eventId, choiceId);
      this._playResultSound(result);
      await this._resultDialogue(result);
      this._hardCloseDialogue();
    } catch (error) {
      console.error("Scheduled event failed", error);
      this._hardCloseDialogue();
    } finally {
      this.flowLocked = false;
      this._refreshPauseState();
    }
    this.afterStateChange();
    this._renderPrompt();
  }

  _drainNotices() {
    for (const notice of this.state.drainNotices()) {
      this._toast(notice);
      if (notice.type === "success" || notice.tone === "good") this.audio.play("task");
      else if (notice.type === "danger" || notice.tone === "bad") {
        this.audio.play("error");
        this._flashDanger();
      } else if (notice.tone === "warning") this.audio.play("alert");
    }
  }

  _clearNotices() {
    this.noticeQueue = [];
    if (this.noticeTimer) {
      window.clearTimeout(this.noticeTimer);
      this.noticeTimer = null;
    }
    this.hudNotice?.classList.add("hidden");
    this.objectiveCard?.classList.remove("hidden");
  }

  _showNextNotice() {
    this.noticeTimer = null;
    const notice = this.noticeQueue.shift();
    if (!notice || !this.started || !this.hudNotice) {
      this.hudNotice?.classList.add("hidden");
      this.objectiveCard?.classList.remove("hidden");
      return;
    }
    const fallbackIcon = notice.tone === "good" ? "check" : notice.tone === "bad" || notice.tone === "warning" ? "alert" : "clock";
    this.objectiveCard.classList.add("hidden");
    this.hudNotice.className = `hud-notice tone-${notice.tone}`;
    this.hudNotice.innerHTML = `<span class="hud-notice-icon">${icon(notice.icon || fallbackIcon)}</span><b>${escapeHtml(notice.title)}</b><span>${escapeHtml(notice.message)}</span>`;
    this.hudNotice.classList.remove("hidden");
    this.noticeTimer = window.setTimeout(() => this._showNextNotice(), 2800);
  }

  _skipNotice() {
    if (!this.hudNotice || this.hudNotice.classList.contains("hidden")) return;
    if (this.noticeTimer) window.clearTimeout(this.noticeTimer);
    this._showNextNotice();
  }

  _toast({ title, message, tone = "info", type = "", icon: iconName = "" }) {
    const resolvedTone = type === "success" ? "good" : type === "danger" ? "bad" : tone;
    this.noticeQueue.push({ title, message, tone: resolvedTone, icon: iconName });
    if (!this.noticeTimer) this._showNextNotice();
  }

  _flashDanger() {
    this.root.classList.remove("danger-flash");
    void this.root.offsetWidth;
    this.root.classList.add("danger-flash");
    window.setTimeout(() => this.root.classList.remove("danger-flash"), 520);
  }

  refreshHud(force = false) {
    if (!this.started) return;
    const now = performance.now();
    if (!force && now - this.lastHudPaint < 80) return;
    this.lastHudPaint = now;

    const values = {
      reputation: Math.round(this.state.reputation),
      suspicion: Math.round(this.state.suspicion),
      stress: Math.round(this.state.stress),
      productivity: Math.round(this.state.productivity),
    };
    for (const [key, value] of Object.entries(values)) {
      const meter = this.meters[key];
      meter.value.textContent = String(value);
      meter.fill.style.width = `${value}%`;
      meter.root.classList.toggle("is-danger", (key === "suspicion" && value >= 65) || (key === "reputation" && value <= 35) || (key === "stress" && value >= SHIFT_GOAL.stress));
      meter.root.classList.toggle("is-great", key === "productivity" && value >= 75);
      meter.root.classList.toggle(
        "is-warning",
        (key === "suspicion" && value >= 45 && value < 65) || (key === "stress" && value >= 55 && value < SHIFT_GOAL.stress),
      );
    }

    const clockText = formatClock(this.state.clock);
    const [timePart, periodPart] = clockText.split(" ");
    this.clockTime.textContent = timePart;
    this.clockPeriod.textContent = periodPart;
    const progress = Math.max(0, Math.min(1, (this.state.clock - SHIFT_START) / SHIFT_MINUTES));
    this.shiftFill.style.width = `${progress * 100}%`;
    const minutesLeft = Math.max(0, Math.ceil(SHIFT_END - this.state.clock));
    this.shiftRemaining.textContent = `${minutesLeft} MIN LEFT`;

    const objective = this.state.getObjective();
    const objectiveKey = `${objective.tag}|${objective.title}|${objective.hint}|${objective.urgent}`;
    if (objectiveKey !== this.lastObjectiveKey) {
      this.lastObjectiveKey = objectiveKey;
      this.objectiveTag.textContent = objective.tag;
      this.objectiveTitle.textContent = objective.title;
      this.objectiveHint.textContent = objective.hint;
      this.objectiveCard.classList.toggle("is-urgent", Boolean(objective.urgent));
    }
    const goal = this.state.getGoalProgress();
    const autoStatus = this.state.getAutomationStatus();
    this.goalStepReport.classList.toggle("is-done", autoStatus.state === "done");
    this.goalStepReport.classList.toggle("is-missed", autoStatus.state === "failed");
    this.goalStepReport.querySelector("span").textContent =
      autoStatus.state === "done"
        ? "Report done"
        : autoStatus.state === "failed"
          ? "Report late"
          : "Report by 2:00";
    this.goalStepSuspicion.classList.toggle("is-done", goal.suspicionMet);
    this.goalStepSuspicion.classList.toggle("is-missed", !goal.suspicionMet);
    this.goalStepSuspicion.querySelector("span").textContent = `Suspicion ${goal.suspicion}/${goal.suspicionLimit}`;
    this.goalStepStress.classList.toggle("is-done", goal.stressMet);
    this.goalStepStress.classList.toggle("is-missed", !goal.stressMet);
    this.goalStepStress.querySelector("span").textContent = `Stress ${goal.stress}/${goal.stressLimit}`;
    this.objectiveCard.classList.toggle("is-complete", goal.complete);

    const handledEvents = this.state.getEventsHandled();
    const totalEvents = this.state.eventDeck.length;
    const directives = this.state.getDirectives();
    const directiveCounts = this.state.getDirectiveCounts();
    const sideDone = SIDE_TASK_IDS.filter((id) => this.state.getSideTaskStatus(id) === "done").length;
    const directiveSignature = directives.map((directive) => `${directive.id}:${directive.progress}/${directive.target}:${directive.done ? 1 : 0}`).join(",");
    const agendaKey = [
      autoStatus.state,
      autoStatus.label,
      handledEvents,
      totalEvents,
      this.state.eventCursor,
      this.state.twist.id,
      this.state.hotProp,
      directiveSignature,
      sideDone,
      this.state.aiCredits,
      this.state.actStreak,
      this.state.successfulDeceptions,
      this.state.exposureEvents,
    ].join("|");
    if (agendaKey !== this.lastAgendaKey) {
      this.lastAgendaKey = agendaKey;
      this.agendaAutomation.dataset.state = autoStatus.state;
      this.agendaAutomationBadge.className = `agenda-badge is-${autoStatus.state}`;
      this.agendaAutomationBadge.textContent = autoStatus.state === "due" ? "DUE" : autoStatus.state === "done" ? "DONE" : autoStatus.state === "failed" ? "LATE" : "LOCKED";
      this.agendaAutomationCopy.textContent = autoStatus.label;
      this.agendaEventsCopy.textContent = `${handledEvents} of ${totalEvents} handled`;
      if (this.eventPips.children.length !== totalEvents) {
        this.eventPips.innerHTML = Array.from({ length: totalEvents }, () => "<i></i>").join("");
      }
      this.eventPips.querySelectorAll("i").forEach((pip, index) => {
        pip.className =
          index < handledEvents
            ? "is-done"
            : index === handledEvents
              ? "is-next"
              : "";
      });
      this.agendaDirectivesCopy.textContent = `${directiveCounts.completed} of ${directiveCounts.total} complete`;
      this.directiveList.innerHTML = directives
        .map((directive) => {
          const progress = Math.min(Math.round(directive.progress), directive.target);
          return `
            <div class="directive-item ${directive.done ? "is-done" : ""}" title="${escapeHtml(directive.description)}">
              <span class="directive-mark">${directive.done ? icon("check") : ""}</span>
              <div class="directive-copy"><b>${escapeHtml(directive.title)}</b></div>
              <span class="directive-progress">${progress}/${directive.target}</span>
            </div>`;
        })
        .join("");
      this.agendaTwistTitle.textContent = this.state.twist.title;
      this.agendaTwistCopy.textContent = this.state.twist.short;
      this.agendaTwistCopy.title = this.state.twist.description;
      const hotName = this.state.getHotPropName();
      const hotCopy = `${hotName} — perform while Michael or Jessica watches.`;
      this.agendaHotCopy.textContent = hotCopy;
      this.agendaHotCopy.title = hotCopy;
      this.agendaDeceptions.textContent = String(this.state.successfulDeceptions);
      this.agendaExposures.textContent = String(this.state.exposureEvents);
      this.agendaSideCount.textContent = `${sideDone}/${SIDE_TASK_IDS.length}`;
      this.agendaAiCredits.textContent = String(this.state.aiCredits);
      this.agendaActChain.textContent = String(this.state.actStreak);
    }

    const vignetteStrength = Math.max(
      this.state.suspicion >= 45 ? Math.min(0.65, ((this.state.suspicion - 45) / 55) * 0.65) : 0,
      this.state.stress >= 55 ? Math.min(0.7, ((this.state.stress - 55) / 45) * 0.7) : 0,
      this.state.lastContext.threat === "manager" ? 0.62 : this.state.lastContext.threat === "hr" ? 0.3 : 0,
    );
    const endingActive = this.endingOpen;
    this.vignetteEl.style.opacity = endingActive ? "0" : vignetteStrength.toFixed(2);
    this.root.classList.toggle("is-tense", !endingActive && this.state.stress >= 62);
    this.root.classList.toggle("is-panicking", !endingActive && this.state.stress >= 82);
    if (
      this.state.running &&
      !this.state.ended &&
      this.state.stress >= 70 &&
      !this.dialogueOpen &&
      !this.pauseOpen &&
      !this.endingOpen &&
      now - this.lastHeartbeatAt >= Math.max(520, 1350 - this.state.stress * 9)
    ) {
      this.lastHeartbeatAt = now;
      this.audio.play("heartbeat");
    }

    if (this.sidePanel === "break") {
      const cooling = this.state.breakCooldown > 0;
      if (cooling !== this.lastBreakCooldown > 0 || Math.ceil(this.state.breakCooldown) !== this._lastBreakShownSecond) {
        this._lastBreakShownSecond = Math.ceil(this.state.breakCooldown);
        this.lastBreakCooldown = this.state.breakCooldown;
        this.renderBreakPanel();
      }
    }
    if (this.sidePanel === "prop" && PROP_META[this.activeProp]?.utility === "rumor") {
      const cooldown = Math.ceil(this.state.rumorCooldown);
      if (cooldown !== this.lastRumorCooldown) {
        this.lastRumorCooldown = cooldown;
        const button = this.sidePanelEl.querySelector("[data-prop-utility='rumor']");
        if (button) {
          button.disabled = cooldown > 0;
          const label = button.querySelector("[data-rumor-label]");
          if (label) label.textContent = cooldown > 0 ? `RUMOUR MILL · ${cooldown}S` : "WORK THE RUMOUR MILL";
        }
        const pill = this.sidePanelEl.querySelector(".utility-box .status-pill");
        if (pill) {
          pill.textContent = cooldown > 0 ? `COOLING ${cooldown}S` : "READY";
          pill.classList.toggle("is-warn", cooldown === 0);
        }
      }
    }
  }

  _threatState() {
    const context = this.state.lastContext;
    if (this.state.stress >= 90) return { tone: "danger", label: "ABOUT TO SNAP" };
    if (this.state.suspicion >= 85) return { tone: "danger", label: "ONE SLIP FROM EXPOSURE" };
    if (this.state.stress >= SHIFT_GOAL.stress) return { tone: "danger", label: "HANDS SHAKING" };
    if (context.watchedAtBreak) return { tone: "danger", label: "MICHAEL SEES YOU SLACKING" };
    if (context.loitering) return { tone: "warning", label: "LOOK BUSY" };
    if (context.hrAtBreak) return { tone: "warning", label: "HR IS WATCHING" };
    if (context.managerSees) return { tone: "warning", label: "MICHAEL NEARBY" };
    if (this.state.stress >= 58) return { tone: "warning", label: "PRESSURE RISING" };
    if (this.state.suspicion >= 65) return { tone: "warning", label: "ON THIN ICE" };
    return { tone: "clear", label: "LOW PROFILE" };
  }

  updateMinimap() {
    if (!this.minimapContext || !this.shiftModalOpen) return;
    const context = this.minimapContext;
    const canvas = this.minimapCanvas;
    const scale = canvas.width / WORLD.width;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#0b1429";
    context.fillRect(0, 0, canvas.width, canvas.height);

    const fillRect = (x, y, width, height, color) => {
      context.fillStyle = color;
      context.fillRect(x * scale, y * scale, width * scale, height * scale);
    };
    const strokeRect = (x, y, width, height, color, line = 3) => {
      context.strokeStyle = color;
      context.lineWidth = line;
      context.strokeRect(x * scale, y * scale, width * scale, height * scale);
    };

    fillRect(0, 0, WORLD.width, WORLD.height, "#111d35");
    fillRect(64, 128, 1056, 544, "#1b2942");
    fillRect(64, 128, 320, 192, "#33415a");
    fillRect(736, 128, 384, 128, "#3d3554");
    fillRect(864, 544, 256, 128, "#60463d");
    for (let x = 64; x < 1120; x += 64) {
      context.strokeStyle = "rgba(157,181,214,0.08)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x * scale, 128 * scale);
      context.lineTo(x * scale, 672 * scale);
      context.stroke();
    }
    for (let y = 128; y < 672; y += 64) {
      context.beginPath();
      context.moveTo(64 * scale, y * scale);
      context.lineTo(1120 * scale, y * scale);
      context.stroke();
    }

    strokeRect(64, 128, 320, 192, "#7787a6", 4);
    strokeRect(736, 128, 384, 128, "#8e82a8", 4);
    strokeRect(0, 0, WORLD.width, WORLD.height, "#61718f", 5);
    strokeRect(55, 119, 338, 211, "#0b1429", 3);
    strokeRect(727, 119, 402, 146, "#0b1429", 3);

    // Desks and meeting table.
    fillRect(176, 560, 66, 32, "#d3a46d");
    fillRect(448, 560, 66, 32, "#d3a46d");
    fillRect(656, 560, 66, 32, "#d3a46d");
    fillRect(520, 222, 66, 34, "#d3a46d");
    fillRect(866, 222, 66, 32, "#d3a46d");
    fillRect(176, 236, 96, 56, "#ae7e52");
    fillRect(888, 625, 66, 32, "#d3a46d");

    // Camera viewport.
    const view = this.scene?.cameras?.main?.worldView;
    if (view) {
      context.strokeStyle = "rgba(244,189,85,0.42)";
      context.lineWidth = 2;
      context.strokeRect(view.x * scale, view.y * scale, view.width * scale, view.height * scale);
    }

    if (this.snapshot?.marker) {
      const pulse = 10 + Math.sin(performance.now() / 220) * 3;
      context.strokeStyle = "#f4bd55";
      context.lineWidth = 3;
      context.beginPath();
      context.arc(this.snapshot.marker.x * scale, this.snapshot.marker.y * scale, pulse, 0, Math.PI * 2);
      context.stroke();
    }

    if (this.snapshot) {
      for (const npc of Object.values(this.snapshot.npcs)) {
        context.fillStyle = npc.color;
        context.beginPath();
        context.arc(npc.x * scale, npc.y * scale, 6, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = "#0b1429";
        context.lineWidth = 2;
        context.stroke();
      }
      const player = this.snapshot.player;
      context.fillStyle = "#f4bd55";
      context.beginPath();
      context.arc(player.x * scale, player.y * scale, 8, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#fff3c7";
      context.lineWidth = 3;
      context.stroke();
    }
  }

  showEnding() {
    const ending = this.state.ending;
    if (!ending || this.endingOpen) return;
    if (!this.endingRecorded) {
      this.endingRecord = recordCareerRun(this.state);
      this.endingRecorded = true;
    }
    const record = this.endingRecord;
    const stats = ending.stats ?? {};
    const grade = ending.grade ?? "D";
    const modeLabel = stats.mode === "daily" ? `DAILY SHIFT${stats.dailyKey ? ` · ${stats.dailyKey}` : ""}` : "STANDARD SHIFT";
    this._updateDailyLabel();
    this.endingOpen = true;
    this.root.classList.remove("is-tense", "is-panicking");
    this.vignetteEl.style.opacity = "0";
    this.endingSaved = false;
    this.state.clockPaused = true;
    this.sidePanel = null;
    this.sidePanelEl.classList.add("hidden");
    this.sidePanelEl.innerHTML = "";
    this.pauseOpen = false;
    this.pauseLayer.classList.add("hidden");
    this._renderPrompt();
    this.audio.play(["exposed", "burnout"].includes(ending.id) ? "lose" : ending.goalMet || ending.id === "employee_of_the_month" ? "win" : "success");

    const rows = Object.values(ending.breakdown)
      .map((row) => `
        <div class="score-row${row.points < 0 ? " is-negative" : row.points === 0 ? " is-zero" : ""}">
          <span><b>${escapeHtml(row.label)}</b><small>${escapeHtml(row.detail)}</small></span>
          <strong>${row.points > 0 ? "+" : ""}${row.points}</strong>
        </div>`)
      .join("");
    const entries = loadLeaderboard();
    let savedInitials = "";
    try {
      savedInitials = localStorage.getItem(INITIALS_KEY) ?? "";
    } catch {
      savedInitials = "";
    }
    const endedEarly = ending.finalMinute < SHIFT_END;
    const metaStats = [
      ["DIRECTIVES", `${stats.directivesCompleted ?? 0}/${stats.directivesTotal ?? 0}`],
      ["COVER ACTS", `${stats.actBits ?? 0} · chain ${stats.actStreak ?? 0}`],
      ["SIDE JOBS", `${stats.sideTasksCompleted ?? 0}/${SIDE_TASK_IDS.length}`],
      ["AI PROMPTS", String(stats.aiUses ?? 0)],
      ["CHAT LOG", `${stats.chatMessages ?? 0} msgs`],
      ["HOT SPOT", PROP_META[stats.hotProp]?.name ?? "—"],
    ];
    const metaHtml = metaStats
      .map(
        ([label, value]) => `
          <div class="ending-meta-item"><small>${escapeHtml(label)}</small><b>${escapeHtml(value)}</b></div>`,
      )
      .join("");
    const recordBadges = [];
    if (record?.newBest) recordBadges.push(`<span class="record-chip is-best">${icon("trophy")} NEW CAREER BEST</span>`);
    if (record?.newEnding) recordBadges.push(`<span class="record-chip is-ending">${icon("star")} NEW ENDING</span>`);
    if (record?.newAchievements?.length) {
      recordBadges.push(
        `<span class="record-chip is-achievement">${icon("check")} ${record.newAchievements.length} ACHIEVEMENT${record.newAchievements.length === 1 ? "" : "S"}</span>`,
      );
    }
    const achievementsHtml = record?.newAchievements?.length
      ? `<div class="ending-achievements">${record.newAchievements
          .map(
            (achievement) =>
              `<span>${icon("star")}<b>${escapeHtml(achievement.name)}</b> ${escapeHtml(achievement.description)}</span>`,
          )
          .join("")}</div>`
      : "";
    const prankHtml = stats.cabinetFiddled && stats.lastPrank
      ? `<div class="ending-prank">${icon("mask")}<span><b>Boss cabinet caper:</b> You ${escapeHtml(stats.lastPrank)}. Michael still has not noticed.</span></div>`
      : "";
    const careerLine = record?.career
      ? `<div class="ending-career-line">${icon("star")}<span>Career file: ${record.career.shifts} shift${record.career.shifts === 1 ? "" : "s"} · best ${record.career.bestScore} · ${record.career.endingsSeen.length}/${Object.keys(ENDINGS).length} endings found</span></div>`
      : "";

    this.endingLayer.innerHTML = `
      <div class="ending-shell" style="--ending-accent:${ending.accent}">
        <div class="ending-main">
          <div class="ending-kicker"><span class="eyebrow-dot"></span> ${ending.goalMet ? "GOAL MET" : "GOAL MISSED"} · ${endedEarly ? "SHIFT ENDED EARLY" : "SHIFT COMPLETE"} · ${escapeHtml(formatClock(ending.finalMinute))} · ${escapeHtml(modeLabel)}</div>
          <div class="ending-headline">
            <div>
              <div class="ending-tags">
                <span class="ending-stamp">${escapeHtml(ending.stamp)}</span>
                <span class="ending-grade grade-${escapeHtml(grade.toLowerCase())}">GRADE ${escapeHtml(grade)}</span>
              </div>
              <h2>${escapeHtml(ending.title)}</h2>
              <p class="ending-subtitle">${escapeHtml(ending.subtitle)}</p>
            </div>
            <div class="ending-score"><small>FINAL SCORE</small><strong>${ending.total}</strong><span>/ 1000</span></div>
          </div>
          <p class="ending-description">${escapeHtml(ending.description)}</p>
          <div class="ending-meta-grid">${metaHtml}</div>
          ${prankHtml}
          ${recordBadges.length ? `<div class="ending-records">${recordBadges.join("")}</div>` : ""}
          ${achievementsHtml}
          ${careerLine}
          <div class="score-breakdown">${rows}</div>
          <div class="ending-submit" id="ending-submit">
            <div><b>Put this shift on the board.</b><small>Enter up to three initials for the local top ten.</small></div>
            <div class="initials-form">
              <input id="initials-input" type="text" maxlength="3" placeholder="AAA" autocomplete="off" spellcheck="false" aria-label="Your initials" value="${escapeHtml(savedInitials)}">
              <button class="btn btn-primary" id="ending-save" type="button">SAVE SCORE</button>
            </div>
          </div>
          <div class="ending-actions">
            <button class="btn btn-primary" id="ending-again" type="button">${icon("arrow")}<span>PLAY AGAIN</span></button>
            <button class="btn btn-ghost" id="ending-career" type="button">${icon("star")}<span>CAREER FILE</span></button>
            <button class="btn btn-ghost" id="ending-title" type="button">BACK TO TITLE</button>
          </div>
        </div>
        <aside class="ending-board">
          <div class="eyebrow">${icon("trophy")} LOCAL TOP 10</div>
          <h3>Top Performers</h3>
          <ol class="board-list" id="ending-board-list">${this._leaderboardRows(entries, -1)}</ol>
        </aside>
      </div>
    `;
    this.endingLayer.classList.remove("hidden");
    window.setTimeout(() => this.endingLayer.querySelector("#initials-input")?.focus({ preventScroll: true }), 80);
  }

  _saveEndingScore() {
    if (this.endingSaved || !this.state.ending) return;
    const input = this.endingLayer.querySelector("#initials-input");
    const initials = sanitizeInitials(input?.value || "YOU");
    const ending = this.state.ending;
    const { entries, rank, saved } = saveToLeaderboard({
      initials,
      score: ending.total,
      ending: ending.title,
      endingId: ending.id,
      date: ending.completedAt,
    });
    this.endingSaved = true;
    try {
      localStorage.setItem(INITIALS_KEY, initials);
    } catch {
      // Local storage is optional for gameplay.
    }
    this.audio.play(saved ? "success" : "click");
    const submit = this.endingLayer.querySelector("#ending-submit");
    if (submit) {
      submit.innerHTML = `<div class="saved-note">${icon(saved ? "check" : "arrow")}<span><b>${saved ? `SAVED AS ${escapeHtml(initials)} · RANK #${rank + 1}` : "SCORE LOGGED · OUTSIDE TOP 10"}</b><small>${saved ? "This shift is now on your local leaderboard." : "The top ten are still out of reach. Next shift."}</small></span></div>`;
    }
    this.endingLayer.querySelector("#ending-board-list").innerHTML = this._leaderboardRows(entries, saved ? rank : -1);
  }
}
