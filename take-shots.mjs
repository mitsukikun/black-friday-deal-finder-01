// Take the entry's screenshots with the Playwright-cached Chromium.
// Usage: node take-shots.mjs [--port 8080]
// Reads shots.json (file, url path, width, height), loads each view from
// the local server, waits for window.__shotReady, captures a PNG, then
// converts it to a JPEG under 256 KiB with python3/PIL.
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SHOTS = JSON.parse(readFileSync(join(ROOT, 'shots.json'), 'utf8'));
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const PORT = Number(process.argv.includes('--port') ? process.argv[process.argv.indexOf('--port') + 1] : 8080);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function toJpeg(pngPath, jpgPath) {
  const script = `
import sys
from PIL import Image
png, jpg = sys.argv[1], sys.argv[2]
im = Image.open(png).convert("RGB")
for q in (88, 82, 76, 70, 62, 55):
    im.save(jpg, "JPEG", quality=q, optimize=True)
    import os
    if os.path.getsize(jpg) <= 262144:
        print(f"{jpg} quality={q} bytes={os.path.getsize(jpg)}")
        break
else:
    print(f"WARNING {jpg} still over 256 KiB: {os.path.getsize(jpg)}")
`;
  execFileSync('python3', ['-c', script, pngPath, jpgPath], { stdio: 'inherit' });
}

async function main() {
  const debugPort = 9339;
  const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${debugPort}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let version = null;
    for (let i = 0; i < 30 && !version; i += 1) {
      try { const r = await fetch(`http://127.0.0.1:${debugPort}/json/version`); if (r.ok) version = await r.json(); } catch { /* not up */ }
      if (!version) await sleep(200);
    }
    if (!version) throw new Error('Chromium debug endpoint never came up');
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0;
    const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.reject(new Error(JSON.stringify(d.error))) : p.resolve(d.result); } };
    const send = (method, params, sessionId) => new Promise((resolve, reject) => { const i = ++id; pend.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params: params || {}, sessionId })); });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId);
    await s('Runtime.enable');
    await s('Page.enable');
    mkdirSync(join(ROOT, 'screenshots'), { recursive: true });
    for (const shot of SHOTS) {
      await s('Emulation.setDeviceMetricsOverride', { width: shot.viewport.width, height: shot.viewport.height, deviceScaleFactor: 1, mobile: shot.viewport.width < 600 });
      await s('Page.navigate', { url: `http://127.0.0.1:${PORT}/${shot.path}` });
      await sleep(1200);
      const ready = await s('Runtime.evaluate', { expression: 'window.__shotReady', returnByValue: true });
      const cards = await s('Runtime.evaluate', { expression: 'document.querySelectorAll(".card").length', returnByValue: true });
      console.log(`${shot.file} ready=${ready.result.value} cards=${cards.result.value}`);
      const { data } = await s('Page.captureScreenshot', { format: 'png' });
      const png = join(ROOT, 'screenshots', shot.file.replace(/\.jpg$/i, '.png'));
      writeFileSync(png, Buffer.from(data, 'base64'));
      toJpeg(png, join(ROOT, 'screenshots', shot.file));
    }
    await send('Target.closeTarget', { targetId });
    console.log('Screenshots written to screenshots/.');
  } finally { try { chrome.kill('SIGKILL'); } catch { /* gone */ } }
}

main().catch((err) => { console.error('TAKE-SHOTS ERROR:', err); process.exit(1); });
