// Sunpatch Garden — shots.js
// Deterministic screenshot presets: ?shot=start|play|harvest|end&seed=N
// renders a frozen, scripted garden state so the screenshots are
// reproducible. Each preset plants and waters a fixed pattern of crops with
// the seeded RNG, then returns the screen the shot should show.

import { CROPS } from './config.js';
import { createWorld, endDay, harvestPlot, isRipe, plantSeed, plotAt, sellAllHarvest, waterPlot } from './world.js';
import { makeRng } from './random.js';

function plantAt(world, row, col, cropId, waterIt) {
  const plot = plotAt(world, row, col);
  world.selectedCrop = cropId;
  plantSeed(world, plot);
  if (waterIt) waterPlot(world, plot);
}

function growDays(world, days) {
  for (let i = 0; i < days; i++) {
    for (const plot of world.plots) {
      if (plot.crop && !plot.watered) waterPlot(world, plot);
    }
    endDay(world);
  }
}

// A lively mid-game garden: every crop at a different stage, the watering
// can in hand, seeds and harvest in the side panels.
function presetPlay(seed) {
  const world = createWorld(seed);
  const rng = makeRng(seed * 7919 + 13);
  // Row 0: a full spread of growth stages.
  plantAt(world, 0, 0, 'sunberry', true); // will be ripe
  plantAt(world, 0, 1, 'moonmelon', true);
  plantAt(world, 0, 2, 'starcarrot', true);
  plantAt(world, 0, 3, 'firepepper', true);
  plantAt(world, 0, 4, 'goldpumpkin', true);
  growDays(world, 2); // sunberry ripe, others mid-way
  // Row 1: fresh sprouts and young plants.
  plantAt(world, 1, 0, 'moonmelon', true);
  plantAt(world, 1, 1, 'starcarrot', false); // dry on purpose: it stalls
  plantAt(world, 1, 2, 'sunberry', true);
  plantAt(world, 1, 3, 'goldpumpkin', true);
  plantAt(world, 1, 4, 'firepepper', true);
  growDays(world, 1);
  // Row 2: a couple of new plantings, one bed left empty.
  plantAt(world, 2, 0, 'starcarrot', true);
  plantAt(world, 2, 2, 'sunberry', true);
  plantAt(world, 2, 4, 'moonmelon', true);
  world.tool = 'water';
  world.selectedCrop = 'goldpumpkin';
  world.message = 'Water the thirsty beds — dry crops stall overnight!';
  // A little harvest already in the basket, from the ripe sunberry.
  const ripe = plotAt(world, 0, 0);
  if (ripe.crop) harvestPlot(world, ripe);
  void rng;
  return { world, screen: 'play' };
}

function presetHarvest(seed) {
  const world = createWorld(seed);
  // A garden full of ripe crops, harvest tool in hand.
  plantAt(world, 0, 0, 'sunberry', true);
  plantAt(world, 0, 1, 'sunberry', true);
  plantAt(world, 0, 2, 'moonmelon', true);
  plantAt(world, 0, 3, 'firepepper', true);
  plantAt(world, 0, 4, 'starcarrot', true);
  plantAt(world, 1, 0, 'goldpumpkin', true);
  plantAt(world, 1, 1, 'sunberry', true);
  plantAt(world, 1, 2, 'moonmelon', true);
  plantAt(world, 1, 3, 'starcarrot', true);
  plantAt(world, 1, 4, 'firepepper', true);
  growDays(world, 5);
  // Pick two of them so the basket shows off.
  harvestPlot(world, plotAt(world, 0, 0));
  harvestPlot(world, plotAt(world, 0, 1));
  world.tool = 'harvest';
  world.message = 'So many ripe crops! Click them to fill your basket.';
  return { world, screen: 'play' };
}

function presetEnd(seed) {
  const world = createWorld(seed);
  // Play a whole year quickly: plant, water, harvest, sell, repeat.
  const order = CROPS.map((c) => c.id);
  let cropIndex = 0;
  while (!world.yearDone) {
    for (const plot of world.plots) {
      if (!plot.crop) {
        world.selectedCrop = order[cropIndex % order.length];
        cropIndex++;
        plantSeed(world, plot);
      }
      if (plot.crop && !plot.watered) waterPlot(world, plot);
    }
    endDay(world);
    // Harvest anything ripe before the next day, then sell the basket.
    for (const plot of world.plots) {
      if (plot.crop && isRipe(plot)) harvestPlot(world, plot);
    }
    sellAllHarvest(world);
  }
  world.tool = 'harvest';
  return { world, screen: 'end' };
}

export function applyShotPreset(params) {
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  if (shot === 'play') return presetPlay(seed);
  if (shot === 'harvest') return presetHarvest(seed);
  if (shot === 'end') return presetEnd(seed);
  // start: the title screen over a fresh spring garden.
  const world = createWorld(seed);
  plantAt(world, 0, 1, 'sunberry', true);
  plantAt(world, 0, 3, 'moonmelon', true);
  plantAt(world, 1, 2, 'starcarrot', true);
  return { world, screen: 'title' };
}
