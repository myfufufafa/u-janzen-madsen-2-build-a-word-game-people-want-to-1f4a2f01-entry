# Design doc — SOUND SWAP (Build a Word Game People Want to Play)

Bounty: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 ($100, tutup 7 Des 2026 03:00 WIB)
Status: ditulis untuk audit kualitas (Mas sudah mendelegasikan penuh — dokumen ini BUKAN
untuk dimintai persetujuan; keputusan di bawah adalah keputusan builder).

## Maksud + kenapa

Bangun satu game kata kecil yang lengkap dan bisa dimainkan orang sungguhan di browser,
tanpa instalasi dan tanpa jaringan — dan yang MENANG dalam penilaian pairwise juri AI
(superbot) melawan 177 entri lain + 4 house dossier best-game-01. Juri melihat game
HANYA lewat 3 screenshot (contact sheet) + outline source (≤1.536 token). Jadi game
harus: terbaca penuh dari gambar diam, aturannya satu kalimat, twist-nya segar, dan
feedback tiap langkah terlihat.

Kenapa spoonerism: dari 80 judul pertama di papan, motif yang banjir adalah rantai
huruf-terakhir (~10), fusi/portmanteau (~9), word ladder (~5), huruf jatuh (~5),
anagram (~3). TIDAK SATU PUN memakai spoonerism (tukar bunyi awal dua kata). Juri
kriteria 2 berkata "a fresh twist on wordplay beats a familiar word game with a new
skin" — jadi pembeda terbesar adalah mekanik yang tidak ada di field.

## Tujuan

- Satu core mechanic: tukar bunyi awal dua kata untuk menemukan frasa tersembunyi.
  Contoh: "a lack of pies" → "a pack of lies".
- Satu hook: frasa hasil swap SELALU frasa nyata yang lucu ("a pack of lies",
  "a funny bone", "a block of flats") — pemain tertawa saat berhasil.
- Game selesai penuh: 5 ronde, tiap ronde 60 detik, skor = kecepatan + akurasi,
  layar akhir + main lagi. Selalu selesai (tidak ada nyawa yang mengakhiri prematur).
- Feedback terbaca: tiap huruf jawaban dinilai (hijau = benar di posisi benar,
  kuning = benar di posisi salah, abu = salah) — gaya Wordle tapi BUKAN Wordle
  (di sini pemain MENTRANSFORMASI frasa, bukan menebak kata rahasia).
- Screenshot sebagai bukti: layar judul (aturan + contoh), tengah permainan
  (kata terpecahkan + feedback), layar akhir (skor). Semua terbaca saat diperkecil.
- 100% mandiri/offline: HTML+CSS+JS vanilla, tanpa library, tanpa font/CDN,
  tanpa network. Suara = WebAudio oscillator (tanpa file).
- Aksesibilitas: keyboard penuh (Enter/H/Esc/Tab), fokus terlihat + jebakan fokus
  di modal pause, kontras ≥4,5:1, toggle reduce motion/flash + mute.

## Non-tujuan

- Bukan game kata umum: tanpa mode tambahan, tanpa level/difficulty, tanpa
  leaderboard, tanpa share hasil, tanpa daily seed.
- Bukan aplikasi besar: tanpa build step, tanpa framework, tanpa canvas
  (DOM saja — teks lebih tajam di screenshot).
- Bukan game sosial/multiplayer.

## Anti-tujuan (apa yang membuat ini gagal meski teknis berhasil)

- Menyalin Wordle/Hangman/Scrabble/Boggle/crossword dengan ganti nama.
- Mekanik yang sudah banjir di papan (rantai, fusi, ladder, huruf jatuh).
- Aturan yang tidak bisa dipahami dalam 30 detik dari layar judul.
- Screenshot yang tidak menunjukkan permainan (mis. hanya layar judul).
- Feedback tersembunyi (pemain tidak tahu kenapa salah).
- Kata yang tidak valid / duplikat / placeholder di word list.
- Error console apa pun saat dimainkan dari path bersih.

## Kendala

- Gate: game/ ≤993 file/dir, ≤48 MiB; index.html ≤1 MiB; semua referensi harus
  data: URI atau file di game/; screenshots 3–4, ≤256 KiB tiap file, sisi panjang
  ≤1280, sisi pendek ≥480; dossier ≤1,5 MiB; main.ts Node 22 stdlib, wall 10 detik.
- Juri: pairwise, 3 Swiss rounds + playoff top 12; tiap game 2 call (kedua urutan);
  margin 1–5; 4 house dossier ikut tiap heat; top 500 dev board masuk final.
- Transcript gate: thinking_reproduces ≥30%, main.ts ≥1 baris authored,
  thinking_revised ≥2 tulis/edit, thinking_fresh (anchor kit init sebelum tulis
  pertama — sudah dilakukan, anchor a324b7106473e88f0bd7b27c1736d854812688a5).
- Blind rounds: ronde 1 cutoff 4 Des 2026 03:46:48 UTC — submit lebih awal.

## Pendekatan yang dipertimbangkan

### A. Spoonerism (SOUND SWAP) — DIPILIH

- Verb: tukar bunyi awal. Goal: ungkap frasa tersembunyi. Constraint: swap
  bunyi awal dua kata + timer 60 detik/ronde + hint berbayar.
- Yang dikorbankan: word list harus buatan tangan (32–35 pasangan, tidak bisa
  digenerate otomatis dari kamus — tiap pasangan harus dicek bunyi + ejaannya);
  pemain yang tidak kenal spoonerism butuh contoh di layar judul.
- Kenapa dipilih: 0 dari 177 entri memakai mekanik ini; lucu secara inheren;
  aturan 1 kalimat; feedback per-huruf terbaca; 5 ronde selesai ±4 menit.

### B. Homophone Hunt ("I scream" → "ice cream")

- Verb: decode bunyi. Goal: ketik kata yang berbunyi sama dengan clue.
  Constraint: homofoni + waktu.
- Yang dikorbankan: feedback biner (benar/salah) — dangkal sebagai game; tidak
  ada progres per-huruf; terasa seperti kuis.
- Kenapa tidak: kalah duel vs A — game vs kuis; juri menilai kedalaman permainan.

### C. Word Snake (ular makan huruf)

- Verb: kendalikan/kumpulkan. Goal: eja kata target. Constraint: gerakan grid.
- Yang dikorbankan: wordplay tipis (mengeja, bukan bermain kata); rawan dibaca
  sebagai Snake reskin (kriteria 4 juri menghukum salinan).
- Kenapa tidak: kalah duel vs A dan B — orisinalitas + wordplay lebih lemah.

### D. Rhyme chain / Letter market / Anagram vault / Syllable stack / Grid collapse / Ladder story / Cipher crack

- Semua sudah ada di field (Rhyme Rush, Word Broker/Vowel Vault, VAULT OF WORDS,
  Syllable Storm, word search familiar, ladder ×5, Native Cipher) — dibuang
  karena motif jenuh, bukan karena mekaniknya jelek. Detail di CANDIDATES.md.

## Keputusan akhir

- Game: SOUND SWAP — 5 ronde spoonerism, DOM + CSS, vanilla JS, tanpa library.
- File (satu tugas jelas tiap file, kriteria 5 juri):
  - game/index.html — shell + 4 layar (title/play/pause/results) + HUD anchor
  - game/style.css — semua styling, skala referensi 1920×1080 expand
  - game/src/words.js — 35 pasangan spoonerism (data saja)
  - game/src/random.js — RNG seed (mulberry32)
  - game/src/game.js — state machine murni (ronde, skor, timer) — tanpa DOM
  - game/src/feedback.js — penilaian per-huruf + hint (fungsi murni)
  - game/src/render.js — render DOM + HUD event-driven + screen stack
  - game/src/juice.js — pop/shake/flash + WebAudio beep + reduce-motion
  - game/src/shots.js — staging ?shot=start|play|end (autopilot deterministik)
  - game/src/main.js — boot + input (keyboard + mouse)
  - main.ts — hand-in (copy game/ + screenshots/ → /output, tulis dossier.json)
  - vendor/makefun-game.ts — library dossier house, disalin utuh dari starter
    (diizinkan RULES.txt, tidak dihitung sebagai baris saya)
  - serve.ts — server statis dev (buatan sendiri, bukan untuk submit)
  - screenshots/1-start.jpg, 2-play.jpg, 3-end.jpg — render nyata headless Chrome
- Angka (konsisten di HUD, logika, layar akhir): 5 ronde, 60 detik/ronde,
  100 poin dasar/ronde + bonus waktu (sisa detik × 2), −10/tebakan salah,
  −15/hint. Skor akhir = total 5 ronde.
- Juice (game-feel): benar = pop easeOutBack + flash hijau + tick; salah = shake
  kecil + flash merah + thud; ronde selesai = skor mengambang naik; menang =
  confetti CSS + fanfare. Toggle reduce motion/flash + mute. Semua juice
  menempel pada event diskrit; loop inti fun dulu (tebak frasa lucu).
- HUD (game-ui-ux): overlay DOM anchor (kiri-atas ronde, kanan-atas skor,
  tengah-atas timer, bawah-tengah hint/kontrol); skala 1920×1080 expand;
  screen stack title → play → pause → results; HUD event-driven; fokus pertama
  + jebakan fokus di modal pause; kontras ≥4,5:1 (dicek via script).
- Verifikasi: tes logika node (feedback/skor/timer/5 ronde); playtest penuh
  menang + kalah + edge case (input kosong, kata invalid, timer habis, restart,
  replay) via CDP headless Chrome; path bersih (salin ke folder temp, console
  0 error); grep import eksternal = 0; size sweep 1280×720 / 2560×1080 /
  1080×2340; dedupe word list via script (35 sebelum = 35 sesudah, 0 duplikat);
  QC ≥85/100.

## Yang diserahkan ke builder (saya)

- Semua keputusan implementasi detail (nama file, warna, copy teks, tuning
  skor/timer) — selama tetap dalam dokumen ini.
- Cut list (BRIEF.md §H): potong dari atas bila waktu menipis; MVP tidak
  boleh dipotong.
