// random.js — a tiny seeded random source (mulberry32) so a run, and the
// screenshot scenes, are the same every time for a given seed.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(next, lo, hi) {
  return lo + next() * (hi - lo);
}

export function pick(next, items) {
  return items[Math.floor(next() * items.length) % items.length];
}
