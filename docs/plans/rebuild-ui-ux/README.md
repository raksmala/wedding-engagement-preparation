# Rebuild UI/UX: Ringkasan

Ditulis 30 November 2026 dari sesi tanya jawab dengan Rendy. Rencana eksekusi per task ada di [rencana-detail.md](rencana-detail.md).

## Masalah

Dinar dan Rendy sama-sama merasa aplikasinya membingungkan. Keluhannya: **semuanya terlihat polos, seperti teks biasa**.

Yang terlihat dari kode Fase 1:

- Kartu vendor, item agenda, dan pembayaran tampil sebagai tumpukan paragraf dengan bobot yang sama. Tidak ada yang langsung terlihat paling penting.
- Detail Vendor memuat info kontak, ubah status, Paket, Kontrak, Pembayaran, dan Log Kontak dalam satu halaman panjang. Form-formnya terbuka langsung di halaman.
- Komparasi dan Acara tersembunyi di menu "Lainnya", padahal Komparasi adalah inti dari memilih vendor.
- Kontrak bisa dibuat dari dua jalur, dan teks petunjuknya menjelaskan cara kerja sistem, bukan langkah berikutnya.
- Filter baru berlaku setelah menekan "Terapkan". Kartu hanya bisa dibuka lewat link kecil "Lihat".

## Keputusan

| # | Keputusan |
|---|---|
| 1 | Alur dan tampilan dibangun ulang. Identitas di `DESIGN.md` tetap: palet `#80172c` / `#f5efef` / `#ecb6b6` / `#60692d`, Cormorant Garamond + Source Sans 3, motif garis ganda. |
| 2 | Dial naik dari ENERGY 1 ke **ENERGY 2 / RHYTHM 2 / MOTION 1**. Hierarki dibuat lewat container, chip status, dan nominal yang besar dan tebal. |
| 3 | Rasa aplikasi HP: kartu putih (`#fff`) di atas `--bg`, radius 12px, baris di dalam kartu dipisah garis tipis. Tanpa bayangan, kecuali di bottom sheet dan navigasi bawah karena keduanya melayang di atas isi. |
| 4 | Kepala halaman berisi tombol kembali (di halaman detail), judul dengan motif garis ganda, dan aksi tambah "+" berlabel di kanan. Tidak ada tombol bulat melayang. |
| 5 | Seluruh kartu di daftar bisa diketuk. Filter berupa chip yang langsung berlaku. |
| 6 | Form pendek (Pembayaran, Tandai dibayar, Log Kontak, Follow-up, Tugas) dibuka di bottom sheet. Form panjang (Vendor, Paket, Acara) tetap di halaman sendiri. |
| 7 | Ikon dari Phosphor (`@phosphor-icons/react`), hanya di navigasi bawah dan aksi utama, selalu disertai label teks. Kartu biasa tidak diberi ikon. |
| 8 | Laptop memakai layout HP di tengah layar, lebar maksimal 720px. |
| 9 | Pekerjaan utama, urut dari yang paling sering: (1) cek Terlambat dan Hari ini lalu selesaikan, (2) catat Log Kontak atau Paket setelah chat vendor, (3) bandingkan Paket. |
| 10 | Struktur navigasi sudah memberi tempat untuk Fase 2, tapi menu untuk halaman yang belum ada tidak ditampilkan. |
| 11 | Satu branch `feat/rebuild-ui-ux`. Setiap tahap di-merge ke `main` lewat PR setelah lolos test dan Delivery Gate. Test diperbarui di tahap yang menyentuh halamannya. |
| 12 | Skema database tidak diubah. Rebuild hanya menyentuh UI, server actions yang sudah ada dipakai ulang. |

## Struktur navigasi baru

| Navigasi bawah | Ikon Phosphor | Isi | Fase 2 |
|---|---|---|---|
| Beranda | `House` | Ringkasan (total Sisa Tagihan, jumlah Tugas belum), Terlambat, Hari ini, 7 hari ke depan | |
| Vendor | `Storefront` | Tab **Daftar** dan **Komparasi** | |
| Tugas | `ListChecks` | Daftar Tugas | |
| Uang | `Wallet` | Tab **Pembayaran** (halaman baru `/uang`) dan **Kontribusi** | + Anggaran |
| Lainnya | `DotsThreeCircle` | Halaman daftar: Acara, Share Link, Pengaturan | + Tamu, Seserahan/Mahar/Hantaran |

"Lainnya" berubah dari menu pop-up menjadi halaman `/lainnya` berisi daftar. Alasannya, daftar ini akan bertambah di Fase 2, dan halaman daftar lebih mudah diketuk daripada menu kecil yang melayang.

## Detail Vendor

```
[<]  Nama Vendor                     
     ════════                        
     [Booked]  Foto & Video · Lamaran
     [Chat WhatsApp]  [Ubah]         
┌─────────────────────────────────┐
│ Langkah berikutnya              │
│ DP Rp 5.000.000                 │
│ jatuh tempo 12 Des 2026         │
│ [Tandai dibayar]                │
└─────────────────────────────────┘
 > Kontak dan catatan (buka/tutup)
 ─────────────────────────────────
  Paket | Kontrak & Bayar | Log
 ─────────────────────────────────
  (isi tab)
```

Kotak "Langkah berikutnya" dihitung dari data: Pembayaran Terlambat, Pembayaran Terjadwal terdekat, Sisa Tagihan yang belum dijadwalkan, belum ada Paket, atau sudah ada Paket tapi belum dipilih.

## Tahapan

| Tahap | Isi | Hasil yang bisa dipakai |
|---|---|---|
| 1. Fondasi | Token dan nilai visual baru, `DESIGN.md` direvisi, Phosphor, komponen `KepalaHalaman`, `Tab`, `LembarBawah`, chip status, dialog jadi bottom sheet | Semua halaman langsung lebih rapi karena memakai CSS dan komponen bersama |
| 2. Navigasi dan Beranda | Navigasi 5 item berikon, halaman `/lainnya`, ringkasan angka di Beranda, kartu agenda baru | Pekerjaan nomor 1 jadi cepat |
| 3. Vendor dan Komparasi | Chip filter, kartu bisa diketuk, tab Daftar/Komparasi, detail Vendor dengan header, Langkah berikutnya, dan tab | Pekerjaan nomor 2 dan 3 jadi cepat |
| 4. Uang dan Tugas | Halaman `/uang`, tab Pembayaran/Kontribusi, Tugas dengan chip dan sheet | Semua pembayaran terlihat di satu tempat |
| 5. Lainnya dan Pembaca | Acara, Share Link, Pengaturan, Komponen, halaman Pembaca, login, 404 | Seluruh aplikasi satu gaya, lalu Delivery Gate akhir |

## Di luar scope

- Mode gelap, layout desktop khusus, animasi selain transisi buka/tutup sheet.
- Perubahan skema atau aturan data.
- Halaman Fase 2.
