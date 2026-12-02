// Logic tests for SOUND SWAP (pure modules, no DOM).
// Run: node tools/test-logic.mjs  — run it twice; both runs must print the
// same totals (the game is seeded, so a scripted session is deterministic).
// Exit 0 = all assertions pass.

import { scoreWord, scoreGuess } from "../game/src/feedback.js";
import {
  createGame,
  start,
  reshuffle,
  submitGuess,
  useHint,
  tick,
  pauseGame,
  resumeGame,
  currentPair,
  liveScore,
  ROUNDS,
  ROUND_SECONDS,
} from "../game/src/game.js";
import { mulberry32, shuffle } from "../game/src/random.js";

let failures = 0;
function check(name, cond, extra = "") {
  if (!cond) {
    failures += 1;
    console.log(`FAIL  ${name}${extra ? ` — ${extra}` : ""}`);
  } else {
    console.log(`PASS  ${name}`);
  }
}

// --- feedback: exact match ---
check(
  "scoreWord exact match",
  JSON.stringify(scoreWord("lies", "lies")) === '["correct","correct","correct","correct"]',
);
// --- feedback: duplicates handled (standard two-pass) ---
// guess "sassy" vs answer "glass": s present, a present, s absent (only one s
// left after the correct s at position 4), s correct, y absent.
check(
  "scoreWord duplicate letters",
  JSON.stringify(scoreWord("sassy", "glass")) ===
    '["present","present","absent","correct","absent"]',
  JSON.stringify(scoreWord("sassy", "glass")),
);
// --- feedback: shape errors ---
check("scoreGuess empty", scoreGuess("   ", "a pack of lies").reason === "empty");
check(
  "scoreGuess word-count",
  scoreGuess("pack of lies", "a pack of lies").reason === "word-count",
);
check(
  "scoreGuess letter-count",
  scoreGuess("a pack of lie", "a pack of lies").reason === "letter-count",
);
const ok = scoreGuess("a pack of lies", "a pack of lies");
check("scoreGuess solved", ok.ok === true && ok.solved === true);

// --- random: seeded shuffle is deterministic and non-mutating ---
const rngA = mulberry32(7);
const rngB = mulberry32(7);
const base = [1, 2, 3, 4, 5, 6, 7, 8];
const s1 = shuffle(base, rngA);
const s2 = shuffle(base, rngB);
check("shuffle deterministic", JSON.stringify(s1) === JSON.stringify(s2));
check("shuffle does not mutate", JSON.stringify(base) === "[1,2,3,4,5,6,7,8]");

// --- game: a scripted win session (solve every round at once) ---
function playWin(seed) {
  const game = createGame(seed);
  start(game);
  const scores = [];
  for (let r = 0; r < ROUNDS; r += 1) {
    check(`win session round ${r + 1} has 60s`, game.timeLeft === ROUND_SECONDS);
    const res = submitGuess(game, currentPair(game).ans);
    check(`win session round ${r + 1} solved`, res.solved === true);
    scores.push(game.results[r].points);
  }
  check("win session status over", game.status === "over");
  check("win session 5 results", game.results.length === ROUNDS);
  check("win session total = 5 x 220", game.score === 5 * 220, `got ${game.score}`);
  return game.score;
}
const winTotal1 = playWin(7);
const winTotal2 = playWin(7);
check("win session deterministic across runs", winTotal1 === winTotal2);

// --- game: wrong guess penalty + hint cost ---
// The wrong guess must match the answer's shape (same word/letter counts):
// take the answer and change the first letter of its first word.
{
  const game = createGame(11);
  start(game);
  const before = liveScore(game); // 100 + 60*2 = 220
  check("live score at round start", before === 220, `got ${before}`);
  const ans = currentPair(game).ans;
  const first = ans[0] === "z" ? "q" : "z";
  const wrongGuess = first + ans.slice(1);
  const wrong = submitGuess(game, wrongGuess);
  check("constructed wrong guess is valid", wrong.ok === true && wrong.solved === false);
  check("wrong guess costs 10", liveScore(game) === 210, `got ${liveScore(game)}`);
  const hint = useHint(game);
  check("hint reveals a letter", hint !== null && typeof hint.letter === "string");
  check("hint costs 15", liveScore(game) === 195, `got ${liveScore(game)}`);
  const solved = submitGuess(game, currentPair(game).ans);
  check("round solves after hint", solved.solved === true);
  check("round points = 195", game.results[0].points === 195, `got ${game.results[0].points}`);
}

// --- game: a source phrase whose letter counts differ is rejected ---
// (spoonerisms change lengths, e.g. "flock of bats" vs "block of flats")
check(
  "src phrase with different letter counts is rejected",
  scoreGuess("flock of bats", "block of flats").reason === "letter-count",
);

// --- game: timeout scores 0 and advances ---
{
  const game = createGame(13);
  start(game);
  for (let i = 0; i < ROUND_SECONDS; i += 1) tick(game);
  check("timeout round failed", game.results[0].solved === false);
  check("timeout round 0 points", game.results[0].points === 0);
  check("timeout advances to round 2", game.round === 1);
  check("timeout resets timer", game.timeLeft === ROUND_SECONDS);
}

// --- game: pause freezes the timer, resume restores it ---
{
  const game = createGame(17);
  start(game);
  check("pause works", pauseGame(game) === true);
  tick(game);
  check("tick while paused does nothing", game.timeLeft === ROUND_SECONDS);
  check("resume works", resumeGame(game) === true);
  tick(game);
  check("tick after resume counts", game.timeLeft === ROUND_SECONDS - 1);
}

// --- game: a scripted lose session (time out every round) ---
{
  const game = createGame(19);
  start(game);
  for (let r = 0; r < ROUNDS; r += 1) {
    for (let i = 0; i < ROUND_SECONDS; i += 1) tick(game);
  }
  check("lose session status over", game.status === "over");
  check("lose session total 0", game.score === 0);
  check("lose session all failed", game.results.every((r) => r.solved === false));
}

// --- game: reshuffle deals a different set of pairs ---
{
  const game = createGame(7);
  const before = game.pairs.map((p) => p.src).join("|");
  reshuffle(game, 99);
  const after = game.pairs.map((p) => p.src).join("|");
  check("reshuffle changes the pairs", before !== after, `${before} vs ${after}`);
  check("reshuffle keeps 5 pairs", game.pairs.length === ROUNDS);
  check("reshuffle keeps pairs unique", new Set(game.pairs.map((p) => p.src)).size === ROUNDS);
}

// --- game: guess when not playing is rejected ---
{
  const game = createGame(23);
  const res = submitGuess(game, "a pack of lies");
  check("guess before start rejected", res.ok === false && res.reason === "not-playing");
}

if (failures > 0) {
  console.log(`${failures} test(s) FAILED`);
  process.exit(1);
}
console.log("logic tests OK");
