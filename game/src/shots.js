// shots.js — deterministic scenes for the maker's screenshots, reached
// with ?shot=<name>&seed=<n>. Each scene poses the real game state and
// renders it with the game's own renderer: title, a farmyard chase, a
// kitchen run, and the escaped end screen. Nothing here is an image or a
// composite — it is the game itself, frozen.

import { createGame, update } from './game.js';
import { GROUND_Y } from './config.js';

function step(game, frames) {
  for (let i = 0; i < frames; i++) update(game, 1 / 60);
}

export function buildScene(name, seed) {
  const game = createGame(seed);
  if (name === 'title') {
    game.state = 'title';
    game.world.nextSpawnX = 700;
    step(game, 2); // title does not advance the run; world stays posed
    // pose a hay bale and the farmer in the backdrop
    game.world.items.push({ kind: 'hay', x: 950, y: GROUND_Y - 66, w: 84, h: 66, hit: false, taken: false });
    game.farmerGap = 300;
    return game;
  }
  if (name === 'farm') {
    game.state = 'play';
    step(game, 200);
    game.state = 'play'; // stepping may have ended the posed run; restore
    game.lives = 3;
    game.farmerGap = 235; // farmer visibly closing in behind the turkey
    game.turkey.y = GROUND_Y - 120; // caught mid-jump over the bale
    game.turkey.vy = 0;
    if (!game.world.items.some((i) => i.x > 480 && i.x < 1150)) {
      game.world.items.push({ kind: 'hay', x: 880, y: GROUND_Y - 66, w: 84, h: 66, hit: false, taken: false });
    }
    return game;
  }
  if (name === 'kitchen') {
    game.state = 'play';
    game.distance = 1120;
    game.scrollX = 1120 * 9;
    step(game, 170);
    game.state = 'play';
    game.lives = 2;
    game.distance = Math.max(game.distance, 1180);
    game.farmerGap = 265;
    game.turkey.y = GROUND_Y;
    if (!game.world.items.some((i) => i.kind === 'oven' && i.x > 500)) {
      game.world.items.push({ kind: 'oven', x: 900, y: GROUND_Y - 128, w: 118, h: 128, hit: false, taken: false });
    }
    if (!game.world.items.some((i) => i.kind === 'knife')) {
      game.world.items.push({ kind: 'knife', x: 620, y: 210, w: 74, h: 30, hit: false, taken: false, fall: 3.6, angle: 0.7 });
    }
    return game;
  }
  if (name === 'escaped') {
    game.state = 'play';
    step(game, 60);
    game.state = 'escaped';
    game.distance = 1500;
    game.corn = 11;
    game.score = 1500 + 11 * 25;
    game.finalScore = Math.floor(game.score);
    game.farmerGap = 420;
    return game;
  }
  return game;
}
