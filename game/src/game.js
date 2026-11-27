// game.js — Gobble Run itself: the state machine (title, play, caught,
// escaped), the turkey's jump-and-duck physics, collisions, the farmer who
// closes in whenever the turkey stumbles, and all rendering — scenery,
// HUD and the end screens. Rendering and logic are split so the shot
// scenes in shots.js can pose the game deterministically.

import {
  VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE, TURKEY_X, TURKEY_W, TURKEY_H,
  GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, BASE_SCROLL, MAX_SCROLL,
  PX_PER_METRE, START_LIVES, CORN_SCORE, FARMER_START_GAP, FARMER_MIN_GAP,
  FARMER_RECOVER, FARMER_HIT_GAIN, stageAt, STAGES,
} from './config.js';
import { makeRandom } from './random.js';
import { createWorld, scrollWorld, sceneryAt } from './world.js';
import {
  drawTurkey, drawFarmer, drawHayBale, drawFence, drawMud, drawOven,
  drawKnife, drawCorn, drawGate, drawHeart,
} from './sprites.js';
import { sfx } from './audio.js';

export function createGame(seed = 20261127) {
  const game = {
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: START_LIVES,
    scrollX: 0,
    speed: BASE_SCROLL,
    turkey: { y: GROUND_Y, vy: 0, jumps: 0, ducking: false, invuln: 0, flap: 0 },
    farmerGap: FARMER_START_GAP,
    farmerFlap: 0,
    slowTimer: 0,
    world: createWorld(makeRandom(seed)),
    seed,
    finalScore: 0,
  };
  return game;
}

export function startRun(game) {
  const fresh = createGame(game.seed);
  Object.assign(game, fresh);
  game.state = 'play';
}

function turkeyBox(game) {
  const duck = game.turkey.ducking && game.turkey.y >= GROUND_Y;
  const h = duck ? TURKEY_H * 0.62 : TURKEY_H;
  return { x: TURKEY_X + 10, y: game.turkey.y - h, w: TURKEY_W - 18, h };
}

function overlaps(a, b, shrink = 0) {
  return a.x + shrink < b.x + b.w - shrink && a.x + a.w - shrink > b.x + shrink &&
    a.y + shrink < b.y + b.h - shrink && a.y + a.h - shrink > b.y + shrink;
}

export function jump(game) {
  if (game.state !== 'play') return;
  const t = game.turkey;
  if (t.y >= GROUND_Y) {
    t.vy = -JUMP_VELOCITY; t.jumps = 1; sfx.jump();
  } else if (t.jumps < 2) {
    t.vy = -DOUBLE_JUMP_VELOCITY; t.jumps = 2; sfx.doubleJump();
  }
}

function stumble(game, item) {
  item.hit = true;
  game.lives -= 1;
  game.turkey.invuln = 1.1;
  game.farmerGap -= FARMER_HIT_GAIN;
  sfx.stumble();
  if (game.lives <= 0 || game.farmerGap <= FARMER_MIN_GAP) return endRun(game, false);
}

function endRun(game, escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  game.finalScore = Math.floor(game.score);
  if (escaped) sfx.escaped(); else sfx.caught();
}

export function update(game, dt) {
  game.time += dt;
  if (game.state !== 'play') return;
  const t = game.turkey;

  // speed rises with distance; mud and stumbles drag it down
  const target = BASE_SCROLL + (MAX_SCROLL - BASE_SCROLL) * Math.min(1, game.distance / ESCAPE_DISTANCE);
  game.speed += (target - game.speed) * Math.min(1, dt * 1.5);
  let speed = game.speed;
  if (game.slowTimer > 0) { speed *= 0.45; game.slowTimer -= dt; }

  const dx = speed * dt;
  game.scrollX += dx;
  game.distance += dx / PX_PER_METRE;
  game.score += (dx / PX_PER_METRE) * 1 + dt * 0; // distance is the score base
  t.flap += dt * (4 + speed / 60);
  game.farmerFlap += dt * (4 + speed / 55);

  // turkey vertical physics
  if (t.y < GROUND_Y || t.vy < 0) {
    t.vy += GRAVITY * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.jumps = 0; }
  }
  if (t.invuln > 0) t.invuln -= dt;

  // the farmer falls back on a clean run, and is always creeping
  game.farmerGap += (FARMER_RECOVER - 4) * dt;
  if (game.farmerGap > FARMER_START_GAP + 160) game.farmerGap = FARMER_START_GAP + 160;
  if (game.farmerGap <= FARMER_MIN_GAP) return endRun(game, false);

  scrollWorld(game.world, dx, game.distance);

  // collisions
  const box = turkeyBox(game);
  let inMud = false;
  for (const item of game.world.items) {
    const ib = { x: item.x, y: item.y, w: item.w, h: item.h };
    if (item.kind === 'corn') {
      if (!item.taken && overlaps(box, ib, -6)) {
        item.taken = true;
        game.corn += 1;
        game.score += CORN_SCORE;
        game.farmerGap += 26;
        sfx.corn();
      }
    } else if (item.kind === 'mud') {
      if (overlaps(box, ib, 4) && t.y >= GROUND_Y) inMud = true;
    } else if (!item.hit && t.invuln <= 0 && overlaps(box, ib, 10)) {
      stumble(game, item);
      if (game.state !== 'play') return;
    }
  }
  if (inMud) game.slowTimer = 0.25;

  if (game.distance >= ESCAPE_DISTANCE) endRun(game, true);
}

// ---------- rendering ----------

function drawBackground(ctx, game) {
  // the escaped end screen stands at the forest gate: farmyard colours,
  // whatever stage the run ended in
  const stage = game.state === 'escaped' ? STAGES[0] : stageAt(game.distance);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, stage.sky);
  grad.addColorStop(0.72, stage.skyLow);
  grad.addColorStop(0.721, stage.ground);
  grad.addColorStop(1, stage.dirt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  const stageIndex = game.state === 'escaped' ? 0 : Math.min(2, Math.floor(game.distance / 500));
  if (stageIndex < 2) {
    // low autumn sun and drifting clouds
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(1085, 142, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,214,0.85)';
    for (const [cx, cy, s] of [[220, 90, 1], [560, 60, 0.7], [880, 150, 0.85]]) {
      const ox = -((game.scrollX * 0.12 + cx * 7) % (VIEW_W + 300)) + cx;
      ctx.beginPath();
      ctx.ellipse(ox, cy, 64 * s, 20 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(ox + 40 * s, cy + 4 * s, 44 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // kitchen wall: hanging pans and a window with moonlight
    ctx.fillStyle = 'rgba(255,214,150,0.16)';
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y - 130);
    ctx.fillStyle = '#1d0d12';
    ctx.fillRect(1020, 96, 160, 190);
    ctx.fillStyle = '#f4e3bb';
    ctx.beginPath(); ctx.arc(1100, 152, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d0d12';
    ctx.fillRect(1020, 186, 160, 10);
    ctx.fillRect(1095, 96, 10, 190);
  }

  for (const s of sceneryAt(game.scrollX, stageIndex)) drawScenery(ctx, s, stageIndex);
  // ground line and scrolling dirt marks
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 4);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const off = -(game.scrollX % 90);
  for (let x = off; x < VIEW_W; x += 90) ctx.fillRect(x, GROUND_Y + 44 + (x * 7 % 50), 34, 6);
}

function drawScenery(ctx, s, stageIndex) {
  const x = s.x, base = GROUND_Y;
  ctx.save();
  if (s.kind === 'barn') {
    ctx.fillStyle = '#8e2f23';
    ctx.fillRect(x, base - 210, 250, 210);
    ctx.fillStyle = '#6e2118';
    ctx.beginPath(); ctx.moveTo(x - 16, base - 210); ctx.lineTo(x + 125, base - 300); ctx.lineTo(x + 266, base - 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(x + 95, base - 120, 60, 120);
    ctx.strokeStyle = '#f3e2c7'; ctx.lineWidth = 5;
    ctx.strokeRect(x + 30, base - 180, 52, 52);
    ctx.beginPath(); ctx.moveTo(x + 30, base - 180); ctx.lineTo(x + 82, base - 128); ctx.moveTo(x + 82, base - 180); ctx.lineTo(x + 30, base - 128); ctx.stroke();
  } else if (s.kind === 'windmill') {
    ctx.fillStyle = '#7d5430';
    ctx.fillRect(x + 60, base - 300, 16, 300);
    ctx.strokeStyle = '#5d3c20'; ctx.lineWidth = 7;
    const cx = x + 68, cy = base - 308;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74); ctx.stroke();
    }
  } else if (s.kind === 'silage') {
    ctx.fillStyle = '#c98f2a';
    for (const [hx, hs] of [[0, 1], [52, 0.8], [104, 0.92]]) {
      ctx.beginPath(); ctx.ellipse(x + 40 + hx, base - 20 * hs, 42 * hs, 30 * hs, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7d5430';
    ctx.fillRect(x + 170, base - 96, 10, 96); ctx.fillRect(x + 150, base - 96, 50, 10);
  } else if (s.kind === 'stove') {
    ctx.fillStyle = '#26242a';
    ctx.fillRect(x + 30, base - 240, 200, 240);
    ctx.fillStyle = '#17161a';
    ctx.fillRect(x + 60, base - 190, 140, 110);
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath(); ctx.arc(x + 130, base - 120, 26, 0, Math.PI * 2); ctx.fill();
  } else if (s.kind === 'shelf') {
    ctx.fillStyle = '#33222b';
    ctx.fillRect(x + 10, base - 250, 260, 14);
    ctx.fillRect(x + 10, base - 160, 260, 14);
    ctx.fillStyle = '#8a4b2d';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 36 + i * 58, base - 292, 34, 42);
    ctx.fillStyle = '#b8bcc4';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + 60 + i * 80, base - 168, 24, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

function drawItems(ctx, game) {
  for (const item of game.world.items) {
    if (item.taken) continue;
    if (item.kind === 'hay') drawHayBale(ctx, item.x, item.y, item.w, item.h);
    else if (item.kind === 'fence') drawFence(ctx, item.x, item.y, item.w, item.h);
    else if (item.kind === 'mud') drawMud(ctx, item.x, item.y, item.w, item.h);
    else if (item.kind === 'oven') drawOven(ctx, item.x, item.y, item.w, item.h);
    else if (item.kind === 'knife') drawKnife(ctx, item.x, item.y, item.w, item.h, item.angle || 0);
    else if (item.kind === 'corn') drawCorn(ctx, item.x, item.y, item.w, item.h, game.time * 3 + item.x);
  }
  // the forest gate appears over the last stretch of the route
  const remainPx = (ESCAPE_DISTANCE - game.distance) * PX_PER_METRE;
  if (remainPx < VIEW_W + 200) {
    drawGate(ctx, TURKEY_X + remainPx, GROUND_Y - 330, 340, 330);
  }
}

function drawActors(ctx, game) {
  const t = game.turkey;
  // farmer behind the turkey; fully on screen once he closes in
  const farmerW = 118, farmerH = 196;
  const farmerX = TURKEY_X - game.farmerGap - farmerW * 0.4;
  if (farmerX + farmerW > -20) {
    drawFarmer(ctx, farmerX, GROUND_Y - farmerH + 8, farmerW, farmerH, game.farmerFlap);
  }
  const blink = t.invuln > 0 && Math.floor(game.time * 14) % 2 === 0;
  if (!blink) {
    const tilt = t.y < GROUND_Y ? -0.08 : 0;
    // ducking squashes the turkey down, matching its smaller hitbox
    const ducking = t.ducking && t.y >= GROUND_Y;
    const h = ducking ? TURKEY_H * 0.64 : TURKEY_H;
    drawTurkey(ctx, TURKEY_X, t.y - h, TURKEY_W, h, t.flap, tilt);
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,12,8,0.72)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.5)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawHUD(ctx, game) {
  panel(ctx, 18, 16, 452, 64);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(game.score)}`, 36, 58);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`🌽 ${game.corn}`, 356, 57);

  panel(ctx, 492, 16, 420, 64);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`${Math.floor(game.distance)}m / ${ESCAPE_DISTANCE}m`, 512, 57);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(stageAt(game.distance).name, 894, 57);
  ctx.textAlign = 'left';

  panel(ctx, 934, 16, 328, 64);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 952 + i * 44, 30, 36, i < game.lives);
  // farmer proximity: the bar fills as he closes in
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(1102, 38, 140, 16);
  const danger = 1 - Math.min(1, Math.max(0, (game.farmerGap - FARMER_MIN_GAP) / (FARMER_START_GAP - FARMER_MIN_GAP)));
  ctx.fillStyle = danger > 0.66 ? '#e83a30' : danger > 0.33 ? '#f2a234' : '#7ac74f';
  ctx.fillRect(1102, 38, 140 * danger, 16);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FARMER', 1102, 32);
}

function bigTitle(ctx, text, y, size, colour = '#ffe9b0') {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = size / 9;
  ctx.strokeStyle = 'rgba(46,20,8,0.9)';
  ctx.strokeText(text, VIEW_W / 2, y);
  ctx.fillStyle = colour;
  ctx.fillText(text, VIEW_W / 2, y);
}

function drawTitle(ctx, game) {
  drawBackground(ctx, game);
  drawItems(ctx, game);
  drawActors(ctx, game);
  ctx.fillStyle = 'rgba(30,14,6,0.22)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  bigTitle(ctx, 'GOBBLE RUN', 218, 108);
  bigTitle(ctx, 'THE GREAT TURKEY ESCAPE', 282, 40, '#ffd98a');
  panel(ctx, 330, 318, 620, 192);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Thanksgiving is coming — and you are the main course.', VIEW_W / 2, 364);
  ctx.fillText('Outrun the farmer, dodge the oven and the carving knives,', VIEW_W / 2, 400);
  ctx.fillText(`and reach the forest gate ${ESCAPE_DISTANCE}m away.`, VIEW_W / 2, 436);
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('SPACE / CLICK — jump (twice for a double jump) · ↓ — duck', VIEW_W / 2, 480);
  ctx.fillText('ENTER or CLICK to start running', VIEW_W / 2, 560);
}

function drawEnd(ctx, game) {
  drawBackground(ctx, game);
  drawItems(ctx, game);
  drawActors(ctx, game);
  ctx.fillStyle = game.state === 'escaped' ? 'rgba(16,40,18,0.45)' : 'rgba(46,10,8,0.5)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (game.state === 'escaped') {
    bigTitle(ctx, 'YOU ESCAPED!', 240, 96, '#b8f0a0');
    bigTitle(ctx, 'FREE IN THE FOREST — NO DINNER TODAY', 306, 36, '#e6ffc8');
  } else {
    bigTitle(ctx, 'CAUGHT!', 240, 96, '#ffb0a0');
    bigTitle(ctx, 'THE FARMER GOT HIS THANKSGIVING DINNER', 306, 36, '#ffd0c8');
  }
  panel(ctx, 400, 350, 480, 150);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`FINAL SCORE  ${game.finalScore}`, VIEW_W / 2, 408);
  ctx.font = '24px Georgia, serif';
  ctx.fillText(`Distance ${Math.floor(game.distance)}m · Corn 🌽 ${game.corn}`, VIEW_W / 2, 452);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText('ENTER or CLICK to run again', VIEW_W / 2, 566);
}

export function render(ctx, game) {
  if (game.state === 'title') return drawTitle(ctx, game);
  if (game.state === 'caught' || game.state === 'escaped') return drawEnd(ctx, game);
  drawBackground(ctx, game);
  drawItems(ctx, game);
  drawActors(ctx, game);
  drawHUD(ctx, game);
}
