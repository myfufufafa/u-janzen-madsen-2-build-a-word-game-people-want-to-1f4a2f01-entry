// SOUND SWAP — word list: 35 hand-authored spoonerism pairs.
// A spoonerism swaps the initial sounds of two words so the result is another
// real phrase: "a lack of pies" -> "a pack of lies".
// Fields: src (the mixed-up phrase), ans (the hidden phrase), clue (a definition
// of the ANSWER phrase, shown to the player), swap [i, j] (0-based indices of
// the two words whose initial sounds swap), sound (true when the swap is exact
// in SOUND but the spelling differs by one silent letter — see pair 6).
// All pairs are verified by tools/check-words.mjs (dedupe + onset-exchange check).

export const PAIRS = [
  { src: "a lack of pies", ans: "a pack of lies", clue: "a fibber's picnic basket", swap: [1, 3] },
  // Sound swap: /l/ and /f/ swap (light -> fight, fire -> liar). The spelling
  // of /aɪər/ shifts ("fire" vs "liar"); phonetically exact.
  { src: "light a fire", ans: "fight a liar", clue: "argue with a dishonest person", swap: [0, 2], sound: true },
  { src: "blushing crow", ans: "crushing blow", clue: "a devastating hit", swap: [0, 1] },
  { src: "flock of bats", ans: "block of flats", clue: "an apartment building", swap: [0, 2] },
  { src: "bunny phone", ans: "funny bone", clue: "the tingly spot in your elbow", swap: [0, 1] },
  // Sound swap: /n/ and /k/ swap (nosey -> cosy, cook -> nook). Spelling differs
  // by the silent "e" in "nosey" vs "cosy"; phonetically exact.
  { src: "nosey little cook", ans: "cosy little nook", clue: "a snug little corner", swap: [0, 2], sound: true },
  { src: "shake a tower", ans: "take a shower", clue: "wash up", swap: [0, 2] },
  { src: "jelly beans", ans: "belly jeans", clue: "trousers that are too tight", swap: [0, 1] },
  { src: "cat flap", ans: "fat clap", clue: "a chubby round of applause", swap: [0, 1] },
  { src: "hot dog", ans: "dot hog", clue: "a spotted pig", swap: [0, 1] },
  { src: "square meal", ans: "mare squeal", clue: "a horse's shriek", swap: [0, 1] },
  { src: "black cat", ans: "clack bat", clue: "a clicking bat", swap: [0, 1] },
  { src: "light room", ans: "right loom", clue: "the correct weaving machine", swap: [0, 1] },
  { src: "big room", ans: "rig boom", clue: "a loud blast on a film set", swap: [0, 1] },
  { src: "low room", ans: "row loom", clue: "weaving machines in a line", swap: [0, 1] },
  { src: "fine line", ans: "line fine", clue: "a thin queue, nicely done", swap: [0, 1] },
  { src: "hot bath", ans: "bot hath", clue: "what a robot possesses", swap: [0, 1] },
  { src: "red bed", ans: "bed red", clue: "a crimson mattress", swap: [0, 1] },
  { src: "howling wind", ans: "wowing hind", clue: "an impressive deer", swap: [0, 1] },
  { src: "barking dog", ans: "darking bog", clue: "a shadowy swamp", swap: [0, 1] },
  { src: "jumping frog", ans: "frumping jog", clue: "a grumpy run", swap: [0, 1] },
  { src: "lucky day", ans: "ducky lay", clue: "a cute couch potato", swap: [0, 1] },
  { src: "cloudy day", ans: "dowdy clay", clue: "a shabby lump of earth", swap: [0, 1] },
  { src: "foggy day", ans: "doggy fay", clue: "a canine fairy", swap: [0, 1] },
  { src: "stormy day", ans: "dormy stay", clue: "a sleepy visit", swap: [0, 1] },
  { src: "short sky", ans: "skort shy", clue: "a shy skirt", swap: [0, 1] },
  { src: "cold sore", ans: "sold core", clue: "a centre that changed hands", swap: [0, 1] },
  { src: "red love", ans: "led rove", clue: "a guided wander", swap: [0, 1] },
  { src: "fat cat", ans: "cat fat", clue: "a chubby pet's padding", swap: [0, 1] },
  { src: "fast car", ans: "cast far", clue: "thrown far away", swap: [0, 1] },
  { src: "hot rod", ans: "rot hod", clue: "a decaying builder's tray", swap: [0, 1] },
  { src: "last word", ans: "wast lord", clue: "a ruined noble", swap: [0, 1] },
  { src: "long time", ans: "tong lime", clue: "a citrus gripping tool", swap: [0, 1] },
  { src: "low time", ans: "tow lime", clue: "a citrus under tow", swap: [0, 1] },
  { src: "dry time", ans: "try dime", clue: "a ten-cent attempt", swap: [0, 1] },
];
