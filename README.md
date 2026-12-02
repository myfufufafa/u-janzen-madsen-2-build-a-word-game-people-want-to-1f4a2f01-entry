# u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/myfufufafa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/myfufufafa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SOUND SWAP** is a spoonerism word game: swap the first sounds of two words to reveal a hidden phrase. You get a mixed-up phrase and a clue — for example, "a lack of pies" with the clue "a fibber's picnic basket" becomes "a pack of lies". Five rounds, 60 seconds each, 35 hand-curated phrases, per-letter feedback on every guess, and a hint system for when you are stuck. No install, no network, no account — open it and play.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static server (for example `python3 -m http.server --directory game 8000`). The game is plain HTML + CSS + vanilla JS, no libraries and no network requests.

## How to play

1. **Read the mixed-up phrase and its clue.** Example: "a lack of pies" — clue: "a fibber's picnic basket".
2. **Swap the first sounds of two words** to find the hidden phrase: "a lack of pies" → "a pack of lies".
3. **Type your guess and press Enter.** Each letter is graded: green = right letter in the right spot, amber = right letter in the wrong spot, grey = not in the word.
4. **5 rounds, 60 seconds each.** A solved round scores **100 points + 2 per second left − 10 per wrong guess − 15 per hint**. Run out of time and the round scores 0.
5. **Stuck?** Press **H** or the Hint button to reveal one letter (−15 points).

## Controls

- Type + **Enter** to guess
- **H** for a hint (−15 points)
- **P** or **Esc** to pause (the timer stops)
- Mouse works too — every button is clickable. The pause dialog traps Tab focus; every screen focuses its first control when it opens.

## The wordplay

A spoonerism swaps the initial sounds of two words so the result is another real phrase — and the fun is that the result is always a real, often funny phrase: "a pack of lies", "a funny bone", "a block of flats", "a grumpy run" (from "a jumping frog"). The game ships 35 hand-authored pairs, each verified by a script (`tools/check-words.mjs`) for uniqueness and for a real sound swap — no duplicates, no placeholders, no made-up words. Two pairs are flagged as sound-swaps where English spelling shifts ("light a fire" → "fight a liar", "nosey little cook" → "cosy little nook").

## Accessibility

- Full keyboard play (Tab, Enter, H, P, Esc) with a visible focus ring and a focus trap in the pause dialog.
- Text contrast ≥ 4.5:1 everywhere (checked by `tools/check-contrast.mjs`).
- **Motion: reduced** toggle (also follows your OS setting) turns off shakes, pops and flashes; **Sound: off** silences the short beeps.

## Files

| File | Job |
|---|---|
| `game/index.html` | Page shell: title, play, pause and results screens + HUD |
| `game/style.css` | All styling, 1920×1080 reference scaling, juice keyframes |
| `game/src/words.js` | The 35 spoonerism pairs (data only) |
| `game/src/random.js` | Seeded RNG (mulberry32) + shuffle |
| `game/src/feedback.js` | Per-letter grading (pure functions) |
| `game/src/game.js` | State machine: rounds, score, timer, hints (pure logic) |
| `game/src/juice.js` | Pop / shake / flash / beeps + reduce-motion |
| `game/src/render.js` | DOM rendering, screen stack, event-driven HUD |
| `game/src/shots.js` | `?shot=start\|play\|end` staging for screenshots |
| `game/src/main.js` | Boot + input wiring |
| `main.ts` | Hand-in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play |
| `tools/check-words.mjs` | Word-list verification (dedupe + spoonerism check) |
| `tools/check-contrast.mjs` | WCAG contrast check of the palette |
| `tools/test-logic.mjs` | Logic tests (run twice — deterministic) |
| `docs/design.md` | Design doc: intent, goals, approaches, decisions |

## Verify it yourself

```sh
node tools/check-words.mjs     # 35 pairs, 0 duplicates, 0 invalid
node tools/check-contrast.mjs  # all text pairs >= 4.5:1
node tools/test-logic.mjs      # 55 assertions, deterministic
```

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
