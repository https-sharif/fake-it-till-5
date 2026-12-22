import {
  AI_ACTIONS,
  AI_PROFILE,
  AUTOMATION_DUE,
  CHOICE_TAGS,
  ENDINGS,
  EVENT_DRAW_COUNT,
  EVENT_IDS,
  EVENTS,
  FREE_TALK,
  HOT_PROP_IDS,
  NPCS,
  NPC_PROFILES,
  NPC_MOODS,
  OFFICE_PRANKS,
  PROP_META,
  SHIFT_DIRECTIVES,
  SHIFT_TWISTS,
  SHIFT_END,
  SHIFT_GOAL,
  SHIFT_MINUTES,
  SHIFT_SECONDS,
  SHIFT_START,
  SIDE_TASK_IDS,
  TASK_ORDER,
  TASKS,
} from "./content.js";

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));

function hashSeed(seed) {
  if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
  const text = String(seed ?? Date.now());
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  let state = hashSeed(seed);
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, rng) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(rng() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

export function formatClock(minutes) {
  const floored = Math.max(SHIFT_START, Math.min(SHIFT_END, Math.floor(minutes / 5) * 5));
  const hours24 = Math.floor(floored / 60);
  const mins = floored % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function formatShortTime(minutes) {
  const floored = Math.floor(minutes / 5) * 5;
  const hours24 = Math.floor(floored / 60);
  const mins = floored % 60;
  return `${hours24 % 12 || 12}:${String(mins).padStart(2, "0")} ${hours24 >= 12 ? "PM" : "AM"}`;
}

export class GameState {
  constructor(seed = Date.now()) {
    this._init(seed);
  }

  _init(seed, { mode = "standard", dailyKey = null } = {}) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.mode = mode;
    this.dailyKey = dailyKey;
    this.running = false;
    this.ended = false;
    this.clockPaused = false;
    this.realTime = 0;
    this.clock = SHIFT_START;
    this.reputation = 58;
    this.suspicion = 14;
    this.stress = 24;
    this.productivity = 0;

    this.introComplete = false;
    this.introStage = "michael";
    this.introChoice = null;
    this.alexIntroChoice = null;
    this.assignmentChoice = null;

    this.automationAssigned = false;
    this.automationDone = false;
    this.automationFailed = false;
    this.automationOption = null;
    this.automationDue = AUTOMATION_DUE;

    this.breakCooldown = 0;
    this.rumorCooldown = 0;
    this.successfulDeceptions = 0;
    this.exposureEvents = 0;
    this.lies = [];
    this.flags = { freeTalk: {} };
    this.trust = { sarah: 0, alex: 0, jessica: 0, michael: 0 };
    this.notices = [];
    this._noticeId = 0;
    this.lastChanges = [];
    this.lastContext = {
      managerSees: false,
      jessicaSees: false,
      atWorkstation: true,
      inBreakZone: false,
      isMoving: false,
      threat: "clear",
    };

    this.twist = SHIFT_TWISTS[Math.floor(this.rng() * SHIFT_TWISTS.length)];
    this.hotProp = HOT_PROP_IDS[Math.floor(this.rng() * HOT_PROP_IDS.length)];
    this.npcMoods = Object.fromEntries(
      Object.entries(NPC_MOODS).map(([id, moods]) => [id, moods[Math.floor(this.rng() * moods.length)]]),
    );
    this.aiCredits = 2 + (this.twist.modifiers?.aiCredits ?? 0);
    this.aiUses = 0;
    this.aiStatusSent = false;
    this.aiLogs = [];
    this.coverStories = 0;
    this.sideTasks = Object.fromEntries(SIDE_TASK_IDS.map((id) => [id, "available"]));
    this.idleSeconds = 0;
    this.activityCount = 0;
    this.lastActivityLabel = "Clocked in";
    this.larpUses = {};
    this.larpStreak = 0;
    this.bestLarpStreak = 0;
    this.lastLarpProp = null;
    this.larpCooldown = 0;
    this.lastPrank = null;
    this.chatHistory = this._initialChatHistory();

    this.directiveIds = shuffle(Object.keys(SHIFT_DIRECTIVES), this.rng).slice(0, 2);
    this.directiveCelebrated = {};

    let deck = shuffle(EVENT_IDS, this.rng);
    if (this.twist.modifiers?.forceAiEvent) {
      deck = ["ai_audit", ...deck.filter((id) => id !== "ai_audit")];
    }
    this.eventDeck = deck.slice(0, EVENT_DRAW_COUNT);
    const baseThresholds = Array.from(
      { length: EVENT_DRAW_COUNT },
      (_, index) => 0.14 + (index / Math.max(1, EVENT_DRAW_COUNT - 1)) * 0.72,
    );
    this.eventThresholds = baseThresholds.map((value, index) => {
      const jitter = (this.rng() - 0.5) * 0.05;
      const lower = index === 0 ? 0.12 : baseThresholds[index - 1] + 0.06;
      const upper = index === EVENT_DRAW_COUNT - 1 ? 0.93 : baseThresholds[index + 1] - 0.06;
      return Math.max(lower, Math.min(upper, value + jitter));
    });
    this.eventCursor = 0;
    this.pendingEventId = null;
    this.eventHistory = [];
    this.ending = null;
  }

  _initialChatHistory() {
    const history = {};
    for (const [id, mood] of Object.entries(this.npcMoods)) {
      const seeded = (NPC_PROFILES[id]?.history ?? []).map((message) => ({ ...message }));
      history[id] = [
        ...seeded,
        { from: "them", text: mood.opener, clock: SHIFT_START, stamp: `TODAY · ${formatShortTime(SHIFT_START)}` },
      ];
    }
    history.ai = (AI_PROFILE.history ?? []).map((message) => ({ ...message }));
    history.ai.push({
      from: "ai",
      text: "Copilot ready. Draft alibis, scan the floor, build a cover story, or send updates. Every prompt is logged.",
      clock: SHIFT_START,
      stamp: `TODAY · ${formatShortTime(SHIFT_START)}`,
    });
    return history;
  }

  recordChat(threadId, from, text) {
    if (!threadId || !text) return;
    if (!this.chatHistory[threadId]) this.chatHistory[threadId] = [];
    this.chatHistory[threadId].push({ from, text, clock: Math.round(this.clock) });
    if (this.chatHistory[threadId].length > 24) this.chatHistory[threadId].splice(0, this.chatHistory[threadId].length - 24);
  }

  _touchActivity(label = "Looked busy") {
    this.idleSeconds = 0;
    this.flags.idleWarn6 = false;
    this.flags.idleWarn12 = false;
    this.flags.idleWarn4 = false;
    this.flags.idleWarn8 = false;
    this.activityCount += 1;
    this.lastActivityLabel = label;
    this._checkDirectives?.();
  }

  getHotPropName() {
    return PROP_META[this.hotProp]?.name ?? this.hotProp;
  }

  getDirectiveProgress(id) {
    const sideDone = SIDE_TASK_IDS.filter((taskId) => this.sideTasks[taskId] === "done").length;
    switch (id) {
      case "hot_act":
        return this.flags.hotBitWatched ? 1 : 0;
      case "cabinet_fiddler":
        return this.sideTasks.caper === "done" ? 1 : 0;
      case "ai_whisperer":
        return this.aiUses >= (SHIFT_DIRECTIVES.ai_whisperer?.target ?? 3) && !this.flags.aiAuditFailed
          ? Math.min(this.aiUses, SHIFT_DIRECTIVES.ai_whisperer?.target ?? 3)
          : Math.min(this.aiUses, (SHIFT_DIRECTIVES.ai_whisperer?.target ?? 3) - 1);
      case "social_glue":
        return Object.keys(NPCS).filter((npcId) => this.getFreeTalkChoices(npcId).length === 0).length;
      case "side_hustler":
        return Math.min(sideDone, SHIFT_DIRECTIVES.side_hustler?.target ?? 2);
      case "clean_operator":
        return this.clock >= SHIFT_END && this.exposureEvents === 0 && this.suspicion < 40 ? 1 : 0;
      case "method_actor":
        return Math.min(Math.max(this.larpStreak, this.bestLarpStreak), SHIFT_DIRECTIVES.method_actor?.target ?? 3);
      case "spin_doctor":
        return this.sideTasks.spin === "done" ? 1 : 0;
      default:
        return 0;
    }
  }

  getDirectives() {
    return (this.directiveIds ?? []).map((id) => {
      const definition = SHIFT_DIRECTIVES[id];
      const progress = Math.min(definition?.target ?? 1, this.getDirectiveProgress(id));
      return {
        ...definition,
        progress,
        done: progress >= (definition?.target ?? 1),
      };
    });
  }

  getDirectiveCounts() {
    const directives = this.getDirectives();
    return {
      completed: directives.filter((directive) => directive.done).length,
      total: directives.length,
      progress: directives.reduce((total, directive) => total + directive.progress, 0),
      target: directives.reduce((total, directive) => total + (directive.target ?? 1), 0),
    };
  }

  _checkDirectives() {
    if (!this.running || this.ended || !this.directiveIds) return;
    for (const directive of this.getDirectives()) {
      if (!directive.done || this.directiveCelebrated[directive.id]) continue;
      this.directiveCelebrated[directive.id] = true;
      this.notice(
        "success",
        `Directive complete: ${directive.title}`,
        "Bonus score secured. Keep the act going until 5:00.",
        "good",
      );
    }
  }

  startRun(seed = Date.now(), meta = {}) {
    this._init(seed, meta);
    this.running = true;
    this.clockPaused = false;
    this.notice("info", "Shift started", "Clock in: 9:00 AM. Michael is waiting by your pod.", "info");
    this.notice("warning", `Office twist: ${this.twist.title}`, this.twist.description, "warning");
    return this;
  }

  returnToTitle() {
    this._init(Date.now());
    this.running = false;
    this.clockPaused = false;
  }

  notice(type, title, message, tone = "info") {
    this._noticeId += 1;
    this.notices.push({ id: this._noticeId, type, title, message, tone });
  }

  drainNotices() {
    const drained = this.notices;
    this.notices = [];
    return drained;
  }

  getActiveLies() {
    return this.lies.filter((lie) => lie.status === "active");
  }

  hasActiveLie(id) {
    return this.lies.some((lie) => lie.id === id && lie.status === "active");
  }

  getLie(id) {
    return this.lies.find((lie) => lie.id === id) ?? null;
  }

  _addLie(id, label, origin) {
    this.lies = this.lies.filter((lie) => lie.id !== id);
    this.lies.push({ id, label, origin, status: "active" });
  }

  _resolveLie(id, status) {
    const lie = this.getLie(id);
    if (lie && lie.status === "active") lie.status = status;
  }

  _changeLabel(key) {
    return {
      reputation: "Reputation",
      suspicion: "Suspicion",
      stress: "Stress",
      productivity: "Productivity",
      deceptions: "Deception",
      exposure: "Exposure",
    }[key];
  }

  applyEffects(effects = {}, text = null, tone = "neutral") {
    const changes = [];
    const numericKeys = [
      ["reputation", "reputation"],
      ["suspicion", "suspicion"],
      ["stress", "stress"],
      ["productivity", "productivity"],
      ["deceptions", "successfulDeceptions"],
      ["exposure", "exposureEvents"],
    ];

    for (const [effectKey, property] of numericKeys) {
      if (effects[effectKey] === undefined) continue;
      const before = this[property];
      if (effectKey === "deceptions" || effectKey === "exposure") {
        this[property] = Math.max(0, before + effects[effectKey]);
      } else {
        this[property] = clamp(before + effects[effectKey]);
      }
      const value = this[property] - before;
      if (value !== 0) {
        changes.push({ key: effectKey, label: this._changeLabel(effectKey), value });
      }
    }

    if (effects.flags) this.flags = { ...this.flags, ...effects.flags };
    if (effects.trust) {
      for (const [name, amount] of Object.entries(effects.trust)) {
        this.trust[name] = (this.trust[name] ?? 0) + amount;
      }
    }

    this.lastChanges = changes;
    const result = { text, changes, tone, ending: null };
    this._checkThresholds();
    if (!this.ended) this._checkDirectives();
    if (this.ended) result.ending = this.ending;
    return result;
  }

  _checkThresholds() {
    if (!this.running || this.ended) return;
    if (this.suspicion >= 100) {
      this.finish("exposed");
    } else if (this.stress >= 100) {
      this.finish("burnout");
    } else if (this.reputation <= 0) {
      this.finish("exposed");
    }
    if (this.ended) return;
    if (this.stress >= SHIFT_GOAL.stress && !this.flags.stress75) {
      this.flags.stress75 = true;
      this.notice("danger", "Running on fumes", "Stress is high. Take a break before your hands stop cooperating.", "bad");
    }
    if (this.stress >= 90 && !this.flags.stress90) {
      this.flags.stress90 = true;
      this.notice("danger", "About to snap", "One more hit could end the shift.", "bad");
    }
    if (this.suspicion >= 85 && !this.flags.sus85) {
      this.flags.sus85 = true;
      this.notice(
        "danger",
        "People are asking questions",
        "Suspicion is critical. One more slip could expose you.",
        "bad",
      );
    }
  }

  attemptDeception({ label, baseChance, success, failure, successText, failureText }) {
    const activeLies = this.getActiveLies().length;
    let coverBonus = 0;
    if (this.coverStories > 0) {
      this.coverStories -= 1;
      coverBonus = 0.12;
    }
    const chance = clamp(
      baseChance + (this.reputation - 50) / 250 - Math.max(0, activeLies - 1) * 0.06 + coverBonus,
      0.22,
      0.92,
    );
    const won = this.rng() < chance;
    const effects = { ...(won ? success : failure) };
    if (won) effects.deceptions = (effects.deceptions ?? 0) + 1;
    else effects.exposure = Math.max(1, effects.exposure ?? 0);
    effects.stress = (effects.stress ?? 0) + (won ? 3 : 9);
    const resultText = won ? successText : failureText;
    const result = this.applyEffects(
      effects,
      coverBonus > 0 && !this.ended ? `${resultText} NORTHSTAR AI's cover story bought you the benefit of the doubt.` : resultText,
      won ? "good" : "bad",
    );
    result.won = won;
    result.chance = chance;
    result.label = label;
    result.coverUsed = coverBonus > 0;
    return result;
  }

  chooseIntroMichael(choiceId) {
    if (this.introStage !== "michael") return null;
    this.introChoice = choiceId;
    let result;
    if (choiceId === "lie") {
      this.flags.pythonLied = true;
      this._addLie("python", "Python fluency", "intro");
      result = this.applyEffects(
        { reputation: 8, suspicion: 6, stress: 5 },
        "Michael grins. \"Perfect.\" You have no idea what Python is.",
        "good",
      );
    } else if (choiceId === "dabble") {
      this.flags.pythonLied = true;
      this._addLie("python", "Python 'dabbling'", "intro");
      result = this.applyEffects(
        { reputation: 2, suspicion: 2, stress: 2 },
        "Michael hears \"available.\" You hear alarm bells.",
        "neutral",
      );
    } else {
      result = this.applyEffects(
        { reputation: -4, suspicion: -1, stress: -2 },
        "Michael frowns. \"Right. We'll find you something.\"",
        "neutral",
      );
    }
    result.speaker = "michael";
    result.introStage = "alex";
    this.introStage = "alex";
    const reply = { lie: "\"Absolutely.\"", dabble: "\"A little.\"", honest: "\"No. Excel.\"" }[choiceId] ?? choiceId;
    this.recordChat("michael", "you", reply);
    this.recordChat("michael", "them", result.text);
    return result;
  }

  chooseIntroAlex(choiceId) {
    if (this.introStage !== "alex") return null;
    this.alexIntroChoice = choiceId;
    const lying = this.hasActiveLie("python");
    let result;

    if (choiceId === "send_it") {
      if (lying) {
        this.flags.alexAsked = true;
        result = this.applyEffects(
          { suspicion: 6, reputation: 1, stress: 4 },
          "Alex sends a 400-line script. You send a thumbs-up and a prayer.",
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { stress: -1, reputation: 2, trust: { alex: 1 } },
          "You admit you're no wizard. Alex sends a simpler file.",
          "good",
        );
      }
    } else if (choiceId === "stall") {
      if (lying) {
        this.flags.alexStalled = true;
        result = this.attemptDeception({
          label: "Stalling Alex",
          baseChance: 0.7,
          success: { suspicion: 3 },
          failure: { suspicion: 13, reputation: -5, exposure: 1 },
          successText:
            "Alex rolls back to IT. You bought time, not knowledge.",
          failureText:
            "Alex asks one follow-up. You say \"pipeline.\" He notices.",
        });
      } else {
        result = this.applyEffects(
          { stress: -2, trust: { alex: 1 } },
          "Alex nods. You actually plan to look at it.",
          "good",
        );
      }
    } else {
      if (lying) {
        this._resolveLie("python", "confessed");
        this.flags.alexConfessed = true;
        result = this.applyEffects(
          { reputation: -6, suspicion: -8, stress: -12, trust: { alex: 1 } },
          "\"I oversold the Python thing.\" Alex exhales. \"Thank God.\"",
          "good",
        );
      } else {
        result = this.applyEffects(
          { reputation: 2, suspicion: -2, stress: -2, trust: { alex: 1 } },
          "You give Alex a straight answer. He relaxes.",
          "good",
        );
      }
    }
    result.speaker = "alex";
    result.introStage = "assignment";
    this.introStage = "assignment";
    const reply = { send_it: "\"Send it.\"", stall: "\"In ten minutes.\"", confess: "\"I'm still learning.\"" }[choiceId] ?? choiceId;
    this.recordChat("alex", "you", reply);
    this.recordChat("alex", "them", result.text);
    return result;
  }

  chooseIntroAssignment(choiceId) {
    if (this.introStage !== "assignment") return null;
    this.assignmentChoice = choiceId;
    this.automationAssigned = true;
    this.introComplete = true;
    this.introStage = "done";
    this.clock = SHIFT_START;
    let result;
    if (choiceId === "accept") {
      result = this.applyEffects(
        { reputation: 6, suspicion: 4, stress: 7 },
        "\"Consider it automated.\" Your brain files a formal objection.",
        "good",
      );
    } else if (choiceId === "caveat") {
      result = this.applyEffects(
        { reputation: 1, suspicion: 2, stress: 3 },
        "\"I'll need access and a small miracle.\" Michael writes it down.",
        "neutral",
      );
    } else {
      result = this.applyEffects(
        { reputation: -7, suspicion: 6, stress: 9 },
        "Michael's face closes. \"No. You've got it.\"",
        "bad",
      );
    }
    result.speaker = "michael";
    result.clockStarted = true;
    const reply = { accept: "\"Done.\"", caveat: "\"I'll need access.\"", refuse: "\"Give it to someone else.\"" }[choiceId] ?? choiceId;
    this.recordChat("michael", "you", reply);
    this.recordChat("michael", "them", result.text);
    this._touchActivity("Assignment received");
    return result;
  }

  getAutomationDifficulty(choiceId) {
    const base = {
      stackoverflow: 0.38,
      ask_alex: 0.28,
      copy_code: 0.52,
      no_code: 0.16,
    }[choiceId] ?? 0.4;
    let difficulty = base + (this.stress / 100) * 0.55;
    if (choiceId === "ask_alex") {
      if (this.flags.alexStalled) difficulty += 0.24;
      else if (this.trust.alex > 0) difficulty -= 0.08;
    }
    if (this.flags.managerIntel) difficulty -= 0.12;
    return clamp(difficulty, 0, 1);
  }

  abandonAutomation() {
    if (!this.automationAssigned || this.automationDone || this.automationFailed || this.ended) return null;
    return this.applyEffects({ stress: 3 }, "You step away from the script. The deadline stays.", "neutral");
  }

  resolveAutomation(choiceId, performance = 1) {
    if (!this.running || this.ended) {
      return { text: "The shift is over.", changes: [], tone: "neutral" };
    }
    if (!this.automationAssigned) {
      return { text: "Your workstation is still locked. Check in with Michael first.", changes: [], tone: "neutral" };
    }
    if (this.automationDone || this.automationFailed) {
      return { text: "The automation report is already settled.", changes: [], tone: "neutral" };
    }

    const hadLie = this.hasActiveLie("python");
    const quality = clamp(Number(performance) || 0, 0, 1);
    const tier = quality >= 0.99 ? "clear" : quality >= 0.45 ? "partial" : "failed";
    this.automationOption = choiceId;
    this._touchActivity("Automation attempt");
    let result;

    if (choiceId === "stackoverflow") {
      if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 36, reputation: 7, suspicion: 2, stress: -4, deceptions: hadLie ? 1 : 0 },
          "It runs. You exhale for the first time today.",
          "good",
        );
        if (hadLie) {
          this._resolveLie("python", "held");
          result.text += " The Python bluff holds.";
        }
        this._completeAutomation();
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 22, reputation: 1, suspicion: 7, stress: 8 },
          "The script runs with three warnings and one prayer.",
          "neutral",
        );
        this._completeAutomation();
      } else {
        result = this.applyEffects(
          { productivity: 4, reputation: -4, suspicion: 6, stress: 14 },
          "The script crashes. Stack Overflow has no answers.",
          "bad",
        );
      }
    } else if (choiceId === "ask_alex") {
      if (tier === "clear" && this.flags.alexStalled) {
        result = this.applyEffects(
          { productivity: 28, reputation: 2, suspicion: 6, stress: -2, trust: { alex: 1 } },
          "Alex helps, but makes you type. \"You said you knew this.\"",
          "neutral",
        );
      } else if (tier === "clear") {
        result = this.applyEffects(
          {
            productivity: 34,
            reputation: 6,
            suspicion: 1,
            stress: -5,
            trust: { alex: 1 },
            deceptions: hadLie ? 1 : 0,
          },
          "Alex rewrites half the script. You take the credit.",
          "good",
        );
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 20, reputation: -1, suspicion: 6, stress: 7, trust: { alex: 1 } },
          "Alex fixes half. The rest is comments and hope.",
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { productivity: 4, reputation: -2, suspicion: 7, stress: 13 },
          "Alex watches you miss the same bracket three times.",
          "bad",
        );
      }
      if (tier !== "failed") {
        if (tier === "clear" && hadLie) {
          this._resolveLie("python", "held");
          result.text += " The Python story survives.";
        }
        this._completeAutomation();
      }
    } else if (choiceId === "copy_code") {
      if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 46, reputation: 4, suspicion: 14, stress: 6, deceptions: hadLie ? 1 : 0 },
          "It runs. Nobody reads the warnings.",
          "good",
        );
        if (hadLie) {
          this._resolveLie("python", "held");
          result.text += " Your bluff survives.";
        }
        this._completeAutomation();
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 28, reputation: -2, suspicion: 18, stress: 12 },
          "It runs, emails Finance a test file, and prints \"lol.\" Michael sees.",
          "bad",
        );
        this._completeAutomation();
      } else {
        if (hadLie) this._resolveLie("python", "blown");
        result = this.applyEffects(
          { productivity: 4, reputation: -8, suspicion: 18, stress: 18, exposure: 1 },
          "It emails Finance a test file and prints \"lol.\" Michael sees.",
          "bad",
        );
        if (hadLie) result.text += " Your bluff joins the incident report.";
      }
    } else {
      if (tier === "clear" && hadLie) {
        this._resolveLie("python", "blown");
        result = this.applyEffects(
          { productivity: 24, reputation: -3, suspicion: 9, stress: -5 },
          "Macros work. Michael asks why the Python expert used a spreadsheet.",
          "neutral",
        );
        this._completeAutomation();
      } else if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 24, reputation: 4, suspicion: -3, stress: -5 },
          "Ugly macros. It works. Michael shrugs.",
          "good",
        );
        this._completeAutomation();
      } else if (tier === "partial") {
        if (hadLie) this._resolveLie("python", "blown");
        result = this.applyEffects(
          hadLie
            ? { productivity: 14, reputation: -4, suspicion: 10, stress: 5 }
            : { productivity: 14, reputation: -2, suspicion: 4, stress: 5 },
          hadLie
            ? "The macros work. Michael asks why a Python expert needed them."
            : "The macros mostly work. The formatting does not.",
          "neutral",
        );
        this._completeAutomation();
      } else {
        result = this.applyEffects(
          { productivity: 2, reputation: -4, suspicion: 6, stress: 12 },
          "The macro loops forever. Alt-F4 is not a strategy.",
          "bad",
        );
      }
    }

    result.speaker = "terminal";
    result.tier = tier;
    result.automationComplete = this.automationDone;
    if (!this.ended && tier === "failed") {
      this.notice("warning", "Patch failed", "Try again before 2:00 PM.", "warning");
    }
    return result;
  }

  _completeAutomation() {
    this.automationDone = true;
    this.automationFailed = false;
    if (!this.ended) {
      this.notice("success", "Report automated", "Deadline cleared.", "good");
    }
  }

  failAutomation() {
    if (this.automationDone || this.automationFailed) return null;
    this.automationFailed = true;
    const hadLie = this.hasActiveLie("python");
    if (hadLie) this._resolveLie("python", "blown");
    const result = this.applyEffects(
      { reputation: -15, suspicion: 22, stress: 18, exposure: 1 },
      "2:00 PM. Still no automation. Michael forwards the reminder: \"Well?\"",
      "bad",
    );
    result.speaker = "michael";
    if (hadLie) result.text += " Your Python lie is public.";
    this.recordChat("michael", "them", result.text);
    this.notice("danger", "Automation overdue", "The 2:00 PM deadline passed. Michael noticed.", "bad");
    return result;
  }

  takeBreak(kind) {
    if (this.breakCooldown > 0) {
      return {
        text: `Give it ${Math.ceil(this.breakCooldown)} more seconds before another break.`,
        changes: [],
        tone: "neutral",
      };
    }
    let result;
    if (kind === "coffee") {
      this.breakCooldown = 6;
      const relief = Math.max(8, Math.round(28 * (this.twist?.modifiers?.breakScale ?? 1)));
      result = this.applyEffects(
        { stress: -relief, suspicion: 3, reputation: 1 },
        "You drink something that tastes like ambition and burnt hazelnut. Your pulse resumes.",
        "good",
      );
    } else {
      this.breakCooldown = 5;
      const relief = Math.max(6, Math.round(18 * (this.twist?.modifiers?.breakScale ?? 1)));
      result = this.applyEffects(
        { stress: -relief, suspicion: 1 },
        "You refill your water bottle and stare at the wall for four luxurious seconds.",
        "good",
      );
    }
    this._touchActivity(kind === "coffee" ? "Coffee break" : "Water break");
    if (!this.ended) this.notice("info", "Break station", result.text, "info");
    return result;
  }

  getFreeTalkChoices(npcId) {
    const talk = FREE_TALK[npcId];
    if (!talk) return [];
    const used = this.flags.freeTalk?.[npcId] ?? [];
    return talk.choices.filter((choice) => !used.includes(choice.id));
  }

  canFreeTalk(npcId) {
    return this.introComplete && this.getFreeTalkChoices(npcId).length > 0;
  }

  freeTalk(npcId, choiceId = null) {
    if (!this.introComplete) {
      if (npcId === "michael") {
        return {
          text: "Michael taps his watch. \"Alex has a question for you first. Then we'll talk about the automation.\"",
          changes: [],
          tone: "neutral",
        };
      }
      if (npcId === "alex") {
        return {
          text: "Alex waves from IT. \"I'll catch you after Michael briefs you. You're the new Python person, right?\"",
          changes: [],
          tone: "neutral",
        };
      }
      return {
        text: "They're heads-down. Michael is waiting to brief you first.",
        changes: [],
        tone: "neutral",
      };
    }
    const talk = FREE_TALK[npcId];
    if (!talk) return null;
    const remaining = this.getFreeTalkChoices(npcId);
    if (!remaining.length) {
      return {
        text: `You've covered every topic with ${NPCS[npcId].name} today. Back to it.`,
        changes: [],
        tone: "neutral",
        alreadyTalked: true,
      };
    }
    const choice = remaining.find((item) => item.id === choiceId);
    if (!choice) return null;
    const result = choice.resolve(this);
    const used = this.flags.freeTalk?.[npcId] ?? [];
    this.flags.freeTalk = { ...(this.flags.freeTalk ?? {}), [npcId]: [...used, choice.id] };
    result.speaker = npcId;
    result.topicId = choice.id;
    this.recordChat(npcId, "you", choice.label);
    this.recordChat(npcId, "them", result.text);
    this._touchActivity(`Chat with ${NPCS[npcId].name}`);
    return result;
  }

  consumePendingEvent() {
    const eventId = this.pendingEventId;
    this.pendingEventId = null;
    return eventId;
  }

  resolveEvent(eventId, choiceId) {
    const event = EVENTS[eventId];
    const choice = event?.choices.find((item) => item.id === choiceId);
    if (!event || !choice) return null;
    const result = choice.resolve(this);
    result.speaker = event.speaker;
    result.eventId = eventId;
    result.choiceId = choiceId;
    this.eventHistory.push({ eventId, choiceId, won: result.won ?? null });
    this.recordChat(event.speaker, "you", choice.label);
    this.recordChat(event.speaker, "them", result.text);
    this._touchActivity(event.title);
    return result;
  }

  getNextEventPreview() {
    const eventId = this.pendingEventId ?? this.eventDeck[this.eventCursor] ?? null;
    const event = eventId ? EVENTS[eventId] : null;
    return event ? { id: event.id, title: event.title } : null;
  }

  useAi(actionId) {
    const action = AI_ACTIONS.find((item) => item.id === actionId);
    if (!action || !this.running || this.ended || !this.introComplete) return null;
    if (actionId === "status" && this.aiStatusSent) {
      return { text: "NORTHSTAR AI already sent Michael today's summary.", changes: [], tone: "neutral", speaker: "ai" };
    }
    if (this.aiCredits <= 0) {
      return {
        text: "NORTHSTAR AI is out of credits. Michael's desk might have a spare one.",
        changes: [],
        tone: "neutral",
        speaker: "ai",
      };
    }

    this.aiCredits -= 1;
    this.aiUses += 1;
    this._trackAiUse(actionId);
    this._touchActivity("Asked NORTHSTAR AI");
    let result;

    if (actionId === "alibi") {
      const subject = this.hasActiveLie("python")
        ? "the Python migration"
        : !this.automationDone
          ? "the 2:00 automation report"
          : "my unusually long trip to the water cooler";
      const templates = this.hasActiveLie("python")
        ? [
            `"I'm validating the Python rollout with a temporary macro bridge." It sounds expensive enough to be true.`,
            `"The migration is in controlled rollout." You do not mention who controls it.`,
            `"I'm testing edge cases." You have found several. None involve code.`,
          ]
        : !this.automationDone
          ? [
              `"The report is in final validation." You say it like validation is a place.`,
              `"I'm reconciling the weekly pipeline." You invent a pipeline and immediately respect it.`,
              `"The script is at 87%." The remaining 13% is a mood.`,
            ]
          : [
              `"I was reviewing cross-team alignment." Nobody asks which teams.`,
              `"I'm doing a silent walkthrough of the floor." It sounds like leadership.`,
              `"I was checking the break room for compliance." Bold.`,
            ];
      const reply = templates[Math.floor(this.rng() * templates.length)];
      const bonus = this.twist?.id === "ai_rollout" ? 1 : 0;
      result = this.applyEffects(
        { suspicion: -(4 + bonus), stress: -2, flags: { aiAlibi: true } },
        reply,
        "good",
      );
      this.recordChat("ai", "you", `Draft an alibi for ${subject}.`);
      this.recordChat("ai", "ai", reply);
    } else if (actionId === "scan") {
      const next = this.getNextEventPreview();
      const watcher = this.lastContext.managerSees
        ? "Michael is in sight."
        : this.lastContext.jessicaSees
          ? "Jessica is nearby."
          : "Nobody official is in sight.";
      const text = `${next ? `Next risk: ${next.title}.` : "No more scheduled complications."} Hot bit: ${this.getHotPropName()}. ${watcher}`;
      result = this.applyEffects({ stress: -2, suspicion: -1 }, text, "good");
      this.recordChat("ai", "you", "Scan the floor for risks.");
      this.recordChat("ai", "ai", text);
    } else if (actionId === "status") {
      const strong = this.automationDone || this.productivity >= 32;
      result = this.applyEffects(
        strong
          ? { reputation: 6, suspicion: -2, stress: -2, flags: { aiStatusSent: true } }
          : { reputation: -5, suspicion: 7, stress: 4, flags: { aiStatusSent: true } },
        strong
          ? "NORTHSTAR AI reports \"measurable outcomes.\" Michael sends a thumbs-up."
          : "NORTHSTAR AI reports \"aligning priorities.\" Michael asks what you actually delivered.",
        strong ? "good" : "bad",
      );
      this.aiStatusSent = true;
      this.recordChat("ai", "you", "Send Michael a status summary.");
      this.recordChat("ai", "ai", result.text);
      this.recordChat("michael", "them", result.text);
    } else if (actionId === "prep") {
      const next = this.getNextEventPreview();
      this.coverStories += 1;
      const cover = next
        ? `Cover story armed for "${next.title}": "I was validating the cross-team handoff."`
        : "Cover story armed for the next uncomfortable question: \"I was validating the cross-team handoff.\"";
      result = this.applyEffects(
        { stress: -2, suspicion: 1, flags: { aiCoverPrepared: true } },
        `${cover} Your next bluff gets +12% chance.`,
        "good",
      );
      this.recordChat("ai", "you", "Prep a cover story for my next interruption.");
      this.recordChat("ai", "ai", result.text);
    } else {
      const strong = this.automationDone || this.productivity >= 24;
      result = this.applyEffects(
        strong
          ? { reputation: 4, productivity: 4, suspicion: -1, stress: -1 }
          : { reputation: -1, productivity: 4, suspicion: 2, stress: 2 },
        strong
          ? "Subject: Weekly Momentum (Receipts Attached). NORTHSTAR AI writes four confident paragraphs. Michael replies 'nice.'"
          : "Subject: Strategic Alignment Update. NORTHSTAR AI uses the word 'momentum' nine times. Michael asks for an attachment.",
        strong ? "good" : "neutral",
      );
      this.recordChat("ai", "you", "Ghostwrite a status email to Michael.");
      this.recordChat("ai", "ai", result.text);
      this.recordChat("michael", "them", result.text);
    }

    result.speaker = "ai";
    result.aiAction = actionId;
    this.aiLogs.push({ actionId, clock: Math.round(this.clock) });
    return result;
  }

  _trackAiUse(source) {
    if (this.aiUses < 3 || this.flags.aiAuditQueued) return;
    const alreadyHandled = this.eventHistory.some((event) => event.eventId === "ai_audit");
    if (alreadyHandled) return;
    const alreadyScheduled = this.eventDeck.slice(this.eventCursor).includes("ai_audit");
    this.flags.aiAuditQueued = true;
    if (alreadyScheduled) return;
    if (this.eventCursor < this.eventDeck.length) {
      this.eventDeck[this.eventCursor] = "ai_audit";
    } else {
      this.pendingEventId = "ai_audit";
    }
    this.notice(
      "warning",
      "AI usage flagged",
      `NORTHSTAR AI logged prompt #${this.aiUses} (${source}). Jessica is reviewing the audit trail.`,
      "warning",
    );
  }

  _aiWatcherSummary() {
    if (this.lastContext.watchedAtBreak || this.lastContext.managerSees) return "Michael has eyes on you right now.";
    if (this.lastContext.hrAtBreak || this.lastContext.jessicaSees) return "Jessica is close enough to hear a bad excuse.";
    if (this.lastContext.loitering) return "You are standing still in Michael's sightline. Move or start a bit.";
    return "Nobody official is in sight. The coast is clear for a quick LARP or side job.";
  }

  askAi(rawPrompt) {
    if (!this.running || this.ended || !this.introComplete) return null;
    const prompt = String(rawPrompt ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
    if (prompt.length < 2) {
      return { ok: false, speaker: "ai", text: "Give NORTHSTAR AI at least a couple of words to work with.", changes: [], tone: "neutral" };
    }
    if (this.aiCredits <= 0) {
      return {
        ok: false,
        speaker: "ai",
        text: "No AI credits left. Search the office plant, raid Michael's cabinet, or ask Michael for access.",
        changes: [],
        tone: "neutral",
      };
    }

    this.aiCredits -= 1;
    this.aiUses += 1;
    this._trackAiUse("prompt");
    this._touchActivity("Prompted NORTHSTAR AI");
    this.recordChat("ai", "you", `“${prompt}”`);

    const lower = prompt.toLowerCase();
    const next = this.getNextEventPreview();
    const remainingTasks = SIDE_TASK_IDS.filter((taskId) => this.getSideTaskStatus(taskId) === "available");
    const doneTasks = SIDE_TASK_IDS.filter((taskId) => this.getSideTaskStatus(taskId) === "done");
    let reply;
    let effects = { stress: -1 };
    let tone = "neutral";

    if (/(watch|safe|who|michael|jessica|seen|risk)/.test(lower)) {
      reply = `${this._aiWatcherSummary()} ${next ? `Next logged complication: ${next.title}.` : "No scheduled complications remain."} Hot bit: ${this.getHotPropName()}.`;
      tone = "good";
    } else if (/(roast|joke|funny|insult|mock)/.test(lower)) {
      const roast = this.productivity < 20
        ? "You have generated more excuses than deliverables. Impressive ratio."
        : this.suspicion > 55
          ? "Your poker face has a tell, and the tell is that you keep saying 'totally.'"
          : "You are doing suspiciously well. Statistically, something embarrassing is due.";
      reply = `${roast} Confidence: 94%. Accuracy: flexible.`;
      effects = { stress: -2 };
      tone = "good";
    } else if (/(summary|summar|stats|how am i|status report|progress)/.test(lower)) {
      reply = `Productivity ${Math.round(this.productivity)}, Reputation ${Math.round(this.reputation)}, Suspicion ${Math.round(this.suspicion)}, Stress ${Math.round(this.stress)}. ${this.automationDone ? "Core report delivered." : this.automationFailed ? "Core report overdue." : "Core report still due by 2:00."} Side jobs done: ${doneTasks.length}/${SIDE_TASK_IDS.length}.`;
    } else if (/(excuse|alibi|lie|cover|late|water cooler|watercooler|blame)/.test(lower)) {
      const alibi = this.hasActiveLie("python")
        ? "I was validating the Python migration in a controlled environment. The environment is this cubicle."
        : !this.automationDone
          ? "The report is at 87% validation. The last 13% is stakeholder alignment."
          : "I was checking the floor for process friction. It is very friction-rich."
      reply = `${alibi} Deliver it slowly, then say "ownership" once and leave.`;
      effects = { suspicion: -2, stress: -1, flags: { aiAlibi: true } };
      tone = "good";
    } else if (/(spin|chart|metric|number|presentation|slide)/.test(lower)) {
      reply = "Try: 'We are not behind; we are stress-testing the timeline.' Pair it with a confident rectangle. Never show the y-axis.";
      effects = { stress: -2 };
      tone = "good";
    } else if (/(task|job|fiddle|cabinet|snoop|filing|projector)/.test(lower)) {
      reply = `${remainingTasks.length ? `Open jobs: ${remainingTasks.map((id) => TASKS[id].short).join(", ")}.` : "All floor jobs are settled."} ${this.sideTasks.caper === "available" ? "Michael's cabinet is the fun one. Do it when he is away from his office." : ""}`;
    } else if (/(email|update|manager|send|report)/.test(lower)) {
      reply = this.automationDone
        ? "Draft: 'Weekly report automation is live, monitored, and yielding measurable outcomes.' Attach one real screenshot and nobody will read the rest."
        : "Draft: 'The weekly pipeline is in final validation.' Use only if you can finish the script before 2:00; otherwise it becomes evidence.";
      effects = { stress: -1, suspicion: 1 };
    } else if (/(what should|plan|next|advice|help|fake)/.test(lower)) {
      const advice = [];
      if (!this.automationDone && !this.automationFailed) advice.push("Automate the report before 2:00");
      if (this.stress >= 60) advice.push("grab a break or inspect the plant");
      if (remainingTasks.length) advice.push(`try ${TASKS[remainingTasks[0]].short}`);
      advice.push(`pull a LARP at the ${this.getHotPropName()}`);
      reply = `Plan: ${advice.join(", then ")}. ${this._aiWatcherSummary()}`;
      tone = "good";
    } else {
      reply = `I can assess watchers, draft alibis, summarize your shift, roast your metrics, or list open jobs. ${next ? `Also: ${next.title} is next in the queue.` : ""}`;
    }

    const result = this.applyEffects(effects, reply, tone);
    result.speaker = "ai";
    result.aiAction = "prompt";
    result.aiConfidence = Math.round(72 + this.rng() * 24);
    result.prompt = prompt;
    this.recordChat("ai", "ai", reply);
    this.aiLogs.push({ actionId: "prompt", prompt, clock: Math.round(this.clock) });
    return result;
  }

  getSideTaskStatus(taskId) {
    return this.sideTasks[taskId] ?? "locked";
  }

  getSideTaskDifficulty(taskId) {
    const base = { projector: 0.22, filing: 0.32, snoop: 0.46, caper: 0.44, spin: 0.34 }[taskId] ?? 0.35;
    let difficulty = base + (this.stress / 100) * 0.52;
    if (taskId === "filing" && this.twist?.id === "audit_week") difficulty -= 0.08;
    if (taskId === "snoop") {
      if (this.lastContext.managerSees) difficulty += 0.2;
      difficulty += (this.twist?.modifiers?.snoopRisk ?? 1) - 1;
    }
    if (taskId === "caper") {
      if (this.lastContext.managerSees) difficulty += 0.22;
      difficulty += (this.twist?.modifiers?.caperRisk ?? 1) - 1;
    }
    return clamp(difficulty, 0, 1);
  }

  abandonSideTask(taskId) {
    const task = TASKS[taskId];
    if (!task?.side || this.getSideTaskStatus(taskId) !== "available" || this.ended) return null;
    return this.applyEffects({ stress: 2 }, "You back away from the side job. It stays on the list.", "neutral");
  }

  resolveSideTask(taskId, performance = 1) {
    const task = TASKS[taskId];
    if (!this.running || this.ended) return { text: "The shift is over.", changes: [], tone: "neutral" };
    if (!task?.side) return { text: "That is not a side job.", changes: [], tone: "neutral" };
    if (!this.introComplete) return { text: "Check in with Michael before wandering off.", changes: [], tone: "neutral" };
    if (this.getSideTaskStatus(taskId) !== "available") {
      return { text: "That side job is already settled.", changes: [], tone: "neutral" };
    }

    const quality = clamp(Number(performance) || 0, 0, 1);
    const tier = quality >= 0.99 ? "clear" : quality >= 0.45 ? "partial" : "failed";
    const caught = (taskId === "snoop" || taskId === "caper") && this.lastContext.managerSees;
    this.sideTasks[taskId] = tier === "failed" || caught ? "failed" : "done";
    this._touchActivity(task.name);
    let result;

    if (taskId === "projector") {
      const bonus = this.twist?.id === "demo_day" ? 5 : 0;
      if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 22, reputation: 5 + bonus, suspicion: -2, stress: 5 },
          "Cables click. The projector wakes up and immediately asks for a password.",
          "good",
        );
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 12, reputation: 1, suspicion: 2, stress: 8 },
          "The projector works, provided nobody touches the table.",
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { productivity: 3, suspicion: 5, stress: 9 },
          "The projector displays your browser history to the entire room.",
          "bad",
        );
      }
    } else if (taskId === "filing") {
      const bonus = this.twist?.id === "audit_week" ? 5 : 0;
      if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 15, suspicion: -(9 + bonus), reputation: 2, stress: 2 },
          "Every document lands in the right pile. One is just a lunch menu.",
          "good",
        );
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 8, suspicion: -(3 + bonus), stress: 5 },
          "Mostly sorted. The folder now has opinions.",
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { productivity: 2, suspicion: 7, reputation: -2, stress: 6 },
          "You file an NDA under \"Office Snacks.\" Jessica's eye twitches.",
          "bad",
        );
      }
    } else if (taskId === "caper") {
      const risk = this.twist?.modifiers?.caperRisk ?? 1;
      const extraCredits = this.twist?.modifiers?.caperAiCredits ?? 0;
      const next = this.getNextEventPreview();
      const intelText = next ? ` Next risk: ${next.title}.` : " His calendar is suspiciously empty after 4:00.";
      const prank = OFFICE_PRANKS[Math.floor(this.rng() * OFFICE_PRANKS.length)];
      this.lastPrank = prank;
      if (caught) {
        result = this.applyEffects(
          { suspicion: Math.round(24 * risk), reputation: -9, stress: 10, exposure: 1 },
          `Michael returns for his charger as you ${prank}. \"That cabinet is alphabetized for a reason.\"`,
          "bad",
        );
      } else if (tier === "clear") {
        this.flags.managerIntel = true;
        this.flags.fiddledCabinet = true;
        this.aiCredits += 1 + extraCredits;
        result = this.applyEffects(
          { productivity: 5, reputation: 3, suspicion: -4, stress: -3 },
          `You ${prank}. A spare AI credit and a printout of his real deadlines fall out of the folder.${intelText}`,
          "good",
        );
      } else if (tier === "partial") {
        this.flags.fiddledCabinet = true;
        this.aiCredits += 1;
        result = this.applyEffects(
          { stress: 4, suspicion: 5 },
          `You only manage to ${prank}. One AI credit slips loose before the drawer jams.${intelText}`,
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { suspicion: Math.round(10 * risk), reputation: -3, stress: 8 },
          "The drawer lock snaps shut. You retreat with a paper cut and a new respect for filing.",
          "bad",
        );
      }
    } else if (taskId === "spin") {
      if (tier === "clear") {
        result = this.applyEffects(
          { productivity: 8, reputation: 5, suspicion: -3, stress: -3, flags: { spunMetrics: true } },
          "Four terrible numbers become four 'accelerating opportunities.' The flip chart has never looked so employed.",
          "good",
        );
      } else if (tier === "partial") {
        result = this.applyEffects(
          { productivity: 4, reputation: 1, suspicion: 2, stress: 3 },
          "Most of the metrics survive contact with management. One graph is now labeled 'upward-ish.'",
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { reputation: -3, suspicion: 6, stress: 6 },
          "You call a 38% drop 'engagement room.' Michael asks who let you near a marker.",
          "bad",
        );
      }
    } else {
      const risk = this.twist?.modifiers?.snoopRisk ?? 1;
      const next = this.getNextEventPreview();
      const intelText = next ? ` Next risk: ${next.title}.` : " His calendar is suspiciously empty after 4:00.";
      if (caught) {
        result = this.applyEffects(
          { suspicion: Math.round(20 * risk), reputation: -8, stress: 8, exposure: 1 },
          "Michael opens the door as your hand leaves his mouse. \"Care to explain?\"",
          "bad",
        );
      } else if (tier === "clear") {
        this.flags.managerIntel = true;
        this.aiCredits += 1;
        result = this.applyEffects(
          { productivity: 6, reputation: 1, suspicion: 3, stress: 3 },
          `You copy his calendar and steal one AI credit.${intelText}`,
          "good",
        );
      } else if (tier === "partial") {
        this.flags.managerIntel = true;
        result = this.applyEffects(
          { suspicion: 8, stress: 7 },
          `You only catch half the calendar.${intelText}`,
          "neutral",
        );
      } else {
        result = this.applyEffects(
          { suspicion: Math.round(9 * risk), reputation: -3, stress: 10 },
          "The drawer squeaks. You retreat with no intel and too much pulse.",
          "bad",
        );
      }
    }

    result.tier = tier;
    result.taskId = taskId;
    result.speaker = caught ? "michael" : "narrator";
    if (!this.ended) {
      this.notice(
        tier === "failed" || caught ? "warning" : "success",
        `${task.short} ${tier === "failed" || caught ? "failed" : "complete"}`,
        task.description,
        tier === "failed" || caught ? "warning" : "good",
      );
    }
    return result;
  }

  searchPlantStash() {
    if (!this.running || this.ended) return null;
    if (!this.introComplete) {
      return { text: "Not now. Michael is waiting for your check-in.", changes: [], tone: "neutral" };
    }
    if (this.flags.plantStashUsed) {
      return {
        text: "The plant has given all it has. You pat a leaf and promise to bring snacks tomorrow.",
        changes: [],
        tone: "neutral",
        speaker: "narrator",
      };
    }
    this.flags.plantStashUsed = true;
    this.aiCredits += 1;
    const result = this.applyEffects(
      { stress: -10, suspicion: -1 },
      "Under the pot: a granola bar, a spare charging cable, and one emergency NORTHSTAR AI credit. The fern asks for a raise.",
      "good",
    );
    result.speaker = "narrator";
    this._touchActivity("Searched the office plant");
    return result;
  }

  workRumor() {
    if (!this.running || this.ended) return null;
    if (!this.introComplete) {
      return { text: "Not now. Michael is waiting for your check-in.", changes: [], tone: "neutral" };
    }
    if (this.rumorCooldown > 0) {
      return {
        text: `The rumour mill needs ${Math.ceil(this.rumorCooldown)}s to invent a new rumour.`,
        changes: [],
        tone: "neutral",
        speaker: "narrator",
      };
    }
    this.rumorCooldown = 5;
    const watched = this.lastContext.managerSees || this.lastContext.jessicaSees;
    const next = this.getNextEventPreview();
    const intel = next ? `Next risk: ${next.title}.` : "No scheduled risks left. The gossip is about you now.";
    const text = watched
      ? `You and a passing manager dissect the ${this.getHotPropName()} like it is a quarterly priority. ${intel}`
      : `Two interns whisper that the ${this.getHotPropName()} is today's hot bit. You trade one rumour you invented in the elevator. ${intel}`;
    const result = this.applyEffects(
      watched
        ? { reputation: 2, suspicion: -2, stress: -2, flags: { rumorIntel: true } }
        : { stress: -5, suspicion: 1, flags: { rumorIntel: true } },
      text,
      watched ? "good" : "neutral",
    );
    result.speaker = watched ? (this.lastContext.managerSees ? "michael" : "jessica") : "narrator";
    this._touchActivity("Worked the rumour mill");
    return result;
  }

  performLarp(propId, approachId = null) {
    const meta = PROP_META[propId];
    if (!meta || !this.running || this.ended) return null;
    if (!this.introComplete) {
      return { text: "Not now. Michael is waiting for your check-in.", changes: [], tone: "neutral" };
    }
    if (this.larpCooldown > 0) {
      return {
        text: "Give the bit a second to breathe before you do it again.",
        changes: [],
        tone: "neutral",
      };
    }

    const previousUses = this.larpUses[propId] ?? 0;
    const managerSees = this.lastContext.managerSees;
    const jessicaSees = this.lastContext.jessicaSees;
    const watched = managerSees || jessicaSees;
    const hot = propId === this.hotProp;
    const scene = meta.larpScene;
    const approach = scene?.choices.find((choice) => choice.id === approachId) ?? scene?.choices?.[0] ?? null;
    const flavor = approach?.flavor ?? meta.larp;
    const bold = ["BOLD", "RISKY"].includes(approach?.tag);
    const cautious = approach?.tag === "SAFE";
    const streak = this.lastLarpProp === propId ? 1 : Math.min(5, this.larpStreak + 1);
    const larpBonus = this.twist?.modifiers?.larpBonus ?? 0;
    const hotBonus = hot ? 1 + (this.twist?.modifiers?.hotspotBonus ?? 0) : 0;
    const stressBonus = this.twist?.modifiers?.larpStressBonus ?? 0;
    const chain = Math.min(3, Math.max(0, streak - 1));
    let result;
    let tone;

    if (previousUses >= 2) {
      result = this.applyEffects(
        { reputation: -2, suspicion: bold ? 8 : 6, stress: 2 },
        `You ${flavor} again. Michael mouths "again?"`,
        "bad",
      );
      tone = "bad";
    } else if (previousUses === 1) {
      result = this.applyEffects(
        watched ? { suspicion: bold ? 5 : 3, stress: 1 } : { stress: -1, suspicion: bold ? 3 : 1 },
        `You try the ${meta.name} bit again. It is starting to look rehearsed.`,
        "neutral",
      );
      tone = "neutral";
    } else if (watched) {
      const watchers = [managerSees ? "Michael" : null, jessicaSees ? "Jessica" : null].filter(Boolean).join(" and ");
      result = this.applyEffects(
        {
          reputation: Math.max(1, 3 + larpBonus + hotBonus + chain + (bold ? 2 : 0) - (cautious ? 1 : 0)),
          suspicion: -(3 + larpBonus + hotBonus + chain) + (bold ? 2 : 0),
          stress: (hot ? -1 : 1) + (cautious ? -2 : 0),
          flags: hot ? { hotBitWatched: true } : undefined,
        },
        `${watchers} ${watchers.includes(" and ") ? "watch" : "watches"} you ${flavor}. It reads as work.`,
        "good",
      );
      tone = "good";
    } else {
      result = this.applyEffects(
        {
          stress: -(hot ? 5 + (this.twist?.modifiers?.hotspotBonus ?? 0) : 3) - stressBonus - (cautious ? 2 : 0),
          suspicion: bold ? 2 : 0,
        },
        `Nobody official is watching. You ${flavor} anyway. The absurdity helps.`,
        "good",
      );
      tone = "good";
    }

    this.larpUses[propId] = previousUses + 1;
    this.lastLarpProp = propId;
    this.larpStreak = streak;
    this.bestLarpStreak = Math.max(this.bestLarpStreak, streak);
    this.larpCooldown = 1.8;
    this._touchActivity(`LARP: ${meta.name}`);
    result.tone = tone;
    result.speaker = managerSees ? "michael" : jessicaSees ? "jessica" : "narrator";
    result.larp = { propId, approachId: approach?.id ?? null, hot, watched, streak, uses: previousUses + 1 };

    if (watched) {
      const observation = previousUses === 0
        ? `Saw you ${flavor}. Keep that energy.`
        : `That's the second time you've ${flavor}. Find another bit.`;
      if (managerSees) this.recordChat("michael", "them", observation);
      if (jessicaSees) this.recordChat("jessica", "them", previousUses === 0 ? "Noted: visibly engaged." : "Repeated busywork pattern noted.");
    }
    return result;
  }

  tick(deltaSeconds, context = {}) {
    if (!this.running || this.ended || this.clockPaused) return;
    const step = clamp(Number(deltaSeconds) || 0, 0, 0.1);
    this.realTime += step;

    const atWorkstation = Boolean(context.atWorkstation);
    const inBreakZone = Boolean(context.inBreakZone);
    const managerSees = Boolean(context.managerSees);
    const jessicaSees = Boolean(context.jessicaSees);
    const isMoving = Boolean(context.isMoving);
    const busy = Boolean(context.busy);
    const watchedAtBreak = inBreakZone && managerSees;
    const hrAtBreak = inBreakZone && jessicaSees;
    const loitering = !atWorkstation && !inBreakZone && !isMoving && managerSees;
    const modifiers = this.twist?.modifiers ?? {};
    const suspicionGain = modifiers.suspicionGain ?? 1;
    const idleScale = modifiers.idleScale ?? 1;

    this.lastContext = {
      managerSees,
      jessicaSees,
      atWorkstation,
      inBreakZone,
      isMoving,
      watchedAtBreak,
      hrAtBreak,
      loitering,
      threat: watchedAtBreak || loitering ? "manager" : hrAtBreak ? "hr" : managerSees ? "near" : "clear",
    };

    if (this.breakCooldown > 0) this.breakCooldown = Math.max(0, this.breakCooldown - step);
    if (this.larpCooldown > 0) this.larpCooldown = Math.max(0, this.larpCooldown - step);
    if (this.rumorCooldown > 0) this.rumorCooldown = Math.max(0, this.rumorCooldown - step);

    if (this.introComplete) {
      this.clock = Math.min(SHIFT_END, this.clock + (step * SHIFT_MINUTES) / SHIFT_SECONDS);
      if (busy) this.idleSeconds = 0;
      else this.idleSeconds += step;
      this.stress = clamp(this.stress + 0.035 * step);
      const activeLies = this.getActiveLies().length;
      if (activeLies > 0) this.stress = clamp(this.stress + activeLies * 0.03 * step);
      if (this.automationAssigned && !this.automationDone && !this.automationFailed) {
        const deadlinePressure = this.clock >= AUTOMATION_DUE - 30 ? 0.09 : 0.03;
        this.stress = clamp(this.stress + deadlinePressure * step);
      }
      if (this.idleSeconds >= 4) {
        this.stress = clamp(this.stress + 0.9 * idleScale * step);
        if (this.idleSeconds >= 8) {
          const visible = managerSees || jessicaSees;
          this.suspicion = clamp(this.suspicion + (visible ? 1.45 : 0.65) * idleScale * suspicionGain * step);
          this.larpStreak = 0;
        }
      }

      if (watchedAtBreak) {
        this.suspicion = clamp(this.suspicion + 2.4 * suspicionGain * step);
        this.stress = clamp(this.stress + 0.5 * step);
      } else if (hrAtBreak) {
        this.suspicion = clamp(this.suspicion + 1.2 * suspicionGain * step);
        this.stress = clamp(this.stress + 0.22 * step);
      } else if (loitering) {
        this.suspicion = clamp(this.suspicion + 0.8 * suspicionGain * step);
        this.stress = clamp(this.stress + 0.3 * step);
      } else if (managerSees && !atWorkstation) {
        this.stress = clamp(this.stress + 0.1 * step);
      }

      if (this.idleSeconds >= 4 && !this.flags.idleWarn4) {
        this.flags.idleWarn4 = true;
        this.notice("warning", "People are noticing", "You've gone quiet. LARP, chat, prompt the AI, or start a side job.", "warning");
      }
      if (this.idleSeconds >= 8 && !this.flags.idleWarn8) {
        this.flags.idleWarn8 = true;
        this.notice("danger", "Idling flagged", "Standing still now burns Stress and Suspicion. Your LARP chain is broken.", "bad");
      }
    }

    if (this.ended) return;

    if (this.introComplete && this.automationAssigned && !this.automationDone && !this.automationFailed) {
      if (this.clock >= AUTOMATION_DUE - 30 && !this.flags.due30) {
        this.flags.due30 = true;
        this.notice("warning", "Deadline approaching", "The automation report is due at 2:00 PM.", "warning");
      }
      if (this.clock >= AUTOMATION_DUE) {
        const overdue = this.failAutomation();
        if (overdue) this.lastAutomationResult = overdue;
        if (this.ended) return;
      }
    }

    if (this.introComplete && this.clock >= SHIFT_END - 20 && !this.flags.endReminder) {
      this.flags.endReminder = true;
      this.notice("info", "Almost quitting time", "20 minutes left. Hold it together.", "info");
    }

    if (this.introComplete && !this.pendingEventId && this.eventCursor < this.eventDeck.length) {
      const progress = (this.clock - SHIFT_START) / SHIFT_MINUTES;
      if (progress >= this.eventThresholds[this.eventCursor]) {
        this.pendingEventId = this.eventDeck[this.eventCursor];
        this.eventCursor += 1;
      }
    }

    if (this.stress >= 100) {
      this.finish("burnout");
    } else if (this.suspicion >= 100) {
      this.finish("exposed");
    } else if (this.reputation <= 0) {
      this.finish("exposed");
    } else if (this.clock >= SHIFT_END) {
      this.finish("finish");
    } else {
      this._checkThresholds();
      if (!this.ended) this._checkDirectives();
    }
  }

  _selectEnding(reason) {
    if (reason === "exposed" || this.suspicion >= 100) return "exposed";
    if (reason === "burnout" || this.stress >= 100) return "burnout";
    if (this.suspicion >= 80) return "exposed";
    if (
      this.productivity >= 70 &&
      this.reputation >= 72 &&
      this.suspicion < 48 &&
      this.stress < 50 &&
      this.successfulDeceptions <= 2
    ) {
      return "employee_of_the_month";
    }
    if (
      this.productivity >= 52 &&
      this.suspicion < 55 &&
      this.stress < 65 &&
      this.successfulDeceptions <= 1
    ) {
      return "quiet_achiever";
    }
    if (this.reputation >= 66 && (this.successfulDeceptions >= 1 || this.productivity < 58)) {
      return "corporate_actor";
    }
    if (this.successfulDeceptions >= 2 || this.exposureEvents >= 1 || this.suspicion >= 65) {
      return "professional_fraud";
    }
    if (this.productivity >= 38) return "quiet_achiever";
    return this.reputation >= 58 ? "corporate_actor" : "professional_fraud";
  }

  finish(reason = "finish") {
    if (this.ended) return this.ending;
    const endingId = this._selectEnding(reason);
    const ending = ENDINGS[endingId];
    const productivityPoints = Math.round(this.productivity * 3.5);
    const reputationPoints = Math.round(this.reputation * 2.5);
    const deceptionPoints = Math.min(150, this.successfulDeceptions * 50);
    const directives = this.getDirectives();
    const directivesCompleted = directives.filter((directive) => directive.done).length;
    const directivesTotal = directives.length;
    const directivePoints = Math.min(150, directivesCompleted * 75);
    const composure = Math.max(0, 100 - Math.round(this.stress));
    const composurePoints = composure;

    let exposureAmount = this.exposureEvents * 60;
    if (this.suspicion >= 85) exposureAmount += 140;
    else if (this.suspicion >= 65) exposureAmount += 70;
    else if (this.suspicion >= 45) exposureAmount += 25;
    if (endingId === "exposed") exposureAmount = Math.max(exposureAmount, 300);
    exposureAmount = Math.min(300, exposureAmount);
    const exposurePoints = -exposureAmount;

    const rawTotal =
      productivityPoints +
      reputationPoints +
      deceptionPoints +
      directivePoints +
      composurePoints +
      exposurePoints;
    const total = Math.max(0, rawTotal);
    const goalMet =
      this.introComplete &&
      this.automationDone &&
      this.suspicion < SHIFT_GOAL.suspicion &&
      this.stress < SHIFT_GOAL.stress;
    let grade = "D";
    if (["exposed", "burnout"].includes(endingId)) grade = "F";
    else if (total >= 880 && goalMet && directivesCompleted === directivesTotal) grade = "S";
    else if (total >= 720 && goalMet) grade = "A";
    else if (total >= 560) grade = "B";
    else if (total >= 400) grade = "C";

    this.ended = true;
    this.ending = {
      id: endingId,
      title: ending.title,
      subtitle: ending.subtitle,
      description: ending.description,
      accent: ending.accent,
      stamp: ending.stamp,
      grade,
      reason,
      goalMet,
      total,
      finalMinute: Math.min(this.clock, SHIFT_END),
      completedAt: new Date().toISOString(),
      breakdown: {
        productivity: { label: "Productivity", detail: `${Math.round(this.productivity)} / 100 × 3.5`, points: productivityPoints },
        reputation: { label: "Reputation", detail: `${Math.round(this.reputation)} / 100 × 2.5`, points: reputationPoints },
        deception: {
          label: "Successful deception",
          detail: `${this.successfulDeceptions} success${this.successfulDeceptions === 1 ? "" : "es"} × 50 · cap 150`,
          points: deceptionPoints,
        },
        directives: {
          label: "Shift directives",
          detail: `${directivesCompleted} / ${directivesTotal} complete × 75`,
          points: directivePoints,
        },
        composure: {
          label: "Remaining composure",
          detail: `${composure} composure · ${Math.round(this.stress)} stress`,
          points: composurePoints,
        },
        exposure: {
          label: "Exposure penalties",
          detail: `${this.exposureEvents} caught${this.exposureEvents === 1 ? "" : "s"} · suspicion ${Math.round(this.suspicion)}`,
          points: exposurePoints,
        },
      },
      stats: {
        productivity: Math.round(this.productivity),
        reputation: Math.round(this.reputation),
        suspicion: Math.round(this.suspicion),
        stress: Math.round(this.stress),
        composure,
        successfulDeceptions: this.successfulDeceptions,
        exposureEvents: this.exposureEvents,
        activityCount: this.activityCount,
        idleSeconds: Math.round(this.idleSeconds),
        sideTasks: { ...this.sideTasks },
        sideTasksCompleted: SIDE_TASK_IDS.filter((id) => this.sideTasks[id] === "done").length,
        larpBits: Object.values(this.larpUses).reduce((total, uses) => total + uses, 0),
        larpStreak: this.bestLarpStreak,
        directivesCompleted,
        directivesTotal,
        directives: directives.map((directive) => ({ id: directive.id, title: directive.title, done: directive.done })),
        aiUses: this.aiUses,
        aiCredits: this.aiCredits,
        chatMessages: Object.values(this.chatHistory).reduce((total, messages) => total + messages.length, 0),
        cabinetFiddled: Boolean(this.flags.fiddledCabinet),
        lastPrank: this.lastPrank,
        mode: this.mode,
        dailyKey: this.dailyKey,
        twist: { id: this.twist.id, title: this.twist.title },
        hotProp: this.hotProp,
        lies: this.lies.map((lie) => ({ ...lie })),
      },
    };
    this.pendingEventId = null;
    return this.ending;
  }

  getObjective() {
    if (!this.running) {
      return {
        title: "Automate the report",
        hint: "Clear the core deliverable, work props, and survive to 5:00.",
        tag: "SHIFT GOAL",
      };
    }
    if (!this.introComplete) {
      if (this.introStage === "michael") {
        return { title: "Talk to Michael", hint: "Walk up and press E.", tag: "STEP 1 / 3" };
      }
      if (this.introStage === "alex") {
        return { title: "Answer Alex", hint: "He's heading to your desk.", tag: "STEP 2 / 3" };
      }
      return { title: "Get your assignment", hint: "Michael has a 2:00 PM deadline.", tag: "STEP 3 / 3" };
    }
    if (this.idleSeconds >= 4) {
      return {
        title: "Look busy",
        hint: "LARP, chat, prompt the AI, or start a side job. Idling now burns Stress fast.",
        tag: "IDLE PRESSURE",
        urgent: this.idleSeconds >= 8,
      };
    }
    const goal = this.getGoalProgress();
    if (goal.complete) {
      const directives = this.getDirectiveCounts();
      return {
        title: "Work the room until 5:00",
        hint: `Report secured. Close directives (${directives.completed}/${directives.total}), raid the manager office, or chase a higher grade.`,
        tag: "GOALS MET",
      };
    }
    if (this.automationDone && !goal.stressMet) {
      return {
        title: "Cool down before 5:00",
        hint: "Visit the break station. Watch for Michael.",
        tag: "DAMAGE CONTROL",
        urgent: true,
      };
    }
    if (this.automationDone && !goal.suspicionMet) {
      return {
        title: "Lay low until 5:00",
        hint: `Suspicion is ${goal.suspicion}. Avoid Michael and Jessica.`,
        tag: "DAMAGE CONTROL",
        urgent: true,
      };
    }
    if (this.automationAssigned && !this.automationDone && !this.automationFailed) {
      return {
        title: "Automate the report",
        hint: "Go to your desk and patch the script before 2:00.",
        tag: "CORE DELIVERABLE",
        urgent: this.clock >= AUTOMATION_DUE - 60,
      };
    }
    if (this.automationFailed) {
      return {
        title: "Survive until 5:00",
        hint: "Deadline missed. Keep Stress and Suspicion under control.",
        tag: "DAMAGE CONTROL",
        urgent: true,
      };
    }
    return {
      title: "Automate the report",
      hint: "Use props for side jobs and LARP cover, and prompt NORTHSTAR AI before the clock runs out.",
      tag: "SHIFT GOAL",
      urgent: this.suspicion >= 65 || this.stress >= SHIFT_GOAL.stress,
    };
  }

  getGoalProgress() {
    const suspicion = Math.round(this.suspicion);
    const stress = Math.round(this.stress);
    const automationState = this.getAutomationStatus().state;
    const automationMet = this.automationDone;
    const suspicionMet = this.suspicion < SHIFT_GOAL.suspicion;
    const stressMet = this.stress < SHIFT_GOAL.stress;
    return {
      automationMet,
      automationState,
      suspicionLimit: SHIFT_GOAL.suspicion,
      suspicion,
      suspicionMet,
      stressLimit: SHIFT_GOAL.stress,
      stress,
      stressProgress: clamp(this.stress, 0, 100),
      stressMet,
      sideTasksDone: SIDE_TASK_IDS.filter((id) => this.sideTasks[id] === "done").length,
      sideTasksTotal: SIDE_TASK_IDS.length,
      directives: this.getDirectiveCounts(),
      complete: this.introComplete && automationMet && suspicionMet && stressMet,
    };
  }

  getAutomationStatus() {
    if (!this.automationAssigned) return { state: "locked", label: "Not assigned yet" };
    if (this.automationDone) return { state: "done", label: "Delivered" };
    if (this.automationFailed) return { state: "failed", label: "Overdue" };
    return { state: "due", label: `Due ${formatShortTime(AUTOMATION_DUE)}` };
  }

  getEventsHandled() {
    return this.eventHistory.length;
  }
}

export { CHOICE_TAGS, TASK_ORDER, TASKS };
