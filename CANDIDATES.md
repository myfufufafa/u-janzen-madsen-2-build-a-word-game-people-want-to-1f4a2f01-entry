# CANDIDATES — Build a Word Game People Want to Play

Bounty: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 ($100, tutup 7 Des 2026 03:00 WIB)
Riset: 177 entri di papan; 80 judul pertama dibaca. Motif jenuh: rantai huruf-terakhir (~10),
portmanteau/fusi (~9), word ladder (~5), huruf jatuh (~5), anagram (~3).
Juri pairwise (superbot): kriteria 1 = game lengkap yang terbukti di screenshot; kriteria 2 = twist
segar + feedback terbaca; kriteria 3 = polish di atas fitur; kriteria 4 = orisinal, bukan salinan
game komersial; kriteria 5 = source terpecah per file dengan satu tugas jelas.

## 1. SOUND SWAP — spoonerism (PEMENANG)

- Premis: tukar bunyi awal dua kata untuk menemukan frasa tersembunyi.
  Contoh: "a lack of pies" → "a pack of lies".
- Mekanik: 5 ronde; tiap ronde 1 frasa + clue definisi frasa hasil; ketik jawaban, Enter;
  feedback per-huruf (hijau/kuning/abu); hint ungkap 1 huruf (−15); timer 60 detik/ronde;
  skor = 100 dasar + bonus waktu −10/tebakan salah −15/hint.
- Kenapa menang: 0 dari 177 entri memakai spoonerism; aturan 1 kalimat; lucu secara inheren
  (hasil swap-nya frasa nyata yang lucu); feedback terbaca penuh di screenshot; game selesai
  penuh ±4 menit; word list 32 pasangan buatan tangan (orisinil, bukan salinan).

## 2. HOMOPHONE HUNT (finalis)

- Premis: tebak kata dari bunyinya — "I scream" → "ice cream".
- Mekanik: clue berupa frasa yang berbunyi sama dengan jawaban; ketik jawaban; skor waktu.
- Eliminasi (kalah duel vs #1): lebih kuis daripada game — feedback biner benar/salah, tanpa
  progres per-huruf, tanpa keputusan menarik per langkah. Orisinal tapi dangkal sebagai game.

## 3. WORD SNAKE (finalis)

- Premis: kendalikan ular, makan huruf berurutan untuk mengeja kata target.
- Mekanik: grid, ular bergerak, huruf benar menambah skor, huruf salah mengurangi nyawa.
- Eliminasi (kalah duel vs #1 dan #2): wordplay-nya tipis — ini game ketangkasan mengeja,
  bukan bermain kata; juri menilai wordplay. Rawan dibaca sebagai Snake reskin (kriteria 4).

## 4. RHYME OR DIE (eliminasi)

- Premis: rantai rima lawan waktu yang menyusut.
- Alasan eliminasi: "Rhyme Rush" sudah ada di field; rima = motif jenuh di papan ini.

## 5. LETTER MARKET (eliminasi)

- Premis: beli/jual huruf di pasar, harga naik tiap dipakai, bentuk kata termahal.
- Alasan eliminasi: "Word Broker" dan "Vowel Vault" sudah memainkan ekonomi huruf.

## 6. ANAGRAM VAULT (eliminasi)

- Premis: unscramble 5 anagram, bank hurufnya, buka frasa vault.
- Alasan eliminasi: "VAULT OF WORDS" judulnya sudah persis ini — tabrakan langsung.

## 7. SYLLABLE STACK (eliminasi)

- Premis: susun suku kata jadi kata; menara runtuh bila salah susun.
- Alasan eliminasi: "Syllable Storm" sudah ada (2 entri); suku kata = motif jenuh.

## 8. GRID COLLAPSE (eliminasi)

- Premis: word search 8×8 — kata yang ketemu menghilangkan huruf, grid runtuh (gravitasi),
  combo beruntun.
- Alasan eliminasi: word search = game familiar; twist gravitasi tidak cukup segar untuk
  kriteria 2 juri (fresh twist beats familiar game).

## 9. LADDER STORY (eliminasi)

- Premis: word ladder di mana tiap anak tangga memajukan cerita.
- Alasan eliminasi: ladder sudah ~5 entri di field; narasi tidak menyelamatkan motif jenuh.

## 10. CIPHER CRACK (eliminasi)

- Premis: decode kutipan dengan sandi Caesar yang bergeser tiap baris + petunjuk frekuensi.
- Alasan eliminasi: "Native Cipher" sudah ada di field.

## K1-A — Struktur tiap kandidat (verb / goal / constraint inti)

Aturan keras: tidak satu pun boleh berupa Wordle clone, Hangman, Scrabble/Boggle
reskin, crossword biasa, atau game kata terkenal dengan ganti nama. Tiap kandidat
punya verb, goal, dan constraint inti yang BERBEDA.

| # | Kandidat | Verb | Goal | Constraint inti | Cek reskin |
|---|---|---|---|---|---|
| 1 | SOUND SWAP | Tukar bunyi awal | Ungkap frasa tersembunyi | Swap bunyi awal 2 kata + timer + hint berbayar | Bukan Wordle (tidak menebak kata rahasia), bukan Hangman/Scrabble/crossword — transformasi frasa, mekanik baru |
| 2 | HOMOPHONE HUNT | Decode bunyi | Ketik kata yang berbunyi sama | Homofoni + waktu | Bukan game terkenal — kuis bunyi, struktur sendiri |
| 3 | WORD SNAKE | Kendalikan/kumpulkan | Eja kata target | Gerakan grid + huruf berurutan | Rawan Snake reskin — dicatat sebagai kelemahan di duel |
| 4 | RHYME OR DIE | Berima | Jaga rantai hidup | Rima + timer menyusut | Bukan game terkenal, tapi motif jenuh di papan |
| 5 | LETTER MARKET | Berdagang | Maksimalkan nilai kata | Ekonomi harga huruf | Bukan game terkenal — struktur ekonomi sendiri |
| 6 | ANAGRAM VAULT | Unscramble | Buka frasa vault | Huruf bank = kombinasi akhir | Anagram + vault: struktur sendiri, tapi judul tabrakan |
| 7 | SYLLABLE STACK | Susun/tumpuk | Bangun kata tanpa runtuh | Fisika menara suku kata | Bukan game terkenal — struktur sendiri |
| 8 | GRID COLLAPSE | Cari | Bersihkan grid | Gravitasi runtuh | Word search = game familiar — kelemahan dicatat |
| 9 | LADDER STORY | Morf 1 huruf | Majukan cerita | Satu huruf berubah/langkah | Word ladder = struktur klasik — kelemahan dicatat |
| 10 | CIPHER CRACK | Decode | Ungkap kutipan | Sandi bergeser tiap baris | Bukan game terkenal — struktur sendiri |

## Duel pairwise (ringkas)

- #1 vs #2: #1 menang — progres per-huruf + keputusan hint/timer vs benar/salah biner.
- #1 vs #3: #1 menang — wordplay murni vs ketangkasan mengeja.
- #2 vs #3: #2 menang — orisinalitas homophone vs Snake reskin.
- Finalis: #1, #2, #3. Pemenang: **#1 SOUND SWAP**.
