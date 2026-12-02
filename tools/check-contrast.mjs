// Check the SOUND SWAP palette against WCAG: text pairs must be >= 4.5:1,
// non-text UI (focus ring, timer bar) must be >= 3:1.
// Run: node tools/check-contrast.mjs  (exit 0 = all pass)

function luminance(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function ratio(fg, bg) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = [
  ["ink on page", "#f4efe4", "#12151c"],
  ["muted on page", "#9aa3b2", "#12151c"],
  ["gold on page", "#f2c14e", "#12151c"],
  ["ink on panel", "#f4efe4", "#1d2330"],
  ["ink on panel-2", "#f4efe4", "#232a38"],
  ["white on green tile", "#ffffff", "#2e7d32"],
  ["white on amber tile", "#ffffff", "#a16207"],
  ["grey-ink on grey tile", "#d1d5db", "#374151"],
  ["gold-ink on gold tile", "#17130a", "#f2c14e"],
  ["gold-ink on gold button", "#17130a", "#f2c14e"],
  ["ink on secondary button", "#f4efe4", "#232a38"],
  ["white on green swatch", "#ffffff", "#2e7d32"],
  ["white on amber swatch", "#ffffff", "#a16207"],
  ["grey-ink on grey swatch", "#d1d5db", "#374151"],
];

const UI = [
  ["focus ring on page", "#7dd3fc", "#12151c"],
  ["timer fill on track", "#4ade80", "#232a38"],
  ["red timer on track", "#f87171", "#232a38"],
];

let failed = 0;
for (const [name, fg, bg] of TEXT) {
  const r = ratio(fg, bg);
  const ok = r >= 4.5;
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${r.toFixed(2)}:1 (need >= 4.5)`);
}
for (const [name, fg, bg] of UI) {
  const r = ratio(fg, bg);
  const ok = r >= 3;
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${r.toFixed(2)}:1 (need >= 3)`);
}
if (failed > 0) {
  console.log(`${failed} contrast check(s) FAILED`);
  process.exit(1);
}
console.log("contrast OK: all pairs pass");
