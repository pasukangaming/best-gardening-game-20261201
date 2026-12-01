// Sunpatch Garden — input.js
// Mouse and keyboard input: clicking beds, tools, seeds and shop buttons,
// and the keyboard shortcuts for tools, ending the day and selling.
// Input only calls into world.js and audio.js; it never draws.

import { harvestPlot, plantSeed, plotAt, sellAllHarvest, buySeeds, waterPlot } from './world.js';
import { hitRects } from './render.js';

function inside(x, y, rect) {
  return rect && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

export function createInput(canvas, worldOf, audio, hooks) {
  const state = { mouse: { x: 0, y: 0 }, hoverPlot: null, hoverTool: null };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function applyToolToPlot(world, plot, playSound) {
    let result;
    if (world.tool === 'plant') result = plantSeed(world, plot);
    else if (world.tool === 'water') result = waterPlot(world, plot);
    else result = harvestPlot(world, plot);
    if (result.ok) {
      if (world.tool === 'plant') audio.plant();
      else if (world.tool === 'water') audio.water();
      else audio.harvest();
      if (playSound) hooks.onAction();
    } else {
      audio.error();
    }
    hooks.onAction();
  }

  function handleClick(point) {
    audio.unlock();
    const world = worldOf();
    const rects = hitRects(world);
    if (hooks.screen === 'title') {
      if (inside(point.x, point.y, rects.start)) hooks.startGame();
      return;
    }
    if (world.yearDone || hooks.screen === 'end') {
      if (inside(point.x, point.y, rects.again)) hooks.restart();
      return;
    }
    if (inside(point.x, point.y, rects.endDay)) {
      hooks.endDay();
      return;
    }
    for (const tool of rects.tools) {
      if (inside(point.x, point.y, tool)) {
        world.tool = tool.id;
        audio.water();
        hooks.onAction();
        return;
      }
    }
    for (const seed of rects.seeds) {
      if (inside(point.x, point.y, seed)) {
        world.selectedCrop = seed.id;
        world.tool = 'plant';
        audio.plant();
        hooks.onAction();
        return;
      }
    }
    for (const item of rects.shop) {
      if (inside(point.x, point.y, item)) {
        const result = buySeeds(world, item.id, 1);
        if (result.ok) audio.coin();
        else audio.error();
        hooks.onAction();
        return;
      }
    }
    if (inside(point.x, point.y, rects.sellAll)) {
      const result = sellAllHarvest(world);
      if (result.ok) audio.coin();
      else audio.error();
      hooks.onAction();
      return;
    }
    for (const plotRect of rects.plots) {
      if (inside(point.x, point.y, plotRect)) {
        applyToolToPlot(world, plotAt(world, plotRect.row, plotRect.col), true);
        return;
      }
    }
  }

  function handleMove(point) {
    state.mouse = point;
    const rects = hitRects(worldOf());
    state.hoverPlot = null;
    state.hoverTool = null;
    for (const plotRect of rects.plots) {
      if (inside(point.x, point.y, plotRect)) {
        state.hoverPlot = { row: plotRect.row, col: plotRect.col };
        break;
      }
    }
    for (const tool of rects.tools) {
      if (inside(point.x, point.y, tool)) {
        state.hoverTool = tool.id;
        break;
      }
    }
  }

  function handleKey(event) {
    audio.unlock();
    const world = worldOf();
    const key = event.key.toLowerCase();
    if (hooks.screen === 'title' && (key === 'enter' || key === ' ')) {
      hooks.startGame();
      return;
    }
    if ((world.yearDone || hooks.screen === 'end') && key === 'r') {
      hooks.restart();
      return;
    }
    if (key === 'p') {
      hooks.togglePause();
      return;
    }
    if (hooks.screen !== 'play') return;
    if (key === '1') world.tool = 'plant';
    else if (key === '2') world.tool = 'water';
    else if (key === '3') world.tool = 'harvest';
    else if (key === ' ') hooks.endDay();
    else if (key === 's') {
      const result = sellAllHarvest(world);
      if (result.ok) audio.coin();
      else audio.error();
    } else if (key === 'm') {
      const muted = audio.toggleMute();
      world.message = muted ? 'Sound off.' : 'Sound on.';
    }
    hooks.onAction();
  }

  canvas.addEventListener('click', (event) => handleClick(canvasPoint(event)));
  canvas.addEventListener('mousemove', (event) => handleMove(canvasPoint(event)));
  window.addEventListener('keydown', (event) => {
    if ([' ', 'arrowup', 'arrowdown'].includes(event.key.toLowerCase())) event.preventDefault();
    handleKey(event);
  });

  return state;
}
