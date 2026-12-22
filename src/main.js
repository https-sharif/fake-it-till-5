import Phaser from "phaser";
import "./style.css";
import { AudioManager } from "./game/AudioManager.js";
import { GameState } from "./game/GameState.js";
import { OfficeScene } from "./game/OfficeScene.js";
import { GameUI } from "./ui/GameUI.js";

const state = new GameState();
const audio = new AudioManager();
const ui = new GameUI({ state, audio });
ui.mount();

const scene = new OfficeScene({ state, ui });
const config = {
  type: Phaser.AUTO,
  parent: "game-canvas",
  width: 1152,
  height: 720,
  backgroundColor: "#080f20",
  pixelArt: true,
  roundPixels: true,
  banner: false,
  audio: { noAudio: true },
  render: { antialias: false, pixelArt: true, roundPixels: true },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1152,
    height: 720,
  },
  scene: [scene],
};

const game = new Phaser.Game(config);
window.__FAKE_IT_TILL_5__ = { game, state, ui, scene };
