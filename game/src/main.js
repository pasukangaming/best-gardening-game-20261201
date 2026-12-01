// Sunpatch Garden — main.js
// The entry point: builds the world, wires input and audio, runs the
// render loop, and applies the ?shot= screenshot presets. The game starts
// on the title screen; Enter or a click begins the first spring day.

import { VIEW_H, VIEW_W } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { createWorld, endDay, restartYear } from './world.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const hasShot = params.has('shot');

let world;
let screen;

if (hasShot) {
  const preset = applyShotPreset(params);
  world = preset.world;
  screen = preset.screen;
} else {
  world = createWorld(20261201);
  screen = 'title';
}

// Exposed for play-testing: the test script reads window.__garden.
// The getters follow the live variables, so a restart is visible too.
window.__garden = {
  get world() { return world; },
  get screen() { return screen; },
};

const input = createInput(canvas, () => world, audio, {
  get screen() { return screen; },
  startGame() {
    screen = 'play';
    audio.newDay();
  },
  endDay() {
    if (screen !== 'play') return;
    const report = endDay(world);
    if (report.seasonChanged) audio.seasonChange();
    else audio.newDay();
    if (world.yearDone) screen = 'end';
  },
  restart() {
    world = restartYear(world);
    screen = 'title';
  },
  togglePause() {
    if (screen === 'play') screen = 'paused';
    else if (screen === 'paused') screen = 'play';
  },
  onAction() {},
});

function frame(t) {
  render(ctx, world, screen, input, t);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
