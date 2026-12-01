// Sunpatch Garden — render.js
// Everything the player sees, drawn on one canvas: sky and garden, the
// beds with crops at every growth stage, the watering can in hand, the seed
// and harvest inventories, the season calendar, the shop, and the title and
// end screens. No images are loaded — every pixel is drawn here.

import {
  CROPS, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y, GRID_COLS, GRID_ROWS,
  PLOT_GAP_X, PLOT_GAP_Y, PLOT_H, PLOT_W, SEASONS, TOOLS, VIEW_H, VIEW_W,
  GAME_TITLE, GAME_SUBTITLE,
} from './config.js';
import { cropById, dayInSeason, isRipe, plotAt, seasonAt, sellPriceFor, stageOf, totalDays } from './world.js';

const SIDEBAR_X = 946;
const SIDEBAR_W = 318;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = '700', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawSun(ctx, t) {
  const x = 42;
  const y = 232;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2b705';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.0002;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
    ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x, y, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 20 * scale, y - 8 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 44 * scale, y, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawButterfly(ctx, x, y, t) {
  const flap = Math.sin(t * 0.008 + x) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ff8fb3';
  ctx.beginPath();
  ctx.ellipse(-5, -flap * 4, 6, 4 + flap * 3, -0.5, 0, Math.PI * 2);
  ctx.ellipse(5, -flap * 4, 6, 4 + flap * 3, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(-1, -3, 2, 7);
  ctx.restore();
}

function drawPlot(ctx, world, plot, x, y, hovered) {
  const ripe = isRipe(plot);
  const soil = plot.watered ? '#6b4a2f' : '#8a5f3c';
  const soilEdge = plot.watered ? '#54371f' : '#6f4a2c';
  roundRect(ctx, x, y, PLOT_W, PLOT_H, 12);
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = soilEdge;
  ctx.stroke();
  // Furrow lines in the soil.
  ctx.strokeStyle = plot.watered ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + (PLOT_H / 3) * i);
    ctx.lineTo(x + PLOT_W - 10, y + (PLOT_H / 3) * i);
    ctx.stroke();
  }
  if (plot.crop) {
    drawCrop(ctx, plot, x + PLOT_W / 2, y + PLOT_H - 14);
  } else {
    // Empty bed: a few hopeful grass tufts.
    ctx.strokeStyle = '#7ec850';
    ctx.lineWidth = 2;
    for (const [gx, gy] of [[-40, -8], [-12, -4], [18, -10], [42, -5]]) {
      ctx.beginPath();
      ctx.moveTo(x + PLOT_W / 2 + gx, y + PLOT_H - 16 + gy);
      ctx.lineTo(x + PLOT_W / 2 + gx - 3, y + PLOT_H - 26 + gy);
      ctx.moveTo(x + PLOT_W / 2 + gx, y + PLOT_H - 16 + gy);
      ctx.lineTo(x + PLOT_W / 2 + gx + 3, y + PLOT_H - 26 + gy);
      ctx.stroke();
    }
  }
  if (plot.watered) {
    ctx.fillStyle = '#7ec8f0';
    for (const [dx, dy] of [[-52, 12], [52, 16], [-20, 20]]) {
      ctx.beginPath();
      ctx.arc(x + PLOT_W / 2 + dx, y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (ripe) {
    // Ripe crops glow so the player can spot them at once, with a little
    // RIPE! tag tucked inside the top of the bed.
    ctx.save();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, x - 3, y - 3, PLOT_W + 6, PLOT_H + 6, 14);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffd94d';
    roundRect(ctx, x + PLOT_W / 2 - 27, y + 6, 54, 18, 9);
    ctx.fill();
    text(ctx, 'RIPE!', x + PLOT_W / 2, y + 20, 13, '#8a6d00', '800', 'center');
  }
  if (hovered) {
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 2, y - 2, PLOT_W + 4, PLOT_H + 4, 13);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCrop(ctx, plot, cx, baseY) {
  const crop = cropById(plot.crop);
  const stage = stageOf(plot);
  const scale = [0.45, 0.7, 0.9, 1.1][stage];
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  // Stem.
  ctx.strokeStyle = crop.mid;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -18, 0, -34);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.sprout;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 10, -16, 11, 5, dir * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 1) {
    ctx.fillStyle = crop.mid;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 13, -28, 12, 6, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 2) {
    // Buds: little closed flowers waiting to open.
    ctx.fillStyle = '#fff3c4';
    for (const [bx, by] of [[-8, -36], [8, -38], [0, -44]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 3) {
    // The fruit itself, in the crop's own colour.
    ctx.fillStyle = crop.fruit;
    const fruit = crop.id === 'goldpumpkin' ? [[0, -30, 13]] : [[-9, -30, 7], [9, -33, 7], [0, -40, 8]];
    for (const [fx, fy, fr] of fruit) {
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(-11, -33, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = '#4d9de0';
  roundRect(ctx, -22, -16, 44, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#3a7fc0';
  ctx.fillRect(-22, 10, 44, 4);
  // Spout.
  ctx.strokeStyle = '#4d9de0';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(20, -8);
  ctx.lineTo(38, -22);
  ctx.stroke();
  // Rose (the sprinkler head).
  ctx.fillStyle = '#2f6da8';
  ctx.beginPath();
  ctx.arc(41, -25, 7, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f6da8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-24, -2, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  // Water drops falling from the rose.
  ctx.fillStyle = '#7ec8f0';
  for (const [dx, dy] of [[46, -14], [52, -6], [44, -2]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSeasonCalendar(ctx, world) {
  const y = 76;
  const h = 52;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, 16, y, VIEW_W - 32, h, 14);
  ctx.fill();
  text(ctx, 'SEASON CALENDAR', 34, y + 21, 13, '#7a6a55', '800');
  const startX = 190;
  const cellW = 20;
  const gap = 40;
  for (let s = 0; s < SEASONS.length; s++) {
    const season = SEASONS[s];
    const x = startX + s * (7 * (cellW + 2) + gap);
    text(ctx, season.name, x, y + 21, 13, '#5b4636', '800');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dayNumber = s * DAYS_PER_SEASON + d + 1;
      const cx = x + d * (cellW + 2);
      const isCurrent = dayNumber === world.day && !world.yearDone;
      const isPast = dayNumber < world.day;
      ctx.fillStyle = isCurrent ? season.color : isPast ? '#d8cfc0' : '#f2ead8';
      roundRect(ctx, cx, y + 26, cellW, 16, 4);
      ctx.fill();
      if (isCurrent) {
        ctx.strokeStyle = '#5b4636';
        ctx.lineWidth = 2;
        roundRect(ctx, cx, y + 26, cellW, 16, 4);
        ctx.stroke();
      }
      text(ctx, String(d + 1), cx + cellW / 2, y + 38, 10, isPast ? '#a89a82' : '#5b4636', '700', 'center');
    }
  }
  const season = seasonAt(world.day);
  if (world.yearDone) {
    text(ctx, 'Year complete!', 1250, y + 21, 14, '#5b4636', '800', 'right');
    text(ctx, 'All four seasons played.', 1250, y + 40, 12, '#8a7a63', '600', 'right');
  } else {
    text(ctx, `${season.name} · Day ${dayInSeason(world.day)} of ${DAYS_PER_SEASON}`, 1250, y + 21, 14, '#5b4636', '800', 'right');
    text(ctx, season.blurb, 1250, y + 40, 12, '#8a7a63', '600', 'right');
  }
}

function drawHeader(ctx, world) {
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(0, 62, VIEW_W, 2);
  text(ctx, GAME_TITLE, 24, 40, 30, '#4a7c2f', '800');
  text(ctx, GAME_SUBTITLE, 302, 40, 14, '#8a7a63', '600');
  // Coins.
  ctx.fillStyle = '#fff3c4';
  roundRect(ctx, 560, 12, 170, 40, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 2;
  roundRect(ctx, 560, 12, 170, 40, 12);
  ctx.stroke();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(584, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '¢', 584, 37, 15, '#8a6d00', '800', 'center');
  text(ctx, `${world.coins} coins`, 606, 38, 19, '#5b4636', '800');
  // Day and year progress.
  const season = seasonAt(world.day);
  text(ctx, `Day ${Math.min(world.day, totalDays())} / ${totalDays()}`, 760, 38, 18, '#5b4636', '800');
  ctx.fillStyle = season.color;
  roundRect(ctx, 900, 16, 150, 32, 10);
  ctx.fill();
  text(ctx, season.name, 975, 38, 17, '#ffffff', '800', 'center');
  // End-day button.
  ctx.fillStyle = world.yearDone ? '#c9bda6' : '#4a7c2f';
  roundRect(ctx, 1078, 12, 170, 40, 12);
  ctx.fill();
  text(ctx, world.yearDone ? 'Year complete!' : 'End Day  [Space]', 1163, 38, 16, '#ffffff', '800', 'center');
}

function drawToolPanel(ctx, world, hoveredTool) {
  const x = SIDEBAR_X;
  let y = 140;
  text(ctx, 'TOOLS', x, y, 13, '#7a6a55', '800');
  y += 8;
  for (const tool of TOOLS) {
    const active = world.tool === tool.id;
    const h = 46;
    ctx.fillStyle = active ? '#e6f3d8' : 'rgba(255,255,255,0.8)';
    roundRect(ctx, x, y, SIDEBAR_W, h, 12);
    ctx.fill();
    ctx.lineWidth = active ? 3 : 2;
    ctx.strokeStyle = active ? '#4a7c2f' : '#d8cfc0';
    roundRect(ctx, x, y, SIDEBAR_W, h, 12);
    ctx.stroke();
    if (tool.id === 'water') drawWateringCan(ctx, x + 34, y + 25, 0.72, -0.25);
    if (tool.id === 'plant') {
      ctx.fillStyle = '#7ec850';
      ctx.beginPath();
      ctx.ellipse(x + 30, y + 25, 12, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(x + 40, y + 23, 12, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5f3c';
      ctx.fillRect(x + 32, y + 29, 5, 10);
    }
    if (tool.id === 'harvest') {
      ctx.fillStyle = '#e84a6f';
      ctx.beginPath();
      ctx.arc(x + 30, y + 23, 9, 0, Math.PI * 2);
      ctx.arc(x + 42, y + 25, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7ec850';
      ctx.beginPath();
      ctx.ellipse(x + 36, y + 37, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, tool.name, x + 62, y + 20, 15, '#5b4636', '800');
    text(ctx, `${tool.hint}  ·  key ${tool.key}`, x + 62, y + 38, 11, '#8a7a63', '600');
    if (hoveredTool === tool.id && !active) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      roundRect(ctx, x - 2, y - 2, SIDEBAR_W + 4, h + 4, 13);
      ctx.stroke();
      ctx.restore();
    }
    y += h + 6;
  }
  return y + 4;
}

function drawInventory(ctx, world, y) {
  const x = SIDEBAR_X;
  text(ctx, 'SEED INVENTORY  —  click a seed to plant it', x, y, 12, '#7a6a55', '800');
  y += 8;
  for (const crop of CROPS) {
    const owned = world.seeds[crop.id] || 0;
    const selected = world.selectedCrop === crop.id;
    ctx.fillStyle = selected ? '#fff3c4' : 'rgba(255,255,255,0.8)';
    roundRect(ctx, x, y, SIDEBAR_W, 29, 9);
    ctx.fill();
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeStyle = selected ? '#f2b705' : '#e8dcc8';
    roundRect(ctx, x, y, SIDEBAR_W, 29, 9);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 18, y + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 34, y + 19, 14, '#5b4636', '700');
    text(ctx, `${crop.growDays}d · ${crop.sellPrice}¢`, x + 150, y + 19, 12, '#8a7a63', '600');
    text(ctx, `x${owned}`, x + SIDEBAR_W - 14, y + 19, 15, owned > 0 ? '#4a7c2f' : '#c0392b', '800', 'right');
    y += 33;
  }
  return y + 4;
}

function drawHarvest(ctx, world, y) {
  const x = SIDEBAR_X;
  text(ctx, 'HARVEST BASKET  —  sell in the shop below', x, y, 12, '#7a6a55', '800');
  y += 8;
  const held = CROPS.map((c) => ({ crop: c, n: world.harvest[c.id] || 0 }));
  const total = held.reduce((s, h) => s + h.n, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  roundRect(ctx, x, y, SIDEBAR_W, 46, 10);
  ctx.fill();
  if (total === 0) {
    text(ctx, 'Basket is empty — harvest ripe crops!', x + 16, y + 29, 13, '#a89a82', '600');
  } else {
    let bx = x + 16;
    for (const { crop, n } of held) {
      if (n === 0) continue;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(bx + 10, y + 18, 9, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `x${n}`, bx + 24, y + 23, 13, '#5b4636', '800');
      bx += 62;
    }
    text(ctx, `Worth ${held.reduce((s, h) => s + sellPriceFor(world, h.crop) * h.n, 0)}¢ today`, x + 16, y + 39, 12, '#4a7c2f', '700');
  }
  return y + 54;
}

function drawShop(ctx, world, y) {
  const x = SIDEBAR_X;
  text(ctx, 'SEED SHOP', x, y, 12, '#7a6a55', '800');
  y += 8;
  // Two columns of small buy buttons, so the whole shop fits above the bar.
  const colW = (SIDEBAR_W - 6) / 2;
  CROPS.forEach((crop, i) => {
    const bx = x + (i % 2) * (colW + 6);
    const by = y + Math.floor(i / 2) * 23;
    const afford = world.coins >= crop.seedPrice;
    ctx.fillStyle = afford ? '#4a7c2f' : '#c9bda6';
    roundRect(ctx, bx, by, colW, 21, 7);
    ctx.fill();
    text(ctx, `+1 ${crop.name} ${crop.seedPrice}¢`, bx + 8, by + 15, 11, '#ffffff', '700');
  });
  y += Math.ceil(CROPS.length / 2) * 23;
  const anyHarvest = CROPS.some((c) => (world.harvest[c.id] || 0) > 0);
  ctx.fillStyle = anyHarvest ? '#e8a13c' : '#c9bda6';
  roundRect(ctx, x, y, SIDEBAR_W, 22, 8);
  ctx.fill();
  text(ctx, 'Sell whole basket  [S]', x + SIDEBAR_W / 2, y + 16, 13, '#ffffff', '800', 'center');
  return y + 30;
}

function drawGarden(ctx, world, t, hover) {
  const season = seasonAt(world.day);
  // Grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 128, VIEW_W, VIEW_H - 128);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(0, 128, VIEW_W, 6);
  drawSun(ctx, t);
  drawCloud(ctx, 420 + Math.sin(t * 0.0001) * 20, 160, 1);
  drawCloud(ctx, 700, 150, 0.8);
  drawButterfly(ctx, 300 + Math.sin(t * 0.001) * 30, 210 + Math.cos(t * 0.0013) * 12, t);
  drawButterfly(ctx, 850 + Math.cos(t * 0.0008) * 24, 250 + Math.sin(t * 0.0011) * 10, t);
  // Wooden fence behind the beds.
  ctx.fillStyle = '#b98a5a';
  ctx.fillRect(GARDEN_X - 24, GARDEN_Y - 30, GRID_COLS * PLOT_W + (GRID_COLS - 1) * PLOT_GAP_X + 48, 10);
  for (let i = 0; i <= GRID_COLS; i++) {
    ctx.fillRect(GARDEN_X - 24 + i * ((GRID_COLS * PLOT_W + (GRID_COLS - 1) * PLOT_GAP_X + 48) / GRID_COLS) - 4, GARDEN_Y - 44, 8, 34);
  }
  text(ctx, 'Your garden beds', GARDEN_X, GARDEN_Y - 52, 16, '#5b4636', '800');
  text(ctx, 'Click a bed with the selected tool', GARDEN_X + 210, GARDEN_Y - 52, 12, '#8a7a63', '600');
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const plot = plotAt(world, row, col);
      const x = GARDEN_X + col * (PLOT_W + PLOT_GAP_X);
      const y = GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y);
      const hovered = hover && hover.row === row && hover.col === col;
      drawPlot(ctx, world, plot, x, y, hovered);
    }
  }
  // Selected seed reminder under the beds.
  const crop = cropById(world.selectedCrop);
  text(ctx, `Planting: ${crop.name}  ·  ${crop.blurb}`, GARDEN_X, GARDEN_Y + GRID_ROWS * PLOT_H + (GRID_ROWS - 1) * PLOT_GAP_Y + 28, 13, '#5b4636', '700');
  text(ctx, 'Watered beds grow overnight. Dry beds stall.', GARDEN_X, GARDEN_Y + GRID_ROWS * PLOT_H + (GRID_ROWS - 1) * PLOT_GAP_Y + 50, 12, '#8a7a63', '600');
}

function drawMessageBar(ctx, world) {
  ctx.fillStyle = 'rgba(255,248,231,0.95)';
  roundRect(ctx, 16, VIEW_H - 52, VIEW_W - 32, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8d9b8';
  ctx.lineWidth = 1;
  roundRect(ctx, 16, VIEW_H - 52, VIEW_W - 32, 36, 10);
  ctx.stroke();
  text(ctx, world.message, 32, VIEW_H - 29, 14, '#5b4636', '600');
  text(ctx, '1/2/3 tools · Space end day · S sell · M mute · P pause', VIEW_W - 32, VIEW_H - 29, 12, '#a89a82', '600', 'right');
}

function drawTitleScreen(ctx, world, t) {
  ctx.fillStyle = 'rgba(40,60,30,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 290, 150, 700, 420, 24);
  ctx.fill();
  ctx.strokeStyle = '#4a7c2f';
  ctx.lineWidth = 4;
  roundRect(ctx, 290, 150, 700, 420, 24);
  ctx.stroke();
  drawWateringCan(ctx, 640, 260, 1.6, -0.3 + Math.sin(t * 0.001) * 0.05);
  text(ctx, GAME_TITLE, 640, 330, 52, '#4a7c2f', '800', 'center');
  text(ctx, GAME_SUBTITLE, 640, 362, 18, '#8a7a63', '600', 'center');
  text(ctx, 'Plant seeds. Water them. Harvest the ripe crops.', 640, 410, 17, '#5b4636', '700', 'center');
  text(ctx, 'Sell your harvest, buy more seeds, and grow', 640, 436, 17, '#5b4636', '700', 'center');
  text(ctx, 'through all four seasons of the year.', 640, 462, 17, '#5b4636', '700', 'center');
  ctx.fillStyle = '#4a7c2f';
  roundRect(ctx, 490, 490, 300, 52, 14);
  ctx.fill();
  text(ctx, 'Start gardening  [Enter]', 640, 524, 19, '#ffffff', '800', 'center');
  text(ctx, 'Mouse + keyboard  ·  plays offline  ·  no account needed', 640, 556, 12, '#a89a82', '600', 'center');
}

function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(40,60,30,0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'Paused', 640, 330, 56, '#ffffff', '800', 'center');
  text(ctx, 'Press P to keep gardening', 640, 380, 18, '#ffffff', '600', 'center');
}

function drawEndScreen(ctx, world) {
  ctx.fillStyle = 'rgba(40,60,30,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 300, 110, 680, 500, 24);
  ctx.fill();
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 4;
  roundRect(ctx, 300, 110, 680, 500, 24);
  ctx.stroke();
  text(ctx, 'The year is done!', 640, 180, 44, '#4a7c2f', '800', 'center');
  text(ctx, 'Four seasons of Sunpatch Garden', 640, 214, 16, '#8a7a63', '600', 'center');
  const s = world.stats;
  const rows = [
    ['Seeds planted', String(s.planted)],
    ['Beds watered', String(s.watered)],
    ['Crops harvested', String(s.harvested)],
    ['Coins earned selling', `${s.earned}¢`],
    ['Coins spent on seeds', `${s.spent}¢`],
    ['Final purse', `${world.coins} coins`],
  ];
  let y = 268;
  for (const [label, value] of rows) {
    text(ctx, label, 380, y, 18, '#5b4636', '700');
    text(ctx, value, 900, y, 18, '#4a7c2f', '800', 'right');
    y += 38;
  }
  const grade = world.coins >= 300 ? 'Master Gardener!' : world.coins >= 180 ? 'Fine Gardener!' : world.coins >= 90 ? 'Promising Sprout!' : 'A good first year!';
  text(ctx, grade, 640, y + 12, 22, '#e8a13c', '800', 'center');
  ctx.fillStyle = '#4a7c2f';
  roundRect(ctx, 490, 540, 300, 48, 14);
  ctx.fill();
  text(ctx, 'Play again  [R]', 640, 571, 18, '#ffffff', '800', 'center');
}

// Hit-test rectangles, shared with input.js so clicks land where drawn.
export function hitRects(world) {
  const rects = { plots: [], tools: [], seeds: [], shop: [], endDay: null, sellAll: null, start: null, again: null };
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      rects.plots.push({
        row, col,
        x: GARDEN_X + col * (PLOT_W + PLOT_GAP_X),
        y: GARDEN_Y + row * (PLOT_H + PLOT_GAP_Y),
        w: PLOT_W, h: PLOT_H,
      });
    }
  }
  let y = 148;
  for (const tool of TOOLS) {
    rects.tools.push({ id: tool.id, x: SIDEBAR_X, y, w: SIDEBAR_W, h: 46 });
    y += 52;
  }
  y += 12;
  for (const crop of CROPS) {
    rects.seeds.push({ id: crop.id, x: SIDEBAR_X, y, w: SIDEBAR_W, h: 29 });
    y += 33;
  }
  y += 12;
  y += 54; // harvest basket block
  y += 8; // shop label
  const colW = (SIDEBAR_W - 6) / 2;
  CROPS.forEach((crop, i) => {
    rects.shop.push({
      id: crop.id,
      x: SIDEBAR_X + (i % 2) * (colW + 6),
      y: y + Math.floor(i / 2) * 23,
      w: colW, h: 21,
    });
  });
  y += Math.ceil(CROPS.length / 2) * 23;
  rects.sellAll = { x: SIDEBAR_X, y, w: SIDEBAR_W, h: 22 };
  rects.endDay = { x: 1078, y: 12, w: 170, h: 40 };
  rects.start = { x: 490, y: 490, w: 300, h: 52 };
  rects.again = { x: 490, y: 540, w: 300, h: 48 };
  return rects;
}

export function render(ctx, world, screen, ui, t) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawGarden(ctx, world, t, ui.hoverPlot);
  drawSeasonCalendar(ctx, world);
  drawHeader(ctx, world);
  let y = drawToolPanel(ctx, world, ui.hoverTool);
  y = drawInventory(ctx, world, y);
  y = drawHarvest(ctx, world, y);
  drawShop(ctx, world, y);
  drawMessageBar(ctx, world);
  // The watering can in hand: it follows the cursor while the water tool
  // is chosen, so the player always sees what they are holding.
  if (screen === 'play' && world.tool === 'water' && ui.mouse) {
    drawWateringCan(ctx, ui.mouse.x + 26, ui.mouse.y - 6, 0.9, -0.35);
  }
  if (screen === 'title') drawTitleScreen(ctx, world, t);
  if (screen === 'paused') drawPauseScreen(ctx);
  if (screen === 'end' || world.yearDone) drawEndScreen(ctx, world);
}
