// SOUND SWAP — DOM rendering + screen stack + event-driven HUD (game-ui-ux).
// HUD is a DOM overlay with anchors (top-left round, top-right score,
// top-center timer, bottom-center pause) — never hard-coded coordinates.
// One scaling policy: reference 1920x1080, expand (see applyUiScale).
// Screens are a stack: title -> play -> pause (modal) -> results; only the top
// screen takes input, and focus returns to the screen below when one closes.
// The HUD is driven by game events, never by polling. Every screen focuses
// one control when opened; the pause modal traps Tab inside it.
// Text contrast is >= 4.5:1 (checked by tools/check-contrast.mjs).

import {
  ROUNDS,
  ROUND_SECONDS,
  currentPair,
  liveScore,
  start,
  reshuffle,
  submitGuess,
  useHint,
  pauseGame,
  resumeGame,
  quitToTitle,
} from "./game.js";
import { splitWords } from "./feedback.js";
import {
  pop,
  shake,
  flash,
  floatScore,
  confetti,
  sfx,
  setReduceMotion,
  setMuted,
  isReduceMotion,
} from "./juice.js";

const BEST_KEY = "soundswap-best";

function $(id) {
  return document.getElementById(id);
}

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage is decoration; never break the game.
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function createRenderer(game) {
  const els = {
    app: $("app"),
    hud: $("hud"),
    hudRound: $("hud-round"),
    hudScore: $("hud-score"),
    hudTimeText: $("hud-time-text"),
    hudTimeFill: $("hud-time-fill"),
    title: $("screen-title"),
    play: $("screen-play"),
    pause: $("screen-pause"),
    results: $("screen-results"),
    clue: $("clue"),
    blanks: $("answer-blanks"),
    guesses: $("guesses"),
    input: $("guess-input"),
    statusMsg: $("status-msg"),
    live: $("live"),
    resultsList: $("results-list"),
    resultsTotal: $("results-total"),
    resultsBest: $("results-best"),
    bestScore: $("best-score"),
    btnStart: $("btn-start"),
    btnSubmit: $("btn-submit"),
    btnHint: $("btn-hint"),
    btnPause: $("btn-pause"),
    btnResume: $("btn-resume"),
    btnRestart: $("btn-restart"),
    btnQuit: $("btn-quit"),
    btnAgain: $("btn-again"),
    btnTitle2: $("btn-title2"),
    toggleMotion: $("toggle-motion"),
    toggleSound: $("toggle-sound"),
  };

  // ---------- screen stack ----------
  const stack = [];
  function focusFirst(container) {
    const el =
      container.querySelector("[data-autofocus]") ||
      container.querySelector("button, input, [tabindex]:not([tabindex='-1'])");
    if (el) el.focus();
  }
  function showScreen(id) {
    const top = stack[stack.length - 1];
    if (top) $(top).classList.add("hidden");
    stack.push(id);
    const el = $(id);
    el.classList.remove("hidden");
    focusFirst(el);
  }
  function popScreen() {
    const closed = stack.pop();
    if (closed) $(closed).classList.add("hidden");
    const top = stack[stack.length - 1];
    if (top) {
      const el = $(top);
      el.classList.remove("hidden");
      focusFirst(el);
    }
    return closed;
  }
  function resetStack(id) {
    while (stack.length) {
      const closed = stack.pop();
      $(closed).classList.add("hidden");
    }
    showScreen(id);
  }

  // Focus trap for the pause modal: Tab never leaves it while open.
  els.pause.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = [...els.pause.querySelectorAll("button")].filter((b) => !b.disabled);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ---------- HUD (event-driven) ----------
  function updateRound() {
    els.hudRound.textContent = `Round ${game.round + 1} / ${ROUNDS}`;
  }
  function updateScore() {
    els.hudScore.textContent = `Score ${liveScore(game)}`;
  }
  function updateTime() {
    els.hudTimeText.textContent = formatTime(game.timeLeft);
    const ratio = Math.max(0, Math.min(1, game.timeLeft / ROUND_SECONDS));
    els.hudTimeFill.style.width = `${ratio * 100}%`;
    els.hudTimeFill.classList.toggle("low", game.timeLeft <= 10);
  }

  // ---------- play screen ----------
  function renderBlanks() {
    const pair = currentPair(game);
    const answerWords = splitWords(pair.ans);
    els.blanks.innerHTML = "";
    const revealed = new Set(game.revealed.map((r) => `${r.word}:${r.index}`));
    answerWords.forEach((word, wi) => {
      const group = document.createElement("span");
      group.className = "word-group";
      [...word].forEach((letter, li) => {
        const tile = document.createElement("span");
        tile.className = "tile blank";
        if (revealed.has(`${wi}:${li}`)) {
          tile.textContent = letter.toUpperCase();
          tile.classList.add("hinted");
        } else {
          tile.textContent = "";
        }
        group.appendChild(tile);
      });
      els.blanks.appendChild(group);
    });
  }

  function renderGuessRow(scored) {
    const row = document.createElement("div");
    row.className = "guess-row";
    scored.words.forEach((word) => {
      const group = document.createElement("span");
      group.className = "word-group";
      [...word.guess].forEach((letter, i) => {
        const tile = document.createElement("span");
        tile.className = `tile ${word.letters[i]}`;
        tile.textContent = letter.toUpperCase();
        group.appendChild(tile);
      });
      row.appendChild(group);
    });
    els.guesses.appendChild(row);
    pop(row);
    return row;
  }

  function announce(msg) {
    els.live.textContent = msg;
    els.statusMsg.textContent = msg;
  }

  function renderRound() {
    const pair = currentPair(game);
    els.clue.textContent = `Clue: ${pair.clue}`;
    els.guesses.innerHTML = "";
    els.input.value = "";
    els.input.placeholder = `Type the swapped phrase — ${splitWords(pair.ans)
      .map((w) => "_".repeat(w.length))
      .join(" ")}`;
    renderBlanks();
    updateRound();
    updateTime();
    updateScore();
    announce(`Round ${game.round + 1}: ${pair.src}`);
  }

  // ---------- results screen ----------
  function renderResults(detail) {
    els.resultsList.innerHTML = "";
    detail.results.forEach((r, i) => {
      const item = document.createElement("li");
      const mark = r.solved ? "✓" : "✗";
      item.innerHTML =
        `<span class="res-round">Round ${i + 1}</span> ` +
        `<span class="res-pair">${r.pair.src} → ${r.pair.ans}</span> ` +
        `<span class="res-points">${mark} ${r.points} pts</span>`;
      els.resultsList.appendChild(item);
    });
    els.resultsTotal.textContent = `Total score: ${detail.total}`;
    const best = loadBest();
    if (detail.total > best) {
      saveBest(detail.total);
      els.resultsBest.textContent = `New best score! (was ${best})`;
    } else {
      els.resultsBest.textContent = `Best score: ${Math.max(best, detail.total)}`;
    }
  }

  // ---------- game events -> HUD / screens ----------
  const on = (event, fn) => (game.listeners[event] ||= []).push(fn);

  on("round", () => renderRound());
  on("score", () => updateScore());
  on("time", () => updateTime());
  on("guess", ({ scored }) => {
    const row = renderGuessRow(scored);
    if (scored.solved) {
      flash(row, "good");
      sfx.tick();
    } else {
      shake(els.input);
      flash(row, "bad");
      sfx.thud();
      announce(`Not quite — ${game.wrong} wrong guess${game.wrong === 1 ? "" : "es"} this round.`);
    }
  });
  on("hint", ({ hint }) => {
    renderBlanks();
    announce(`Hint: the letter ${hint.letter.toUpperCase()} is in word ${hint.word + 1}. −15 points.`);
  });
  on("round-end", ({ solved, points }) => {
    if (solved) {
      sfx.chime();
      floatScore(els.hudScore, `+${points}`);
      announce(`Solved! +${points} points.`);
    } else {
      announce(`Time up! The answer was: ${currentPair(game).ans}. 0 points.`);
    }
  });
  on("over", (detail) => {
    renderResults(detail);
    // The HUD shows the live projection while playing; once the game is
    // over it must show the final banked total, not a projection.
    updateScore();
    updateTime();
    resetStack("screen-results");
    sfx.fanfare();
    confetti(els.results);
    announce(`Game over! Total score ${detail.total}.`);
  });
  on("pause", () => showScreen("screen-pause"));
  on("resume", () => popScreen());
  on("title", () => {
    resetStack("screen-title");
    refreshBest();
  });

  // ---------- controls ----------
  function refreshBest() {
    const best = loadBest();
    els.bestScore.textContent = best > 0 ? `Best score: ${best}` : "No games played yet — good luck!";
  }

  function doStart() {
    reshuffle(game); // fresh 5 pairs every time, including "Play again"
    start(game);
    resetStack("screen-play");
    els.input.focus();
  }

  els.btnStart.addEventListener("click", doStart);
  els.btnAgain.addEventListener("click", doStart);
  els.btnRestart.addEventListener("click", () => {
    popScreen();
    doStart();
  });
  els.btnQuit.addEventListener("click", () => {
    quitToTitle(game);
  });
  els.btnTitle2.addEventListener("click", () => {
    quitToTitle(game);
  });
  els.btnPause.addEventListener("click", () => pauseGame(game));
  els.btnResume.addEventListener("click", () => resumeGame(game));

  els.btnSubmit.addEventListener("click", () => {
    const text = els.input.value;
    const res = submitGuess(game, text);
    if (!res.ok) {
      if (res.reason === "empty") {
        announce("Type a phrase first, then press Enter.");
      } else if (res.reason === "word-count") {
        announce(`That phrase has ${res.got} words — the answer has ${res.expected}.`);
      } else if (res.reason === "letter-count") {
        announce(`Word ${res.word} should have ${res.expected} letters, not ${res.got}.`);
      }
      shake(els.input);
      return;
    }
    if (!res.solved) els.input.value = "";
  });

  els.btnHint.addEventListener("click", () => {
    const hint = useHint(game);
    if (!hint) announce("Every letter is already revealed.");
  });

  // Accessibility toggles.
  els.toggleMotion.addEventListener("click", () => {
    const on = !isReduceMotion();
    setReduceMotion(on);
    els.toggleMotion.textContent = on ? "Motion: reduced" : "Motion: full";
    els.toggleMotion.setAttribute("aria-pressed", String(on));
  });
  els.toggleSound.addEventListener("click", () => {
    const btn = els.toggleSound;
    const nowMuted = btn.getAttribute("aria-pressed") !== "true";
    setMuted(nowMuted);
    btn.textContent = nowMuted ? "Sound: off" : "Sound: on";
    btn.setAttribute("aria-pressed", String(nowMuted));
  });

  // ---------- scaling: one policy, reference 1920x1080, expand ----------
  function applyUiScale() {
    const scale = Math.min(
      window.innerWidth / 1920,
      window.innerHeight / 1080,
    );
    const clamped = Math.max(0.45, Math.min(1.4, scale));
    document.documentElement.style.setProperty("--ui-scale", String(clamped));
  }
  window.addEventListener("resize", applyUiScale);
  applyUiScale();

  // Keyboard shortcuts (when not typing in the input).
  document.addEventListener("keydown", (e) => {
    const typing = document.activeElement === els.input;
    if (e.key === "Escape" || (e.key.toLowerCase() === "p" && !typing)) {
      if (game.status === "play") pauseGame(game);
      else if (game.status === "pause") resumeGame(game);
    }
    if (e.key.toLowerCase() === "h" && !typing && game.status === "play") {
      useHint(game);
    }
  });

  // Init: respect the OS reduce-motion preference by default.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setReduceMotion(true);
    els.toggleMotion.textContent = "Motion: reduced";
    els.toggleMotion.setAttribute("aria-pressed", "true");
  }
  refreshBest();
  resetStack("screen-title");
  updateRound();
  updateScore();
  updateTime();

  return { showScreen, popScreen, resetStack, renderRound, renderBlanks, announce, els };
}
