// Check the SOUND SWAP word list: dedupe + spoonerism validity.
// Run: node tools/check-words.mjs  (exit 0 = all 35 pairs valid, 0 duplicates)
//
// What this proves (structure): no duplicate src/ans phrases, no placeholders,
// alphabetic words only, same word count, non-key words identical, the two key
// words exchange their FIRST SOUND (with digraph normalisation: ph->f, kn->n,
// wr->r, gn->n, wh->w, qu->kw), and each key word keeps at least one trailing
// letter in common with its answer word.
// What it does NOT prove (spelling): real spoonerisms do not preserve letter
// counts ("bats" -> "flats") and English spelling of a swapped sound can shift
// ("fire" -> "liar", "nosey" -> "cosy"). Those pairs are flagged sound:true
// and are verified by hand curation (documented in words.js); the checker
// verifies their first-sound exchange and skips the spelling test for them.

import { PAIRS } from "../game/src/words.js";

function commonSuffixLen(a, b) {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n += 1;
  return n;
}

// First SOUND of a word, with the common English digraphs normalised.
function firstSound(word) {
  const w = word.toLowerCase();
  if (w.startsWith("ph")) return "f";
  if (w.startsWith("kn")) return "n";
  if (w.startsWith("wr")) return "r";
  if (w.startsWith("gn")) return "n";
  if (w.startsWith("wh")) return "w";
  if (w.startsWith("qu")) return "kw";
  if (w.startsWith("ch")) return "ch";
  if (w.startsWith("sh")) return "sh";
  if (w.startsWith("th")) return "th";
  return w[0];
}

const problems = [];
const srcSeen = new Map();
const ansSeen = new Map();

PAIRS.forEach((pair, i) => {
  const n = i + 1;
  const src = pair.src.toLowerCase();
  const ans = pair.ans.toLowerCase();
  if (!/^[a-z ]+$/.test(src) || !/^[a-z ]+$/.test(ans)) {
    problems.push(`#${n}: non a-z/space characters in "${pair.src}" / "${pair.ans}"`);
  }
  if (srcSeen.has(src)) problems.push(`#${n}: duplicate src phrase (also #${srcSeen.get(src)})`);
  else srcSeen.set(src, n);
  if (ansSeen.has(ans)) problems.push(`#${n}: duplicate ans phrase (also #${ansSeen.get(ans)})`);
  else ansSeen.set(ans, n);
  if (src === ans) problems.push(`#${n}: src equals ans`);
  if (!pair.clue || pair.clue.trim() === "") problems.push(`#${n}: empty clue`);
  const srcWords = src.split(" ");
  const ansWords = ans.split(" ");
  if (srcWords.length !== ansWords.length) {
    problems.push(`#${n}: word count differs (${srcWords.length} vs ${ansWords.length})`);
    return;
  }
  for (let w = 0; w < srcWords.length; w += 1) {
    // One-letter words are allowed only for the article "a".
    if (srcWords[w].length < 2 && srcWords[w] !== "a") {
      problems.push(`#${n}: word "${srcWords[w]}" too short`);
    }
    if (ansWords[w].length < 2 && ansWords[w] !== "a") {
      problems.push(`#${n}: word "${ansWords[w]}" too short`);
    }
  }
  const [a, b] = pair.swap;
  if (a === undefined || b === undefined || a === b) {
    problems.push(`#${n}: bad swap indices ${JSON.stringify(pair.swap)}`);
    return;
  }
  // First-sound exchange: src[a] <-> ans[b] and src[b] <-> ans[a].
  const soundOk =
    firstSound(srcWords[a]) === firstSound(ansWords[b]) &&
    firstSound(srcWords[b]) === firstSound(ansWords[a]);
  if (!soundOk) {
    problems.push(
      `#${n}: first sounds are not exchanged: "${srcWords[a]}" + "${srcWords[b]}" -> "${ansWords[a]}" + "${ansWords[b]}"`,
    );
  }
  // Spelling test (skipped for sound:true pairs): each key word keeps at
  // least one trailing letter in common with its answer word.
  if (!pair.sound) {
    if (commonSuffixLen(srcWords[a], ansWords[a]) < 1) {
      problems.push(`#${n}: "${srcWords[a]}" -> "${ansWords[a]}" shares no trailing letter`);
    }
    if (commonSuffixLen(srcWords[b], ansWords[b]) < 1) {
      problems.push(`#${n}: "${srcWords[b]}" -> "${ansWords[b]}" shares no trailing letter`);
    }
  }
  // All other words must be identical between src and ans.
  srcWords.forEach((w, idx) => {
    if (idx !== a && idx !== b && w !== ansWords[idx]) {
      problems.push(`#${n}: non-key word ${idx + 1} changed (${w} -> ${ansWords[idx]})`);
    }
  });
});

console.log(`pairs: ${PAIRS.length}`);
console.log(`unique src phrases: ${srcSeen.size} (before dedupe ${PAIRS.length})`);
console.log(`unique ans phrases: ${ansSeen.size} (before dedupe ${PAIRS.length})`);
console.log(`sound-flagged pairs: ${PAIRS.filter((p) => p.sound).length}`);
if (problems.length > 0) {
  console.log(`PROBLEMS (${problems.length}):`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exit(1);
}
console.log("word list OK: 0 duplicates, 0 invalid pairs");
