# Rebuild UI/UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplikasi Rendy & Dinar terasa seperti aplikasi HP yang jelas: setiap layar punya satu hal yang paling menonjol, kartu bisa diketuk, form pendek dibuka di bottom sheet, dan navigasi dikelompokkan per pekerjaan.

**Architecture:** Rebuild hanya di lapisan UI. Server Components, Server Actions, view, dan skema Supabase dari Fase 1 dipakai apa adanya. Gaya bersama ada di `src/app/globals.css` dan komponen di `src/components`. Logika murni yang baru (langkah berikutnya Vendor, URL filter, ringkasan uang) ada di `src/lib` dan dites dengan Vitest. Tab dan filter memakai search param di URL, jadi tetap dirender di server dan tetap jalan tanpa JavaScript.

**Tech Stack:** Next.js 16 App Router, React 19, Supabase, Vitest, Playwright, `@phosphor-icons/react` (baru).

**Spec:** [README.md](README.md) (keputusan rebuild), [DESIGN.md](../../../DESIGN.md), [CONTEXT.md](../../../CONTEXT.md), [PRD.md](../../PRD.md). Baca keempatnya sebelum Task 1. Kalau README dan DESIGN.md bertentangan, README yang berlaku, lalu DESIGN.md diperbarui di Task 1.

## Global Constraints

- Semua aturan di bagian Global Constraints [fase-1.md](../fase-1.md) tetap berlaku (bahasa, istilah `CONTEXT.md`, tanpa em dash, format Rupiah, zona Asia/Jakarta, 375px, tap target 44px, loading/error/kosong, fokus terlihat, audit trail).
- Dial: **ENERGY 2 / RHYTHM 2 / MOTION 1**.
- Skema database dan file di `supabase/migrations` tidak diubah.
- Warna tetap 4 token inti + netral yang sudah ada. Satu-satunya nilai baru adalah `--kartu: #fff` (sudah dipakai untuk isian form) dan `--garis-tipis: rgb(138 122 125 / 0.35)` (turunan `--garis`, hanya untuk pemisah dekoratif antarbaris, bukan batas komponen).
- Radius: `12px` untuk kartu, kepala sheet, dan kotak Langkah berikutnya. `8px` untuk tombol, isian form, dan tab. `999px` hanya untuk chip (status dan filter), supaya chip terbedakan dari tombol.
- Bayangan hanya dua: `.navigasi-bawah` dan `.dialog` (sheet), nilai `0 -2px 12px rgb(43 35 37 / 0.12)`. Elemen lain datar.
- Ikon hanya dari `@phosphor-icons/react`, berat `regular`, versi aktif `fill`. Server Component mengimpor dari `@phosphor-icons/react/dist/ssr`. Ikon yang ditemani label teks diberi `aria-hidden`. Tombol yang hanya berisi ikon wajib punya `aria-label`.
- Transisi hanya untuk buka/tutup sheet (`200ms ease-out`) dan hover/fokus. Semua transisi dimatikan di `@media (prefers-reduced-motion: reduce)`.
- Tab dan filter dibaca dari search param. Nilai yang tidak dikenal jatuh ke default, tidak melempar error.
- Teks tombol dan heading yang dipakai test tetap dipakai kalau artinya tidak berubah (`Simpan`, `Batal`, `Hapus`, `Tambah pembayaran`, `Tandai dibayar`, `Chat WhatsApp`). Yang berubah dicatat di task-nya.
- Setiap tahap: branch kerja `feat/rebuild-ui-ux`, lalu `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, dan `npx playwright test -c playwright.gate.config.ts` lolos sebelum PR ke `main`. Laporan Delivery Gate antislop ditulis ke `anti-slop/delivery-rebuild-tahap-N.md`, mengikuti format `anti-slop/delivery-fase-1.md`.

## Review Focus

1. **Teks panjang di kartu 375px.** Nama vendor 60 karakter tanpa spasi bersama nominal `Rp 125.000.000` harus pecah baris di dalam kartu, tidak melebarkan halaman. Dites di Task 5 dan Task 6.
2. **Tombol di dalam kartu yang bisa diketuk.** Mengetuk "Tandai selesai" atau "Tandai dibayar" di kartu agenda harus menjalankan aksinya, bukan membuka halaman tujuan kartu. Dites di Task 5.
3. **Sheet dan fokus.** Membuka sheet memindahkan fokus ke dalamnya. Escape atau "Batal" menutup sheet dan mengembalikan fokus ke tombol pembukanya. Isi sheet yang lebih tinggi dari layar (keyboard HP terbuka) bisa digulir di dalam sheet. Dites di Task 3.
4. **Search param tidak valid.** `/vendor/{id}?tab=xyz`, `/vendor?status=apa`, dan `/uang?tab=1` tampil dengan default tanpa error. Dites di Task 2 (unit) dan Task 8 (e2e).
5. **Chip filter tidak saling menghapus.** Memilih chip Status saat filter Acara aktif mempertahankan filter Acara. Mengetuk "Semua" di satu baris chip hanya menghapus key baris itu. Dites di Task 2 (unit) dan Task 6 (e2e).

---

## File Structure

```
src/
  app/
    globals.css                         token baru, kartu, chip, tab, sheet, kepala halaman
    (app)/
      layout.tsx                        tidak berubah
      page.tsx                          Beranda: RingkasanBeranda + kelompok agenda
      RingkasanBeranda.tsx              BARU: dua angka yang bisa diketuk
      ItemAgenda.tsx                    kartu ketuk, Tandai dibayar di LembarBawah
      lainnya/page.tsx                  BARU: daftar Acara, Share Link, Pengaturan
      uang/page.tsx                     BARU: ringkasan + daftar Pembayaran
      uang/loading.tsx, uang/error.tsx  BARU
      vendor/page.tsx                   TabVendor, chip filter, kartu ketuk
      vendor/TabVendor.tsx              BARU: Tab Daftar | Komparasi
      vendor/[id]/page.tsx              header, LangkahBerikutnya, kontak bisa dibuka-tutup, tab
      vendor/[id]/LangkahBerikutnya.tsx BARU
      komparasi/page.tsx, [kategoriId]/page.tsx   TabVendor + KepalaHalaman
      kontribusi/page.tsx               TabUang + KepalaHalaman
      uang/TabUang.tsx                  BARU: Tab Pembayaran | Kontribusi
      tugas/page.tsx, DaftarTugas.tsx, FormTugas.tsx   chip, kartu, sheet
  components/
    KepalaHalaman.tsx                   BARU: pengganti JudulHalaman (kembali, judul, aksi)
    JudulHalaman.tsx                    DIHAPUS di Task 13 setelah semua halaman pindah
    Tab.tsx                             BARU
    ChipFilter.tsx                      BARU
    LembarBawah.tsx                     BARU
    NavigasiBawah.tsx                   5 item berikon, tanpa <details>
    StatusLabel.tsx                     chip
    Kosong.tsx                          ikon opsional
  lib/
    filterUrl.ts                        BARU: hrefFilter, bacaPilihan
    langkahVendor.ts                    BARU: langkahBerikutnya
    uang.ts                             BARU: ringkasUang
tests/
  unit/filterUrl.test.ts, langkahVendor.test.ts, uang.test.ts   BARU
  e2e/*.spec.ts                         diperbarui per tahap
  e2e/sheet.spec.ts, uang.spec.ts       BARU
  gate/gate.spec.ts                     rute /uang dan /lainnya ditambah
DESIGN.md                               direvisi di Task 1, ditambah tiap task yang menambah nilai visual
anti-slop/delivery-rebuild-tahap-{1..5}.md
```

---

## Tahap 1: Fondasi

### Task 1: Token visual baru, Phosphor, dan revisi DESIGN.md

**Files:**
- Modify: `package.json` (dependency `@phosphor-icons/react`)
- Modify: `src/app/globals.css`
- Modify: `DESIGN.md`
- Modify: `src/components/StatusLabel.tsx`

**Interfaces:**
- Produces: class CSS `.kartu` (putih, radius 12px, `1px solid var(--garis-tipis)`), `.kartu-ketuk` (lihat Task 5), `.daftar-baris` (baris di dalam kartu dipisah `--garis-tipis`), `.chip` + `.chip-primer` / `.chip-aksen` / `.chip-netral` / `.chip-lembut`, `.nominal-besar` (Source Sans 3, 700, `1.5rem`, tabular-nums), `.label-kecil` (`0.875rem`, `--teks-lembut`).

- [ ] **Step 1:** `git checkout -b feat/rebuild-ui-ux`, lalu `npm i @phosphor-icons/react`.
- [ ] **Step 2: Tambah token** `--kartu` dan `--garis-tipis` di `:root` (nilai di Global Constraints).
- [ ] **Step 3: Ubah `.kartu`, `.kosong`, `.tabel-geser`** ke latar `--kartu`, radius 12px. Ubah radius tombol dan isian form ke 8px. Hapus `box-shadow` yang tidak ada di daftar Global Constraints (seharusnya memang belum ada).
- [ ] **Step 4: Ubah `StatusLabel` dan `StatusPaketLabel`** agar merender `<span className="chip chip-{warna}">`. Pemetaan warna:

  | warna lama | class | Latar / teks | Kontras |
  |---|---|---|---|
  | `primer` | `.chip-primer` | `--primary` / `#fff` | 10.11:1 |
  | `aksen` | `.chip-aksen` | `--accent` / `#fff` | 5.91:1 |
  | `teks` | `.chip-netral` | `--kartu` + `1px solid var(--garis)` / `--teks` | 15.33:1 |
  | `lembut` | `.chip-lembut` | transparan + `1px dashed var(--garis)` / `--teks-lembut` | 10.1:1 di `#fff`, 8.89:1 di `--bg` |

  Label teks tetap sama, jadi `getByText('Belum lunas')` dan `getByTestId('status-vendor')` di test tetap lolos.
- [ ] **Step 5: Revisi `DESIGN.md`.** Ubah Design Read ke ENERGY 2 / RHYTHM 2 / MOTION 1 beserta artinya ("hierarki lewat container, chip, dan nominal besar"). Ganti tabel Radius dan Bayangan dengan nilai di Global Constraints, masing-masing dengan alasan satu baris. Tambah baris token `--kartu`, `--garis-tipis`, dan empat chip ke tabel Warna beserta kontrasnya. Tambah bagian **Ikon**: Phosphor, alasan "punya ikon toko, dompet, dan daftar centang yang langsung terbaca untuk pekerjaan di aplikasi ini; bentuknya bulat lembut, cocok dengan nuansa hangat", hanya di navigasi dan aksi utama.
- [ ] **Step 6: Verifikasi kontras** dengan `mcp__plugin_antislop_antislop-contrast__check_contrast` untuk setiap pasangan di tabel Step 4. Semua harus ≥ 4.5:1.
- [ ] **Step 7:** `npm run lint && npm test && npm run build`. Expected: lolos.
- [ ] **Step 8: Commit** `feat(ui): token kartu dan chip status untuk rebuild ui`

### Task 2: Komponen KepalaHalaman, Tab, ChipFilter, dan util URL filter

**Files:**
- Create: `src/lib/filterUrl.ts`, `tests/unit/filterUrl.test.ts`
- Create: `src/components/KepalaHalaman.tsx`, `src/components/Tab.tsx`, `src/components/ChipFilter.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Produces:
  - `hrefFilter(dasar: string, sekarang: Record<string, string>, kunci: string, nilai: string | null): string`. `nilai = null` menghapus `kunci`. Key lain dipertahankan. Urutan key di URL mengikuti urutan `sekarang` supaya stabil di test.
  - `bacaPilihan<T extends string>(nilai: string | string[] | undefined, pilihan: readonly T[], bawaan: T): T`
  - `<KepalaHalaman judul: string; kembali?: { href: string; label: string }; aksi?: { href: string; label: string } />`. Render: `<header className="kepala-halaman">` berisi link kembali (ikon `CaretLeft`, `aria-label={kembali.label}`), `<h1>` dengan motif garis ganda yang sama dengan `.judul-halaman h1`, dan link aksi (ikon `Plus` + teks `aksi.label` yang disembunyikan secara visual di bawah 400px dengan `.sr-saja`, tetap terbaca screen reader). Kotak link kembali dan aksi 44x44px.
  - `<Tab label: string; item: { href: string; label: string; aktif: boolean }[] />`. Render `<nav aria-label={label}>` dengan link `aria-current="page"` untuk yang aktif. Penanda aktif: latar `--kartu`, teks `--primary` tebal, dan garis bawah 3px `--primary` (tidak hanya warna).
  - `<ChipFilter label: string; item: { href: string; label: string; aktif: boolean }[] />`. Render `<nav aria-label={label}>` berisi satu baris link chip yang digulir horizontal di dalam container (`overflow-x: auto`), tinggi tap 44px. Chip aktif: `.chip-primer` + `aria-current="true"`.

- [ ] **Step 1: Tulis test** `tests/unit/filterUrl.test.ts`:

```ts
expect(hrefFilter('/vendor', { acara: 'a1' }, 'status', 'booked')).toBe('/vendor?acara=a1&status=booked');
expect(hrefFilter('/vendor', { acara: 'a1', status: 'booked' }, 'status', null)).toBe('/vendor?acara=a1');
expect(hrefFilter('/vendor', { status: 'booked' }, 'status', null)).toBe('/vendor');
expect(hrefFilter('/vendor', { status: 'kandidat' }, 'status', 'booked')).toBe('/vendor?status=booked');
expect(bacaPilihan('xyz', ['paket', 'kontrak', 'log'] as const, 'paket')).toBe('paket');
expect(bacaPilihan(['log', 'paket'], ['paket', 'kontrak', 'log'] as const, 'paket')).toBe('log');
expect(bacaPilihan(undefined, ['paket', 'kontrak', 'log'] as const, 'kontrak')).toBe('kontrak');
```

- [ ] **Step 2:** `npx vitest run tests/unit/filterUrl.test.ts`. Expected: FAIL, modul tidak ditemukan.
- [ ] **Step 3: Implementasi `src/lib/filterUrl.ts`** dengan `URLSearchParams`.
- [ ] **Step 4:** Jalankan lagi. Expected: PASS.
- [ ] **Step 5: Buat tiga komponen dan CSS-nya** (`.kepala-halaman`, `.tab`, `.chip-filter`). `KepalaHalaman` dan `Tab` adalah Server Component.
- [ ] **Step 6:** Ganti `JudulHalaman` di `src/app/(app)/page.tsx` dengan `KepalaHalaman judul="Beranda"` sebagai percobaan. Jalankan `npm run dev` dan buka `/` di 375px, pastikan judul dan motif tampil sama.
- [ ] **Step 7:** `npm run lint && npm test`. Commit `feat(ui): komponen kepala halaman, tab, dan chip filter`

### Task 3: LembarBawah dan dialog menjadi bottom sheet

**Files:**
- Create: `src/components/LembarBawah.tsx`, `tests/e2e/sheet.spec.ts`
- Modify: `src/app/globals.css` (`.dialog`)

**Interfaces:**
- Produces: `<LembarBawah judul: string; terbuka: boolean; onTutup: () => void; children />`, Client Component di atas `<dialog>` dengan `showModal()`. Saat `terbuka` berubah ke `false`, dialog ditutup dan fokus dikembalikan ke elemen yang aktif saat sheet dibuka. Event `cancel` (Escape) memanggil `onTutup`. Kepala sheet berisi `<h2>` judul dan tombol "Tutup" (ikon `X` + `aria-label="Tutup"`).
- Semua `<dialog className="dialog">` yang sudah ada (9 file, lihat `grep -rln "<dialog" src`) ikut tampil sebagai sheet lewat CSS. Perilakunya tidak diubah di task ini.

- [ ] **Step 1: Tulis test** `tests/e2e/sheet.spec.ts` di 375px memakai dialog hapus Acara yang sudah ada (`/acara/{id}`, tombol `Hapus acara`):
  - setelah klik `Hapus acara`, `getByRole('dialog')` terlihat dan `boundingBox().y + height` sama dengan tinggi viewport (menempel di bawah, toleransi 1px);
  - `page.keyboard.press('Escape')` menutup dialog dan `page.getByRole('button', { name: 'Hapus acara' })` memiliki fokus (`toBeFocused()`);
  - dengan viewport 375x400, tinggi dialog ≤ 400 dan elemen terakhirnya bisa di-`scrollIntoViewIfNeeded()` lalu terlihat.
- [ ] **Step 2:** `npx playwright test tests/e2e/sheet.spec.ts`. Expected: FAIL di cek posisi (dialog masih di tengah).
- [ ] **Step 3: Ubah CSS `.dialog`:** `margin: auto auto 0`, `width: 100%`, `max-width: 720px`, `max-height: 90dvh`, `overflow-y: auto`, radius `12px 12px 0 0`, padding bawah ditambah `env(safe-area-inset-bottom)`, bayangan sheet dari Global Constraints, animasi masuk `translateY(100%)` ke `0` selama 200ms yang dimatikan di `prefers-reduced-motion`.
- [ ] **Step 4:** Kalau fokus belum kembali ke pemicu di dialog yang ada, perbaiki di `src/app/(app)/acara/[id]/TombolHapus.tsx` dengan pola yang sama seperti `LembarBawah` (simpan `document.activeElement` saat membuka).
- [ ] **Step 5: Buat `LembarBawah`.** Belum dipakai di halaman mana pun; dipakai mulai Task 5.
- [ ] **Step 6:** Test lolos. `npm run test:e2e` lolos seluruhnya.
- [ ] **Step 7:** Commit `feat(ui): dialog tampil sebagai bottom sheet`
- [ ] **Step 8: Akhir Tahap 1.** Jalankan gate, tulis `anti-slop/delivery-rebuild-tahap-1.md`, buka PR ke `main` dengan judul `feat: fondasi visual rebuild ui (tahap 1)`.

---

## Tahap 2: Navigasi dan Beranda

### Task 4: Navigasi bawah 5 item dan halaman Lainnya

**Files:**
- Modify: `src/components/NavigasiBawah.tsx`, `src/app/globals.css`
- Create: `src/app/(app)/lainnya/page.tsx`
- Modify: `tests/e2e/shell.spec.ts` dan semua test yang membuka menu `Lainnya` (`grep -rn "Lainnya" tests`)
- Modify: `tests/gate/gate.spec.ts` (tambah rute `/lainnya`)

**Interfaces:**
- Produces: konstanta navigasi dengan pemetaan aktif:

  | Label | href | Ikon | Aktif untuk path |
  |---|---|---|---|
  | Beranda | `/` | `House` | `/` saja |
  | Vendor | `/vendor` | `Storefront` | `/vendor*`, `/komparasi*` |
  | Tugas | `/tugas` | `ListChecks` | `/tugas*` |
  | Uang | `/uang` | `Wallet` | `/uang*`, `/kontribusi*` |
  | Lainnya | `/lainnya` | `DotsThreeCircle` | `/lainnya`, `/acara*`, `/share*`, `/pengaturan*` |

  Item `Uang` baru ditambahkan ke navigasi di Task 10. Sampai Task 10 selesai, navigasi berisi 4 item dan `Kontribusi` dipindahkan ke halaman `/lainnya` (R-24: tidak ada link ke halaman yang belum ada).
- `/lainnya` berisi satu kartu `.daftar-baris` dengan baris Acara (`CalendarBlank`), Share Link (`ShareNetwork`), Pengaturan (`GearSix`), masing-masing satu link penuh 56px dengan ikon, label, dan keterangan satu baris (misalnya "Tanggal, lokasi, dan catatan tiap acara").

- [ ] **Step 1: Perbarui test** `shell.spec.ts`: di 375px, `getByRole('navigation', { name: 'Navigasi utama' })` berisi link `Beranda`, `Vendor`, `Tugas`, `Lainnya`; di `/acara` link `Lainnya` punya `aria-current="page"`; di `/komparasi` link `Vendor` punya `aria-current="page"`. Ganti langkah "buka menu Lainnya lalu klik X" di test lain menjadi `page.goto('/lainnya')` lalu klik link X.
- [ ] **Step 2:** Jalankan. Expected: FAIL.
- [ ] **Step 3: Implementasi.** Hapus `<details>` beserta efek tutup-di-luar dan Escape. Setiap item: ikon 24px di atas label `0.75rem`, tinggi 56px, penanda aktif ikon `weight="fill"` + garis atas 3px + label tebal. Bayangan navigasi dari Global Constraints. Hapus CSS `.lainnya` dan `.menu-lainnya`.
- [ ] **Step 4:** Test dan gate lolos. Perbarui catatan Navigasi bawah di `DESIGN.md`.
- [ ] **Step 5:** Commit `feat(ui): navigasi bawah berikon dan halaman lainnya`

### Task 5: Beranda dengan ringkasan dan kartu agenda baru

**Files:**
- Create: `src/app/(app)/RingkasanBeranda.tsx`
- Modify: `src/app/(app)/page.tsx`, `src/app/(app)/ItemAgenda.tsx`, `src/app/globals.css`
- Modify: `tests/e2e/dashboard.spec.ts`

**Interfaces:**
- Consumes: `LembarBawah` (Task 3), `KepalaHalaman` (Task 2), `FormTandaiDibayar` yang sudah ada.
- Produces: class `.kartu-ketuk`: `position: relative`; link judul di dalamnya memakai `::after { content: ''; position: absolute; inset: 0 }` sehingga seluruh kartu bisa diketuk; tombol di dalam kartu memakai `position: relative; z-index: 1`. Dipakai ulang di Task 6 dan Task 11.
- `RingkasanBeranda({ sisaTagihan: number; tugasBelum: number })`: dua kotak berdampingan (satu kolom di bawah 360px). Kotak 1 link ke `/uang`, label "Sisa tagihan", nilai `<Rupiah>` dengan `.nominal-besar`. Kotak 2 link ke `/tugas`, label "Tugas belum selesai", nilai angka. Latar `--surface`, teks `--primary`.

- [ ] **Step 1: Perbarui test** `dashboard.spec.ts`:
  - ringkasan menampilkan Sisa Tagihan yang sama dengan jumlah `sisa > 0` dari `ringkasan_kontrak` data uji, dan jumlah Tugas `belum`;
  - mengetuk area kosong kartu Tugas di kelompok Terlambat membuka `/tugas`, dan kartu Pembayaran membuka `/vendor/{id}?tab=kontrak` (ini menjadi tujuan kartu Pembayaran setelah Task 8; sampai saat itu tab diabaikan dan halaman tetap terbuka);
  - klik `Tandai selesai` di kartu Tugas tidak mengubah URL dan Tugas hilang dari kelompok (Review Focus 2);
  - klik `Tandai dibayar` membuka `getByRole('dialog', { name: /Tandai dibayar/ })`, URL tidak berubah;
  - dengan vendor bernama 60 karakter tanpa spasi dan nominal `125000000`, `document.documentElement.scrollWidth ≤ 375` (Review Focus 1).
- [ ] **Step 2:** Jalankan. Expected: FAIL.
- [ ] **Step 3: Ambil data ringkasan** di `page.tsx`: tambah `ringkasan_kontrak.select('sisa')` dan `tugas.select('id', { count: 'exact', head: true }).eq('status', 'belum')` ke `Promise.all` yang sudah ada. Sisa Tagihan dijumlah dari baris `sisa > 0` saja, supaya kelebihan bayar tidak mengurangi total.
- [ ] **Step 4: Ubah kartu `ItemAgenda`.** Susunan: baris atas chip jenis ("Tugas" netral / "Pembayaran" netral) dan tanggal Jatuh Tempo di kanan; judul tebal 1.125rem sebagai link `::after`; baris nominal `.nominal-besar` khusus Pembayaran; baris keterangan `.label-kecil` (PIC, Vendor, Acara); tombol aksi di bawah, lebar penuh di 375px. Form Tandai dibayar pindah dari inline ke `LembarBawah judul="Tandai dibayar"`.
- [ ] **Step 5:** Kelompok Terlambat tetap titik fokus: bingkai 2px `--primary`, judul 1.5rem. Kelompok lain tanpa bingkai, judulnya 1.25rem.
- [ ] **Step 6:** Test dan gate lolos. Commit `feat(ui): beranda dengan ringkasan dan kartu agenda`
- [ ] **Step 7: Akhir Tahap 2.** Delivery Gate, `anti-slop/delivery-rebuild-tahap-2.md`, PR `feat: navigasi dan beranda baru (tahap 2)`.

---

## Tahap 3: Vendor dan Komparasi

### Task 6: Daftar Vendor dengan chip filter, kartu ketuk, dan tab Komparasi

**Files:**
- Create: `src/app/(app)/vendor/TabVendor.tsx`
- Modify: `src/app/(app)/vendor/page.tsx`, `src/app/(app)/komparasi/page.tsx`, `src/app/(app)/komparasi/[kategoriId]/page.tsx`
- Modify: `tests/e2e/komparasi.spec.ts`, test vendor yang memakai `Terapkan`, `tests/gate/gate.spec.ts` (rute filter tetap sama karena nama param tidak berubah)

**Interfaces:**
- Consumes: `hrefFilter`, `ChipFilter`, `Tab`, `KepalaHalaman`, `.kartu-ketuk`.
- Produces: `<TabVendor aktif: 'daftar' | 'komparasi' />` = `Tab label="Bagian vendor"` dengan item `Daftar` (`/vendor`) dan `Komparasi` (`/komparasi`).

- [ ] **Step 1: Perbarui test.** Ganti setiap `getByLabel('Status').selectOption(...)` + `Terapkan` menjadi klik chip `getByRole('navigation', { name: 'Filter status' }).getByRole('link', { name: 'Booked' })`. Tambah test Review Focus 5: buka `/vendor?acara={Resepsi}`, klik chip status `Survei/Nego`, URL berisi `acara={Resepsi}` dan `status=survei_nego`; klik chip `Semua status`, URL masih berisi `acara`. Tambah: mengetuk kartu vendor di bagian mana pun membuka `/vendor/{id}`. Tambah: `TabVendor` di `/komparasi` menandai `Komparasi` dengan `aria-current="page"`.
- [ ] **Step 2:** Jalankan. Expected: FAIL.
- [ ] **Step 3: Implementasi daftar.** `KepalaHalaman judul="Vendor" aksi={{ href: '/vendor/baru', label: 'Tambah vendor' }}`, lalu `TabVendor aktif="daftar"`, lalu tiga `ChipFilter`: `Filter status` (Semua status + 5 status), `Filter acara` (Semua acara + daftar Acara), `Filter kategori` (Semua kategori + Kategori Vendor). Hapus `<form className="filter">` dan tombol `Terapkan`.
- [ ] **Step 4: Kartu vendor** jadi `.kartu-ketuk`: nama sebagai link `::after`, chip status di kanan atas, baris `.label-kecil` "Kategori · Acara". Link "Lihat" dihapus.
- [ ] **Step 5:** Halaman Komparasi memakai `KepalaHalaman judul="Vendor"` + `TabVendor aktif="komparasi"`. Halaman per kategori memakai `KepalaHalaman judul={namaKategori} kembali={{ href: '/komparasi', label: 'Kembali ke Komparasi' }}`. Tabel Komparasi memakai `.kartu`; kolom Komponen yang menempel di kiri tetap dipertahankan.
- [ ] **Step 6:** Test dan gate lolos. Commit `feat(ui): daftar vendor dengan chip filter dan tab komparasi`

### Task 7: Langkah berikutnya Vendor

**Files:**
- Create: `src/lib/langkahVendor.ts`, `tests/unit/langkahVendor.test.ts`
- Create: `src/app/(app)/vendor/[id]/LangkahBerikutnya.tsx`

**Interfaces:**
- Produces:

```ts
export type InputLangkah = {
  status: StatusVendor;
  jumlahPaket: number;
  kontrak: { sisa: number; lunas: boolean } | null;
  terjadwal: { jenis: 'dp' | 'termin' | 'pelunasan'; nominal: number; jatuh_tempo: string }[];
};
export type Langkah = {
  pesan: string;
  rincian?: string;
  nada: 'perhatian' | 'biasa' | 'selesai';
  aksi?: { label: string; tab: 'paket' | 'kontrak' | 'log' };
};
export function langkahBerikutnya(input: InputLangkah, hariIni: string): Langkah;
```

  Urutan aturan (yang pertama cocok dipakai):
  1. `status === 'batal'` → `{ pesan: 'Vendor ini dibatalkan.', nada: 'biasa' }`
  2. ada `terjadwal` dengan `jatuh_tempo < hariIni` → yang paling lama: `pesan: '{Jenis} Rp X terlambat'`, `rincian: 'Jatuh tempo {tanggal}'`, `nada: 'perhatian'`, `aksi: { label: 'Tandai dibayar', tab: 'kontrak' }`
  3. ada `terjadwal` lain → yang terdekat: `pesan: '{Jenis} Rp X'`, `rincian: 'Jatuh tempo {tanggal}'`, `nada: 'biasa'`, aksi sama
  4. `kontrak` ada dan `lunas` → `{ pesan: 'Lunas', nada: 'selesai' }`
  5. `kontrak` ada, `sisa > 0` → `pesan: 'Sisa tagihan Rp X belum dijadwalkan'`, `aksi: { label: 'Tambah pembayaran', tab: 'kontrak' }`
  6. `jumlahPaket === 0` → `pesan: 'Belum ada paket'`, `rincian: 'Catat penawaran dari vendor ini.'`, `aksi: { label: 'Tambah paket', tab: 'paket' }`. Komponen mengubah aksi ini menjadi link ke `/vendor/{id}/paket/baru`, supaya fungsinya tetap murni dan tidak perlu tahu id.
  7. selain itu → `pesan: '{N} paket tercatat'`, `rincian: 'Bandingkan di Komparasi, lalu pilih satu.'`, `aksi: { label: 'Bandingkan paket', tab: 'paket' }`

  Jenis ditulis `DP`, `Termin`, `Pelunasan`. Nominal dan tanggal memakai `formatRupiah` dan `formatTanggal` yang sudah ada di `src/lib`.

- [ ] **Step 1: Tulis test** satu `it` per aturan, ditambah:
  - Terlambat menang atas Terjadwal yang lebih dekat: input dua terjadwal (`2026-11-20` dan `2026-12-01`, `hariIni = '2026-11-30'`) menghasilkan pesan berisi `terlambat` dan rincian `20 Nov 2026` (sesuaikan dengan keluaran `formatTanggal`);
  - jatuh tempo sama dengan hari ini bukan Terlambat (aturan 3, `nada: 'biasa'`);
  - kelebihan bayar (`sisa: -500000, lunas: true`) menghasilkan `Lunas`;
  - `status: 'batal'` dengan pembayaran terlambat tetap aturan 1.
- [ ] **Step 2:** Jalankan. Expected: FAIL.
- [ ] **Step 3:** Implementasi. Step 4: PASS.
- [ ] **Step 5: Komponen `LangkahBerikutnya({ vendorId, langkah })`.** Kotak `.kartu` radius 12px dengan label kecil "Langkah berikutnya", `pesan` dengan `.nominal-besar`, `rincian` `.label-kecil`, dan tombol aksi. `nada: 'perhatian'` memakai bingkai 2px `--primary` dan chip "Terlambat". `nada: 'selesai'` memakai chip "Lunas". Aksi `tab` menjadi link `/vendor/{vendorId}?tab={tab}#isi-tab`.
- [ ] **Step 6:** Commit `feat(ui): hitung langkah berikutnya vendor`

### Task 8: Detail Vendor dengan header dan tab

**Files:**
- Modify: `src/app/(app)/vendor/[id]/page.tsx`, `UbahStatus.tsx`, `kontrak/SeksiKontrak.tsx`, `kontrak/DaftarPembayaran.tsx`, `kontrak/FormKontrak.tsx`, `log/SeksiLogKontak.tsx`, `log/DaftarLogKontak.tsx`
- Modify: `tests/e2e/paket.spec.ts`, `pembayaran.spec.ts`, dan test e2e yang membuka detail Vendor
- Modify: `tests/gate/gate.spec.ts` (tambah `/vendor/{alpha}?tab=kontrak`, `?tab=log`, `?tab=xyz`)

**Interfaces:**
- Consumes: `langkahBerikutnya`, `LangkahBerikutnya`, `Tab`, `KepalaHalaman`, `LembarBawah`, `bacaPilihan`.
- Produces: search param `tab` dengan nilai `paket | kontrak | log`. Default: `kontrak` kalau Vendor sudah punya Kontrak, selain itu `paket`. Isi tab dibungkus `<div id="isi-tab">`.

- [ ] **Step 1: Perbarui test.**
  - `/vendor/{id}?tab=xyz` tampil dengan tab default dan tanpa error (Review Focus 4);
  - `/vendor/{id}` untuk vendor ber-Kontrak membuka tab `Kontrak & Bayar` (`aria-current="page"`), dan `getByRole('region', { name: 'Kontrak' })` terlihat;
  - test yang mencari `region Pembayaran`, `Form pembayaran`, `Tambah pembayaran` membuka `?tab=kontrak` lebih dulu;
  - klik `Tambah pembayaran` membuka `getByRole('dialog', { name: 'Tambah pembayaran' })` yang berisi `form` bernama `Form pembayaran`; setelah `Simpan pembayaran`, dialog tertutup dan pembayaran muncul di daftar;
  - Log Kontak: tombol `Catat kontak` (nama baru, sebelumnya form inline) membuka sheet; follow-up dari log juga di sheet;
  - kotak Langkah berikutnya untuk vendor dengan DP terlambat berisi `Tandai dibayar` yang membuka `?tab=kontrak`.
- [ ] **Step 2:** Jalankan. Expected: FAIL.
- [ ] **Step 3: Susun ulang `page.tsx`:**
  1. `KepalaHalaman judul={v.nama} kembali={{ href: '/vendor', label: 'Kembali ke daftar vendor' }}`
  2. baris chip status + `.label-kecil` "Kategori · Acara"
  3. baris tombol: `Chat WhatsApp` (ikon `WhatsappLogo`, kalau ada nomor) dan `Ubah` (ke `/vendor/{id}/ubah`)
  4. `UbahStatus` dipindah ke sheet: tombol `Ubah status` membuka `LembarBawah judul="Ubah status"`
  5. `LangkahBerikutnya` (data `terjadwal` diambil dari `pembayaran` dengan `status = 'terjadwal'` milik kontrak vendor, `kontrak` dari `ringkasan_kontrak`)
  6. `<details className="kartu">` dengan `<summary>Kontak dan catatan</summary>` berisi `dl.rincian` yang lama
  7. `Tab label="Bagian vendor ini"` dengan `Paket` / `Kontrak & Bayar` / `Log`, lalu hanya isi tab yang aktif yang dirender
  8. jejak audit di bawah. Link "Kembali ke daftar vendor" di bawah halaman dihapus.
- [ ] **Step 4: Tab Paket** berisi `DaftarPaket` dan link `Bandingkan paket di kategori ini`. Tab Kontrak berisi `SeksiKontrak`. Tab Log berisi `SeksiLogKontak`.
- [ ] **Step 5: Form pendek ke sheet.** `FormPembayaran`, `FormTandaiDibayar`, `FormLogKontak`, `FormFollowUp` dibuka dari tombol lewat `LembarBawah`. Nama `form` (`aria-label`) dan label field tidak diubah. `FormKontrak` yang sekarang dibuka dengan `useState` juga pindah ke sheet. Teks petunjuk Kontrak diganti menjadi kalimat langkah: tanpa Kontrak dan status Booked atau Survei/Nego: "Belum ada kontrak. Pilih paket di Komparasi, atau catat kontrak langsung."; status lain: "Kontrak bisa dicatat setelah vendor masuk Survei/Nego atau Booked."
- [ ] **Step 6:** Test dan gate lolos. Commit `feat(ui): detail vendor dengan langkah berikutnya dan tab`

### Task 9: Halaman form Vendor dan Paket

**Files:**
- Modify: `src/app/(app)/vendor/baru/page.tsx`, `vendor/[id]/ubah/page.tsx`, `vendor/[id]/paket/baru/page.tsx`, `vendor/[id]/paket/[paketId]/ubah/page.tsx`, `vendor/FormVendor.tsx`, `vendor/[id]/paket/FormPaket.tsx`, `src/app/globals.css` (`.form`)

**Interfaces:**
- Consumes: `KepalaHalaman`.

- [ ] **Step 1:** Setiap halaman memakai `KepalaHalaman` dengan `kembali` ke halaman asalnya (`/vendor`, `/vendor/{id}`, `/vendor/{id}?tab=paket`). Setelah simpan Paket, redirect ke `/vendor/{id}?tab=paket`.
- [ ] **Step 2:** Form dikelompokkan dalam `.kartu` per bagian ("Data vendor", "Kontak", "Acara" untuk Vendor; "Paket", "Komponen", "Lampiran" untuk Paket) dengan `<fieldset>` + `<legend>`. Tombol `Simpan` dan `Batal` menempel di bawah layar di atas navigasi bawah (`position: sticky; bottom: calc(56px + env(safe-area-inset-bottom))`) supaya tidak perlu scroll ke bawah untuk menyimpan.
- [ ] **Step 3:** Test e2e paket dan vendor lolos tanpa mengubah label field. Gate lolos.
- [ ] **Step 4:** Commit `feat(ui): form vendor dan paket dikelompokkan per bagian`
- [ ] **Step 5: Akhir Tahap 3.** Delivery Gate, `anti-slop/delivery-rebuild-tahap-3.md`, PR `feat: vendor dan komparasi baru (tahap 3)`.

---

## Tahap 4: Uang dan Tugas

### Task 10: Halaman Uang dan tab Kontribusi

**Files:**
- Create: `src/lib/uang.ts`, `tests/unit/uang.test.ts`
- Create: `src/app/(app)/uang/page.tsx`, `uang/loading.tsx`, `uang/error.tsx`, `uang/TabUang.tsx`, `tests/e2e/uang.spec.ts`
- Modify: `src/app/(app)/kontribusi/page.tsx`, `src/components/NavigasiBawah.tsx`, `src/app/(app)/lainnya/page.tsx` (hapus baris Kontribusi sementara dari Task 4), `src/app/(app)/RingkasanBeranda.tsx` tidak berubah (sudah link ke `/uang`)
- Modify: `tests/gate/gate.spec.ts` (tambah `/uang`, `/uang?tab=1`)

**Interfaces:**
- Produces:

```ts
export type BarisRingkasan = { total: number | null; terbayar: number | null; sisa: number | null };
export function ringkasUang(baris: BarisRingkasan[]): { total: number; terbayar: number; sisa: number };
```

  `sisa` hanya menjumlah baris dengan `sisa > 0`. Nilai `null` dihitung 0.
- `<TabUang aktif: 'pembayaran' | 'kontribusi' />` dengan item `Pembayaran` (`/uang`) dan `Kontribusi` (`/kontribusi`).
- `/uang`: `KepalaHalaman judul="Uang"`, `TabUang`, kartu ringkasan tiga baris (Total kontrak, Sudah dibayar, Sisa tagihan sebagai `.nominal-besar`), lalu dua bagian: **Terjadwal** (urut Jatuh Tempo, yang Terlambat diberi chip "Terlambat" dan berada paling atas) dan **Dibayar** (urut tanggal bayar terbaru). Setiap baris `.kartu-ketuk` ke `/vendor/{vendorId}?tab=kontrak`, berisi nama Vendor, jenis, nominal, tanggal, dan Pihak untuk yang Dibayar. Baris Terjadwal punya tombol `Tandai dibayar` yang membuka `LembarBawah` dengan `FormTandaiDibayar`.
- Kosong: "Belum ada pembayaran. Pembayaran dicatat dari kontrak vendor yang sudah Booked." dengan aksi `Lihat vendor` ke `/vendor?status=booked`.

- [ ] **Step 1: Tulis unit test** `ringkasUang`: `[{ total: 10, terbayar: 4, sisa: 6 }, { total: 5, terbayar: 7, sisa: -2 }, { total: null, terbayar: null, sisa: null }]` menghasilkan `{ total: 15, terbayar: 11, sisa: 6 }`; array kosong menghasilkan semua 0.
- [ ] **Step 2:** FAIL, implementasi, PASS.
- [ ] **Step 3: Tulis `tests/e2e/uang.spec.ts`:** ringkasan sama dengan data uji; Pembayaran Terlambat berada di atas Terjadwal lain; `Tandai dibayar` lewat sheet memindahkan baris ke bagian Dibayar; navigasi `Uang` aktif di `/uang` dan `/kontribusi`.
- [ ] **Step 4:** Implementasi halaman, query `pembayaran` dengan join `kontrak(vendor_id, vendor(nama))` dan `pihak(nama)`. Tambah item `Uang` ke `NavigasiBawah` (sekarang 5 item).
- [ ] **Step 5:** Kontribusi memakai `KepalaHalaman judul="Uang"` + `TabUang aktif="kontribusi"`. Total per Pihak tampil sebagai `.nominal-besar` di kartu masing-masing, rincian per Vendor di `<details>`.
- [ ] **Step 6:** Test dan gate lolos. Commit `feat(ui): halaman uang dengan daftar pembayaran`

### Task 11: Tugas dengan chip filter, kartu, dan sheet

**Files:**
- Modify: `src/app/(app)/tugas/page.tsx`, `DaftarTugas.tsx`, `FormTugas.tsx`
- Modify: `tests/e2e/tugas.spec.ts`, `tests/gate/gate.spec.ts` (rute filter tetap)

**Interfaces:**
- Consumes: `ChipFilter`, `hrefFilter`, `LembarBawah`, `.kartu-ketuk`, `KepalaHalaman`.

- [ ] **Step 1: Perbarui test.** Filter `getByRole('search', { name: 'Filter tugas' })` diganti tiga `ChipFilter`: `Filter status` (Belum, Selesai, Semua), `Filter PIC` (Semua PIC + nama Editor), `Filter acara`. Tombol `Tambah tugas` di kepala halaman membuka `getByRole('dialog', { name: 'Tambah tugas' })` berisi `form` `Form tugas`. Ubah Tugas juga lewat sheet. Gabungan filter dipertahankan seperti Review Focus 5.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** Implementasi. Kartu Tugas: tombol centang 44px di kiri (`CheckCircle`, `aria-label="Tandai selesai: {judul}"`), judul, chip "Terlambat" kalau lewat Jatuh Tempo, baris `.label-kecil` PIC · Jatuh Tempo · Vendor/Acara. Ketuk kartu membuka sheet ubah.
- [ ] **Step 4:** Test dan gate lolos. Commit `feat(ui): tugas dengan chip filter dan sheet`
- [ ] **Step 5: Akhir Tahap 4.** Delivery Gate, `anti-slop/delivery-rebuild-tahap-4.md`, PR `feat: uang dan tugas baru (tahap 4)`.

---

## Tahap 5: Lainnya dan Pembaca

### Task 12: Acara, Share Link, Pengaturan, dan Komponen

**Files:**
- Modify: `src/app/(app)/acara/page.tsx`, `acara/[id]/page.tsx`, `acara/[id]/FormAcara.tsx`, `share/page.tsx`, `share/DaftarShareLink.tsx`, `share/FormShareLink.tsx`, `pengaturan/page.tsx`, `pengaturan/DaftarPengaturan.tsx`, `pengaturan/komponen/page.tsx`, `pengaturan/komponen/BarisKomponen.tsx`
- Modify: test e2e `acara`, `share`, `pengaturan`

- [ ] **Step 1:** Semua halaman memakai `KepalaHalaman` dengan `kembali={{ href: '/lainnya', label: 'Kembali ke Lainnya' }}` (halaman detail kembali ke daftarnya). Aksi tambah di kepala halaman: `Tambah acara`, `Buat link`.
- [ ] **Step 2:** Daftar Acara: kartu ketuk dengan tanggal sebagai `.nominal-besar` (atau chip "Tanggal belum pasti"), nama, lokasi. Share Link: `FormShareLink` di sheet, setiap link di kartu dengan tombol `Salin link` dan `Cabut`. Pengaturan: Pihak dan Kategori Vendor sebagai `.daftar-baris` di dalam kartu, ubah lewat sheet.
- [ ] **Step 3:** Perbarui test yang mencari form inline Share Link menjadi membuka sheet dulu. Nama form `Form Share Link`, `Nama link`, dan `Buat link` tetap.
- [ ] **Step 4:** Test dan gate lolos. Commit `feat(ui): halaman acara, share link, dan pengaturan`

### Task 13: Halaman Pembaca, login, 404, dan bersih-bersih

**Files:**
- Modify: `src/app/s/[token]/page.tsx`, `src/app/login/page.tsx`, `src/app/not-found.tsx`, semua `not-found.tsx` di `(app)`
- Delete: `src/components/JudulHalaman.tsx` (pastikan `grep -rn JudulHalaman src` kosong)
- Modify: `src/app/globals.css` (hapus class yang tidak dipakai lagi: cek tiap class di `globals.css` dengan `grep -rn "<class>" src`)

- [ ] **Step 1:** Halaman Pembaca memakai kartu, chip, dan `.nominal-besar` yang sama dengan Editor. Wordmark "Rendy & Dinar" tetap jadi judul dengan motif garis ganda. Tanpa navigasi bawah, tanpa link ke halaman Editor.
- [ ] **Step 2:** Login: wordmark, satu kalimat "Masuk dengan akun Google yang terdaftar.", tombol Google di dalam kartu. 404: `Kosong` dengan aksi `Kembali ke beranda`.
- [ ] **Step 3:** Hapus `JudulHalaman` dan CSS mati. `npm run lint && npm test && npm run build` lolos.
- [ ] **Step 4:** Test `share.spec.ts` (termasuk cek tanpa nominal di response) dan gate lolos. Commit `feat(ui): halaman pembaca dan login dengan gaya baru`

### Task 14: Delivery Gate akhir

**Files:**
- Create: `anti-slop/delivery-rebuild-tahap-5.md`
- Modify: `DESIGN.md` (pastikan semua nilai visual yang dipakai tercatat)

- [ ] **Step 1:** Jalankan semua: `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`, `npx playwright test -c playwright.gate.config.ts`. Semua lolos.
- [ ] **Step 2:** Click-through manual di 375px dan 1280px untuk setiap rute di `tests/gate/gate.spec.ts`, termasuk keyboard saja (Tab, Enter, Escape di setiap sheet). Catat hasil per elemen di laporan, sesuai R-35.
- [ ] **Step 3:** Isi laporan Delivery Gate antislop empat blok + UI Skill Checklist dengan bukti per baris. Semua PASS.
- [ ] **Step 4:** Minta Dinar mencoba tiga pekerjaan utama di HP-nya tanpa dibantu: (1) tandai satu item Terlambat selesai dari Beranda, (2) catat Log Kontak untuk satu vendor, (3) buka Komparasi satu kategori. Catat di laporan di mana dia berhenti atau bertanya. Temuan yang muncul jadi task lanjutan, bukan diperbaiki diam-diam.
- [ ] **Step 5:** Commit, PR `feat: rebuild ui selesai (tahap 5)`.
