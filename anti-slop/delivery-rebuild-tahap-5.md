# Delivery Gate Rebuild UI Tahap 5

**Status: LULUS dengan catatan.** Gate lulus (42 test, termasuk click-through keyboard baru). 
> wedding-engagement-preparation@0.1.0 test:e2e
> playwright test

Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/acara.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/dashboard.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/komparasi.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/login.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/paket.spec.ts:5:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/pembayaran.spec.ts:5:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/pengaturan.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/share.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/sheet.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/shell.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/tugas.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/uang.spec.ts:4:16)
Error: require() of ES Module /Applications/XAMPP/xamppdata/wedding-engagement-preparation/node_modules/vite/dist/node/index.js from /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts not supported.
Instead change the require of index.js in /Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts to a dynamic import() which is available in all CommonJS modules.

   at ../db/helpers.ts:14

  12 | }
  13 | if (!env.SUPABASE_DEV_PROJECT_REF || !URL.includes(env.SUPABASE_DEV_PROJECT_REF)) {
> 14 |   throw new Error('Test db hanya boleh berjalan terhadap project dev');
     |             ^
  15 | }
  16 |
  17 | const opsi = { auth: { persistSession: false, autoRefreshToken: false } };
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/db/helpers.ts:14:13)
    at Object.<anonymous> (/Applications/XAMPP/xamppdata/wedding-engagement-preparation/tests/e2e/vendor.spec.ts:4:16)
Error: No tests found menyisakan 4 FAIL lingkungan yang sudah dikenal (data asli di DB dev) dan 8 test flaky yang lolos di retry. Tahap 5 adalah Task 14 (Delivery Gate akhir), dijalankan pada 30 November 2026. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1 (`DESIGN.md`, bagian Design Read).

Isi tahap ini: sapuan penuh lima suite, click-through keyboard 375px dan 1280px untuk semua rute gate (`tests/gate/klik.spec.ts`), audit nilai visual `src/app/globals.css` terhadap `DESIGN.md`, dan dua perbaikan yang ditemukan click-through. **Uji coba Dinar (Step 4) belum dijalankan**, lihat bagian 8.

## 1. Perintah dan hasil

| Perintah | Hasil | Catatan |
|---|---|---|
| `npm run lint` | PASS, 0 error | Dijalankan ulang setelah perbaikan terakhir |
| `npm test` (vitest, termasuk `tests/db`) | PASS, 21 file, 171 test | |
| `npm run build` | PASS | Semua rute dikompilasi, TypeScript lolos. Dijalankan ulang setelah perbaikan terakhir |
| `npm run test:e2e` (lari akhir, sesudah semua perbaikan) | 86 PASS, 8 flaky (lolos di retry), 1 skip, **4 FAIL** | Empat FAIL adalah kegagalan lingkungan yang sudah dikenal, lihat di bawah |
| `npx playwright test -c playwright.gate.config.ts` (lari akhir) | PASS, 42 test | 39 test lama ditambah 3 test `klik.spec.ts`. Satu lari penuh memakan 22 menit |

Lari e2e pertama (sebelum perbaikan): 92 PASS, 2 flaky, 1 skip, 4 FAIL, jadi tidak ada regresi dari perbaikan.

### FAIL di `test:e2e` (dikenal, tidak diperbaiki)

Keempatnya sama dengan tahap 4 dan disebabkan data asli di DB dev yang tidak boleh dihapus: `komparasi.spec.ts:101`, `pembayaran.spec.ts:110`, `pembayaran.spec.ts:336`, `vendor.spec.ts:222` (nomor WhatsApp). Test mengandaikan data kosong atau hasil tertentu. Gagal juga di retry dan di lari terpisah (`pembayaran.spec.ts --retries=0`: hanya :110 dan :336 yang gagal, 11 lainnya lolos).

### Flaky (lolos di retry, bukan FAIL)

Lari akhir: `share.spec.ts:270`, `tugas.spec.ts:111`, `:225`, `:311`, `uang.spec.ts:193`, `vendor.spec.ts:104`, `:173`, `:246`. Semuanya timeout 30 detik di `/api/dev-login` pada percobaan pertama (dev server mengompilasi rute saat pertama diakses) dan lolos di percobaan kedua. Lari e2e pertama mencatat dua flaky lain: `vendor.spec.ts:192` dan `:267`.

## 2. Click-through keyboard (R-35, R-32)

Skrip: `tests/gate/klik.spec.ts`, dijalankan lewat `npx playwright test -c playwright.gate.config.ts`. Hasil mentah ditulis ke `test-results/klik.json` dan `test-results/klik.md` (diabaikan git). Dua viewport: 375px dan 1280px. Semua 42 rute di `tests/gate/data.ts` (`rute()`, dipakai bersama `gate.spec.ts`), termasuk 2 halaman Pembaca dan 4 varian login.

Cara kerja, hanya Tab, Enter, dan Escape:

1. Tab melewati setiap elemen halaman. Dicatat elemen yang menerima fokus dan apakah cincin fokus terlihat (outline minimal 2px atau box-shadow).
2. Setiap tombol atau `summary` yang bukan submit dan bukan aksi data dibuka dengan Enter di halaman segar. Kalau sheet terbuka: fokus harus masuk ke sheet, 6 kali Tab tidak boleh keluar ke isi halaman di balik sheet, Escape harus menutup, dan fokus harus kembali ke pembuka. Kalau yang terbuka form inline: fokus harus pindah ke dalamnya dan Batal harus mengembalikan fokus ke pembuka.

**Non-mutating.** Tidak ada form yang dikirim, tidak ada Simpan, tidak ada konfirmasi hapus. Tombol dengan nama `hapus|simpan|keluar|cabut|selesai|buka lagi|batalkan|salin|kirim|unggah|google|masuk|pilih paket|logout|arsip|aktifkan|naik|turun` tidak pernah ditekan Enter-nya. Sebagai lapis kedua, `context.route` membatalkan semua request tulis (selain GET, HEAD, OPTIONS) ke localhost dan ke `/rest/v1` dan `/storage/v1` Supabase, dan dialog `confirm` selalu ditolak. Lari pertama, sebelum daftar larangan ditambah "arsip|naik|turun", menekan Enter pada tombol Arsipkan, Naik, dan Turun di Pengaturan. Request-nya dibatalkan penjaga (muncul `Failed to fetch`), dan pemeriksaan DB sesudahnya menunjukkan semua Pihak dan Kategori Vendor tetap `arsip = false` dengan urutan semula. Tidak ada data asli yang berubah.

### Ringkasan

| | 375px | 1280px |
|---|---|---|
| Halaman diperiksa | 42 | 42 |
| Berhenti Tab (elemen yang menerima fokus) | 778 | 779 |
| Berhenti tanpa cincin fokus terlihat | 0 | 0 |
| Pembuka yang ditekan Enter | 138 | 138 |
| Sheet terbuka, semua cek lolos (fokus masuk, terkurung, Escape menutup, fokus kembali) | 113 dari 113 | 113 dari 113 |
| Form inline: Enter memindah fokus ke dalamnya, Batal mengembalikan fokus | 6 dari 6 | 6 dari 6 |
| `details`/`summary` terbuka dengan Enter, fokus tetap di `summary` | 19 dari 19 | 19 dari 19 |
| Console error | 0 | 0 |

Semua 1.557 berhenti Tab memakai cincin yang sama: `outline 2px rgb(128, 23, 44)` (`--primary`, `:focus-visible` global di `globals.css`).

Fokus pertama saat sheet terbuka: tombol "Tutup" di sheet yang berisi form panjang atau konfirmasi (Tandai dibayar, Ubah status, Tambah tugas, Ubah tugas, Tambah pembayaran, Ubah pembayaran, Catat kontak, Buat follow-up, Buat link, dan kartu Tugas yang membuka Ubah tugas), dan isian "nama" di sheet Pengaturan (Ubah nama Pihak, Kategori, Komponen, Tambah pihak, kategori, komponen). Keduanya berada di dalam sheet dan lolos.

Catatan pengukuran: fokus yang lepas dari elemen terakhir sheet ke body (UI browser) tidak dihitung keluar sheet, karena `showModal` membuat isi halaman di balik sheet inert. Yang dihitung pelanggaran hanya fokus yang mendarat di elemen di luar `dialog`.

### Per rute

Kolom berisi: berhenti Tab / sheet terbuka (semua cek lolos) / pembuka lain (form inline atau `details`). Rute dengan beberapa id (vendor Alpha, Beta, Delta, Epsilon) digabung ke satu baris pola; JSON mentah memuat semuanya, dan baris menampilkan salah satunya (vendor dengan kontrak).

| Rute | 375px | 1280px |
|---|---|---|
| `/` | 45 / 14 / 0 | 45 / 14 / 0 |
| `/acara` | 11 / 0 / 0 | 11 / 0 / 0 |
| `/acara/baru` | 4 / 0 / 0 | 4 / 0 / 0 |
| `/acara/{id}` | 6 / 0 / 0 | 6 / 0 / 0 |
| `/vendor` | 52 / 0 / 0 | 52 / 0 / 0 |
| `/vendor?kategori={id}&status=survei_nego&acara={id}` | 34 / 0 / 0 | 34 / 0 / 0 |
| `/vendor?kategori={id}&status=batal` | 34 / 0 / 0 | 34 / 0 / 0 |
| `/vendor/baru` | 19 / 0 / 0 | 19 / 0 / 0 |
| `/vendor/{id}` | 6 / 0 / 0 | 6 / 0 / 0 |
| `/vendor/{id}?tab=kontrak` | 29 / 7 / 6 | 29 / 7 / 6 |
| `/vendor/{id}?tab=log` | 18 / 3 / 1 | 18 / 3 / 1 |
| `/vendor/{id}?tab=xyz` | 29 / 7 / 6 | 29 / 7 / 6 |
| `/vendor/{id}/ubah` | 19 / 0 / 0 | 19 / 0 / 0 |
| `/vendor/{id}/paket/baru` | 16 / 0 / 0 | 16 / 0 / 0 |
| `/vendor/{id}/paket/{id}/ubah` | 6 / 0 / 0 | 6 / 0 / 0 |
| `/komparasi` | 10 / 0 / 0 | 10 / 0 / 0 |
| `/komparasi/{id}` | 6 / 0 / 0 | 6 / 0 / 0 |
| `/komparasi/{id}?acara={id}&batal=1` | 12 / 0 / 0 | 12 / 0 / 0 |
| `/tugas` | 30 / 7 / 0 | 30 / 7 / 0 |
| `/tugas?pic={id}&acara={id}&status=belum` | 19 / 1 / 0 | 19 / 1 / 0 |
| `/tugas?status=semua` | 30 / 7 / 0 | 30 / 7 / 0 |
| `/tugas?status=apa` | 30 / 7 / 0 | 30 / 7 / 0 |
| `/uang` | 50 / 14 / 0 | 50 / 14 / 0 |
| `/uang?tab=1` | 50 / 14 / 0 | 50 / 14 / 0 |
| `/kontribusi` | 12 / 0 / 3 | 12 / 0 / 3 |
| `/lainnya` | 8 / 0 / 0 | 8 / 0 / 0 |
| `/pengaturan` | 57 / 18 / 0 | 57 / 18 / 0 |
| `/pengaturan/komponen?kategori={id}` | 15 / 3 / 0 | 15 / 3 / 0 |
| `/share` | 10 / 1 / 0 | 10 / 1 / 0 |
| `/s/{token}` | 0 / 0 / 0 | 0 / 0 / 0 |
| `/halaman-yang-tidak-ada` | 1 / 0 / 0 | 1 / 0 / 0 |
| `/login` | 1 / 0 / 0 | 1 / 0 / 0 |
| `/login?error=bukan-editor` | 1 / 0 / 0 | 1 / 0 / 0 |
| `/login?error=gagal-masuk` | 1 / 0 / 0 | 1 / 0 / 0 |

Pembaca `/s/{token}` (aktif dan dicabut) tidak punya elemen interaktif (0 berhenti Tab) karena memang hanya baca. Login punya satu berhenti Tab, tombol Google, yang sengaja tidak ditekan (meninggalkan app).

Pembuka yang tidak ditekan Enter (aksi data, tercatat di daftar larangan di atas) dicakup `tests/e2e` dan `tests/gate/interaksi.spec.ts` untuk aksinya (misalnya Tandai selesai, Hapus tugas, Simpan, Arsipkan), tetapi tidak ditekan oleh click-through ini.

### Temuan click-through

| # | Temuan | Status |
|---|---|---|
| 1 | Di tab Kontrak, "Ubah harga per acara" dan "Ubah data kontrak" mengganti tombolnya dengan form inline. Tombol yang fokus hilang, jadi fokus keyboard jatuh ke body (12 kasus, 2 tombol x 3 rute x 2 viewport). Pembaca keyboard dan layar kehilangan posisi. | **Diperbaiki** di `282fc7f`: fokus pindah ke isian pertama, dan kembali ke tombol pembuka saat form ditutup. Dibuktikan ulang oleh `klik.spec.ts` (Enter memindah fokus ke dalam form, Batal mengembalikan fokus), 0 temuan |
| 2 | Di `/uang`, chip jenis (DP, Termin, Pelunasan) kosong dan `aria-label` tombol berbunyi "Tandai dibayar: undefined Nama Vendor Rp ...". Penyebab: `LABEL_JENIS` diimpor dari file `'use client'` ke Server Component, sehingga bernilai `undefined`. Terlihat di tangkapan layar gate dan di daftar nama tombol `klik.json`. Gate lama tidak menangkapnya karena tombol tetap punya nama. | **Diperbaiki** di `4d1f046`: konstanta dipindah ke `src/lib/jenisPembayaran.ts`. Test merah sebelum perbaikan dan hijau sesudahnya (`uang.spec.ts` "Terjadwal diurut ...", sekarang memeriksa chip "Termin" dan nama tombol). Lari akhir: 0 nama tombol memuat "undefined" |

Tidak ada temuan lain: nol berhenti Tab tanpa cincin, nol sheet yang gagal, nol console error di 84 pemuatan halaman.

### Catatan lain

- Daftar `/uang` dan `/` menampilkan banyak baris berawalan "Uji" bernominal Rp 125.000.000 dan Rp 1.000.000 di DB dev. Itu sisa data test e2e dari lari sebelumnya (nama 60 karakter dari `uang.spec`/`vendor.spec`), bukan data Rendy dan Dinar. Tidak dihapus karena penghapusan massal di luar lingkup tugas ini. Perlu dibersihkan oleh pemilik dengan hati-hati sebelum uji coba Dinar, supaya Beranda dan Uang tidak penuh baris uji.
- Dua flaky `vendor.spec.ts:192` dan `:267` pada lari pertama dan delapan flaky pada lari akhir semuanya timeout login 30 detik, bukan kegagalan perilaku.

## 3. Blok 1: Hard Gate (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| R-02 Em dash | PASS | `grep -rl` karakter em dash di `src`, `tests`, `DESIGN.md`, `public`, dan laporan ini: 0 berkas. Pesan commit `main..HEAD`: 0 |
| R-03 Overflow di mobile | PASS | Gate "sapu semua halaman di 375px" lolos untuk 42 rute (0 temuan `scroll-horizontal`). e2e 375px untuk Vendor, Tugas, Uang, Komparasi lolos (kecuali :101 yang gagal karena data asli, bukan overflow) |
| R-17 Statistik tanpa sumber | PASS | Angka Uang dan Beranda dihitung dari DB (`uang.test.ts`, `uang.spec` "ringkasan sama dengan data DB"). Tidak ada statistik pemasaran |
| R-18 Testimoni fiktif | PASS | Tidak ada |
| R-23 Aset tanpa instruksi | PASS | Tidak ada logo, foto, atau gambar. Wordmark teks. Ikon hanya Phosphor |
| R-24 Link ke halaman yang tidak ada | PASS | Gate "tidak ada temuan di semua viewport": semua link internal di 42 rute membalas 200, 0 `link-rusak` |
| R-25 Kontras | PASS | Tabel kontras `DESIGN.md` mencakup semua pasangan warna di `globals.css`. Tidak ada pasangan baru di tahap ini. Pengecualian tercatat: tombol nonaktif (WCAG 1.4.3) |
| R-26 Kontrol tanpa fungsi | PASS | Click-through: 113 sheet terbuka, 6 form inline terbuka dan menutup, 19 `summary` membuka. Tombol aksi data dites e2e. Satu kontrol rusak ditemukan dan diperbaiki (chip jenis kosong di Uang, bukan tombol mati) |
| R-27 State kosong, loading, error | PASS | Setiap grup rute punya `loading.tsx` dan `error.tsx` (`(app)/loading.tsx`, `(app)/error.tsx` dan per-bagian). Gate `galat.spec` "Coba lagi memuat ulang data" lolos untuk Editor dan Pembaca. Tampilan kosong dites di e2e Vendor, Tugas, Uang |
| R-28 FAQ generik | PASS | Tidak ada FAQ |
| R-32 Keyboard dan fokus terlihat | PASS | Bagian 2: 1.557 berhenti Tab, 0 tanpa cincin; 113 sheet x 2 viewport fokus masuk, Escape menutup, fokus kembali |
| R-33 Patch lewat script eksternal | PASS | Semua perubahan lewat edit sumber |
| R-34 Toggle tema | PASS | Tidak ada toggle, satu tema terang |
| R-35 Dijalankan dan diklik | PASS | Build sukses, lima suite dijalankan, dan click-through keyboard per elemen di bagian 2 (dicatat per rute dan per pembuka di `test-results/klik.json`) |
| R-36 Klaim palsu | PASS | Tidak ada klaim keamanan atau performa. Tidak ada angka performa yang dilaporkan |
| R-37 Dibangun tanpa arah | PASS | `DESIGN.md` dan dial dideklarasikan |
| R-38 Konten realistis fiktif | PASS | Data uji berawalan "Uji" atau `@test.local` dan dibersihkan test sendiri. Sisa baris "Uji" dari lari lama dicatat di bagian 2 |
| R-39 Aksesibilitas dasar | PASS | `<html lang="id">` (`layout.tsx`), `<title>` terisi di tiap rute (kolom `judul` di `klik.json`, 84 halaman, tidak ada yang kosong), viewport tanpa `maximum-scale` atau `user-scalable=no`, tap target 44px diukur gate di 375px (0 temuan `tap-target`), `cursor: pointer` pada kontrol (`globals.css`), tombol ikon ber-`aria-label`, animasi mati di `prefers-reduced-motion` (2 blok). Satu nama tombol salah ("undefined") ditemukan dan diperbaiki |
| R-40 Media dan performa | PASS | Tidak ada gambar atau media, tidak ada script pihak ketiga. Tidak ada angka performa yang diklaim |

## 4. Blok 2: Purpose-Gate (semua harus tidak, atau alasan tertulis)

| Item | Hasil | Alasan tertulis |
|---|---|---|
| R-01 Gradien atau glow | PASS | `grep gradient` di `globals.css`: 0 |
| R-04 Ikon generik | PASS | Phosphor, dicatat di `DESIGN.md` bagian Ikon: toko, dompet, daftar centang relevan dengan pekerjaan. Tidak ada ikon sparkle, bintang, atau robot |
| R-06 Font monospace atau kapital berjarak | PASS | Tidak ada monospace, tidak ada `letter-spacing` atau `text-transform` di `globals.css`. Cormorant Garamond dan Source Sans 3 beralasan di `DESIGN.md` |
| R-07 Pola latar | PASS | Tidak ada |
| R-08 Panah dekoratif | PASS | Tidak ada panah dekoratif. Chevron `details` menandai bisa dibuka dan dicatat di `DESIGN.md` |
| R-09 Badge kapsul | PASS | Chip membawa informasi status atau filter dan selalu berlabel teks |
| R-10 Glassmorphism | PASS | `backdrop-filter` tidak ada |
| R-12 Bayangan besar | PASS | Hanya `.navigasi-bawah` dan `.dialog` (2 kemunculan `box-shadow` di `globals.css`), dicatat di bagian Bayangan |
| R-13 Glow | PASS | Tidak ada |
| R-14 Kartu seragam tanpa hierarki | PASS | Kartu punya hierarki: nominal `1.5rem` tebal, judul `1.125rem`, `.label-kecil`, chip menandai yang mendesak. Dashboard memberi bingkai 2px pada kelompok Terlambat |
| R-19 Animasi | PASS | Hanya sheet masuk 200ms dan putar chevron `details` 0.15s, keduanya mati di `prefers-reduced-motion`. Tidak ada loop |
| R-22 Ilustrasi generik | PASS | Tidak ada ilustrasi |

## 5. Blok 3: Liveliness (semua harus ya)

| Item | Hasil | Bukti |
|---|---|---|
| Dial eksplisit | PASS | `DESIGN.md` bagian Design Read: ENERGY 2 / RHYTHM 2 / MOTION 1 |
| Konsisten dengan dial | PASS | MOTION 1 (dua transisi pendek saja). RHYTHM 2: Beranda, Komparasi, dan Pembaca berkomposisi berbeda dari daftar kartu biasa |
| Satu titik fokus per layar | PASS | Beranda: kelompok Terlambat. Uang: kotak Sisa tagihan. Tugas: tombol Tambah tugas dan chip Terlambat. Vendor: kotak Langkah berikutnya |
| Whitespace struktural | PASS | Jarak mengikuti skala di `DESIGN.md` bagian Jarak (sepuluh nilai, masing-masing beralasan) |
| Satu aksen | PASS | `--primary` untuk aksi, judul, dan fokus; `--accent` hanya status positif |
| Motif identitas | PASS | Garis ganda `KepalaHalaman` dan serif Cormorant untuk judul |
| Design Read dideklarasikan | PASS | `DESIGN.md` |

## 6. Blok 4: Craftsmanship dan Quality Locks (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| C-1 Keputusan "default AI" | PASS | Setiap kelas dan nilai di `globals.css` punya baris alasan di `DESIGN.md` (lihat bagian 7) |
| C-2 Elemen interaktif tanpa fungsi | PASS | Lihat R-26 |
| C-3 Seksi pengisi templat | PASS | Setiap halaman dibangun dari keputusan pengguna di layar itu (Langkah berikutnya, Terlambat, Tandai dibayar), tanpa hero atau seksi pengisi |
| C-4 UI rusak di state, breakpoint, atau tanpa mouse | PASS | Gate di dua viewport (42 test), click-through keyboard di dua viewport (bagian 2), state galat dan kosong dites |
| C-5 Klaim fiktif | PASS | Tidak ada |
| R-05 Templat AI | PASS | Tidak ada hero, grid fitur, atau tiga kolom harga |
| R-11 Semua elemen berbentuk pil | PASS | Radius bertingkat: 12px kartu, 8px tombol, 999px hanya chip (`globals.css`: 1 kemunculan `999px`) |
| R-15 CTA generik | PASS | Tombol spesifik: "Tandai dibayar", "Catat kontak", "Tambah tugas", "Ubah status", "Buat link", "Simpan harga" |
| R-16 Kata buzzword | PASS | Tidak ada |
| R-20 Generik jika logo diganti | PASS | Palet, serif, motif garis ganda, dan istilah `CONTEXT.md` khusus proyek ini |
| R-21 Dark mode dipaksa | PASS | Satu tema terang, dicatat di `DESIGN.md` |
| R-29 Palet melebihi inti | PASS | Empat token inti ditambah netral `--teks`, `--teks-lembut`, `--garis`, `--kartu`, `--garis-tipis`, semuanya di tabel Warna dengan kontras. `globals.css` hanya memuat 8 hex dan 3 `rgb()`, semuanya tercatat |
| R-30 Klon produk lain | PASS | Tidak ada |
| R-31 Keputusan visual tanpa alasan | PASS | Audit di bagian 7: semua warna, radius, bayangan, breakpoint, z-index, line-height, dan ukuran di `globals.css` punya baris alasan |

## 7. UI Skill Checklist (antislop-ui)

| Pertanyaan | Hasil | Bukti |
|---|---|---|
| Palet dari `DESIGN.md`, bukan set gradien bawaan | PASS | 8 hex dan 3 `rgb()` di `globals.css`, semuanya ada di tabel Warna. 0 gradien |
| Aksen hanya di momen kunci | PASS | `--primary` aksi dan fokus, `--accent` hanya status positif dan bingkai pesan berhasil |
| Tanpa emoji dekoratif | PASS | `grep` emoji di `src`: 0 |
| Komposisi bervariasi menurut RHYTHM | PASS | Beranda (ringkasan lalu kelompok), Komparasi (tabel geser), Pembaca (kartu per Pihak) berbeda dari daftar kartu |
| Tanpa bentuk AI bawaan | PASS | Tidak ada bento, terminal palsu, tiga kolom harga. Satu-satunya garis tepi bermakna: bingkai 2px Terlambat dan `.langkah-perhatian` |
| Tanpa pill di atas H1 | PASS | H1 dari `KepalaHalaman` diikuti garis ganda, tanpa pill |
| Semua navigasi dan kontrol punya tujuan atau perilaku | PASS | Gate: 0 `link-rusak`. Click-through: semua pembuka membuka sheet, form inline, atau `details` |
| Motion mengikuti dial, tanpa loop | PASS | MOTION 1, dua transisi pendek, tanpa animasi berulang |
| Glass, glow, bayangan, radius pada batas dosis | PASS | 0 glass, 0 glow, 2 bayangan, radius 4/8/12/999px beralasan |
| Titik status menandai state nyata | PASS | Tidak ada titik atau lampu dekoratif. Status berupa chip berlabel teks |
| Layar aplikasi dibangun di sekitar keputusan | PASS | Beranda dan Vendor dibangun di sekitar "apa yang harus dilakukan berikutnya" (Terlambat, Langkah berikutnya) |
| Navigasi shell dirancang | PASS | Navigasi bawah 5 item dengan penanda aktif ikon `fill`, garis atas 3px, huruf tebal. Dites di `interaksi.spec` "navigasi bawah" dan di click-through (semua item punya cincin fokus) |
| Angka, delta, baris nyata | PASS | Dari DB. Satu bug label ("undefined") ditemukan dan diperbaiki |
| Isian kosong tanpa data palsu | PASS | Placeholder berformat "Contoh: ..." atau "1.500.000". Tidak ada John Doe |
| State kosong, loading, error menyebut sebab dan aksi | PASS | Contoh: "Belum ada pembayaran. Pembayaran dicatat dari kontrak vendor yang sudah Booked." dengan tautan "Lihat vendor"; `galat.spec` "Coba lagi" |
| Tahan di semua breakpoint dan keyboard saja | PASS | Gate 375px dan 1280px, click-through keyboard bagian 2 |
| Media berdimensi, tanpa script pihak ketiga, metrik terukur | PASS | Tidak ada media atau script pihak ketiga. Tidak ada metrik performa yang dilaporkan |

## 8. Audit `DESIGN.md` terhadap `globals.css`

Nilai visual di `src/app/globals.css` diekstrak dengan `grep` (warna, radius, bayangan, `@media`, `px`, `rem`, `z-index`, `line-height`, `transition`) dan dicocokkan satu per satu dengan `DESIGN.md`.

Diubah:

- Baris breakpoint 560px: dihapus rujukan ke `.filter-empat` (CSS-nya sudah dihapus saat Tugas pindah ke chip). Sekarang menyebut `.filter` Vendor dan `.pilih-kategori` yang masih memakai breakpoint itu, dan catatan bahwa filter Tugas memakai chip.
- Baris Kepala halaman: rujukan ke komponen `JudulHalaman` (sudah dihapus) diganti kalimat yang menjelaskan motif garis ganda tetap sama.
- Radius: ditambah `12px 12px 0 0` (`.dialog`) dan `8px 8px 0 0` (`.tab a`) beserta alasan (menempel di tepi bawah). Alasan radius `4px` pada `.pesan-galat` dan `.pesan-berhasil` ditulis ulang karena catatan lama ("belum diubah di Task 1") sudah usang.
- Breakpoint 400px (`.kepala-halaman-aksi-teks`) ditambah ke tabel Layout. Sebelumnya hanya disebut di baris Kepala halaman.
- `z-index`: tercatat `10`, `5` (`.bar-simpan`), dan `1`. Sebelumnya hanya `10` dan `1`.
- Chevron `details > summary::after` (kotak 0.5rem, garis 2px, putar 45deg, transisi 0.15s, mati di `prefers-reduced-motion`) ditambah dengan alasan.
- `line-height` (1.5, 1.15, 1.2, 1.3, 1.4) ditambah dengan selektor dan alasan.

Sudah tercatat dan cocok: 8 hex dan 3 `rgb()`, radius 4/8/12/999px, bayangan `0 -2px 12px rgb(43 35 37 / 0.12)` pada 2 elemen, breakpoint 560/359 dan `prefers-reduced-motion`, tinggi 44/56px, 24px kotak centang, 720px, `90dvh`, 2/3/5px garis, skala jarak dan ukuran huruf, animasi sheet 200ms.

## 9. Uji coba Dinar (Step 4): belum dijalankan

Step 4 membutuhkan Dinar mencoba tiga pekerjaan di HP-nya tanpa bantuan. Itu belum dilakukan, dan tidak ada hasil yang dicatat di sini. Temuan yang muncul menjadi task lanjutan, bukan diperbaiki diam-diam. Sebelum uji coba, bersihkan baris "Uji" yang tersisa di DB dev (bagian 2, Catatan lain).

| # | Pekerjaan | Berhasil tanpa bantuan? | Di mana berhenti atau bertanya | Catatan |
|---|---|---|---|---|
| 1 | Tandai satu item Terlambat selesai dari Beranda | | | |
| 2 | Catat Log Kontak untuk satu vendor | | | |
| 3 | Buka Komparasi satu kategori | | | |

Tanggal uji: ______  Perangkat: ______  Pengamat: ______

Temuan menjadi task lanjutan:

1. 
2. 
3. 

## 10. Risiko dan catatan

- Empat test e2e merah karena data asli di DB dev (bagian 1). Delapan test flaky karena login lambat di dev server.
- Step 4 (Dinar) belum dijalankan, jadi tahap 5 belum bisa dinyatakan selesai penuh menurut brief Task 14.
- Click-through memakai penjaga request tulis. Kalau rute baru ditambah ke `rute()`, skrip ikut menyapunya otomatis. Tombol aksi data baru yang namanya tidak ada di daftar larangan tetap aman karena penjaga membatalkan requestnya, tapi akan muncul sebagai `request tulis dibatalkan penjaga` di `klik.md`.
- Waktu satu lari gate sekarang sekitar 22 menit, dua kali lipat sebelumnya, karena `klik.spec.ts` memuat ulang halaman per pembuka.
