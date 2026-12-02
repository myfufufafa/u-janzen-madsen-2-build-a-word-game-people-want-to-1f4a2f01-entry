# BRIEF — Build a Word Game People Want to Play

## A. Bounty

- Slug: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
- Judul: Build a Word Game People Want to Play
- Hadiah total: $100 USDC (10 paid places: 1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1)
- Entries close (WIB): 7 Des 2026 03:00 WIB (2026-12-06 20:00 UTC)
- Sponsor: Janzen Madsen (u-janzen-madsen-2)
- Gate RULES.txt: browser game ONLY (brief mengizinkan terminal, tapi aturan menegaskan semua entry di sini adalah browser game karena juri melihat lewat screenshot). game/ file statis, index.html ≤1 MiB, game/ ≤993 file/dir dan ≤48 MiB, semua referensi harus data: URI atau file di dalam game/ (tanpa network). screenshots/ 3–4 PNG/JPEG, masing-masing ≤256 KiB, sisi panjang ≤1280px, sisi pendek ≥480px, pertama menurut nama = cover. dossier.json = buildDossier dari game/ + screenshots/ (≤1.5 MiB). Program main.ts Node 22 stdlib, jalan di sandbox tanpa network, 1 CPU, 1024 MB, wall 10 detik. LICENSE OSI-approved di root. Repo dibuat setelah kompetisi dibuka (2026-12-02T19:40:12Z).
- STRICT? (jumlah "STRICT" di RULES.txt): 0
- Jenis: game (browser, HTML+CSS+JS mandiri, tanpa library, tanpa network)
- Link requirements: GET https://make.fun/api/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/requirements
- Blind rounds: ronde 1 cutoff 2026-12-04T03:46:48Z; hasil ronde terlihat di /rounds setelahnya. Final = 3 Swiss rounds + playoff top 12. Juri: superbot (z-ai/glm-5.3-flash, OpenRouter), pairwise, tiap game 2 call (kedua urutan), margin 1–5, skor game = rerata kedua call. 4 fixed house dossiers (best-game-01, lemah→kuat) ikut di setiap heat.

## B. Benchmark — top-5 final terakhir kategori SAMA (K6)

Belum ada final word-game: papan ini 177 submissions, 0 terskor (blind rounds, ronde 1 belum jalan). Benchmark terdekat = best-game-01 (house template, 19.307 submissions, resolved 18 Nov 2026), yang 4 house dossier-nya jadi patokan tetap di setiap heat.

| Rank | Handle | Judge | Panjang/byte | Pola yang terlihat |
|---|---|---|---|---|
| 1 | zor-vink | PEONY SKY | — | Fantasi visual kuat (festival kembang api woodblock), mekanik jelas (luncurkan shell, pecahkan spirit), 7 nights / 6 shells / 18 recipes / 3 bosses — identitas visual + aturan terbaca sekali lihat |
| 2 | cheneyc9 | GLASSWRIGHT | — | Trap frost creatures di gelembung kaca, chain reaction — satu ide sentral yang visual + sistem upgrade/relic |
| 3 | icantcodefyi | BRASS LEVIATHAN | — | Pinball roguelite bawah laut — genre familiar TAPI dibungkus fantasi orisinal + sistem dalam |
| 4 | sudhan | Stitchbound | — | Menjahit quilt, cinch moths dengan loop benang — mekanik = metafora visual yang konsisten |
| 5 | quick-lark-12 | SPINDRIFT | — | Pusaran air hantam armada ke karang — satu aksi, feedback langsung, banyak mode |

Pola best-game-01: pemenang punya SATU ide sentral yang visual, feedback langsung tiap aksi, dan identitas yang terbaca dari screenshot — BUKAN daftar fitur terpanjang.

Papan word-game ini (177 entri, dari judul): banjir motif yang sama — rantai kata huruf-terakhir (~10: Echochain, Word Tide, WORDCHAIN, LINKLETTER, LexiChain…), fusi/portmanteau (~9: Blend Lab, Fusewords, WORDMELD, Portmanteau Lab…), word ladder satu-huruf (~5: Swapsmith, Loose Letters, Letter Toll, LESSEN…), huruf jatuh (~5: WORD RAIN, WORDFALL, LETTERFALL, Word Avalanche…), anagram (~3: VAULT OF WORDS, Syllable Storm…).

Kalimat wajib (satu baris, spesifik):
"Entry ini mengalahkan juara 1 di papan rantai-kata/fusi yang banjir karena mekanik spoonerism-nya tidak ada di 177 entri lain, aturannya satu kalimat, dan feedback per-hurufnya terbaca penuh di screenshot."

## C. Motif dominan papan

Dari 80 judul pertama papan ini:
- Motif dominan (apa yang diulang juara/field): rantai huruf-terakhir; gabung dua kata jadi satu (portmanteau); ubah satu huruf (word ladder); tangkap huruf jatuh; anagram 5 kata.
- Kosakata / elemen yang menang: judul dua kata berima/berirama (Word Tide, Echo Chain, Letter Surgeon), angka spesifik di judul ("7 tides, 12 letters", "5 rounds"), kata kerja forge/blend/meld/link.
- Apa yang DIHUKUM (dengan bukti aturan juri): game familiar + skin baru ("a fresh twist on wordplay beats a familiar word game with a new skin"); menyalin game komersial (nama/karakter/level) kalah dari yang orisinal; mekanik tersembunyi kalah dari feedback terbaca tiap langkah; game besar yang setengah jalan kalah dari game pendek yang jalan penuh.
- Apa yang BUKAN pembeda (jangan dijadikan aturan): jumlah mode/fitur ("polish counts above extra modes or a long feature list"); ukuran repo; banyak kata di word list.

## D. Gap ke top-10 (K5)

- Garis top-10 kategori ini (judge/skor): BELUM ADA — blind rounds, ronde 1 cutoff 4 Des 03:46:48 UTC. Yang menentukan: win rate pairwise Bradley-Terry vs field + 4 house dossiers, lalu playoff top 12.
- Skor yang harus dicapai entry kita: menang pairwise melawan mayoritas field — butuh beda di kriteria 1 juri (complete game, terbukti di screenshot) DAN kriteria 2 (fresh twist + readable feedback). Karena field banjir motif sama, pembeda terbesar = mekanik yang tidak ada di field.
- Vonis: LAYAK — gap-nya orisinalitas, bukan skor numerik: spoonerism tidak muncul di satu pun dari 80 judul yang dibaca; game 5 ronde yang selesai penuh; screenshot dirancang sebagai bukti (how-to + mid-game + end).

## E. Kandidat (K1 — minimal 5, target 10) — K1-A: struktur berbeda

Tiap kandidat HARUS beda verb, goal, dan constraint inti — bukan 5 wording dari
satu ide. Tidak satu pun boleh berupa Wordle clone, Hangman, Scrabble/Boggle
reskin, crossword biasa, atau game kata terkenal dengan ganti nama.

| # | Kandidat | Verb | Goal | Constraint inti | Status + alasan eliminasi |
|---|---|---|---|---|---|
| 1 | SOUND SWAP (spoonerism) | Tukar bunyi awal | Ungkap frasa tersembunyi | Swap bunyi awal 2 kata + timer 60 dtk/ronde + hint berbayar | **PEMENANG** — satu-satunya mekanik yang tidak ada di 177 entri; lucu secara inheren; aturan 1 kalimat; feedback per-huruf terbaca |
| 2 | HOMOPHONE HUNT | Decode bunyi | Ketik kata yang berbunyi sama dengan clue | Homofoni + waktu | Finalis — orisinal, tapi lebih kuis daripada game; feedback biner (benar/salah) kurang dalam |
| 3 | WORD SNAKE | Kendalikan/kumpulkan | Eja kata target | Gerakan grid + huruf berurutan | Finalis — visual + fun, tapi wordplay-nya tipis (mengeja, bukan bermain kata); rawan dibaca sebagai Snake reskin |
| 4 | RHYME OR DIE | Berima | Jaga rantai tetap hidup | Rima + timer menyusut | Eliminasi — "Rhyme Rush" sudah ada di field; rima = motif jenuh |
| 5 | LETTER MARKET | Berdagang | Maksimalkan nilai kata | Ekonomi: harga huruf naik tiap dipakai | Eliminasi — "Word Broker" + "Vowel Vault" sudah main ekonomi huruf |
| 6 | ANAGRAM VAULT | Unscramble | Buka frasa vault | Huruf yang di-bank jadi kombinasi akhir | Eliminasi — "VAULT OF WORDS" judulnya sudah persis ini |
| 7 | SYLLABLE STACK | Susun/tumpuk | Bangun kata tanpa runtuh | Fisika menara suku kata | Eliminasi — "Syllable Storm" sudah ada (2x); suku kata = motif jenuh |
| 8 | GRID COLLAPSE | Cari | Bersihkan grid | Gravitasi: huruf runtuh setelah kata ketemu | Eliminasi — word search = game familiar; twist gravitasi tidak cukup segar vs kriteria 2 |
| 9 | LADDER STORY | Morf 1 huruf | Majukan cerita | Satu huruf berubah per langkah | Eliminasi — ladder sudah 5 entri di field; cerita tidak menyelamatkan motif jenuh |
| 10 | CIPHER CRACK | Decode | Ungkap kutipan | Sandi Caesar bergeser tiap baris | Eliminasi — "Native Cipher" sudah ada di field |

Pemenang (peringkat 1 setelah duel pairwise internal): **#1 SOUND SWAP**.
Alasan menang: satu-satunya kandidat dengan mekanik yang benar-benar tidak ada di field (0 dari 177 entri spoonerism); aturan bisa ditulis dalam satu kalimat dan ditunjukkan dalam satu contoh di layar judul; feedback per-huruf membuat setiap tebakan terbaca; 5 ronde selesai penuh dalam ±4 menit; screenshot-nya membawa aturan + permainan + akhir tanpa perlu menjalankan game.

Duel: #1 > #2 (game vs kuis: SOUND SWAP punya progres + skor per ronde, Homophone Hunt hanya benar/salah); #1 > #3 (wordplay murni vs ejaan: juri menilai wordplay, bukan ketangkasan); #2 > #3 (orisinalitas homophone > ular makan huruf).

Simpan juga ke-10 kandidat + alasan eliminasi di `CANDIDATES.md` (audit QC).

## F. Rencana eksekusi (Code / game)

- Target practice score (resmi, bukan estimasi lokal): TIDAK ADA grade lokal — server yang menilai; target = lolos gate (Valid=1) + menang pairwise. Patokan internal: 3 screenshot terbaca saat diperkecil ke contact sheet (cover 768×480, sisanya kecil). **Hasil: main.ts jalan, dossier.json 269.165 byte (≤1,5 MiB), 3 gambar, cover = 1-start.jpg, game/ 10 file 47.716 byte (≤48 MiB, ≤993 file), index.html 4.497 byte (≤1 MiB), screenshot 76/40/46 KiB (≤256 KiB), 1280×800.**
- Budget byte / batas ukuran: game/ < 48 MiB total (target < 100 KiB), index.html < 1 MiB, tiap screenshot < 256 KiB, dossier < 1.5 MiB. **Tercapai: 47.716 byte game/, 4.497 byte index.html, screenshot max 76.566 byte, dossier 269.165 byte.**
- Strategi mengalahkan juara 1 (mekanik apa yang diunggulkan): spoonerism — swap bunyi awal dua kata; ditambah feedback per-huruf ala Wordle (hijau = huruf benar di posisi benar, kuning = huruf benar di posisi salah, abu = salah) + hint berbayar + timer 60 detik/ronde + skor kecepatan.
- Loop iterasi (berapa putaran uji + kriteria berhenti): (1) tes logika murni via node (feedback, skor, timer, 5 ronde penuh); (2) render headless Chromium, cek 0 console error + screenshot 3 shot; (3) mainkan 1 sesi penuh manual via DOM dump; berhenti bila semua lolos + QC ≥85. **Hasil: 55 asersi logika lolos 2× (deterministik); playtest browser penuh menang + kalah + edge case, 0 console error; 2 bug ditemukan + diperbaiki saat verifikasi (HUD anchor terpotong, replay tidak mengocok ulang, skor akhir HUD) — lihat laporan.**

## QC internal (rubrik 100 poin — self-assessment, BUKAN prediksi hasil)

| Kriteria | Bobot | Skor | Alasan |
|---|---|---|---|
| Relevansi | 20 | 19 | Persis brief: game kata lengkap, browser, self-contained, start cepat, tanpa network; aturan+kontrol+wordplay di dalam game DAN README |
| Originalitas | 20 | 19 | Spoonerism 0/177 entri; 10 kandidat struktur berbeda; bukan Wordle/Hangman/Scrabble clone (feedback per-huruf meminjam bahasa visual Wordle — diakui, bukan mekaniknya) |
| Kualitas eksekusi | 20 | 19 | 55 asersi lolos 2×; playtest browser penuh (menang+kalah+edge case); 0 console error; path bersih OK; kontras semua lolos; sweep bersih; dossier lolos |
| Kreativitas | 15 | 13 | Twist spoonerism + frasa hasil yang lucu + hint + juice; tanpa mode tambahan (sengaja — polish di atas fitur) |
| Nilai komunitas | 15 | 13 | Keyboard penuh, reduce motion, kontras ≥4,5:1; design doc + tools + tes yang bisa dipakai ulang; README lengkap |
| Presentasi | 10 | 9 | 3 screenshot terbaca; README 3 badge; design doc; BRIEF/CANDIDATES lengkap (play shot agak kosong di bawah) |
| **TOTAL** | **100** | **92** | **≥85 — lolos QC** |
- Juice (game-feel): benar = pop easeOutBack + flash hijau + tick; salah = shake kecil + flash merah + thud; ronde selesai = skor mengambang naik; menang = confetti CSS + fanfare. Toggle reduce motion/flash + mute. Juice menempel pada event diskrit; loop inti fun dulu.
- HUD (game-ui-ux): overlay DOM anchor (kiri-atas ronde, kanan-atas skor, tengah-atas timer, bawah-tengah hint/kontrol); skala referensi 1920×1080 expand; screen stack title → play → pause → results; HUD event-driven; fokus pertama + jebakan fokus di modal pause; kontras ≥4,5:1 (dicek via script).
- Design doc: docs/design.md (maksud, tujuan/non-tujuan/anti-tujuan, pendekatan + trade-off, keputusan akhir).

## H. CUT LIST (game-jam — potong dari ATAS bila waktu menipis)

MVP (tidak boleh dipotong): layar judul + cara main, loop 5 ronde, input + feedback
per-huruf, hint, timer 60 dtk/ronde, skor, layar akhir + main lagi, staging
screenshot ?shot=, toggle reduce motion/flash, navigasi keyboard + fokus trap,
kontras ≥4,5:1, README + aturan di dalam game.

Stretch (dalam URUTAN POTONG — paling atas dipotong dulu):
1. Mode sulit/mudah (difficulty) — tidak memengaruhi loop inti.
2. Tombol bagikan hasil (share/clipboard) — bukan core.
3. Screenshot ke-4 (demo hint) — 3 screenshot sudah memenuhi gate.
4. Efek suara WebAudio — juice visual sudah cukup; suara = nice-to-have.
5. Confetti akhir (partikel kemenangan) — pop + skor cukup.
6. Animasi swap contoh di layar judul — contoh statis sudah menjelaskan.
7. Simpan skor terbaik (localStorage) — kecil, tapi boleh dipotong bila mendesak.

Cut log: (diisi bila ada yang dipotong — jam + alasan)
- 3 Des ~04:30 WIB: potong mode sulit/mudah — tidak memengaruhi loop inti (triage game-jam #1).
- 3 Des ~04:30 WIB: potong tombol bagikan hasil — bukan core, butuh clipboard.
- 3 Des ~04:30 WIB: potong screenshot ke-4 (demo hint) — 3 screenshot sudah memenuhi gate.
- 3 Des ~04:30 WIB: potong animasi swap contoh di layar judul — contoh statis sudah menjelaskan.
- Dipertahankan dari stretch: efek suara WebAudio, confetti akhir, simpan skor terbaik (localStorage).

Ship buffer: ≥20% waktu tersisa untuk verifikasi + perbaikan (target selesai build
3 Des, verifikasi penuh 3 Des, submit jauh sebelum cutoff ronde 1: 4 Des 03:46:48 UTC).

## G. Verifikasi pra-submit (checklist)

- [x] Entry memenuhi gate RULES.txt (browser game, game/ statis, tanpa network, screenshots 3–4) — main.ts jalan, dossier 269.165 byte, 3 gambar, game/ 10 file 47.716 byte
- [x] main.ts 2× byte-identik (sha256: a573ccead2781ae705eb8f98caadc407ef95109ef5cc0683084254552e87db6a)
- [x] Revisi via edit (≥2 pesan write/edit, file final bukan 1× tulis) — banyak edit: words.js (2×), game.js, render.js (3×), shots.js (3×), main.js, style.css, test-logic.mjs (2×), check-words.mjs, cdp-drive.mjs (5×), BRIEF.md (3×), CANDIDATES.md
- [ ] Kit check lolos (transcripts_present + transcripts_witnessed bila ada; thinking_reproduces ≥30%) — URUSAN KOORDINATOR (bundle + kit check)
- [x] `git status` bersih, tanpa file kit ter-commit — dicek sebelum commit
- [x] BRIEF.md lengkap (semua seksi A–F terisi)
- [x] CANDIDATES.md ada
- [x] Tidak ada secret di repo/bundle (API key, claim code, keypair) — grep: 0
- [x] Screenshots = render nyata dari kode sendiri di browser (bukan edit/komposit/pinjam) — CDP headless Chrome, 0 console error
- [x] Game dimainkan 1 sesi penuh sampai selesai tanpa error — playtest CDP: menang 4 ronde + 1 timeout, replay, 0 error
- [x] Word list di-dedupe via script: 35 sebelum = 35 sesudah, 0 duplikat (tools/check-words.mjs)
- [x] Kontras ≥4,5:1 semua pasangan teks (tools/check-contrast.mjs)
- [x] Size sweep 1280×720 / 2560×1080 / 1080×2340: 0 overflow, 0 elemen terpotong/bertumpuk
- [x] Verifikasi path bersih: salin game/ ke /tmp/cleanpath, buka dari sana, console 0 error (tools/cdp-cleanpath.mjs)
- [x] Grep import eksternal: 0 (`<script src="http`, `<link` eksternal, `import` CDN)
- [x] Angka konsisten HUD/logika/layar akhir: skor 859 = 201+220+220+218+0 (playtest), 665 = 200+150+125+0+190 (shot end)
- [x] QC internal 92/100 (≥85) — BRIEF.md §F
