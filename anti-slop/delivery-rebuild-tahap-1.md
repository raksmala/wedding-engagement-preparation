# Delivery Gate Rebuild UI Tahap 1

**Status: LULUS dengan catatan.** Gate lulus, tetapi 5 test e2e yang bergantung pada data kosong tetap merah di project dev (bagian 1). Kelimanya gagal identik di commit dasar `1778570`. Tahap 1 (fondasi visual) dijalankan pada 30 November 2026. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1 (`DESIGN.md`, bagian Design Read).

Isi tahap ini: token kartu dan chip (Task 1), komponen `KepalaHalaman`, `Tab`, `ChipFilter` dan `src/lib/filterUrl.ts` (Task 2), dan bottom sheet (Task 3: CSS `.dialog` dan komponen `LembarBawah`). Belum ada halaman yang dipindah ke komponen baru kecuali `.dialog` yang kini tampil sebagai sheet. `LembarBawah` belum dipakai di halaman mana pun (dipakai mulai Task 5).

## 1. Perintah dan hasil

| Perintah | Hasil | Catatan |
|---|---|---|
| `npm run lint` | PASS, 0 error | |
| `npm test` (vitest, termasuk `tests/db`) | PASS, 19 file, 158 test | |
| `npm run build` | PASS | Output menyebut `Proxy (Middleware)`. TypeScript lolos |
| `npx playwright test -c playwright.gate.config.ts` | PASS, 39 test | Dua log `WebServer ... destination stream errored` muncul saat halaman ditinggalkan di tengah streaming. Tidak ada test gagal |
| `npm run test:e2e` | 56 PASS, 1 flaky (lolos di retry), 1 skip, **5 FAIL lingkungan** | Lihat di bawah |

### 5 FAIL di `test:e2e` bersifat lingkungan, bukan dari tahap ini

Kelimanya gagal identik di commit dasar `1778570` (sebelum Task 3), dijalankan ulang dengan `--retries=0`:

- `komparasi.spec.ts:101` (hitungan "Belum diisi" 26, diharapkan 5)
- `pembayaran.spec.ts:108` (Total dibayar Rp 9.450.000, diharapkan Rp 9.000.000)
- `pembayaran.spec.ts:277` (teks "Belum ada pembayaran yang dibayar." tidak ada)
- `vendor.spec.ts:43` dan `vendor.spec.ts:83` (`toHaveURL`)

Penyebab: project Supabase dev berisi data asli (vendor "Kini Setara" dan "Sekar Kinanthi", pembayaran, tugas), sedangkan test ini mengandaikan data kosong. Pemilik memutuskan (30 November 2026) data non-test itu tetap di DB dev, jadi kelima test ini tetap merah sampai test-nya dibatasi ke data uji (misalnya filter nama berawalan "Uji "). Tidak ada hubungannya dengan CSS atau komponen tahap ini. Test yang diubah di tahap ini (`sheet.spec.ts`) dan `acara.spec.ts` (dialog hapus) PASS.

## 2. Bukti TDD sheet

- RED (`npx playwright test tests/e2e/sheet.spec.ts --retries=0` sebelum CSS diubah): test posisi gagal, `Timeout 5000ms exceeded while waiting on the predicate` karena dialog masih di tengah layar. Test gulir awalnya lolos tanpa menggulir apa pun, jadi diperkuat di fix round 1.
- GREEN (setelah CSS `.dialog` diubah): 2 passed. Posisi bawah dialog sama dengan tinggi viewport 667 (toleransi 1px), lebar ≥ 374px, Escape menutup dan tombol `Hapus acara` memegang fokus, fokus berada di dalam dialog setelah dibuka. Di 375x400, setelah isi dibuat setinggi 800px: `scrollHeight` > `clientHeight`, tinggi dialog ≤ 400, `Batal` tidak terlihat sebelum `scrollIntoViewIfNeeded()` dan terlihat sesudahnya.
- Fokus kembali ke pemicu sudah bawaan `<dialog>.showModal()` di Chromium, jadi `TombolHapus.tsx` tidak diubah (Step 4 tidak perlu).

## 3. Blok 1: Hard Gate (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| R-02 Em dash | PASS | `grep -rln` karakter em dash di `src tests docs DESIGN.md CONTEXT.md supabase public` hanya menemukan `docs/plans/fase-1.md` (aturan yang menyebut karakternya, carve-out). Pesan commit `main..HEAD`: 0 |
| R-03 Overflow di mobile | PASS | Gate `tests/gate` (39 test) memeriksa 375px, termasuk "tidak melebar". Sheet: `width: 100%`, dites ≥ 374px di viewport 375 |
| R-17 Statistik tanpa sumber | PASS | Tahap ini tidak menambah angka. Angka di UI berasal dari database |
| R-18 Testimoni fiktif | PASS | Tidak ada testimoni di aplikasi |
| R-23 Aset tanpa instruksi | PASS | Ikon hanya Phosphor `X` (tombol Tutup) sesuai Global Constraints. Tidak ada logo, avatar, atau gambar baru |
| R-24 Link ke halaman yang tidak ada | PASS | Tahap ini tidak menambah link. Gate interaksi mengklik seluruh navigasi tanpa 404 |
| R-25 Kontras | PASS | Tidak ada pasangan warna baru. Tombol Tutup `--teks` di atas `--bg` 13.49:1, hover `--surface` dengan `--teks` 8.71:1. Tabel kontras lengkap tetap di `anti-slop/delivery-fase-1.md` bagian 1 dan `DESIGN.md` |
| R-26 Kontrol tanpa fungsi | PASS | Tombol baru hanya `Tutup` di `LembarBawah`, yang belum dipasang di halaman mana pun. Cakupan e2e permanen `LembarBawah` baru datang di Task 5 bersama pemakaian pertamanya. Bukti yang ada di commit: dialog yang sudah ada tetap berfungsi (`sheet.spec.ts` dan `acara.spec.ts`: buka, Escape, Hapus, Batal), gate 39 test lolos |
| R-27 State kosong, loading, error | PASS | Tidak ada halaman data baru. `loading.tsx` dan `error.tsx` per route tidak diubah (daftar di `delivery-fase-1.md` bagian 2) |
| R-28 FAQ generik | PASS | Tidak ada FAQ |
| R-32 Keyboard dan fokus terlihat | PASS | `sheet.spec.ts` test 1 di 375px: klik `Hapus acara` membuka sheet, fokus berada di dalam `<dialog>` (`document.activeElement` ada di dalamnya), Escape menutup, tombol `Hapus acara` memegang fokus lagi. `:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px }` berlaku global (`globals.css:45`) dan tombol Tutup tidak menimpanya. Gate interaksi menutup dialog dengan keyboard di beberapa halaman. Perilaku `LembarBawah` sendiri belum punya test committed (Task 5) |
| R-33 Patch lewat script eksternal | PASS | Semua perubahan lewat edit sumber |
| R-34 Toggle tema | PASS | Tidak ada toggle tema. Satu tema terang |
| R-35 Dijalankan dan diklik | PASS | `npm run build` sukses, gate 39 test mengklik elemen per halaman di 375px dan desktop, e2e dijalankan (bagian 1). Sheet diuji lewat `sheet.spec.ts` |
| R-36 Klaim keamanan atau performa palsu | PASS | Tidak ada klaim baru. Tidak ada angka performa dilaporkan |
| R-37 Dibangun tanpa arah | PASS | Arah ada di `DESIGN.md` dan `docs/plans/rebuild-ui-ux/README.md`, dial ENERGY 2 / RHYTHM 2 / MOTION 1 dideklarasikan |
| R-38 Konten realistis fiktif | PASS | Tidak ada konten palsu |
| R-39 Aksesibilitas dasar | PASS | Tombol Tutup: elemen `<button>`, `aria-label="Tutup"`, `cursor: pointer`, hover, min 44x44px. `<dialog>` diberi nama lewat `aria-labelledby` ke `<h2>`. Animasi 200ms dimatikan di `prefers-reduced-motion: reduce`. `lang="id"`, `<title>`, landmark tidak diubah |
| R-40 Media dan performa | PASS | Tidak ada media, gambar, atau script pihak ketiga baru. Tidak ada angka performa dilaporkan |

## 4. Blok 2: Purpose-Gate (semua harus tidak, atau alasan tertulis)

| Item | Hasil | Alasan tertulis |
|---|---|---|
| R-01 Gradien atau glow | PASS | Tidak ada |
| R-04 Ikon generik | PASS | Hanya `X` Phosphor untuk menutup sheet, ikon yang dikenal untuk fungsi itu. Ikon tahap 1 lain (`CaretLeft`, `Plus`) menandai kembali dan tambah |
| R-06 Font monospace atau huruf kapital berjarak lebar | PASS | Tidak ditambah. Token `.label-kecil` dicatat di `DESIGN.md` beserta alasannya |
| R-07 Pola latar | PASS | Tidak ada |
| R-08 Panah dekoratif | PASS | Tidak ada panah di tombol |
| R-09 Badge kapsul | PASS | Chip status dan filter berfungsi (menampilkan status dan mengubah filter), radius 999px khusus chip supaya terbedakan dari tombol (`DESIGN.md`) |
| R-10 Glassmorphism | PASS | Tidak ada |
| R-12 Bayangan besar di semua komponen | PASS | Hanya dua elemen berbayangan: `.navigasi-bawah` dan `.dialog` (sheet), `0 -2px 12px rgb(43 35 37 / 0.12)`. Alasan tertulis di `DESIGN.md` bagian Bayangan: keduanya melayang di atas isi |
| R-13 Glow di mana-mana | PASS | Tidak ada glow |
| R-14 Kartu seragam tanpa hierarki | PASS | Tahap ini hanya fondasi. Hierarki per halaman dibangun di tahap berikutnya |
| R-19 Animasi templat atau melanggar dial MOTION | PASS | Satu animasi non-hover: `sheet-masuk` 200ms ease-out, `translateY(100%)` ke `0`, alasan di `DESIGN.md` (menunjukkan sheet datang dari bawah, selaras MOTION 1). Mati di `prefers-reduced-motion: reduce`. Penutupan tanpa animasi |
| R-22 Ilustrasi generik | PASS | Tidak ada ilustrasi |

## 5. Blok 3: Liveliness (semua harus ya)

| Item | Hasil | Bukti |
|---|---|---|
| Dial eksplisit | PASS | ENERGY 2 / RHYTHM 2 / MOTION 1 di `DESIGN.md` |
| Konsisten dengan dial | PASS | MOTION 1: hanya satu animasi sheet dan transisi hover/fokus. RHYTHM 2 dan ENERGY 2 baru terlihat penuh setelah halaman dipindah (Tahap 2 sampai 5), fondasi tidak bertentangan |
| Satu titik fokus per layar | PASS | Sheet: judul `<h2>` serif di atas, backdrop 50% meredupkan isi di belakang, tombol utama berwarna di bawah |
| Whitespace struktural | PASS | Jarak mengikuti skala `DESIGN.md` (padding sheet 1.25rem, jarak judul 0.5rem) |
| Satu aksen | PASS | `--primary` burgundy untuk judul, tombol utama, bingkai sheet. `--accent` hijau hanya untuk status positif |
| Motif identitas | PASS | Garis ganda tipis pada `.judul-halaman::after`, huruf serif Cormorant untuk judul (`DESIGN.md` bagian Motif identitas) |
| Design Read dideklarasikan | PASS | `DESIGN.md` bagian Design Read |

## 6. Blok 4: Craftsmanship dan Quality Locks (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| C-1 Keputusan "default AI" | PASS | Setiap nilai baru (lebar 720px, tinggi 90dvh, padding aman iPhone, animasi) dicatat di `DESIGN.md` dengan alasan satu baris |
| C-2 Elemen interaktif tanpa fungsi | PASS | Lihat R-26 |
| C-3 Seksi pengisi templat | PASS | Tidak ada seksi baru |
| C-4 UI rusak di state, breakpoint, atau tanpa mouse | PASS | Sheet dites di 375x667 dan 375x400 (isi menggulir di dalam sheet), keyboard penuh, `prefers-reduced-motion` mematikan animasi. Desktop: gate 39 test lolos |
| C-5 Klaim fiktif | PASS | Tidak ada |
| R-05 Templat AI | PASS | Tidak ada hero atau grid templat |
| R-11 Semua elemen berbentuk pil | PASS | Radius bertingkat: 12px kartu dan sheet, 8px tombol, isian, dan tombol Tutup, 999px hanya chip |
| R-15 CTA generik | PASS | Teks tombol tetap spesifik (`Hapus`, `Batal`, `Simpan`) |
| R-16 Kata buzzword | PASS | Tidak ada |
| R-20 Generik jika logo diganti | PASS | Palet burgundy dan hijau zaitun, serif Cormorant, dan motif garis ganda khusus proyek ini |
| R-21 Dark mode dipaksa | PASS | Hanya satu tema terang, tanpa dark mode |
| R-29 Palet melebihi 2 sampai 3 inti + 1 aksen | PASS | Token inti sama. Satu-satunya nilai baru `--kartu: #fff` dan `--garis-tipis`, tercatat |
| R-30 Klon produk lain | PASS | Tidak menyerupai produk tertentu |
| R-31 Keputusan visual tanpa alasan satu baris | PASS | Lihat C-1 |

## 7. Risiko dan catatan

- 5 test e2e merah karena data asli di DB dev, identik di commit dasar (bagian 1). Tetap merah sampai test dibatasi ke data uji.
- `LembarBawah` belum dipakai dan belum punya test committed. Cakupan e2e permanennya datang di Task 5 bersama pemakaian pertamanya.
- Penutupan sheet tidak beranimasi, hanya animasi masuk. Disengaja: fokus langsung kembali ke pemicu.
- Menutup lewat klik backdrop belum didukung (tidak diwajibkan).
- Penutupan lewat Escape pada `LembarBawah` bersifat terkendali: event `cancel` dibatalkan dan induk yang menurunkan `terbuka`. Event `close` yang datang terlambat setelah sheet dibuka lagi diabaikan (`el.open`), sebuah race yang ditemukan saat uji dan diperbaiki.
- Build dijalankan saat dev server hidup: `.next/dev/types` basi sempat membuat type check gagal sampai dihapus. Tidak ada hubungannya dengan kode.
