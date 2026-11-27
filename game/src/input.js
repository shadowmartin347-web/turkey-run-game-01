// input.js — keyboard and pointer controls. Jump on Space / ArrowUp / W or
// a click/tap; duck on ArrowDown / S; Enter or a click starts and restarts.
// Callbacks fire on the press edge so the game answers at once.

export function createInput({ onJump, onDuckStart, onDuckEnd, onConfirm }) {
  const down = new Set();

  function press(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') onJump();
    else if (code === 'Enter') onConfirm();
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    down.add(event.code);
    if (event.code === 'ArrowDown' || event.code === 'KeyS') onDuckStart();
    else press(event.code);
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    down.delete(event.code);
    if (event.code === 'ArrowDown' || event.code === 'KeyS') onDuckEnd();
  });
  window.addEventListener('pointerdown', () => {
    onJump();
    onConfirm();
  });

  return { isDown: (code) => down.has(code) };
}
