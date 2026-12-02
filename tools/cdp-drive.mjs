// CDP driver for SOUND SWAP: screenshots, interactive playtest, size sweep.
// Run: node tools/cdp-drive.mjs shots     (3 screenshots -> /tmp/shots/*.png)
//      node tools/cdp-drive.mjs playtest  (full win session + edge cases +
//                                          one live timeout + restart/replay)
//      node tools/cdp-drive.mjs sweep     (overflow check at 3 sizes)
// The driver serves game/ with the repo's own serve.ts, drives the game only
// through the DOM (clicks / typing), and fails on ANY console error,
// exception, failed request, or HTTP >= 400. Exit 0 = clean.

import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { PAIRS } from "../game/src/words.js";

const CHROME =
  "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const PORT = 8081;
const BASE = `http://127.0.0.1:${PORT}`;
const MODE = process.argv[2] || "shots";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Processes started by main(), so the catch handler can clean them up.
let serverProc = null;
let chromeProc = null;

const errors = [];
function noteError(kind, detail) {
  errors.push(`${kind}: ${detail}`);
  console.log(`  !! ${kind}: ${detail}`);
}

// ---------- tiny CDP client (Node 24 global WebSocket) ----------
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

async function httpJson(url, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // not up yet
    }
    await sleep(250);
  }
  throw new Error(`could not fetch ${url}`);
}

async function waitForServer(url, tries = 40) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await sleep(250);
  }
  throw new Error(`server did not come up: ${url}`);
}

async function main() {
  // Start the game's own static server.
  const server = spawn("node", ["serve.ts", "--port", String(PORT)], {
    cwd: new URL("..", import.meta.url).pathname,
    stdio: ["ignore", "pipe", "pipe"],
  });
  serverProc = server;
  server.stdout.on("data", (d) => process.stdout.write(`[serve] ${d}`));
  server.stderr.on("data", (d) => process.stdout.write(`[serve:err] ${d}`));
  await waitForServer(`${BASE}/index.html`);

  // Start Chrome.
  const chrome = spawn(CHROME, [
    "--headless=new",
    "--remote-debugging-port=9222",
    "--no-sandbox",
    "--disable-gpu",
    "--user-data-dir=/tmp/ss-chrome-profile",
    "--window-size=1280,800",
    "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
  chromeProc = chrome;
  chrome.stderr.on("data", () => {}); // ignore chrome chatter
  const version = await httpJson("http://127.0.0.1:9222/json/version");
  const browser = new Cdp(version.webSocketDebuggerUrl);
  await browser.ready();
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params = {}) => browser.send(method, params, sessionId);

  const loadFired = { fired: false };
  browser.onEvent((msg) => {
    if (msg.method === "Page.loadEventFired") loadFired.fired = true;
    if (msg.method === "Runtime.exceptionThrown") {
      noteError("exception", msg.params.exceptionDetails?.text || JSON.stringify(msg.params).slice(0, 300));
    }
    if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
      noteError("console.error", msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
    }
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
      noteError("log.error", `${msg.params.entry.source}: ${msg.params.entry.text}`);
    }
    if (msg.method === "Network.loadingFailed") {
      noteError("network.failed", `${msg.params.errorText} (${msg.params.type})`);
    }
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
      noteError("http>=400", `${msg.params.response.status} ${msg.params.response.url}`);
    }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");

  async function navigate(url) {
    loadFired.fired = false;
    await send("Page.navigate", { url });
    for (let i = 0; i < 40; i += 1) {
      if (loadFired.fired) return;
      await sleep(250);
    }
    throw new Error(`load never fired for ${url}`);
  }

  async function evaluate(expression) {
    const res = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) throw new Error(`evaluate failed: ${JSON.stringify(res.exceptionDetails)}`);
    return res.result.value;
  }

  async function waitFor(expression, timeoutMs = 10000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return true;
      await sleep(200);
    }
    throw new Error(`waitFor timed out: ${expression}`);
  }

  async function shot(name) {
    const res = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(`/tmp/shots/${name}.png`, Buffer.from(res.data, "base64"));
    console.log(`  screenshot /tmp/shots/${name}.png`);
  }

  async function hud() {
    return evaluate(`JSON.stringify({
      round: document.querySelector('#hud-round').textContent,
      score: document.querySelector('#hud-score').textContent,
      time: document.querySelector('#hud-time-text').textContent,
      clue: document.querySelector('#clue').textContent,
      status: document.querySelector('#status-msg').textContent,
      guesses: document.querySelectorAll('.guess-row').length,
      input: document.querySelector('#guess-input').value,
      titleVisible: !document.querySelector('#screen-title').classList.contains('hidden'),
      playVisible: !document.querySelector('#screen-play').classList.contains('hidden'),
      pauseVisible: !document.querySelector('#screen-pause').classList.contains('hidden'),
      resultsVisible: !document.querySelector('#screen-results').classList.contains('hidden'),
    })`);
  }

  function pairForClue(clueText) {
    // clue text is "Clue: <clue>"
    const clue = clueText.replace(/^Clue: /, "");
    const pair = PAIRS.find((p) => p.clue === clue);
    if (!pair) throw new Error(`no pair for clue "${clue}"`);
    return pair;
  }

  async function setSize(w, h) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: h,
      deviceScaleFactor: 1,
      mobile: w < 700,
    });
  }

  mkdirSync("/tmp/shots", { recursive: true });

  if (MODE === "shots") {
    await setSize(1280, 800);
    for (const name of ["start", "play", "end"]) {
      console.log(`shot: ${name}`);
      await navigate(`${BASE}/index.html?shot=${name}&seed=7`);
      await waitFor("window.__shotReady === true");
      console.log(`  hud: ${await hud()}`);
      await shot(name);
    }
  } else if (MODE === "playtest") {
    await setSize(1280, 800);
    console.log("playtest: open title");
    await navigate(`${BASE}/index.html`);
    await waitFor("!document.querySelector('#screen-title').classList.contains('hidden')");
    console.log(`  hud: ${await hud()}`);

    console.log("playtest: start game");
    await evaluate("document.querySelector('#btn-start').click(); 'ok'");
    await sleep(300);
    console.log(`  hud: ${await hud()}`);

    // Edge case 1: empty guess.
    console.log("edge: empty guess");
    await evaluate("document.querySelector('#btn-submit').click(); 'ok'");
    await sleep(200);
    console.log(`  status: ${await evaluate("document.querySelector('#status-msg').textContent")}`);

    // Edge case 2: wrong word count.
    console.log("edge: wrong word count");
    await evaluate("document.querySelector('#guess-input').value = 'pack of lies'; document.querySelector('#btn-submit').click(); 'ok'");
    await sleep(200);
    console.log(`  status: ${await evaluate("document.querySelector('#status-msg').textContent")}`);

    // Edge case 3: wrong letter count (right word count, one word too short).
    console.log("edge: wrong letter count");
    const clueText = await evaluate("document.querySelector('#clue').textContent");
    const pair0 = pairForClue(clueText);
    const words0 = pair0.ans.split(" ");
    const shortGuess = [...words0.slice(0, -1), words0[words0.length - 1].slice(0, -1)].join(" ");
    await evaluate(`document.querySelector('#guess-input').value = ${JSON.stringify(shortGuess)}; document.querySelector('#btn-submit').click(); 'ok'`);
    await sleep(200);
    console.log(`  guess was: ${shortGuess}`);
    console.log(`  status: ${await evaluate("document.querySelector('#status-msg').textContent")}`);

    // Edge case 4: hint reveals a letter.
    console.log("edge: hint");
    await evaluate("document.querySelector('#btn-hint').click(); 'ok'");
    await sleep(200);
    console.log(`  hud: ${await hud()}`);
    console.log(`  hinted tiles: ${await evaluate("document.querySelectorAll('.tile.hinted').length")}`);

    // Edge case 5: pause freezes the timer, resume restarts it.
    console.log("edge: pause/resume");
    const t1 = await evaluate("document.querySelector('#hud-time-text').textContent");
    await evaluate("document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true})); 'ok'");
    await sleep(200);
    console.log(`  pause visible: ${await evaluate("!document.querySelector('#screen-pause').classList.contains('hidden')")}`);
    console.log(`  focused in modal: ${await evaluate("document.activeElement.id")}`);
    await sleep(2200);
    const t2 = await evaluate("document.querySelector('#hud-time-text').textContent");
    console.log(`  timer frozen while paused: ${t1} -> ${t2} (must be equal)`);
    if (t1 !== t2) noteError("pause", `timer moved while paused: ${t1} -> ${t2}`);
    await evaluate("document.querySelector('#btn-resume').click(); 'ok'");
    await sleep(200);
    console.log(`  pause hidden: ${await evaluate("document.querySelector('#screen-pause').classList.contains('hidden')")}`);

    // Win rounds 1-4 by typing the answer for each clue.
    for (let r = 1; r <= 4; r += 1) {
      const clue = await evaluate("document.querySelector('#clue').textContent");
      const pair = pairForClue(clue);
      console.log(`round ${r}: ${pair.src} -> ${pair.ans}`);
      await evaluate(`document.querySelector('#guess-input').value = ${JSON.stringify(pair.ans)}; document.querySelector('#btn-submit').click(); 'ok'`);
      await sleep(300);
      console.log(`  hud: ${await hud()}`);
    }
    // Round 5: let the timer run out (live timeout path), then it is the
    // last round, so the game ends with 4 solved + 1 failed.
    console.log("round 5: waiting for the live timer to run out (60s)...");
    await waitFor("document.querySelector('#screen-results').classList.contains('hidden') === false", 75000);
    const results = await evaluate(`JSON.stringify({
      total: document.querySelector('#results-total').textContent,
      best: document.querySelector('#results-best').textContent,
      items: [...document.querySelectorAll('#results-list li')].map((li) => li.textContent),
    })`);
    console.log(`  results: ${results}`);

    // Replay from the results screen.
    console.log("playtest: play again");
    await evaluate("document.querySelector('#btn-again').click(); 'ok'");
    await sleep(300);
    console.log(`  hud: ${await hud()}`);
    const clue = await evaluate("document.querySelector('#clue').textContent");
    const pair = pairForClue(clue);
    await evaluate(`document.querySelector('#guess-input').value = ${JSON.stringify(pair.ans)}; document.querySelector('#btn-submit').click(); 'ok'`);
    await sleep(300);
    console.log(`  replay round 1 solved, hud: ${await hud()}`);
    console.log("playtest done");
  } else if (MODE === "sweep") {
    mkdirSync("/tmp/sweep", { recursive: true });
    const sizes = [
      [1280, 720],
      [2560, 1080],
      [1080, 2340],
    ];
    for (const [w, h] of sizes) {
      for (const shotName of ["start", "play"]) {
        console.log(`sweep ${w}x${h} shot=${shotName}`);
        await setSize(w, h);
        await navigate(`${BASE}/index.html?shot=${shotName}&seed=7`);
        await waitFor("window.__shotReady === true");
        const overflow = await evaluate(`JSON.stringify({
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
          scrollH: document.documentElement.scrollHeight,
          innerH: window.innerHeight,
          hudRound: (() => { const r = document.querySelector('#hud-round').getBoundingClientRect(); return {x: r.x, y: r.y, right: r.right, bottom: r.bottom}; })(),
          hudScore: (() => { const r = document.querySelector('#hud-score').getBoundingClientRect(); return {x: r.x, y: r.y, right: r.right, bottom: r.bottom}; })(),
          title: (() => { const el = document.querySelector('#screen-title h1, #screen-play .clue'); if (!el) return null; const r = el.getBoundingClientRect(); return {x: r.x, y: r.y, right: r.right, bottom: r.bottom}; })(),
        })`);
        console.log(`  overflow: ${overflow}`);
        const o = JSON.parse(overflow);
        if (o.scrollW > o.innerW || o.scrollH > o.innerH) {
          noteError("overflow", `${w}x${h} ${shotName}: scroll ${o.scrollW}x${o.scrollH} vs viewport ${o.innerW}x${o.innerH}`);
        }
        const res = await send("Page.captureScreenshot", { format: "png" });
        writeFileSync(`/tmp/sweep/${w}x${h}-${shotName}.png`, Buffer.from(res.data, "base64"));
      }
    }
    await setSize(1280, 800);
  } else {
    throw new Error(`unknown mode: ${MODE}`);
  }

  console.log(`\nconsole/network errors collected: ${errors.length}`);
  for (const e of errors) console.log(`  - ${e}`);
  await browser.send("Target.closeTarget", { targetId });
  chrome.kill("SIGKILL");
  server.kill("SIGTERM");
  if (errors.length > 0) process.exit(1);
  console.log("cdp-drive OK");
}

main().catch((err) => {
  console.error(`cdp-drive FAILED: ${err.message}`);
  try { chromeProc?.kill("SIGKILL"); } catch { /* already gone */ }
  try { serverProc?.kill("SIGTERM"); } catch { /* already gone */ }
  process.exit(1);
});
