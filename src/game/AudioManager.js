import { MUTED_KEY } from "./content.js";

export class AudioManager {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTED_KEY) === "true";
    } catch {
      this.muted = false;
    }
  }

  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.55;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === "suspended") this.context.resume();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    try {
      localStorage.setItem(MUTED_KEY, String(this.muted));
    } catch {
      // Storage can be unavailable in private browsing; sound still works.
    }
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.55;
  }

  toggleMuted() {
    this.setMuted(!this.muted);
    if (!this.muted) this.play("click");
    return this.muted;
  }

  tone(frequency, duration, { type = "sine", gain = 0.05, delay = 0, slideTo = null } = {}) {
    if (!this.context || !this.master || this.muted) return;
    const start = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(this.master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  play(name) {
    if (this.muted) return;
    this.unlock();
    switch (name) {
      case "click":
        this.tone(330, 0.06, { type: "square", gain: 0.025, slideTo: 440 });
        break;
      case "open":
        this.tone(300, 0.09, { type: "triangle", gain: 0.04, slideTo: 460 });
        break;
      case "choice":
        this.tone(520, 0.08, { type: "triangle", gain: 0.045, slideTo: 620 });
        break;
      case "success":
        [523, 659, 784].forEach((note, index) => this.tone(note, 0.16, { type: "triangle", gain: 0.05, delay: index * 0.08 }));
        break;
      case "task":
        [440, 554].forEach((note, index) => this.tone(note, 0.12, { type: "square", gain: 0.028, delay: index * 0.07 }));
        break;
      case "lie":
        this.tone(480, 0.2, { type: "sawtooth", gain: 0.035, slideTo: 250 });
        break;
      case "goodLie":
        [392, 523, 659, 523].forEach((note, index) => this.tone(note, 0.13, { type: "triangle", gain: 0.035, delay: index * 0.07 }));
        break;
      case "error":
        this.tone(180, 0.22, { type: "sawtooth", gain: 0.045, slideTo: 105 });
        this.tone(135, 0.24, { type: "square", gain: 0.025, delay: 0.1, slideTo: 80 });
        break;
      case "alert":
        this.tone(720, 0.1, { type: "square", gain: 0.035 });
        this.tone(720, 0.1, { type: "square", gain: 0.035, delay: 0.15 });
        break;
      case "break":
        this.tone(330, 0.16, { type: "sine", gain: 0.04, slideTo: 490 });
        this.tone(440, 0.18, { type: "sine", gain: 0.035, delay: 0.12, slideTo: 550 });
        break;
      case "heartbeat":
        this.tone(74, 0.11, { type: "sine", gain: 0.085 });
        this.tone(62, 0.13, { type: "sine", gain: 0.065, delay: 0.16 });
        break;
      case "start":
        [262, 392, 523, 784].forEach((note, index) => this.tone(note, 0.28, { type: "triangle", gain: 0.05, delay: index * 0.09 }));
        break;
      case "win":
        [392, 523, 659, 784, 1046].forEach((note, index) => this.tone(note, 0.32, { type: "triangle", gain: 0.055, delay: index * 0.11 }));
        break;
      case "lose":
        [392, 311, 247, 185].forEach((note, index) => this.tone(note, 0.34, { type: "sawtooth", gain: 0.035, delay: index * 0.15 }));
        break;
      default:
        this.tone(440, 0.07, { type: "sine", gain: 0.03 });
    }
  }
}
