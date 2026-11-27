// audio.js — small synthesized sounds with WebAudio: no audio files, every
// effect is an oscillator blip shaped at play time. The context is created
// lazily on the first user gesture so the game stays silent until played.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freqFrom, freqTo, seconds, type = 'square', volume = 0.05) {
  const ac = ensureContext();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds);
}

export const sfx = {
  jump() { blip(320, 660, 0.14, 'square', 0.04); },
  doubleJump() { blip(520, 940, 0.13, 'square', 0.04); },
  corn() { blip(880, 1320, 0.09, 'triangle', 0.06); },
  stumble() { blip(220, 70, 0.25, 'sawtooth', 0.07); },
  knife() { blip(1800, 300, 0.12, 'sawtooth', 0.03); },
  caught() { blip(392, 392, 0.16, 'triangle', 0.06); setTimeout(() => blip(330, 330, 0.16, 'triangle', 0.06), 150); setTimeout(() => blip(262, 196, 0.34, 'triangle', 0.06), 300); },
  escaped() { blip(523, 523, 0.11, 'triangle', 0.06); setTimeout(() => blip(659, 659, 0.11, 'triangle', 0.06), 110); setTimeout(() => blip(784, 1046, 0.24, 'triangle', 0.06), 220); },
};
