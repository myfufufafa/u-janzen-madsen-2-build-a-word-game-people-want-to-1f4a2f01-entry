// SOUND SWAP — game state machine (pure logic, no DOM).
// One game = 5 rounds. Each round: one spoonerism pair, 60 seconds.
// Scoring (the same numbers the HUD and the results screen show):
//   solved round = 100 base + 2 per second left - 10 per wrong guess - 15 per hint
//   failed round (timer runs out) = 0
//   total = sum of the 5 round scores, never below 0.
// The HUD score is live: completed rounds' points + the current round's
// projected score, so the number on screen always matches the final total.

import { PAIRS } from "./words.js";
import { mulberry32, shuffle } from "./random.js";
import { scoreGuess, splitWords } from "./feedback.js";

export const ROUNDS = 5;
export const ROUND_SECONDS = 60;
export const BASE_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const WRONG_GUESS_PENALTY = 10;
export const HINT_COST = 15;

export function createGame(seed = (Date.now() % 2147483647) || 7) {
  const rng = mulberry32(seed);
  const picked = shuffle([...PAIRS], rng).slice(0, ROUNDS);
  const game = {
    seed,
    pairs: picked,
    round: 0,
    score: 0,
    status: "title", // title | play | pause | over
    timeLeft: ROUND_SECONDS,
    wrong: 0,
    hints: 0,
    revealed: [], // [{ word, index, letter }] — hinted letters this round
    guesses: [], // scored guess rows this round
    results: [], // per round: { pair, solved, points, wrong, hints, timeLeft }
    listeners: Object.create(null),
  };
  return game;
}

export function on(game, event, fn) {
  (game.listeners[event] ||= []).push(fn);
}

export function emit(game, event, detail) {
  for (const fn of game.listeners[event] || []) fn(detail);
}

export function currentPair(game) {
  return game.pairs[game.round];
}

// Deal a fresh set of 5 pairs (a new random seed) on the SAME game object,
// so the renderer's event listeners survive. "Play again" and "Restart"
// always get a new shuffle — replaying never repeats the same 5 rounds.
export function reshuffle(game, seed = (Date.now() % 2147483647) || 7) {
  const rng = mulberry32(seed);
  game.seed = seed;
  game.pairs = shuffle([...PAIRS], rng).slice(0, ROUNDS);
}

export function roundScore(game) {
  return Math.max(
    0,
    BASE_POINTS +
      game.timeLeft * TIME_BONUS_PER_SECOND -
      game.wrong * WRONG_GUESS_PENALTY -
      game.hints * HINT_COST,
  );
}

// Live score shown in the HUD: banked points + this round's projection.
export function liveScore(game) {
  return game.score + (game.status === "play" || game.status === "pause" ? roundScore(game) : 0);
}

export function start(game) {
  game.round = 0;
  game.score = 0;
  game.results = [];
  game.status = "play";
  resetRound(game);
  emit(game, "round", { round: game.round, pair: currentPair(game) });
  emit(game, "score", { total: liveScore(game) });
  emit(game, "time", { timeLeft: game.timeLeft });
}

export function resetRound(game) {
  game.timeLeft = ROUND_SECONDS;
  game.wrong = 0;
  game.hints = 0;
  game.revealed = [];
  game.guesses = [];
}

export function submitGuess(game, text) {
  if (game.status !== "play") return { ok: false, reason: "not-playing" };
  const scored = scoreGuess(text, currentPair(game).ans);
  if (!scored.ok) return scored;
  game.guesses.push(scored);
  if (scored.solved) {
    emit(game, "guess", { scored, wrong: game.wrong });
    finishRound(game, true);
    return { ...scored, solved: true };
  }
  game.wrong += 1;
  emit(game, "guess", { scored, wrong: game.wrong });
  emit(game, "score", { total: liveScore(game) });
  return { ...scored, solved: false };
}

export function useHint(game) {
  if (game.status !== "play") return null;
  const answerWords = splitWords(currentPair(game).ans);
  const shown = new Set(game.revealed.map((r) => `${r.word}:${r.index}`));
  for (let w = 0; w < answerWords.length; w += 1) {
    for (let i = 0; i < answerWords[w].length; i += 1) {
      if (!shown.has(`${w}:${i}`)) {
        const hint = { word: w, index: i, letter: answerWords[w][i] };
        game.revealed.push(hint);
        game.hints += 1;
        emit(game, "hint", { hint, hints: game.hints });
        emit(game, "score", { total: liveScore(game) });
        return hint;
      }
    }
  }
  return null; // every letter already revealed
}

export function tick(game) {
  if (game.status !== "play") return;
  game.timeLeft -= 1;
  emit(game, "time", { timeLeft: game.timeLeft });
  if (game.timeLeft <= 0) finishRound(game, false);
}

function finishRound(game, solved) {
  const points = solved ? roundScore(game) : 0;
  game.score += points;
  game.results.push({
    pair: currentPair(game),
    solved,
    points,
    wrong: game.wrong,
    hints: game.hints,
    timeLeft: game.timeLeft,
  });
  emit(game, "round-end", {
    round: game.round,
    solved,
    points,
    total: game.score,
  });
  if (game.round + 1 >= ROUNDS) {
    game.status = "over";
    emit(game, "over", { total: game.score, results: game.results });
    return;
  }
  game.round += 1;
  resetRound(game);
  emit(game, "round", { round: game.round, pair: currentPair(game) });
  emit(game, "score", { total: liveScore(game) });
  emit(game, "time", { timeLeft: game.timeLeft });
}

export function pauseGame(game) {
  if (game.status !== "play") return false;
  game.status = "pause";
  emit(game, "pause", {});
  return true;
}

export function resumeGame(game) {
  if (game.status !== "pause") return false;
  game.status = "play";
  emit(game, "resume", {});
  return true;
}

export function quitToTitle(game) {
  game.status = "title";
  emit(game, "title", {});
}
