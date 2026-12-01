# DESIGN.md: Rendy & Dinar

Arah visual dari jawaban Rendy. File ini dibaca sebagai arah desain, lalu `antislop` dipakai sebagai filter.

## Identitas

- **Nama di aplikasi:** "Rendy & Dinar", berupa wordmark teks dengan font judul. Tidak ada logo gambar dan tidak ada foto profil.
- **Suasana:** hangat, rapi, klasik/elegan.
- **Jenis produk:** aplikasi kerja harian untuk dua orang, dibuka dari HP. Data dan Jatuh Tempo lebih penting dari dekorasi.

## Design Read

Dibaca sebagai aplikasi pencatat persiapan pernikahan untuk pasangan yang mengelolanya sendiri, dengan nuansa kartu undangan klasik. Dial ENERGY 2 / RHYTHM 2 / MOTION 1 (rebuild UI).

| Dial | Nilai | Artinya di sini |
|---|---|---|
| ENERGY | 2 | Tenang tapi berlapis. Hierarki dibangun lewat container (kartu), chip status, dan nominal besar, bukan hiasan. |
| RHYTHM | 2 | Konsisten, dengan beberapa variasi. Dashboard dan Komparasi boleh berbeda komposisi dari halaman daftar biasa. |
| MOTION | 1 | Hanya hover, fokus, dan transisi singkat saat membuka atau menutup panel. |

## Warna

Hanya mode terang. Palet dibangun dari warna terang `#f5efef`, dan mode gelap butuh turunan warna sendiri. Mode gelap ada di luar scope.

| Token | Hex | Peran | Kontras |
|---|---|---|---|
| `--bg` | `#f5efef` | Background halaman | |
| `--primary` | `#80172c` | Teks judul, tombol utama, link, status Terlambat (selalu dengan label teks) | 8.9:1 di atas `--bg`. Teks putih di atasnya 10.1:1 |
| `--surface` | `#ecb6b6` | Kartu terpilih, highlight, chip | 1.6:1 di atas `--bg`, jadi tidak boleh untuk teks. Teks `--primary` di atasnya 5.7:1 |
| `--accent` | `#60692d` | Aksen tunggal: status positif (Lunas, Booked, Selesai) | 5.2:1 di atas `--bg` |
| `--teks` | `#2b2325` | Teks isi. Netral hangat, tanpa hue baru | 13.49:1 di atas `--bg`, 8.71:1 di atas `--surface` |
| `--teks-lembut` | `#4a3f41` | Teks sekunder (tanggal, keterangan). Lebih terang dari `--teks` tapi tetap lolos AA di dua latar | 8.89:1 di atas `--bg`, 5.74:1 di atas `--surface` |
| `--garis` | `#8a7a7d` | Border kartu dan input. Bukan teks | 3.58:1 di atas `--bg` (batas 3:1 untuk batas komponen UI) |
| `--kartu` | `#fff` | Latar kartu, tampilan kosong, tabel geser, dan chip netral. Nilai sama dengan latar isian form, jadi bukan warna baru | `--teks` di atasnya 15.33:1, `--teks-lembut` 10.10:1 |
| `--garis-tipis` | `rgb(138 122 125 / 0.35)` | Turunan `--garis` untuk pemisah dekoratif antarbaris di `.daftar-baris`. Bukan batas komponen dan bukan teks | Tidak ada teks |
| `.chip-primer` | `--primary` / `#fff` | Chip status Terlambat dan Belum bayar | 10.11:1 |
| `.chip-aksen` | `--accent` / `#fff` | Chip status positif (Booked, Selesai, Lunas, Dibayar, Dipilih) | 5.91:1 |
| `.chip-netral` | `--kartu` + `1px solid --garis` / `--teks` | Chip status netral (Kandidat, Survei/Nego, Belum lunas, Terjadwal, Aktif) | 15.33:1 |
| `.chip-lembut` | transparan + `1px dashed --garis` / `--teks-lembut` | Chip status redup (Batal, Tidak dipilih). Garis putus-putus membedakannya dari netral tanpa warna | 10.10:1 di atas `#fff`, 8.89:1 di atas `--bg` |
| (tanpa token) | `#fff` | Latar isian form (`input`, `select`, `textarea`, kotak link Share Link) dan warna teks di `.tombol-utama`. Putih dipakai supaya kotak isian terbaca sebagai tempat mengetik, beda dari latar halaman `--bg` | `--teks` di atas `#fff` 15.33:1. Teks `#fff` di atas `--primary` 10.11:1. Garis `--garis` di atas `#fff` 4.07:1 |
| (tanpa token) | `rgb(43 35 37 / 0.5)` | Latar belakang di balik `dialog` (`::backdrop`). Ini `--teks` dengan opasitas 50%, jadi tidak menambah hue baru | Bukan teks. Latar dialog `--bg` di atas backdrop 3.01:1, sehingga tepi dialog tetap terlihat |
| (literal) | `#80172c`, `#f5efef` | `themeColor` di `src/app/layout.tsx` dan `theme_color`/`background_color` di `public/manifest.webmanifest`. Nilainya sama dengan `--primary` dan `--bg`, ditulis literal karena metadata dan manifest tidak bisa membaca variabel CSS | Tidak ada teks |

Aturan:
- Status negatif tidak memakai warna baru. Terlambat dan Belum bayar memakai `--primary` dengan label teks, supaya palet tetap 3 warna inti ditambah 1 aksen.
- Status tidak boleh dibedakan hanya dengan warna. Setiap status punya label teks.
- Warna netral untuk teks isi dan garis ditentukan saat build, dicek kontrasnya, lalu dicatat di tabel ini.

## Tipografi

| Peran | Font | Alasan |
|---|---|---|
| Judul dan wordmark | Cormorant Garamond | Serif klasik yang memberi nuansa undangan |
| Data, teks isi, form | Source Sans 3 | Mudah dibaca di layar HP, punya angka tabular sehingga nominal Rupiah rata di tabel |

- Nominal uang memakai `font-variant-numeric: tabular-nums`.
- Cormorant Garamond hanya untuk judul berukuran besar. Di ukuran kecil font ini sulit dibaca.

## Motif identitas

Garis tipis ganda berwarna `--primary` sebagai pemisah di bawah judul halaman, mengikuti bingkai kartu undangan. Motif ini hanya dipakai di judul halaman, tidak di setiap kartu atau section.

## Catatan untuk build

- Layar HP dirancang lebih dulu. Komparasi di HP butuh cara khusus supaya tetap terbaca, misalnya kolom Komponen yang menempel di kiri saat digeser.
- Satu titik fokus per layar. Di dashboard titik fokusnya kelompok Terlambat.
- Keputusan visual yang belum ada di file ini (radius, jarak, bayangan) dicatat di sini beserta alasannya saat dibuat.
- Navigasi bawah: bar tetap di bawah layar dengan latar `--bg` dan garis atas `--garis`. Tiap item berisi ikon Phosphor 24px di atas label 0.75rem. Halaman aktif ditandai ikon `fill`, garis atas 3px `--primary`, dan huruf tebal, jadi tidak hanya dibedakan warna. Tinggi item 56px supaya mudah diketuk dengan jempol. Berisi 5 item (Beranda, Vendor, Tugas, Uang, Lainnya). Uang aktif di `/uang` dan `/kontribusi`. Lainnya membuka halaman `/lainnya` (daftar Acara, Share Link, Pengaturan), bukan menu popup. Komparasi dihitung aktif di Vendor, Acara, Share Link, dan Pengaturan di Lainnya.
- Dashboard: kelompok Terlambat diberi bingkai 2px `--primary` dan judul lebih besar sebagai satu-satunya titik fokus. Kelompok lain memakai gaya `bagian` biasa.
- Halaman Pembaca (`/s/[token]`, class `.halaman-pembaca`): lebar isi maksimal 720px, sama dengan shell Editor (`.isi-utama`), dengan padding 1rem di kiri dan kanan supaya tetap pas di 375px. Tanpa navigasi bawah dan tanpa link ke halaman Editor. Wordmark "Rendy & Dinar" menjadi judul halaman lewat `KepalaHalaman` (tanpa kembali dan aksi, jadi motif garis ganda tanpa link), label Share Link di bawahnya. Kartu `.kartu`, chip, dan `.nominal-besar` sama dengan halaman Editor, jadi tidak ada nilai visual baru. Kontribusi per Pihak ditampilkan dalam satu kartu berisi `.daftar-baris`, supaya pemisah antarbaris memakai `--garis-tipis` yang sudah ada.
- Halaman 404 (`src/app/not-found.tsx`, class `.halaman-mandiri`): ukuran sama dengan `.halaman-pembaca`, tanpa navigasi bawah. Wordmark "Rendy & Dinar" sebagai judul, lalu tampilan kosong dengan link "Kembali ke beranda". 404 di dalam `(app)` memakai `Kosong` dengan link kembali ke daftar induknya.
- Halaman login (`/login`, class `.halaman-mandiri`): wordmark lewat `KepalaHalaman`, satu kalimat "Masuk dengan akun Google yang terdaftar.", dan tombol Google di dalam `.kartu`. Ikon `GoogleLogo` Phosphor 20px (`aria-hidden`) menemani label, tanpa warna merek baru. Tidak ada nilai visual baru.
- Pesan berhasil (misalnya "Link disalin") memakai bingkai 1px `--accent` dengan teks `--teks` tebal, pasangan dari `pesan-galat` yang berbingkai `--primary`. Statusnya tetap dibaca dari teks, bukan dari warna bingkai.

## Nilai visual yang dipakai di `globals.css`

Dicatat saat Task 14 dari isi `src/app/globals.css`. Kalau nilai baru ditambahkan ke CSS, tambahkan juga di sini beserta alasannya.

### Radius

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `12px` | `.kartu`, `.kosong`, `.tabel-geser`, `.dialog` (sheet), `.kotak-ringkasan`, `.kelompok-terlambat` | Permukaan besar yang menampung isi dibuat lebih lunak supaya terbaca sebagai container |
| `8px` | Tombol (`.tombol-utama`, `.tombol-sekunder`, `.tombol-bahaya`), isian form, tab | Kontrol interaktif satu keluarga bentuk, lebih kecil dari container supaya hierarki terbaca |
| `999px` | Hanya `.chip` | Bentuk pil membedakan chip (status dan filter) dari tombol |
| `4px` | `.pesan-galat`, `.pesan-berhasil` | Pesan satu baris di dalam form, bukan container, jadi lebih rapat dari kartu dan tidak bergaya tombol |
| `12px 12px 0 0` | `.dialog` (sheet) | Sheet menempel di bawah layar, jadi hanya sudut atasnya yang dibulatkan |
| `8px 8px 0 0` | `.tab a` | Tab menempel ke garis bawah daftar tab, jadi hanya sudut atasnya yang dibulatkan |

### Garis dan bingkai

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `1px solid var(--garis)` | Kartu, tampilan kosong, isian form, tombol sekunder, tabel Komparasi, garis atas navigasi bawah | Pemisah netral. Lolos 3:1 untuk batas komponen UI di atas `--bg` dan `#fff` |
| `1px solid var(--primary)` | `.pesan-galat`, `.dialog`, `.tombol-bahaya` | Menandai hal yang perlu perhatian tanpa warna baru |
| `1px solid var(--accent)` | `.pesan-berhasil` | Pasangan `pesan-galat` untuk pesan berhasil |
| `2px solid var(--primary)` | `.kelompok-terlambat` | Satu-satunya titik fokus dashboard, jadi bingkainya lebih tebal dari kartu biasa |
| `2px solid var(--primary)` | `.langkah-perhatian` (kotak Langkah berikutnya, nada perhatian) | Pembayaran terlambat harus langsung terbaca, sama seperti `.kelompok-terlambat` |
| `3px` garis atas `--primary` | Item navigasi bawah yang aktif | Penanda halaman aktif selain warna dan tebal huruf |
| Blok `5px` dengan garis atas dan bawah `1px --primary` | `.kepala-halaman::after` | Motif garis tipis ganda (jarak 3px di antara dua garis) |
| `outline: 2px solid var(--primary)`, `outline-offset: 2px` | `:focus-visible` global | Fokus keyboard selalu terlihat. 8.90:1 di atas `--bg`, 5.75:1 di atas `--surface` |
| `outline-offset: -4px` | Fokus di dalam `.navigasi-bawah` | Bar menempel di tepi layar, jadi garis fokus digambar di dalam item supaya tidak terpotong |

### Bayangan

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `0 -2px 12px rgb(43 35 37 / 0.12)` | `.navigasi-bawah` dan `.dialog` (sheet) | Dua elemen ini melayang di atas isi, jadi butuh jarak visual. Bayangan mengarah ke atas karena keduanya menempel di bawah layar. Elemen lain datar |

### Jarak

Skala yang dipakai (dalam `rem`, 1rem = 16px): `0.125`, `0.25`, `0.5`, `0.75`, `1`, `1.25`, `1.5`, `2`, `3`, `6`.

| Nilai | Dipakai untuk | Alasan |
|---|---|---|
| `0.25rem` | Jarak label ke isiannya, jarak baris di `.rincian`, `.tautan-share` | Label dan isiannya terbaca sebagai satu kesatuan |
| `0.5rem` | Jarak bawah judul kartu dan paragraf di kartu, daftar lampiran dan alokasi | Rapat di dalam satu kartu |
| `0.75rem` | Jarak antar kartu (`.daftar-kartu`), antar tombol (`.baris-tombol`), antar filter, padding sel tabel Komparasi | Cukup lega untuk jempol tanpa membuat daftar terlalu panjang di HP |
| `1rem` | Padding kartu, jarak antar field form, padding kiri kanan halaman | Satu jarak dasar untuk isi |
| `1.25rem` | Padding kiri kanan tombol, padding dialog | Tombol tidak terlihat sesak walaupun labelnya pendek |
| `1.5rem` | Jarak bawah judul halaman, section (`.bagian`), form, filter | Pemisah antar bagian halaman |
| `2rem` | Padding atas halaman (`.isi-utama`, `.halaman-pembaca`, `.halaman-mandiri`, login), jarak antar section di halaman Pembaca | Ruang napas di bawah status bar HP |
| `3rem` | Padding bawah halaman Pembaca | Halaman Pembaca tidak punya navigasi bawah |
| `calc(6rem + env(safe-area-inset-bottom))` | Padding bawah `.isi-utama` | Isi terakhir tidak tertutup navigasi bawah setinggi 56px dan indikator home iPhone |

### Ukuran dan tap target

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `min-height: 44px` | Tombol, isian form, `.tautan-aksi`, `summary`, link di menu Lainnya, `label.pilihan` | Tap target minimal dari Global Constraints |
| `min-width: 44px` | `.tautan-aksi` | Link pendek seperti "Ubah" dan "Lihat" tetap 44x44 px, bukan hanya 44px tingginya |
| `min-height: 56px` | Item navigasi bawah | Lebih mudah diketuk jempol di tepi bawah layar |
| `24px` | Kotak centang di `label.pilihan` | Kotak terlihat jelas, area ketuknya tetap 44px lewat label |
| `opacity: 0.7` | Tombol nonaktif (`.tombol-utama`, `.tombol-bahaya`, `.tombol-sekunder`) | Menandai tombol nonaktif tanpa warna baru. Kontrol nonaktif tidak wajib lolos 4.5:1 (WCAG 1.4.3), tetapi hasilnya tetap dicatat di tabel kontras |

### Ukuran huruf

| Nilai | Dipakai di |
|---|---|
| `2rem`, line-height 1.15 | Judul halaman (`h1`) |
| `1.5rem` | Judul kelompok Terlambat di Beranda (titik fokus) |
| `1.25rem` | Judul kelompok lain di Beranda dan nominal di kotak ringkasan |
| `1.125rem`, 700 | Judul kartu agenda (link), cukup besar dibaca sekilas tapi di bawah nominal `1.5rem` |
| `1.5rem` | Judul kartu (`.kartu h2`) |
| `1.375rem` | Judul kecil di kartu (`.kartu h3`) |
| `1.25rem` | Judul sub-bagian (`.bagian h3`), nama Paket di tabel Komparasi, label Share Link, total Kontribusi, pesan link tidak aktif |
| `1rem`, line-height 1.5 | Teks isi (`body`) |
| `0.9375rem` | Tabel Komparasi, supaya satu kolom 11rem memuat lebih banyak kata |
| `0.875rem` | `dt` di `.rincian`, jejak audit, petunjuk unggah, kolom label tabel Komparasi, item navigasi bawah, kotak link Share Link |
| `0.8125rem` | Item navigasi bawah di layar di bawah 360px, supaya label tidak terpotong |

Line-height: `1.5` untuk teks isi. Judul dan label pendek lebih rapat: `1.15` (`.kepala-halaman h1`), `1.2` (`.kartu h2`, `.kartu h3`, `.nama-paket` Komparasi, `.tautan-navigasi`), `1.3` (legend form, judul kartu ketuk `.agenda-judul`, `.vendor-nama`, `.tugas-judul`, `.kartu-acara h2`), `1.4` (`.chip`). Dua baris judul tidak terlalu renggang, isi tetap longgar untuk dibaca di HP.

Tebal huruf: `600` untuk label form, tombol, status, dan judul. `700` untuk item navigasi yang aktif. `400` untuk isian form dan item navigasi biasa.

### Layout

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `max-width: 720px`, tengah | `.isi-utama`, `.halaman-pembaca`, `.halaman-mandiri`, isi navigasi bawah | Baris teks tidak terlalu panjang di laptop, dan isi navigasi sejajar dengan isi halaman |
| `max-width: 480px` | Halaman login (inline style di `src/app/login/page.tsx`) | Halaman login hanya berisi satu tombol, jadi kolomnya lebih sempit |
| `width: 100%`, `max-width: 720px`, `max-height: 90dvh`, `margin: auto auto 0` | `.dialog` (sheet) | Sheet menempel di bawah dan memenuhi lebar di HP, tidak melebar di laptop. Tingginya dibatasi 90dvh supaya isi bisa digulir saat keyboard HP terbuka |
| `padding-bottom: calc(1.25rem + env(safe-area-inset-bottom))` | `.dialog` (sheet) | Tombol terakhir tidak tertutup indikator home iPhone |
| `animation: sheet-masuk 200ms ease-out` (`translateY(100%)` ke `0`), mati di `prefers-reduced-motion` | `.dialog[open]` (sheet) | Satu-satunya animasi non-hover. Menunjukkan sheet datang dari bawah, selaras MOTION 1. Penutupan tanpa animasi supaya fokus langsung kembali |
| Grid 5 kolom sama lebar | Navigasi bawah | Empat halaman utama (Beranda, Vendor, Tugas, Uang) ditambah Lainnya |
| Breakpoint `560px` | Form filter Vendor (`.filter`, tiga isian dan tombol) dan pilih kategori (`.pilih-kategori`) menjadi satu baris | Di bawah 560px isian ditumpuk satu kolom supaya tidak ada scroll horizontal. Tiga isian plus tombol terlalu sempit dalam satu baris di HP. Filter Tugas memakai chip, bukan form, jadi tidak ikut |
| Breakpoint `400px` | Label teks aksi di `KepalaHalaman` (`.kepala-halaman-aksi-teks`) tampil | Di bawah 400px label hanya terbaca screen reader supaya judul tidak terdesak |
| Breakpoint `359px` | Ukuran huruf navigasi bawah | Lihat ukuran huruf |
| Sel `min-width: 11rem`, kolom label `6.5rem` menempel (`position: sticky`) | Tabel Komparasi di dalam `.tabel-geser` (`overflow-x: auto`) | Hanya tabel yang bisa digeser, halaman tidak ikut melebar, dan nama Komponen tetap terlihat |
| `z-index: 10`, `5`, dan `1` | Navigasi bawah (10), `.bar-simpan` (5, tetap di bawah sheet dan di atas isi), serta kolom label Komparasi dan tombol di kartu ketuk (1) | Tiga lapisan, urutannya mengikuti seberapa dekat elemen dengan jempol |
| `details > summary::after`: kotak `0.5rem` dengan garis `2px --primary`, diputar `45deg` (terbuka `-135deg`), `transition: transform 0.15s`, mati di `prefers-reduced-motion` | Penanda buka tutup di `summary` | Panah kecil menunjukkan bagian bisa dibuka tanpa ikon baru. Transisi pendek ini termasuk dalam batas MOTION 1 (hover dan fokus) |

### Ikon

Ikon memakai Phosphor (`@phosphor-icons/react`, berat `regular`, versi aktif `fill`). Alasan: punya ikon toko, dompet, dan daftar centang yang langsung terbaca untuk pekerjaan di aplikasi ini; bentuknya bulat lembut, cocok dengan nuansa hangat. Dipakai hanya di navigasi dan aksi utama. Ikon yang ditemani label teks diberi `aria-hidden`, tombol yang hanya berisi ikon wajib punya `aria-label`.

### Kartu dan tipografi tambahan

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.nominal-besar`: Source Sans 3, 700, `1.5rem`, tabular-nums | Nominal Rupiah yang jadi titik baca utama kartu | Angka adalah isi terpenting, jadi dibuat paling menonjol tanpa warna baru |
| `.label-kecil`: `0.875rem`, `--teks-lembut` | Keterangan di bawah atau di samping nominal dan judul | Hierarki kedua setelah nominal |
| `.daftar-baris`: pemisah `1px --garis-tipis` | Baris di dalam satu kartu | Baris dipisah tanpa menggandakan bingkai kartu |
| `.chip`: `0.875rem`, 600, padding `0.125rem 0.625rem` | Status di `StatusLabel` dan `StatusPaketLabel` | Pil kecil yang tetap memuat label teks, jadi status tidak hanya dibedakan warna |

### Halaman Uang

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.ringkasan-uang`: `.kartu` berisi `dl` tiga baris, gap `0.5rem`, label kiri dan nominal kanan (membungkus di 375px) | Total kontrak, Sudah dibayar, Sisa tagihan | Tiga angka sejajar mudah dibandingkan, hanya Sisa tagihan memakai `.nominal-besar` sebagai titik baca utama |
| Baris pembayaran memakai kelas `.kartu-agenda` | Daftar Terjadwal dan Dibayar di `/uang` | Struktur sama dengan kartu agenda Beranda, jadi tidak ada nilai visual baru |
| Total per Pihak memakai `.nominal-besar` | Ringkasan `<details>` di Kontribusi | Angka per Pihak jadi titik baca utama, selaras kartu lain |

### Lainnya, Beranda, dan kartu agenda

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.baris-lainnya`: `min-height: 56px`, `gap: 0.75rem`, `padding: 0.5rem 1rem` | Baris di halaman Lainnya | 56px lebih lega dari 44px karena baris memuat ikon, judul, dan keterangan dua baris. Jarak ikon ke teks sama dengan jarak antar kartu |
| `.ringkasan-beranda`: dua kolom, `gap: 0.75rem`, satu kolom di bawah `360px` | `RingkasanBeranda` | Dua angka berdampingan terbaca sekilas. Di bawah 360px nominal besar tidak muat dua kolom |
| `.kotak-ringkasan`: latar `--surface`, teks `--primary` (5.75:1), `padding: 1rem`, radius `12px`, `min-height: 44px` | Kotak Sisa tagihan dan Tugas belum selesai | Pasangan warna sudah tercatat dan lolos AA. Radius dan padding sama dengan kartu. Nilai di dalamnya `1.25rem` agar `Rp 125.000.000` muat di setengah lebar 375px |
| `.kartu-ketuk`: `position: relative`, link judul `::after { inset: 0 }`, tombol `z-index: 1` | Kartu agenda (dipakai ulang di kartu Vendor dan Uang) | Seluruh kartu bisa diketuk tanpa menumpuk link di dalam link. Tombol aksi tetap menjalankan aksinya |
| `.agenda-judul`: `1.125rem`, 700, `min-height: 44px`, `overflow-wrap: anywhere` | Judul kartu agenda | Tap target 44px untuk link judul. Nama panjang tanpa spasi pecah di dalam kartu, tidak melebarkan halaman |
| Tombol aksi kartu agenda lebar penuh | `.aksi-agenda button` | Mudah diketuk jempol di 375px |
| `.vendor-nama`: `1.125rem`, 700, `min-height: 44px`, `overflow-wrap: anywhere`, chip status di kanan atas (`.vendor-atas`, flex) | Kartu Vendor dan kartu kategori Komparasi | Sama dengan judul kartu agenda supaya kartu ketuk konsisten; nama 60 karakter tanpa spasi pecah di dalam kartu |

### Kepala halaman, tab, dan chip filter

| Nilai | Dipakai di | Alasan |
|---|---|---|
| Kepala halaman: `h1` `2rem`, garis ganda `1px --primary` | `KepalaHalaman` | Motif identitas garis ganda tetap sama seperti judul halaman versi lama (komponen `JudulHalaman` sudah dihapus), jadi tampilan judul tidak berubah |
| Kotak link kembali dan aksi minimal `44x44px` | `KepalaHalaman` | Tap target minimal. Label aksi (`.sr-saja`) disembunyikan secara visual di bawah 400px supaya judul tidak terdesak, tetap terbaca screen reader |
| Garis bawah tab aktif `3px --primary` | `Tab` | Penanda aktif tidak hanya warna: ada latar `--kartu`, teks tebal, dan garis |
| Chip filter tinggi `44px`, aktif tebal dan bergaris bawah | `ChipFilter` | Tap target 44px. Aktif tetap terbaca tanpa warna |

### Tugas

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.kartu-tugas`: flex, tombol centang `44x44px` di kiri (`CheckCircle` 28px, `--primary`, `fill` kalau selesai), isi `min-width: 0` | Kartu Tugas | Tap target 44px untuk aksi yang paling sering dipakai. Isi boleh menyusut supaya judul panjang pecah di dalam kartu |
| `.tombol-judul`: tombol tanpa bingkai, `1.125rem` 700, `min-height: 44px`, `::after` seluas kartu, judul selesai dicoret | Kartu Tugas | Sama dengan judul kartu Vendor, tapi tombol karena mengetuk membuka sheet, bukan pindah halaman |
| `.filter-vendor-aktif`: baris teks dengan link `.tautan-aksi` (44px), tanpa latar | Atas daftar Tugas saat `?vendor=` aktif | Filter vendor tidak punya baris chip, jadi harus terlihat dan bisa dihapus tanpa mengubah filter lain |
| `button.kepala-halaman-aksi`: tanpa bingkai, teks `--primary`, sama 44x44px dengan varian link | `KepalaHalaman` (prop `aksiKustom`) | Aksi di kepala halaman yang membuka sheet tidak boleh berupa link, tapi tampilannya harus sama dengan varian link |

### Form halaman penuh (Vendor dan Paket)

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.kelompok-form`: `fieldset` `.kartu`, padding `1rem`, jarak isi `1rem` | Bagian "Data vendor", "Kontak", "Acara", "Paket", "Komponen", "Keterangan tambahan" | Form panjang dipecah per topik supaya pengguna tahu posisinya, dengan kartu yang sudah ada tanpa gaya baru |
| Legend Source Sans 3 `1.125rem`, tebal 700 | `.kelompok-form legend` | Judul bagian kecil, jadi bukan Cormorant (serif tipis sulit dibaca di ukuran ini) |
| `.bar-simpan`: `position: sticky`, `bottom: calc(56px + env(safe-area-inset-bottom))`, latar `--bg`, garis atas `1px --garis-tipis`, tanpa bayangan | `BarSimpan` (Simpan dan Batal) | Tombol simpan tetap terlihat di atas navigasi bawah (56px). Bayangan hanya dua, jadi bar dibedakan dengan garis atas |
| Jarak antar kartu form `0.75rem` | `.form-halaman` | Sama dengan jarak antar kartu di daftar |

### Detail Vendor

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.baris-status`: flex wrap, gap `0.5rem 0.75rem`, margin bawah `1rem` | Chip status dan "Kategori · Acara" | Label panjang turun baris di 375px tanpa melebarkan halaman |
| `.baris-aksi-vendor`: margin bawah `1rem`; ikon WhatsApp `20px` dengan jarak `0.5rem` ke label | Tombol Chat WhatsApp, Ubah, Ubah status | Ikon selalu disertai label teks dan `aria-hidden` |
| `.kontak-catatan`: `details.kartu` tanpa padding vertikal, `summary` tinggi `44px` | Kontak dan catatan | Isi sekunder disembunyikan, ringkasan tetap bisa diketuk dan dioperasikan keyboard dengan cincin fokus 2px bawaan |
| Margin bawah `1rem` pada `.langkah-berikutnya` | Kotak Langkah berikutnya | Jarak ke kotak berikutnya sama dengan baris di atasnya |

### Acara, Share Link, Pengaturan, Komponen

| Nilai | Dipakai di | Alasan |
|---|---|---|
| `.kartu-acara`: `.kartu-ketuk` dengan tanggal `.nominal-besar`, nama `h2` `1.125rem` bobot 700 (font isi), lokasi `.label-kecil` | Daftar Acara | Tanggal adalah hal pertama yang dicari, nama dan lokasi mengikuti. Seluruh kartu membuka detail |
| `.kartu-acara .chip`: `white-space: normal`, `overflow-wrap: anywhere` | Chip "Tanggal belum pasti" dan "Perkiraan: ..." | Teks perkiraan bebas bisa panjang, chip boleh pecah baris daripada melebarkan halaman 375px |
| `.kartu-atas`: flex, gap `0.5rem 0.75rem`, judul `flex: 1 1 auto`, chip `flex: 0 0 auto` | Kartu Share Link | Nama link panjang pecah baris, chip Aktif/Dicabut tetap utuh di kanan |
| `.baris-pengaturan`: padding vertikal `0.75rem`, baris pertama dan terakhir tanpa padding luar, `h3` `1.125rem` | Baris Pihak, Kategori Vendor, Komponen di dalam `.kartu > .daftar-baris` | Baris rapat di dalam satu kartu, pemisah dari `.daftar-baris` |
| `.aksi-bagian`: margin atas `0.75rem` | Tombol Tambah pihak, kategori, komponen di bawah daftar | Jarak tombol pembuka sheet dari kartu |

### Status

| Warna | Status |
|---|---|
| `.chip-aksen` | Booked, Selesai, Lunas, Dibayar, Paket Dipilih, Share Link Aktif |
| `.chip-primer` | Terlambat, Belum bayar |
| `.chip-lembut` | Batal, Paket Tidak dipilih, Share Link Dicabut, Diarsipkan |
| `.chip-netral` | Kandidat, Survei/Nego, Belum lunas, Terjadwal, Paket Aktif, Tugas Belum selesai |

Chip memakai warna sendiri, termasuk di kolom Paket Terpilih (chip netral tetap putih di atas `--surface`, teks `--teks` 15.33:1). Halaman Pembaca memakai chip yang sama (Tugas Belum selesai memakai `.chip-netral`). Class `.status-label` sudah dihapus. Di kolom Paket Terpilih pada tabel Komparasi (latar `--surface`), semua teks termasuk status dan link memakai `--teks`, karena `--accent` di atas `--surface` hanya 3.36:1.

## Hasil cek kontras

Dihitung dengan rumus luminans relatif WCAG 2.x (script node kecil, 24 November 2026). Batas: 4.5:1 untuk teks normal, 3:1 untuk teks besar dan batas komponen UI.

| Teks atau garis | Latar | Rasio | Hasil | Dipakai di |
|---|---|---|---|---|
| `--teks` | `--bg` | 13.49:1 | Lolos | Teks isi, tombol sekunder, navigasi |
| `--teks-lembut` | `--bg` | 8.89:1 | Lolos | `.teks-lembut`, `dt`, jejak audit, kolom label Komparasi, status lembut |
| `--primary` | `--bg` | 8.90:1 | Lolos | Judul, link, `.petunjuk`, tombol bahaya, navigasi aktif, status Terlambat |
| `--accent` | `--bg` | 5.20:1 | Lolos | Status positif |
| `--teks` | `--surface` | 8.71:1 | Lolos | Kolom Paket Terpilih di Komparasi |
| `--teks-lembut` | `--surface` | 5.74:1 | Lolos | Saat ini tidak dipakai (sel kosong di kolom terpilih memakai `--teks`) |
| `--primary` | `--surface` | 5.75:1 | Lolos | Saat ini tidak dipakai untuk teks. Garis fokus di kolom terpilih |
| `--accent` | `--surface` | 3.36:1 | Gagal untuk teks normal | Tidak dipakai: status di kolom ini berupa chip, dan teks lain memakai `--teks`. Jangan dipakai |
| `--teks` | `#fff` | 15.33:1 | Lolos | Isian form |
| `--teks-lembut` | `#fff` | 10.10:1 | Lolos | Placeholder isian (`::placeholder`, `opacity: 1`) |
| `--primary` | `#fff` | 10.11:1 | Lolos | Belum dipakai |
| `#fff` | `--accent` | 5.91:1 | Lolos | Teks `.chip-aksen` |
| `--teks-lembut` | `#fff` | 10.10:1 | Lolos | `.chip-lembut` di atas kartu putih |
| `#fff` | `--primary` | 10.11:1 | Lolos | Teks `.tombol-utama` |
| `#fff` 70% | `--primary` 70% di atas `--bg` | 4.88:1 | Lolos | `.tombol-utama:disabled` |
| `--primary` 70% | `--bg` | 4.46:1 | Di bawah 4.5:1 | `.tombol-bahaya:disabled`. Kontrol nonaktif dikecualikan WCAG 1.4.3 |
| `--teks` 70% | `--bg` | 5.37:1 | Lolos | `.tombol-sekunder:disabled` |
| `--garis` | `--bg` | 3.58:1 | Lolos (UI) | Border kartu, tombol sekunder, garis navigasi |
| `--garis` | `#fff` | 4.07:1 | Lolos (UI) | Border isian form |
| `--garis` | `--surface` | 2.31:1 | Di bawah 3:1 | Garis antar sel di kolom Paket Terpilih. Garis sel tabel bukan batas komponen yang wajib, kolomnya sudah dibedakan oleh latar dan label "Dipilih" |
| `--surface` | `--bg` | 1.55:1 | Bukan teks | Hanya latar kolom terpilih |
| `--primary` | `--bg` | 8.90:1 | Lolos (UI) | Garis fokus, bingkai Terlambat, bingkai dialog |
| `--accent` | `--bg` | 5.20:1 | Lolos (UI) | Bingkai `.pesan-berhasil` |
| `--primary` | backdrop dialog | 2.95:1 | Di bawah 3:1 | Bingkai luar dialog di atas backdrop. Tepi dialog tetap terlihat dari latar dialog terhadap backdrop (3.01:1) |
| Placeholder bawaan Chromium `#757575` | `#fff` | 4.61:1 | Lolos | Tidak dipakai lagi, ditimpa `::placeholder` |
| Placeholder bawaan WebKit `darkGray` `#a9a9a9` | `#fff` | 2.35:1 | Gagal | Tidak dipakai lagi, ditimpa `::placeholder` |
| Placeholder bawaan Firefox (teks 54%) | `#fff` | 3.49:1 | Gagal | Tidak dipakai lagi, ditimpa `::placeholder` dengan `opacity: 1` |

Catatan:
- Placeholder memakai `--teks-lembut` (10.10:1 di atas `#fff`) dengan `opacity: 1`, sama di semua browser. Bedanya dengan isian asli (`--teks`, 15.33:1) hanya selisih gelap terang, jadi teks placeholder sebaiknya tetap diawali "Contoh:". Tampilannya di Safari dan Firefox belum dicek.
- `--garis` (3.58:1) tidak boleh dipakai untuk teks.
