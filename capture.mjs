// capture.mjs — takes the screenshots listed in shots.json with headless
// Chromium over the DevTools protocol (Node standard library only).
// Serves game/ with serve.ts, opens each deterministic ?shot= scene at
// 1280x720, saves a JPEG, and reports page errors. Also smoke-tests play
// mode (Enter to start, Space to jump) and counts page exceptions.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 8123;
const DEBUG = 9333;

const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'ignore' });
const chrome = spawn(exe, [
  '--headless', '--disable-gpu', '--no-sandbox', `--remote-debugging-port=${DEBUG}`,
  '--window-size=1280,720', 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://localhost:${DEBUG}/json/version`);
      const info = await res.json();
      return new WebSocket(info.webSocketDebuggerUrl);
    } catch { await sleep(250); }
  }
  throw new Error('chromium debug port never came up');
}

try {
  const ws = await connect();
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let nextId = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) { pending.get(data.id)(data.result); pending.delete(data.id); }
    else if (data.method) events.push(data);
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve) => {
    const id = ++nextId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }, sessionId);

  async function errors() {
    return events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'))
      .map((e) => e.params.exceptionDetails?.exception?.description || e.params.args?.map((a) => a.value).join(' '));
  }

  for (const shot of shots) {
    events.length = 0;
    await send('Page.navigate', { url: `http://localhost:${PORT}/${shot.query}` }, sessionId);
    await sleep(600);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }, sessionId);
    const bytes = Buffer.from(data, 'base64');
    writeFileSync(join(here, 'screenshots', shot.name), bytes);
    console.log('shot', shot.name, bytes.length, 'bytes; errors:', (await errors()).length);
  }

  // play-mode smoke test
  events.length = 0;
  await send('Page.navigate', { url: `http://localhost:${PORT}/` }, sessionId);
  await sleep(500);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter' }, sessionId);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter' }, sessionId);
  await sleep(2200);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space' }, sessionId);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space' }, sessionId);
  await sleep(1500);
  const errs = await errors();
  console.log('play-mode errors:', errs.length, errs.slice(0, 3));
  ws.close();
} finally {
  chrome.kill();
  server.kill();
}
