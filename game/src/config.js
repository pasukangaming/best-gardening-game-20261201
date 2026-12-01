// Sunpatch Garden — config.js
// Every tunable number for the garden lives here: crops, seasons, prices,
// the plot grid and the day cycle. Nothing here touches the DOM or canvas.

export const GAME_TITLE = 'Sunpatch Garden';
export const GAME_SUBTITLE = 'a cozy little gardening game';

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The garden beds: 5 columns by 3 rows of plots.
export const GRID_COLS = 5;
export const GRID_ROWS = 3;
export const PLOT_W = 150;
export const PLOT_H = 104;
export const PLOT_GAP_X = 18;
export const PLOT_GAP_Y = 16;
export const GARDEN_X = 96;
export const GARDEN_Y = 196;

// One season lasts this many days; the year ends after all four seasons.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fce6e', sky: '#bfe8a8', accent: '#ff8fb3', blurb: 'Soft rain, quick sprouts.' },
  { id: 'summer', name: 'Summer', color: '#f2c14e', sky: '#ffe9a8', accent: '#ff7a4d', blurb: 'Long sun, thirsty soil.' },
  { id: 'autumn', name: 'Autumn', color: '#e08a4c', sky: '#f7c98f', accent: '#c65d3b', blurb: 'Crisp air, golden harvests.' },
  { id: 'winter', name: 'Winter', color: '#9fc4e8', sky: '#d8e8f7', accent: '#5b8fc9', blurb: 'Frost slows the beds.' },
];

// Crops: growDays is watered days to maturity. favouriteSeason grows one
// day faster and sells for +50%. Each crop has its own colour story so
// every growth stage is readable at a glance.
export const CROPS = [
  {
    id: 'sunberry', name: 'Sunberry', seedPrice: 3, sellPrice: 9, growDays: 2,
    favouriteSeason: 'summer', seedColor: '#e84a6f', sprout: '#7ec850', mid: '#4da34d',
    ripe: '#e84a6f', fruit: '#ff5c8a', blurb: 'Fast and cheerful.',
  },
  {
    id: 'moonmelon', name: 'Moonmelon', seedPrice: 5, sellPrice: 16, growDays: 3,
    favouriteSeason: 'spring', seedColor: '#7fb069', sprout: '#8fd07a', mid: '#5da24a',
    ripe: '#3f7d3a', fruit: '#c9f29b', blurb: 'Sweet striped melons.',
  },
  {
    id: 'starcarrot', name: 'Starcarrot', seedPrice: 6, sellPrice: 20, growDays: 4,
    favouriteSeason: 'spring', seedColor: '#f08a24', sprout: '#6fbf5a', mid: '#4f9e3f',
    ripe: '#e07b1f', fruit: '#ff9a3d', blurb: 'Crunchy, loves spring.',
  },
  {
    id: 'firepepper', name: 'Firepepper', seedPrice: 8, sellPrice: 26, growDays: 3,
    favouriteSeason: 'summer', seedColor: '#d9382b', sprout: '#7cc24f', mid: '#58a03e',
    ripe: '#c22a1e', fruit: '#ff4d3d', blurb: 'Hot summers make it hotter.',
  },
  {
    id: 'goldpumpkin', name: 'Goldpumpkin', seedPrice: 12, sellPrice: 45, growDays: 5,
    favouriteSeason: 'autumn', seedColor: '#e8a13c', sprout: '#86c06a', mid: '#5d9e46',
    ripe: '#d98a1f', fruit: '#ffb52e', blurb: 'Slow, heavy, golden.',
  },
];

// A dry plot stalls: crops only grow on days they were watered.
// Watering again on a later day re-wets the soil.
export const START_COINS = 40;
export const START_SEEDS = { sunberry: 4, moonmelon: 2, starcarrot: 2, firepepper: 1, goldpumpkin: 1 };
export const SEASON_BONUS = 1.5; // sell multiplier in a crop's favourite season
export const GROWTH_BOOST = 1; // favourite season shaves one watered day off growth

export const TOOLS = [
  { id: 'plant', name: 'Plant seeds', key: '1', hint: 'Click a plot to plant' },
  { id: 'water', name: 'Watering can', key: '2', hint: 'Click a plot to water' },
  { id: 'harvest', name: 'Harvest', key: '3', hint: 'Click a ripe crop to pick' },
];

// Growth stages: 0 sprout, 1 young, 2 almost ripe, 3 ripe and ready.
export const STAGE_NAMES = ['Sprout', 'Young', 'Almost ripe', 'Ripe!'];
