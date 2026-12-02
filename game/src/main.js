// SOUND SWAP — boot + input wiring.
// ?shot=start|play|end stages a deterministic scene (fixed seed 7, frozen
// timer) for screenshots and sets window.__shotReady. Without ?shot=, the
// game starts on the title screen and the 1-second timer interval only runs
// while status is "play" (it pauses with the game).

import { createGame, tick } from "./game.js";
import { createRenderer } from "./render.js";
import { stageShot } from "./shots.js";
import { unlockAudio } from "./juice.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");
const seedParam = Number(params.get("seed"));
// Shots are deterministic (seed 7 unless ?seed= says otherwise). A normal
// game deals a fresh random shuffle every time — including "Play again" —
// so replaying never repeats the same 5 rounds.
const seed = shot
  ? Number.isFinite(seedParam) && seedParam > 0
    ? seedParam
    : 7
  : Number.isFinite(seedParam) && seedParam > 0
    ? seedParam
    : undefined;

const game = createGame(seed);
const renderer = createRenderer(game);

// Audio needs a user gesture; unlock on the first one.
window.addEventListener("pointerdown", unlockAudio, { once: true });
window.addEventListener("keydown", unlockAudio, { once: true });

// Enter in the guess box submits (the form is not used, so handle it here).
renderer.els.input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    renderer.els.btnSubmit.click();
  }
});

if (shot) {
  // Shot mode: deterministic scene, frozen timer, no interval.
  void stageShot(shot, game, renderer);
} else {
  window.setInterval(() => {
    if (game.status === "play") tick(game);
  }, 1000);
}
