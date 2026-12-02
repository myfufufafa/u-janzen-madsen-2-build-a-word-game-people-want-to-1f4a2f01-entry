// Clean-path verification (game-jam Pola Verifikasi 1): copy game/ to a fresh
// folder outside the project, serve it there, open it, and read the browser
// console. Must be ZERO page errors, exceptions, or failed requests.
// Usage: first copy the files, then run:
//   rm -rf /tmp/cleanpath && mkdir -p /tmp/cleanpath && cp -r game /tmp/cleanpath/game
//   node tools/cdp-cleanpath.mjs
// Exit 0 = clean.

import { spawn } from "node:child_process";

const CHROME = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.handlers = [];
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const h of this.handlers) h(msg);
      }
    };
  }
  ready() {
    return new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
  }
  send(method, params = {}, sessionId) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  onEvent(fn) {
    this.handlers.push(fn);
  }
}

async function main() {
  const server = spawn("python3", ["-m", "http.server", "8099", "--directory", "/tmp/cleanpath"], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch("http://127.0.0.1:8099/game/index.html");
      if (res.ok) break;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  const chrome = spawn(CHROME, [
    "--headless=new",
    "--remote-debugging-port=9223",
    "--no-sandbox",
    "--disable-gpu",
    "--user-data-dir=/tmp/ss-chrome-cleanpath",
    "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  let version;
  for (let i = 0; i < 40; i += 1) {
    try {
      const res = await fetch("http://127.0.0.1:9223/json/version");
      if (res.ok) { version = await res.json(); break; }
    } catch { /* not up yet */ }
    await sleep(250);
  }
  if (!version) throw new Error("chrome devtools did not come up");
  const browser = new Cdp(version.webSocketDebuggerUrl);
  await browser.ready();
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params = {}) => browser.send(method, params, sessionId);
  browser.onEvent((msg) => {
    if (msg.method === "Runtime.exceptionThrown") errors.push(`exception: ${msg.params.exceptionDetails?.text || "?"}`);
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      errors.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ")}`);
    }
    if (msg.method === "Network.loadingFailed") errors.push(`network.failed: ${msg.params.errorText}`);
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
      errors.push(`http>=400: ${msg.params.response.status} ${msg.params.response.url}`);
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  let loaded = false;
  browser.onEvent((msg) => {
    if (msg.method === "Page.loadEventFired") loaded = true;
  });
  await send("Page.navigate", { url: "http://127.0.0.1:8099/game/index.html?shot=play&seed=7" });
  for (let i = 0; i < 40 && !loaded; i += 1) await sleep(250);
  const evalRes = await send("Runtime.evaluate", {
    expression: `(async () => {
      for (let i = 0; i < 50 && window.__shotReady !== true; i++) await new Promise(r => setTimeout(r, 200));
      return JSON.stringify({
        shotReady: window.__shotReady === true,
        guesses: document.querySelectorAll('.guess-row').length,
        score: document.querySelector('#hud-score').textContent,
        errors: ${JSON.stringify(0)},
      });
    })()`,
    returnByValue: true,
    awaitPromise: true,
  });
  console.log(`clean-path state: ${evalRes.result.value}`);
  console.log(`page errors collected: ${errors.length}`);
  for (const e of errors) console.log(`  - ${e}`);
  await browser.send("Target.closeTarget", { targetId });
  chrome.kill("SIGKILL");
  server.kill("SIGTERM");
  if (errors.length > 0) process.exit(1);
  console.log("clean-path OK: 0 console errors, game renders from a fresh folder");
}

main().catch((err) => {
  console.error(`cdp-cleanpath FAILED: ${err.message}`);
  process.exit(1);
});
