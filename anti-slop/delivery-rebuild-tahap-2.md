# Delivery Gate Rebuild UI Tahap 2

**Status: LULUS dengan catatan.** Gate lulus (39 test). `npm run test:e2e` menyisakan 5 FAIL lingkungan yang sama dengan Tahap 1 (bagian 1) dan beberapa test flaky yang lolos di retry. Tahap 2 (navigasi dan Beranda) dijalankan pada 30 November 2026. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1 (`DESIGN.md`, bagian Design Read).

Isi tahap ini: navigasi bawah berikon dan halaman Lainnya (Task 4), Beranda baru dengan `RingkasanBeranda`, kartu agenda `.kartu-ketuk`, dan `LembarBawah` sebagai sheet Tandai dibayar (Task 5). Judul halaman utama berganti dari "Dashboard" menjadi "Beranda".

## 1. Perintah dan hasil

| Perintah | Hasil | Catatan |
|---|---|---|
| `npm run lint` | PASS, 0 error | |
| `npm test` (vitest, termasuk `tests/db`) | PASS, 19 file, 158 test | Dijalankan sebelum commit fitur Task 5. Commit berikutnya hanya mengubah CSS, tujuan link, dan test e2e |
| `npm run build` | PASS | Compiled successfully, TypeScript lolos |
| `npx playwright test -c playwright.gate.config.ts` | PASS, 39 test | Lari pertama 3 gagal (lihat bagian 2), lari kedua setelah perbaikan 39 lolos |
| `npm run test:e2e` | 57 PASS, 6 flaky (lolos di retry), 1 skip, **5 FAIL lingkungan** | Lihat di bawah |

### 5 FAIL di `test:e2e` bersifat lingkungan

Identik dengan Tahap 1: `komparasi.spec.ts:101`, `pembayaran.spec.ts:108`, `pembayaran.spec.ts:277`, `vendor.spec.ts:43`, `vendor.spec.ts:83`. Penyebabnya data asli di project Supabase dev yang tidak boleh dihapus (pemilik, 30 November 2026), sedangkan test mengandaikan data kosong. Tidak berhubungan dengan Beranda. Enam test flaky (timeout 30 detik pada percobaan pertama, lolos di retry) berbeda tiap lari. Empat di antaranya (`share.spec:207`, `shell.spec:24`, `tugas.spec:180`, `vendor.spec:106`) dijalankan ulang sendiri dengan `--retries=0` dan lolos semua.

## 2. Bukti TDD Beranda

- RED (`npx playwright test tests/e2e/dashboard.spec.ts tests/e2e/login.spec.ts --retries=0` sebelum implementasi): 7 gagal. Judul "Beranda" tidak ada (`login.spec.ts:21` dan dua test dashboard), test ringkasan, sheet, tombol Tandai dibayar, dan ketuk kartu gagal.
- GREEN: dashboard.spec 11 lolos, 1 skip (tampilan kosong, DB dev berisi data). login.spec 4 lolos.
- Delivery Gate lari pertama menemukan dua hal. Link Sisa tagihan ke `/uang` memberi 404 (R-24), jadi tujuannya sementara `/vendor` sampai Task 10. Aturan fokus buatan sendiri pada link judul kartu membuat gate melapor `fokus-tak-terlihat`, jadi aturan itu dihapus dan outline global berlaku. Test gate `interaksi.spec.ts` (dashboard) diperbarui ke perilaku sheet.

## 3. Blok 1: Hard Gate (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| R-02 Em dash | PASS | `grep -c` karakter em dash di `DESIGN.md`, `src/app/globals.css`, `src/app/(app)/*.tsx`, `tests/e2e/dashboard.spec.ts`: 0 |
| R-03 Overflow di mobile | PASS | `dashboard.spec`: "nama vendor 60 karakter tanpa spasi dengan nominal Rp 125.000.000 pecah baris di kartu 375px" (`scrollWidth` ≤ 375, judul di dalam kartu) dan "dashboard 375px tanpa scroll horizontal, tap target 44px..." lolos. Gate "sapu semua halaman di 375px" lolos |
| R-17 Statistik tanpa sumber | PASS | Sisa tagihan dan Tugas belum selesai dihitung dari database. Test "ringkasan menampilkan sisa tagihan dan tugas belum selesai sesuai DB" membandingkan dengan `ringkasan_kontrak` (baris `sisa > 0`) dan `tugas` berstatus `belum` yang dibaca saat test |
| R-18 Testimoni fiktif | PASS | Tidak ada |
| R-23 Aset tanpa instruksi | PASS | Tidak ada gambar baru. Ikon Phosphor hanya di navigasi dan tombol Tutup |
| R-24 Link ke halaman yang tidak ada | PASS | Gate lari pertama menangkap `/uang -> 404`, diperbaiki dengan tujuan sementara `/vendor`. Lari kedua: "tidak ada temuan di semua viewport" lolos. Kartu Pembayaran menuju `/vendor/{id}?tab=kontrak` (tab diabaikan sampai Task 8, halaman terbuka: test "pembayaran terjadwal yang lewat jatuh tempo masuk kelompok terlambat" dan "mengetuk area kartu...") |
| R-25 Kontras | PASS | Pasangan baru: `--primary` di atas `--surface` 5.75:1 (kotak ringkasan), sudah ada di tabel kontras `DESIGN.md`. Chip netral `--teks` di atas `--kartu` 15.33:1 |
| R-26 Kontrol tanpa fungsi | PASS | Test "Tandai selesai di kartu tidak membuka halaman tujuan", "tandai dibayar dari dashboard membuka sheet, menyimpan, dan mengurangi sisa tagihan", "mengetuk area kartu membuka tujuannya, tombol di dalam kartu tidak". Kotak ringkasan: link `/vendor` dan `/tugas` diperiksa di test ringkasan |
| R-27 State kosong, loading, error | PASS | `loading.tsx` dan `error.tsx` Beranda tidak diubah. Test "tanpa data sama sekali, dashboard mengajak menambah vendor" (di-skip di DB dev karena data asli, logika tampilan kosong tidak diubah) |
| R-28 FAQ generik | PASS | Tidak ada FAQ |
| R-32 Keyboard dan fokus terlihat | PASS | Test "sheet Tandai dibayar: fokus masuk, Escape, Tutup, dan Batal menutup lalu mengembalikan fokus": fokus di dalam sheet saat dibuka, Escape, tombol Tutup (X), dan Batal masing-masing menutup dan mengembalikan fokus ke tombol Tandai dibayar. Setelah Simpan sheet menutup dan fokus ke judul kelompok. Gate lari kedua: tidak ada temuan `fokus-tak-terlihat` |
| R-33 Patch lewat script eksternal | PASS | Semua perubahan lewat edit sumber |
| R-34 Toggle tema | PASS | Tidak ada |
| R-35 Dijalankan dan diklik | PASS | Build sukses, e2e dan gate dijalankan (bagian 1) |
| R-36 Klaim palsu | PASS | Tidak ada klaim keamanan atau performa |
| R-37 Dibangun tanpa arah | PASS | `DESIGN.md` dan dial dideklarasikan |
| R-38 Konten realistis fiktif | PASS | Tidak ada konten palsu di UI. Data uji berawalan "Uji" |
| R-39 Aksesibilitas dasar | PASS | Test "dashboard 375px ... tap target 44px" memeriksa semua link, tombol, dan isian di `main` dan navigasi (nol elemen di bawah 44px), juga saat sheet terbuka. Tombol Tandai selesai dan Tandai dibayar memakai `aria-label` berisi judul. Sheet bernama lewat `aria-labelledby`. Animasi mati di `prefers-reduced-motion` |
| R-40 Media dan performa | PASS | Tidak ada media atau script pihak ketiga baru |

## 4. Blok 2: Purpose-Gate (semua harus tidak, atau alasan tertulis)

| Item | Hasil | Alasan tertulis |
|---|---|---|
| R-01 Gradien atau glow | PASS | Tidak ada |
| R-04 Ikon generik | PASS | Ikon navigasi (`House`, `Storefront`, `ListChecks`, `DotsThree` dan sejenisnya) menandai halaman yang dituju, selalu dengan label teks |
| R-06 Font monospace atau kapital berjarak | PASS | Tidak ada |
| R-07 Pola latar | PASS | Tidak ada |
| R-08 Panah dekoratif | PASS | Tidak ada |
| R-09 Badge kapsul | PASS | Chip "Tugas" atau "Pembayaran" di kartu berfungsi membedakan jenis item agenda, sesuai aturan chip di `DESIGN.md` |
| R-10 Glassmorphism | PASS | Tidak ada |
| R-12 Bayangan besar | PASS | Bayangan tetap hanya `.navigasi-bawah` dan `.dialog`. Kotak ringkasan dan kartu datar |
| R-13 Glow | PASS | Tidak ada |
| R-14 Kartu seragam tanpa hierarki | PASS | Kelompok Terlambat berbingkai 2px `--primary` dan judul 1.5rem, kelompok lain tanpa bingkai dan judul 1.25rem. Dalam kartu, nominal 1.5rem lebih besar dari judul 1.125rem. Ringkasan dua angka di atas |
| R-19 Animasi | PASS | Tidak ada animasi baru. Sheet memakai animasi 200ms yang sudah tercatat |
| R-22 Ilustrasi generik | PASS | Tidak ada |

## 5. Blok 3: Liveliness (semua harus ya)

| Item | Hasil | Bukti |
|---|---|---|
| Dial eksplisit | PASS | `DESIGN.md` bagian Design Read |
| Konsisten dengan dial | PASS | MOTION 1 (tanpa animasi baru), RHYTHM 2 (Beranda berkomposisi beda dari daftar biasa: ringkasan lalu kelompok) |
| Satu titik fokus per layar | PASS | Beranda: kelompok Terlambat. Sheet: judul dan tombol utama |
| Whitespace struktural | PASS | Jarak mengikuti skala `DESIGN.md`. Nilai baru dicatat di bagian "Lainnya, Beranda, dan kartu agenda" |
| Satu aksen | PASS | `--primary` untuk judul, tombol utama, bingkai Terlambat, dan teks ringkasan. `--accent` hanya status positif |
| Motif identitas | PASS | Garis ganda `KepalaHalaman` dan serif Cormorant untuk judul |
| Design Read dideklarasikan | PASS | `DESIGN.md` |

## 6. Blok 4: Craftsmanship dan Quality Locks (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| C-1 Keputusan "default AI" | PASS | Setiap nilai baru (kotak ringkasan, `.kartu-ketuk`, judul 1.5rem, 1.25rem, 1.125rem, `.baris-lainnya`) dicatat di `DESIGN.md` dengan alasan satu baris. `.menu-lainnya` dan `min-width: 12rem` yang sudah dihapus dikeluarkan dari tabel |
| C-2 Elemen interaktif tanpa fungsi | PASS | Lihat R-26 |
| C-3 Seksi pengisi templat | PASS | Tidak ada |
| C-4 UI rusak di state, breakpoint, atau tanpa mouse | PASS | 375px dites (R-03, R-39), keyboard dites (R-32), ringkasan satu kolom di bawah 360px lewat CSS. Gate di dua viewport lolos |
| C-5 Klaim fiktif | PASS | Tidak ada |
| R-05 Templat AI | PASS | Tidak ada hero atau grid fitur |
| R-11 Semua elemen berbentuk pil | PASS | Radius bertingkat 12px kartu dan kotak, 8px tombol, 999px hanya chip |
| R-15 CTA generik | PASS | Tombol spesifik: "Tandai selesai", "Tandai dibayar", "Simpan", "Batal" |
| R-16 Kata buzzword | PASS | Tidak ada |
| R-20 Generik jika logo diganti | PASS | Palet, serif, dan motif garis ganda khusus proyek ini |
| R-21 Dark mode dipaksa | PASS | Satu tema terang |
| R-29 Palet melebihi inti | PASS | Tidak ada warna baru di tahap ini |
| R-30 Klon produk lain | PASS | Tidak ada |
| R-31 Keputusan visual tanpa alasan | PASS | Lihat C-1 |

## 7. Risiko dan catatan

- 5 test e2e merah karena data asli di DB dev, sama dengan Tahap 1 (bagian 1).
- Kotak Sisa tagihan sementara menuju `/vendor`, bukan `/uang`, karena halaman Uang baru dibuat di Task 10. Ganti tujuannya (`TUJUAN_SISA_TAGIHAN` di `src/app/(app)/RingkasanBeranda.tsx`) dan test ringkasan saat Task 10.
- Link judul kartu Pembayaran memakai `?tab=kontrak`. Parameter ini diabaikan sampai Task 8.
- `LembarBawah` kini punya cakupan e2e permanen di `dashboard.spec.ts` (fokus masuk, Escape, Tutup, Batal, fokus kembali, tutup setelah simpan). Satu perubahan: pengembalian fokus ke pemicu dilewati kalau fokus sudah dipindah induk, supaya fokus ke judul kelompok setelah Simpan tidak ditimpa.
- Test flaky 30 detik di `test:e2e` bergantung beban dev server dan bergeser tiap lari. Tidak terkait Beranda.
