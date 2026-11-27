// sprites.js — all of the game's art, drawn with canvas paths at run time:
// the turkey, the farmer, the oven, the carving knife, hay bales, fences,
// mud, corn and the forest gate. Autumn palette, saturated and readable at
// a glance. Every draw function takes the 2D context and a box to fill.

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

// The turkey: plump brown body, fanned tail, red wattle, running legs.
// flap is 0..1 (leg stride phase), tilt leans the body when jumping.
export function drawTurkey(ctx, x, y, w, h, flap, tilt) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(tilt);
  ctx.translate(-w / 2, -h / 2);
  // tail fan
  const tail = ['#d97b29', '#b3541e', '#e8a13a', '#8f3f14', '#d97b29'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.42);
    ctx.save();
    ctx.translate(w * 0.16, h * 0.52);
    ctx.rotate(a);
    ellipse(ctx, -w * 0.16, 0, w * 0.2, h * 0.11, tail[i]);
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = Math.max(3, w * 0.045);
  const stride = Math.sin(flap * Math.PI * 2) * w * 0.13;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.82); ctx.lineTo(w * 0.44 + stride, h * 1.0);
  ctx.moveTo(w * 0.6, h * 0.82); ctx.lineTo(w * 0.6 - stride, h * 1.0);
  ctx.stroke();
  // body
  ellipse(ctx, w * 0.52, h * 0.55, w * 0.34, h * 0.3, '#7a4a21');
  ellipse(ctx, w * 0.56, h * 0.5, w * 0.28, h * 0.23, '#96622c');
  // wing
  ellipse(ctx, w * 0.5, h * 0.56, w * 0.16, h * 0.13, '#5d3a17');
  // neck and head
  ctx.strokeStyle = '#96622c';
  ctx.lineWidth = w * 0.11;
  ctx.beginPath();
  ctx.moveTo(w * 0.78, h * 0.42); ctx.lineTo(w * 0.88, h * 0.2);
  ctx.stroke();
  ellipse(ctx, w * 0.9, h * 0.16, w * 0.13, h * 0.15, '#a8b8c8');
  // wattle and beak
  ellipse(ctx, w * 0.94, h * 0.28, w * 0.045, h * 0.09, '#d43a2f');
  ctx.fillStyle = '#f2b234';
  ctx.beginPath();
  ctx.moveTo(w * 0.99, h * 0.13); ctx.lineTo(w * 1.1, h * 0.18); ctx.lineTo(w * 0.99, h * 0.22);
  ctx.closePath(); ctx.fill();
  // eye
  ellipse(ctx, w * 0.93, h * 0.13, w * 0.028, h * 0.035, '#1c1410');
  ctx.restore();
}

// The farmer: overalls, plaid shirt, straw hat, arms pumping as he runs,
// a carving fork in one hand. He is drawn bigger than the turkey on purpose.
export function drawFarmer(ctx, x, y, w, h, flap) {
  const stride = Math.sin(flap * Math.PI * 2) * w * 0.16;
  // legs (overalls)
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = w * 0.13;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, y + h * 0.62); ctx.lineTo(x + w * 0.42 + stride, y + h * 0.98);
  ctx.moveTo(x + w * 0.6, y + h * 0.62); ctx.lineTo(x + w * 0.6 - stride, y + h * 0.98);
  ctx.stroke();
  // boots
  ellipse(ctx, x + w * 0.42 + stride, y + h * 0.99, w * 0.09, h * 0.03, '#3a2a18');
  ellipse(ctx, x + w * 0.6 - stride, y + h * 0.99, w * 0.09, h * 0.03, '#3a2a18');
  // torso: plaid shirt + overalls bib
  rect(ctx, x + w * 0.3, y + h * 0.28, w * 0.42, h * 0.36, '#b33a2b');
  rect(ctx, x + w * 0.38, y + h * 0.4, w * 0.26, h * 0.26, '#2e4a7a');
  // arms pumping
  ctx.strokeStyle = '#b33a2b';
  ctx.lineWidth = w * 0.1;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.32, y + h * 0.32); ctx.lineTo(x + w * 0.2, y + h * 0.5 + stride * 0.4);
  ctx.moveTo(x + w * 0.68, y + h * 0.32); ctx.lineTo(x + w * 0.86, y + h * 0.46 - stride * 0.4);
  ctx.stroke();
  // carving fork in the front hand
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = Math.max(2, w * 0.03);
  const fx = x + w * 0.86, fy = y + h * 0.46 - stride * 0.4;
  ctx.beginPath();
  ctx.moveTo(fx, fy); ctx.lineTo(fx + w * 0.12, fy - h * 0.08);
  ctx.moveTo(fx + w * 0.12, fy - h * 0.08); ctx.lineTo(fx + w * 0.17, fy - h * 0.13);
  ctx.moveTo(fx + w * 0.12, fy - h * 0.08); ctx.lineTo(fx + w * 0.18, fy - h * 0.05);
  ctx.stroke();
  // head + straw hat
  ellipse(ctx, x + w * 0.51, y + h * 0.2, w * 0.13, h * 0.11, '#e8b48c');
  ellipse(ctx, x + w * 0.51, y + h * 0.12, w * 0.24, h * 0.035, '#e8c33a');
  rect(ctx, x + w * 0.38, y + h * 0.02, w * 0.26, h * 0.1, '#d9a92f');
  // determined eye + open shout mouth
  ellipse(ctx, x + w * 0.58, y + h * 0.19, w * 0.02, h * 0.018, '#1c1410');
  ellipse(ctx, x + w * 0.58, y + h * 0.26, w * 0.035, h * 0.025, '#7a2a1e');
}

export function drawHayBale(ctx, x, y, w, h) {
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2, '#e0aa3e');
  ellipse(ctx, x + w / 2, y + h / 2, w * 0.34, h * 0.34, '#c98f2a');
  ellipse(ctx, x + w / 2, y + h / 2, w * 0.18, h * 0.18, '#e8bc55');
  ctx.strokeStyle = '#a8741f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.42, h * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
}

export function drawFence(ctx, x, y, w, h) {
  rect(ctx, x, y + h * 0.3, w, h * 0.14, '#9c6b3f');
  rect(ctx, x, y + h * 0.62, w, h * 0.14, '#9c6b3f');
  for (const fx of [0.06, 0.44, 0.82]) {
    rect(ctx, x + w * fx, y, w * 0.12, h, '#7d5430');
    ctx.fillStyle = '#7d5430';
    ctx.beginPath();
    ctx.moveTo(x + w * fx, y); ctx.lineTo(x + w * (fx + 0.12), y); ctx.lineTo(x + w * (fx + 0.06), y - h * 0.1);
    ctx.closePath(); ctx.fill();
  }
}

export function drawMud(ctx, x, y, w, h) {
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2, '#4a2e17');
  ellipse(ctx, x + w * 0.35, y + h * 0.45, w * 0.16, h * 0.3, '#5d3c20');
  ellipse(ctx, x + w * 0.66, y + h * 0.55, w * 0.12, h * 0.24, '#5d3c20');
}

export function drawOven(ctx, x, y, w, h) {
  rect(ctx, x, y, w, h, '#3c3f46');
  rect(ctx, x + w * 0.06, y + h * 0.06, w * 0.88, h * 0.88, '#2b2d33');
  // glowing door window with fire inside
  rect(ctx, x + w * 0.16, y + h * 0.3, w * 0.68, h * 0.5, '#571f0d');
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y + h * 0.8); ctx.lineTo(x + w * 0.38, y + h * 0.48); ctx.lineTo(x + w * 0.5, y + h * 0.72);
  ctx.lineTo(x + w * 0.6, y + h * 0.42); ctx.lineTo(x + w * 0.72, y + h * 0.8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffc93a';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.4, y + h * 0.8); ctx.lineTo(x + w * 0.5, y + h * 0.58); ctx.lineTo(x + w * 0.6, y + h * 0.8);
  ctx.closePath(); ctx.fill();
  // handle + knobs + chimney
  rect(ctx, x + w * 0.12, y + h * 0.2, w * 0.76, h * 0.05, '#c8ccd4');
  for (const kx of [0.22, 0.5, 0.78]) ellipse(ctx, x + w * kx, y + h * 0.13, w * 0.05, h * 0.035, '#c8ccd4');
  rect(ctx, x + w * 0.68, y - h * 0.16, w * 0.14, h * 0.17, '#55585f');
}

export function drawKnife(ctx, x, y, w, h, angle) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(angle);
  // blade
  ctx.fillStyle = '#d7dbe2';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(w * 0.18, -h * 0.32); ctx.lineTo(w * 0.3, 0); ctx.lineTo(w * 0.18, h * 0.2); ctx.lineTo(-w / 2, h * 0.12);
  ctx.closePath(); ctx.fill();
  // handle
  rect(ctx, w * 0.28, -h * 0.11, w * 0.24, h * 0.22, '#5d3a17');
  ctx.restore();
}

export function drawCorn(ctx, x, y, w, h, bob) {
  const cy = y + Math.sin(bob) * h * 0.08;
  ctx.save();
  ctx.translate(x + w / 2, cy + h / 2);
  ctx.rotate(0.5);
  ellipse(ctx, 0, 0, w * 0.26, h * 0.44, '#f2c230');
  ctx.strokeStyle = '#d9a41f';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(i * w * 0.12, -h * 0.4); ctx.lineTo(i * w * 0.12, h * 0.4); ctx.stroke();
  }
  // husk leaves
  ctx.fillStyle = '#4d8a3a';
  ctx.beginPath();
  ctx.moveTo(-w * 0.2, h * 0.2); ctx.lineTo(-w * 0.44, h * 0.52); ctx.lineTo(-w * 0.02, h * 0.44);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.2); ctx.lineTo(w * 0.44, h * 0.52); ctx.lineTo(w * 0.02, h * 0.44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawGate(ctx, x, y, w, h) {
  // two pines and a wooden sign: the edge of the forest, safety.
  for (const [px, s] of [[0.08, 1], [0.82, 1.15]]) {
    const bx = x + w * px, bw = w * 0.3 * s, bh = h * s;
    rect(ctx, bx + bw * 0.42, y + h - bh * 0.2, bw * 0.16, bh * 0.2, '#5d3a17');
    ctx.fillStyle = '#2e6b34';
    for (let i = 0; i < 3; i++) {
      const tw = bw * (1 - i * 0.24), ty = y + h - bh * 0.18 - i * bh * 0.26;
      ctx.beginPath();
      ctx.moveTo(bx + bw / 2 - tw / 2, ty); ctx.lineTo(bx + bw / 2 + tw / 2, ty); ctx.lineTo(bx + bw / 2, ty - bh * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }
  rect(ctx, x + w * 0.4, y + h * 0.52, w * 0.2, h * 0.07, '#7d5430');
  rect(ctx, x + w * 0.47, y + h * 0.58, w * 0.05, h * 0.42, '#7d5430');
  ctx.fillStyle = '#ffe9b0';
  ctx.font = `bold ${Math.round(h * 0.055)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + w * 0.5, y + h * 0.575);
}

export function drawHeart(ctx, x, y, s, filled) {
  ctx.fillStyle = filled ? '#e83a30' : 'rgba(40,16,12,0.55)';
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.32);
  ctx.bezierCurveTo(x, y, x + s * 0.5, y - s * 0.1, x + s * 0.5, y + s * 0.28);
  ctx.bezierCurveTo(x + s * 0.5, y - s * 0.1, x + s, y, x + s, y + s * 0.32);
  ctx.bezierCurveTo(x + s, y + s * 0.72, x + s * 0.55, y + s * 0.86, x + s * 0.5, y + s);
  ctx.bezierCurveTo(x + s * 0.45, y + s * 0.86, x, y + s * 0.72, x, y + s * 0.32);
  ctx.fill();
}
