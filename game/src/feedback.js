// SOUND SWAP — per-letter feedback (pure, no DOM).
// A guess must have the same word count and the same letter count per word as
// the answer (the answer's word lengths are shown as blanks on screen, so the
// player always knows the shape). Each letter is graded Wordle-style:
//   correct — right letter, right position (green)
//   present — letter is in the word, wrong position (amber)
//   absent  — letter is not in the word, accounting for duplicates (grey)
// Duplicate letters are handled with the standard two-pass algorithm so a
// repeated letter is never marked "present" more times than it appears.

export function normalizeGuess(text) {
  return String(text).trim().toLowerCase().replace(/\s+/g, " ");
}

export function splitWords(text) {
  const clean = normalizeGuess(text);
  return clean === "" ? [] : clean.split(" ");
}

// Grade one word against its answer word. Both must be the same length.
export function scoreWord(guess, answer) {
  const g = [...guess];
  const a = [...answer];
  const result = Array(g.length).fill("absent");
  const remaining = Object.create(null);
  for (let i = 0; i < a.length; i += 1) {
    if (g[i] === a[i]) {
      result[i] = "correct";
    } else {
      remaining[a[i]] = (remaining[a[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < g.length; i += 1) {
    if (result[i] === "correct") continue;
    if ((remaining[g[i]] || 0) > 0) {
      result[i] = "present";
      remaining[g[i]] -= 1;
    }
  }
  return result;
}

// Grade a whole-phrase guess against the answer phrase.
// Returns { ok: false, reason } for shape problems, or
// { ok: true, words: [{ guess, answer, letters }], solved }.
export function scoreGuess(guessText, answerText) {
  const guessWords = splitWords(guessText);
  const answerWords = splitWords(answerText);
  if (guessWords.length === 0) {
    return { ok: false, reason: "empty" };
  }
  if (guessWords.length !== answerWords.length) {
    return {
      ok: false,
      reason: "word-count",
      expected: answerWords.length,
      got: guessWords.length,
    };
  }
  for (let i = 0; i < answerWords.length; i += 1) {
    if (guessWords[i].length !== answerWords[i].length) {
      return {
        ok: false,
        reason: "letter-count",
        word: i + 1,
        expected: answerWords[i].length,
        got: guessWords[i].length,
      };
    }
  }
  const words = guessWords.map((word, i) => ({
    guess: word,
    answer: answerWords[i],
    letters: scoreWord(word, answerWords[i]),
  }));
  const solved = guessWords.every((word, i) => word === answerWords[i]);
  return { ok: true, words, solved };
}
