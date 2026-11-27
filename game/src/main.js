// main.js — bootstrap: finds the canvas, wires the input, and runs the
// frame loop. With ?shot=<name> it renders one deterministic scene from
// shots.js instead (that is how the screenshots in /screenshots were taken).

import { createGame, startRun, update, render, jump } from './game.js';
import { createInput } from './input.js';
import { buildScene } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 20261127);

if (shot) {
  const scene = buildScene(shot, seed);
  render(ctx, scene);
} else {
  const game = createGame(seed);
  createInput({
    onJump: () => { if (game.state === 'play') jump(game); },
    onDuckStart: () => { game.turkey.ducking = true; },
    onDuckEnd: () => { game.turkey.ducking = false; },
    onConfirm: () => { if (game.state !== 'play') startRun(game); },
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(game, dt);
    render(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
