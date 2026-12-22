// Full-page screenshots + overflow/H1/console checks over raw CDP.
// Usage: node scripts/qa-screens.mjs http://127.0.0.1:3910 OUT_DIR
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import path from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:3910';
const OUT = process.argv[3] || 'qa';
/* The pinned chromium build number went stale (1248 was not installed while
   1254/1255 were), which made this script unrunnable without a manual CHROME=
   override. Resolve the newest installed build instead. */
function resolveChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const root = path.join(homedir(), '.cache/ms-playwright');
  const builds = existsSync(root)
    ? readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    : [];
  for (const b of builds) {
    const bin = path.join(root, b, 'chrome-linux64/chrome');
    if (existsSync(bin)) return bin;
  }
  throw new Error('No installed Playwright chromium found; set CHROME=<path to chrome>');
}
const CHROME = resolveChrome();
/* The site is two pages in the nav plus the two unlinked legal pages. */
const ROUTES = ['/', '/about/', '/privacy/', '/terms/'];
/* The four breakpoints the design bar requires a human to review by eye. */
const VIEWS = [['w1440', 1440, 900, 1, false], ['w810', 810, 1080, 2, true], ['w390', 390, 844, 2, true], ['w320', 320, 800, 2, true]];
mkdirSync(OUT, { recursive: true });

const prof = mkdtempSync(path.join(tmpdir(), 'sl-cdp-'));
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${prof}`, 'about:blank']);
const wsUrl = await new Promise((res, rej) => {
  chrome.stderr.on('data', (d) => { const m = String(d).match(/ws:\/\/[^\s]+/); if (m) res(m[0]); });
  setTimeout(() => rej(new Error('chrome did not start')), 15000);
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const events = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else events.push(m); });
const send = (method, params = {}, sessionId) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });

const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId: s } } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, s); await send('Runtime.enable', {}, s);
const report = [];
for (const [name, w, h, dpr, mobile] of VIEWS) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile }, s);
  for (const route of ROUTES) {
    events.length = 0;
    await send('Page.navigate', { url: BASE + route }, s);
    await new Promise((r) => setTimeout(r, 1800));
    const evalr = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const imgs=[...document.images]; return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, h1: document.querySelectorAll('h1').length, title: document.title, brokenImgs: imgs.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src), noAlt: imgs.filter(i=>!i.alt).length, robots: document.querySelector('meta[name=robots]')?.content, canonical: document.querySelector('link[rel=canonical]')?.href }; })()` }, s);
    const v = evalr.result.result.value;
    const errors = events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error')).map((e) => JSON.stringify(e.params).slice(0, 300));
    const fullH = Math.min(v.h, 9000);
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: fullH, deviceScaleFactor: dpr, mobile }, s);
    await new Promise((r) => setTimeout(r, 400));
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, s);
    const file = `${name}${route.replace(/\//g, '_') || '_'}.png`;
    writeFileSync(path.join(OUT, file), Buffer.from(shot.result.data, 'base64'));
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile }, s);
    report.push({ view: name, route, overflow: v.sw > v.cw, ...v, errors, file });
  }
}
writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
for (const r of report) console.log(r.view.padEnd(8), r.route.padEnd(40), 'overflow', r.overflow, 'h1', r.h1, 'broken', r.brokenImgs.length, 'noAlt', r.noAlt, 'errors', r.errors.length, r.robots);
ws.close(); chrome.kill();
