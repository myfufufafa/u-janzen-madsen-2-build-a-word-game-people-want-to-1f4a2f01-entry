// SOUND SWAP — juice (game-feel) on discrete events, one tier per event.
//   correct guess  -> pop (easeOutBack) + green flash + tick beep
//   wrong guess    -> small shake + red flash + low thud
//   round solved   -> floating "+N" score + chime
//   game over      -> confetti burst + fanfare
// Animations are CSS classes (style.css); this file only adds/removes them.
// Reduce motion / reduce flash (body.reduce-motion) turns every effect into an
// instant state change. Sound is WebAudio oscillators only — no audio files —
// and is created lazily on the first user gesture, with a mute toggle.

export const easings = {
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  // Overshoot for pops: passes 1 then settles (game-feel Pola 3).
  easeOutBack: (t) => {
    const c = 1.70158;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
};

let reduceMotion = false;
let muted = false;
let audioCtx = null;

export function setReduceMotion(on) {
  reduceMotion = !!on;
  document.body.classList.toggle("reduce-motion", reduceMotion);
}

export function isReduceMotion() {
  return reduceMotion;
}

export function setMuted(on) {
  muted = !!on;
}

export function isMuted() {
  return muted;
}

// Retrigger a CSS animation class on an element (restart from frame 0).
function retrigger(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth; // reflow so the animation restarts
  el.classList.add(cls);
}

export function pop(el) {
  if (reduceMotion || !el) return;
  retrigger(el, "juice-pop");
}

export function shake(el) {
  if (reduceMotion || !el) return;
  retrigger(el, "juice-shake");
}

export function flash(el, kind) {
  if (!el) return;
  const cls = kind === "good" ? "juice-flash-good" : "juice-flash-bad";
  if (reduceMotion) {
    // No flash: brief tint instead (WCAG 2.3.1 — never flash > 3x/second).
    el.classList.add("juice-tint");
    window.setTimeout(() => el.classList.remove("juice-tint"), 160);
    return;
  }
  retrigger(el, cls);
}

// Floating "+N" score chip that rises and fades, then removes itself.
export function floatScore(anchorEl, text) {
  if (!anchorEl) return;
  const chip = document.createElement("span");
  chip.className = "float-score";
  chip.textContent = text;
  anchorEl.appendChild(chip);
  window.setTimeout(() => chip.remove(), reduceMotion ? 0 : 900);
}

// Small CSS confetti burst at game over (a dozen divs, random directions).
export function confetti(container) {
  if (!container) return;
  if (reduceMotion) return;
  const colors = ["#f2c14e", "#4ade80", "#fbbf24", "#7dd3fc", "#f472b6"];
  for (let i = 0; i < 24; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 320}px`);
    piece.style.setProperty("--dy", `${-40 - Math.random() * 160}px`);
    piece.style.setProperty("--rot", `${Math.random() * 540 - 270}deg`);
    piece.style.background = colors[i % colors.length];
    container.appendChild(piece);
    window.setTimeout(() => piece.remove(), 1400);
  }
}

// --- Sound: WebAudio oscillator beeps, no files. ---
export function unlockAudio() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
}

function beep(freq, durMs, type = "sine", gain = 0.08) {
  if (muted || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durMs / 1000);
    osc.connect(amp);
    amp.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durMs / 1000);
  } catch {
    // Audio is decoration; never break the game.
  }
}

export const sfx = {
  tick() {
    beep(880, 90, "sine", 0.07);
  },
  thud() {
    beep(140, 140, "triangle", 0.1);
  },
  chime() {
    beep(660, 120, "sine", 0.08);
    window.setTimeout(() => beep(990, 180, "sine", 0.08), 110);
  },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) =>
      window.setTimeout(() => beep(f, 220, "sine", 0.09), i * 130),
    );
  },
};
