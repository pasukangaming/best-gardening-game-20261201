// Sunpatch Garden — random.js
// A tiny deterministic random-number generator so screenshot presets and
// replayed games behave the same way every time for the same seed.

export function makeRng(seed) {
  // mulberry32: small, fast, and good enough for garden decoration.
  let state = (seed >>> 0) || 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rangeInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}
