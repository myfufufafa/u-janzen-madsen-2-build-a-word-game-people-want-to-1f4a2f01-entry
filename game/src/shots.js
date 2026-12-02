// SOUND SWAP — screenshot staging (?shot=start|play|end).
// Deterministic: fixed seed 7, scripted moves, timer frozen (no interval in
// shot mode). After painting, sets window.__shotReady = true, like the starter.
//   start — title screen with the rules + worked example.
//   play  — mid-game: round 2, one wrong guess row with per-letter feedback,
//           a partial answer typed in the input, 34 seconds left.
//           Score: round 1 solved with 40s left = 180; round 2 live projection
//           100 + 68 - 10 = 158; HUD total 338.
//   end   — results screen of a finished game (3 solved, 1 timed out, 1 solved).

import { start, submitGuess, useHint, tick, currentPair, emit, liveScore } from "./game.js";

// A valid wrong guess: the answer with its first letter changed, so the
// shape (word/letter counts) always matches and the row always renders.
function wrongGuessFor(pair) {
  const ans = pair.ans;
  return (ans[0] === "z" ? "q" : "z") + ans.slice(1);
}

function paintTwice() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

async function markReady() {
  await paintTwice();
  window.__shotReady = true;
}

export async function stageShot(name, game, renderer) {
  const { els } = renderer;
  if (name === "start") {
    // Title screen is the initial state; nothing to script.
    await markReady();
    return;
  }

  if (name === "play") {
    start(game);
    renderer.resetStack("screen-play");
    // Round 1: solve it fast (40s left) for 100 + 80 = 180 points.
    game.timeLeft = 40;
    submitGuess(game, currentPair(game).ans);
    // Round 2: one wrong guess, then type a partial answer.
    // 34s left; HUD total 338 (180 banked + 158 projected).
    const pair = currentPair(game);
    submitGuess(game, wrongGuessFor(pair));
    els.input.value = pair.ans.split(" ").slice(0, 2).join(" ");
    game.timeLeft = 34;
    emit(game, "time", { timeLeft: 34 });
    emit(game, "score", { total: liveScore(game) });
    await markReady();
    return;
  }

  if (name === "end") {
    start(game);
    // Round 1: solve with 50s left -> 100 + 100 = 200.
    game.timeLeft = 50;
    submitGuess(game, currentPair(game).ans);
    // Round 2: one wrong guess, then solve with 30s left -> 100 + 60 - 10 = 150.
    submitGuess(game, wrongGuessFor(currentPair(game)));
    game.timeLeft = 30;
    submitGuess(game, currentPair(game).ans);
    // Round 3: hint once, solve with 20s left -> 100 + 40 - 15 = 125.
    useHint(game);
    game.timeLeft = 20;
    submitGuess(game, currentPair(game).ans);
    // Round 4: time out -> 0 points.
    game.timeLeft = 1;
    tick(game);
    // Round 5: solve with 45s left -> 100 + 90 = 190. Total 665.
    game.timeLeft = 45;
    submitGuess(game, currentPair(game).ans);
    await markReady();
    return;
  }

  await markReady();
}
