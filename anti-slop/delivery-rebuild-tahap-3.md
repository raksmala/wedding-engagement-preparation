# Delivery Gate Rebuild UI Tahap 3

**Status: LULUS dengan catatan.** Gate lulus (39 test). `npm run test:e2e` menyisakan 4 FAIL lingkungan yang sudah dikenal (data asli di DB dev) dan 4 test flaky yang lolos di retry. Tahap 3 (Vendor dan Komparasi) dijalankan pada 30 November 2026. Dial: ENERGY 2 / RHYTHM 2 / MOTION 1 (`DESIGN.md`, bagian Design Read).

Isi tahap ini: daftar vendor dengan chip filter dan tab Daftar/Komparasi, komparasi bertab (Task 6, `dcc1b6f`, perbaikan `7e17f01`, `252e8b3`); `langkahBerikutnya` (Task 7, `a79c5eb`); detail vendor dengan kotak Langkah berikutnya dan tab Paket/Kontrak/Log (Task 8, `817ab1b`); form Vendor dan Paket per bagian dengan bar Simpan dan Batal (Task 9, `3dc93dd`).

## 1. Perintah dan hasil

| Perintah | Hasil | Catatan |
|---|---|---|
| `npm run lint` | PASS, 0 error | |
| `npm test` (vitest, termasuk `tests/db`) | PASS, 20 file, 169 test | Termasuk `tests/unit/filterUrl.test.ts` dan `tests/unit/langkahVendor.test.ts` |
| `npm run build` | PASS | Semua rute dikompilasi, TypeScript lolos |
| `npx playwright test -c playwright.gate.config.ts` | PASS, 39 test | Dua viewport (375px dan desktop), termasuk "tidak ada temuan di semua viewport" |
| `npm run test:e2e` | 73 PASS, 4 flaky (lolos di retry), 1 skip, **4 FAIL lingkungan** | Lihat di bawah |

### 4 FAIL di `test:e2e` bersifat lingkungan

`komparasi.spec.ts:101` (375px tabel komparasi), `pembayaran.spec.ts:110` (DP dibayar, kontribusi), `pembayaran.spec.ts:336` (kontribusi kosong), `vendor.spec.ts:222` (nomor WhatsApp tidak dikenali). Semuanya ada di daftar kegagalan yang sudah dikenal sejak Tahap 1 dan gagal juga di base: DB dev berisi data asli yang tidak boleh dihapus (pemilik, 30 November 2026), sedangkan test mengandaikan data kosong atau hasil sisa tagihan tertentu. Tidak ada kegagalan baru. Empat test flaky (`vendor.spec.ts:52`, `:120`, `:192`, `:251`) timeout pada percobaan pertama saat dev server mengompilasi rute, lolos di retry. Ketiga test vendor/paket/pembayaran yang disentuh Task 9 dijalankan terpisah dengan `--retries=0`: 33 lolos, hanya 3 yang sudah dikenal gagal.

## 2. Bukti TDD dan perubahan test

- Task 7: `tests/unit/langkahVendor.test.ts` menguji urutan aturan `langkahBerikutnya` (DP terlambat, belum ada kontrak, tanpa paket, dan seterusnya) sebelum UI memakainya.
- Task 6: `vendor.spec.ts` "chip tidak saling menghapus dan Semua hanya menghapus key barisnya", "status berupa kunci prototype jatuh ke Semua status tanpa error" (menangkap bug `in` pada prototype, diperbaiki di `7e17f01`).
- Task 9: test baru `vendor.spec.ts` "form vendor baru di 375px: bar Simpan dan Batal terlihat tanpa scroll dan tidak melebarkan halaman" (bar di dalam viewport 375x667 penuh, tinggi tombol minimal 44px, `scrollWidth` ≤ 375, tiga kelompok form, Batal kembali ke `/vendor`).
- Penguatan sisa Task 8: gate `interaksi.spec.ts` Ubah status kini menegaskan `status-vendor` bernilai "Selesai" setelah simpan. `pembayaran.spec.ts` menegaskan fokus di `#judul-pembayaran` setelah Tandai dibayar Simpan.
- Perubahan test karena perilaku berubah: `paket.spec.ts` dua `toHaveURL` kini `?tab=paket` (redirect setelah simpan Paket). Gate `interaksi.spec.ts` link kembali dari form vendor dan paket kini "Kembali ke vendor", dan dari paket baru menuju `/vendor/{id}?tab=paket`.

## 3. Blok 1: Hard Gate (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| R-02 Em dash | PASS | `grep -c` karakter em dash di `DESIGN.md`, `src/app/globals.css`, `src/components/BarSimpan.tsx`, `FormVendor.tsx`, `tests/e2e/vendor.spec.ts`: 0 |
| R-03 Overflow di mobile | PASS | `vendor.spec` "375px: nama vendor 60 karakter tanpa spasi pecah baris di dalam kartu", "layout 375px tanpa scroll horizontal dan tap target 44px", dan "form vendor baru di 375px ..." lolos. Gate "sapu semua halaman di 375px" lolos, termasuk `/vendor/{id}/ubah`, `/paket/baru`, `/paket/{id}/ubah` |
| R-17 Statistik tanpa sumber | PASS | Langkah berikutnya dan sisa dihitung dari `ringkasan_kontrak` dan data paket/kontrak di database (`langkahVendor.test.ts`). Tidak ada angka tetap |
| R-18 Testimoni fiktif | PASS | Tidak ada |
| R-23 Aset tanpa instruksi | PASS | Tidak ada gambar baru. Ikon Phosphor hanya `CaretLeft` dan `Plus` di `KepalaHalaman` |
| R-24 Link ke halaman yang tidak ada | PASS | Gate "sapu" dan "tidak ada temuan di semua viewport" lolos. Gate "pelengkap": Kembali ke vendor menuju `/vendor/{id}` dan `/vendor/{id}?tab=paket`. Link Batal di form menuju halaman yang ada |
| R-25 Kontras | PASS | Tidak ada pasangan warna baru. Bar memakai `--bg` dengan teks `--teks` (tabel kontras `DESIGN.md`), garis atas dekoratif |
| R-26 Kontrol tanpa fungsi | PASS | `vendor.spec` "form vendor baru di 375px" mengetuk Batal dan memeriksa URL `/vendor`. `paket.spec` "tambah Komponen dan Paket" menyimpan lewat Simpan paket. Gate "vendor: link web, WhatsApp, status, dan link kembali" |
| R-27 State kosong, loading, error | PASS | `vendor.spec` "kombinasi filter tanpa hasil menampilkan tampilan kosong dengan aksi" dan "filter tanpa hasil menampilkan tampilan kosong". `loading.tsx` dan `error.tsx` halaman form tidak diubah |
| R-28 FAQ generik | PASS | Tidak ada FAQ |
| R-32 Keyboard dan fokus terlihat | PASS | `vendor.spec` "sheet Ubah status: fokus masuk, Escape menutup dan fokus kembali ke tombol". `pembayaran.spec` fokus ke `#judul-pembayaran`. Gate tidak melaporkan `fokus-tak-terlihat` |
| R-33 Patch lewat script eksternal | PASS | Semua perubahan lewat edit sumber |
| R-34 Toggle tema | PASS | Tidak ada |
| R-35 Dijalankan dan diklik | PASS | Build sukses, e2e dan gate dijalankan (bagian 1) |
| R-36 Klaim palsu | PASS | Tidak ada klaim keamanan atau performa |
| R-37 Dibangun tanpa arah | PASS | `DESIGN.md` dan dial dideklarasikan |
| R-38 Konten realistis fiktif | PASS | Tidak ada konten palsu di UI. Data uji berawalan "Uji" atau "Foto A" dan dihapus di `afterAll` |
| R-39 Aksesibilitas dasar | PASS | `vendor.spec` "layout 375px tanpa scroll horizontal dan tap target 44px". Tombol Simpan minimal 44px (test form vendor baru). Link kembali di `KepalaHalaman` berupa ikon dengan `aria-label` ("Kembali ke vendor"). Animasi mati di `prefers-reduced-motion` |
| R-40 Media dan performa | PASS | Tidak ada media atau script pihak ketiga baru |

## 4. Blok 2: Purpose-Gate (semua harus tidak, atau alasan tertulis)

| Item | Hasil | Alasan tertulis |
|---|---|---|
| R-01 Gradien atau glow | PASS | Tidak ada |
| R-04 Ikon generik | PASS | Ikon hanya penanda kembali dan tambah, selalu dengan nama aksesibel |
| R-06 Font monospace atau kapital berjarak | PASS | Tidak ada |
| R-07 Pola latar | PASS | Tidak ada |
| R-08 Panah dekoratif | PASS | `CaretLeft` menandai navigasi kembali, bukan hiasan |
| R-09 Badge kapsul | PASS | Chip status dan filter membawa informasi, sesuai aturan chip di `DESIGN.md` |
| R-10 Glassmorphism | PASS | Tidak ada |
| R-12 Bayangan besar | PASS | Bayangan tetap hanya `.navigasi-bawah` dan `.dialog`. `.bar-simpan` memakai garis atas `--garis-tipis`, tanpa bayangan |
| R-13 Glow | PASS | Tidak ada |
| R-14 Kartu seragam tanpa hierarki | PASS | Form: legend 1.125rem tebal membedakan bagian dari field. Detail vendor: kotak Langkah berikutnya berbingkai berbeda dari kartu biasa |
| R-19 Animasi | PASS | Tidak ada animasi baru. Sheet memakai animasi 200ms yang sudah tercatat |
| R-22 Ilustrasi generik | PASS | Tidak ada |

## 5. Blok 3: Liveliness (semua harus ya)

| Item | Hasil | Bukti |
|---|---|---|
| Dial eksplisit | PASS | `DESIGN.md` bagian Design Read |
| Konsisten dengan dial | PASS | MOTION 1 (tanpa animasi baru), RHYTHM 2 (form dipecah per kartu bergantian dengan bar Simpan, detail vendor dibuka dengan kotak Langkah berikutnya) |
| Satu titik fokus per layar | PASS | Detail vendor: kotak Langkah berikutnya. Form: tombol Simpan di bar |
| Whitespace struktural | PASS | Jarak mengikuti skala `DESIGN.md`. Nilai baru dicatat di bagian "Form halaman penuh (Vendor dan Paket)" |
| Satu aksen | PASS | `--primary` untuk judul, Simpan, dan bingkai perhatian. `--accent` hanya status positif |
| Motif identitas | PASS | Garis ganda `KepalaHalaman` dan serif Cormorant untuk judul |
| Design Read dideklarasikan | PASS | `DESIGN.md` |

## 6. Blok 4: Craftsmanship dan Quality Locks (semua harus tidak)

| Item | Hasil | Bukti |
|---|---|---|
| C-1 Keputusan "default AI" | PASS | Setiap nilai baru (`.kelompok-form`, legend 1.125rem Source Sans 3, `.bar-simpan`, jarak 0.75rem antar kartu form, tab detail, kotak Langkah berikutnya) dicatat di `DESIGN.md` dengan alasan satu baris |
| C-2 Elemen interaktif tanpa fungsi | PASS | Lihat R-26 |
| C-3 Seksi pengisi templat | PASS | Tidak ada |
| C-4 UI rusak di state, breakpoint, atau tanpa mouse | PASS | 375px dites (R-03, R-39), keyboard dites (R-32), gate di dua viewport lolos |
| C-5 Klaim fiktif | PASS | Tidak ada |
| R-05 Templat AI | PASS | Tidak ada hero atau grid fitur |
| R-11 Semua elemen berbentuk pil | PASS | Radius bertingkat 12px kartu (juga `.kelompok-form`), 8px tombol dan isian, 999px hanya chip |
| R-15 CTA generik | PASS | Tombol spesifik: "Simpan", "Simpan paket", "Batal", "Ubah status", "Tandai dibayar" |
| R-16 Kata buzzword | PASS | Tidak ada |
| R-20 Generik jika logo diganti | PASS | Palet, serif, dan motif garis ganda khusus proyek ini |
| R-21 Dark mode dipaksa | PASS | Satu tema terang |
| R-29 Palet melebihi inti | PASS | Tidak ada warna baru. `--kartu` dan `--garis-tipis` sudah tercatat sejak Tahap 1 |
| R-30 Klon produk lain | PASS | Tidak ada |
| R-31 Keputusan visual tanpa alasan | PASS | Lihat C-1 |

## 7. Risiko dan catatan

- 4 test e2e merah karena data asli di DB dev, sama dengan Tahap 1 dan 2 (bagian 1). Jumlah turun dari 5 ke 4 karena test lama `vendor.spec:43` diganti di Task 6.
- Form Paket tidak punya bagian "Lampiran" (lampiran diunggah dari kartu paket di detail vendor, bukan di form). Kelompoknya: "Paket" (Nama paket, Harga, Syarat DP), "Komponen", "Keterangan tambahan" (Lain-lain, Catatan). Form Vendor: "Data vendor" (Nama, Kategori, Catatan), "Kontak", "Acara". Legend sengaja berbeda dari label field supaya `getByLabel` di test tidak ambigu.
- Redirect setelah simpan Paket dilakukan di klien (`router.push` di `FormPaket`), bukan di server action, jadi perubahan target ada di `FormPaket.tsx`.
- Batal di bar berupa link (halaman asal), bukan tombol, karena form halaman penuh tidak punya state yang perlu ditutup.
- Test flaky 30 detik di `test:e2e` bergantung beban dev server dan bergeser tiap lari.
