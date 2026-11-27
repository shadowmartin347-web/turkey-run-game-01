// world.js — the escape route: spawns obstacles and corn ahead of the
// turkey and scrolls them past. The mix hardens by stage: hay and fences
// in the farmyard, mud and denser fences in the barnyard, ovens and falling
// carving knives in the kitchen. Everything is placed from the seeded
// random source so a seed always builds the same route.

import { GROUND_Y, VIEW_W, stageAt } from './config.js';
import { range } from './random.js';

// Obstacle kinds and the box each occupies (x is filled in when spawned).
export const KINDS = {
  hay: { w: 84, h: 66, y: GROUND_Y - 66 },
  fence: { w: 120, h: 76, y: GROUND_Y - 76 },
  mud: { w: 130, h: 26, y: GROUND_Y - 8 },
  oven: { w: 118, h: 128, y: GROUND_Y - 128 },
  knife: { w: 74, h: 30, y: 0 }, // y set while it falls
  corn: { w: 44, h: 58, y: GROUND_Y - 150 },
};

const MIX = [
  ['hay', 'fence', 'hay', 'corn'],
  ['fence', 'mud', 'hay', 'fence', 'corn'],
  ['oven', 'knife', 'oven', 'mud', 'knife', 'corn'],
];

export function createWorld(next) {
  return { items: [], nextSpawnX: VIEW_W + 500, next };
}

// Advance the world by dx pixels: move items left, drop off-screen ones,
// spawn new ones ahead so the route never runs dry.
export function scrollWorld(world, dx, distance) {
  for (const item of world.items) {
    item.x -= dx;
    if (item.kind === 'knife') {
      item.y += item.fall * (dx / 60);
      item.angle += dx * 0.004;
      if (item.y > GROUND_Y - 26) { item.y = GROUND_Y - 26; item.rest = true; }
    }
  }
  world.items = world.items.filter((item) => item.x + item.w > -80);
  world.nextSpawnX -= dx;

  const stageIndex = Math.min(2, Math.floor(distance / 500));
  while (world.nextSpawnX < VIEW_W + 700) {
    const mix = MIX[stageIndex];
    const kind = mix[Math.floor(world.next() * mix.length) % mix.length];
    const spec = KINDS[kind];
    const item = { kind, x: world.nextSpawnX, y: spec.y, w: spec.w, h: spec.h, hit: false, taken: false };
    if (kind === 'knife') {
      item.y = range(world.next, 90, 190);
      item.fall = range(world.next, 3.2, 4.6);
      item.angle = range(world.next, -0.4, 0.4);
    }
    if (kind === 'corn') item.y = GROUND_Y - range(world.next, 120, 210);
    world.items.push(item);
    // gaps shrink as the stages harden, but always stay jumpable
    const baseGap = [430, 380, 330][stageIndex];
    world.nextSpawnX += spec.w + range(world.next, baseGap * 0.55, baseGap * 1.25);
  }
  return stageAt(distance);
}

// Background scenery anchors (barn, windmill, houses, stovetops) laid out
// on a long repeating strip; drawn by the renderer from the scroll offset.
export function sceneryAt(scrollX, stageIndex) {
  const out = [];
  const spacing = 620;
  const first = Math.floor(scrollX / spacing) - 1;
  for (let i = first; i < first + 5; i++) {
    const x = i * spacing - scrollX;
    const kind = stageIndex === 2 ? (i % 2 === 0 ? 'stove' : 'shelf') : (i % 3 === 0 ? 'barn' : i % 3 === 1 ? 'windmill' : 'silage');
    out.push({ x, kind });
  }
  return out;
}
