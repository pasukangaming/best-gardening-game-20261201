// Sunpatch Garden — world.js
// The garden's state and rules: plots, crops, water, days, seasons, coins,
// the seed shop and the harvest basket. Pure game logic — no drawing here.

import {
  CROPS, DAYS_PER_SEASON, GRID_COLS, GRID_ROWS, SEASON_BONUS,
  SEASONS, START_COINS, START_SEEDS, GROWTH_BOOST,
} from './config.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonAt(dayNumber) {
  const index = Math.floor((dayNumber - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

export function dayInSeason(dayNumber) {
  return ((dayNumber - 1) % DAYS_PER_SEASON) + 1;
}

export function totalDays() {
  return DAYS_PER_SEASON * SEASONS.length;
}

export function createWorld(seed) {
  const plots = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      plots.push({ row, col, crop: null, growth: 0, watered: false, sparkle: 0 });
    }
  }
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},
    plots,
    selectedCrop: 'sunberry',
    tool: 'plant',
    message: 'Welcome to Sunpatch Garden! Plant a seed to begin.',
    messageAge: 0,
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, spent: 0, sold: 0 },
    yearDone: false,
    lastSeason: seasonAt(1).id,
  };
}

export function plotAt(world, row, col) {
  return world.plots[row * GRID_COLS + col];
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const need = effectiveGrowDays(crop, plot.seasonPlanted);
  const ratio = Math.min(1, plot.growth / need);
  if (ratio >= 1) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.33) return 1;
  return 0;
}

export function effectiveGrowDays(crop, seasonId) {
  if (crop.favouriteSeason === seasonId) return Math.max(1, crop.growDays - GROWTH_BOOST);
  return crop.growDays;
}

export function isRipe(plot) {
  return plot.crop !== null && stageOf(plot) === 3;
}

export function plantSeed(world, plot) {
  if (world.yearDone) return { ok: false, why: 'The year is over — start a new one!' };
  if (plot.crop) return { ok: false, why: 'That bed is already growing something.' };
  const crop = cropById(world.selectedCrop);
  const owned = world.seeds[crop.id] || 0;
  if (owned <= 0) return { ok: false, why: `No ${crop.name} seeds left — buy more in the shop!` };
  world.seeds[crop.id] = owned - 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.watered = false;
  plot.seasonPlanted = seasonAt(world.day).id;
  plot.sparkle = 1;
  world.stats.planted++;
  world.message = `Planted a ${crop.name} seed. Water it so it grows!`;
  world.messageAge = 0;
  return { ok: true };
}

export function waterPlot(world, plot) {
  if (world.yearDone) return { ok: false, why: 'The year is over — start a new one!' };
  if (!plot.crop) return { ok: false, why: 'Nothing planted here to water.' };
  if (plot.watered) return { ok: false, why: 'Already watered today — it will grow tonight.' };
  if (isRipe(plot)) return { ok: false, why: 'It is ripe already — harvest it instead!' };
  plot.watered = true;
  plot.sparkle = 1;
  world.stats.watered++;
  world.message = 'Splish! The soil drinks it up.';
  world.messageAge = 0;
  return { ok: true };
}

export function harvestPlot(world, plot) {
  if (world.yearDone) return { ok: false, why: 'The year is over — start a new one!' };
  if (!plot.crop) return { ok: false, why: 'Nothing to harvest here.' };
  if (!isRipe(plot)) {
    const crop = cropById(plot.crop);
    return { ok: false, why: `The ${crop.name} is not ripe yet — keep watering it.` };
  }
  const crop = cropById(plot.crop);
  world.harvest[crop.id] = (world.harvest[crop.id] || 0) + 1;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  plot.sparkle = 1;
  world.stats.harvested++;
  world.message = `Picked a ripe ${crop.name}! Sell it in the shop.`;
  world.messageAge = 0;
  return { ok: true, crop };
}

export function sellPriceFor(world, crop) {
  const season = seasonAt(world.day);
  const bonus = crop.favouriteSeason === season.id ? SEASON_BONUS : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function buySeeds(world, cropId, count) {
  const crop = cropById(cropId);
  const cost = crop.seedPrice * count;
  if (world.coins < cost) return { ok: false, why: `Not enough coins — ${count} ${crop.name} seeds cost ${cost}.` };
  world.coins -= cost;
  world.seeds[cropId] = (world.seeds[cropId] || 0) + count;
  world.stats.spent += cost;
  world.message = `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''} for ${cost} coins.`;
  world.messageAge = 0;
  return { ok: true };
}

export function sellHarvest(world, cropId) {
  const count = world.harvest[cropId] || 0;
  if (count <= 0) return { ok: false, why: 'Nothing of that crop in the basket yet.' };
  const crop = cropById(cropId);
  const each = sellPriceFor(world, crop);
  const total = each * count;
  world.coins += total;
  world.harvest[cropId] = 0;
  world.stats.earned += total;
  world.stats.sold += count;
  world.message = `Sold ${count} ${crop.name} for ${total} coins!`;
  world.messageAge = 0;
  return { ok: true, total };
}

export function sellAllHarvest(world) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = world.harvest[crop.id] || 0;
    if (n > 0) {
      total += sellPriceFor(world, crop) * n;
      count += n;
      world.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return { ok: false, why: 'The harvest basket is empty.' };
  world.coins += total;
  world.stats.earned += total;
  world.stats.sold += count;
  world.message = `Sold the whole basket: ${count} crops for ${total} coins!`;
  world.messageAge = 0;
  return { ok: true, total };
}

// Ending the day: watered crops grow, dry ones stall, the calendar moves on.
// Returns a short report of what happened overnight.
export function endDay(world) {
  if (world.yearDone) return { grew: 0, stalled: 0, seasonChanged: false };
  let grew = 0;
  let stalled = 0;
  for (const plot of world.plots) {
    if (!plot.crop) continue;
    if (plot.watered) {
      plot.growth += 1;
      grew++;
    } else {
      stalled++;
    }
    plot.watered = false;
    plot.sparkle = Math.max(0, plot.sparkle - 0.5);
  }
  const before = seasonAt(world.day);
  world.day += 1;
  const after = seasonAt(world.day);
  const seasonChanged = after.id !== before.id;
  if (world.day > totalDays()) {
    world.yearDone = true;
    world.message = 'The year is done! See how your garden did.';
  } else if (seasonChanged) {
    world.message = `${after.name} has arrived — ${after.blurb}`;
    world.lastSeason = after.id;
  } else if (stalled > 0) {
    world.message = `Night falls. ${grew} crop${grew === 1 ? '' : 's'} grew; ${stalled} stalled, dry and thirsty.`;
  } else {
    world.message = `Day ${world.day} dawns. ${grew} crop${grew === 1 ? '' : 's'} grew overnight.`;
  }
  world.messageAge = 0;
  return { grew, stalled, seasonChanged };
}

export function restartYear(world) {
  const fresh = createWorld(world.seed + 1);
  fresh.coins = START_COINS;
  return fresh;
}
