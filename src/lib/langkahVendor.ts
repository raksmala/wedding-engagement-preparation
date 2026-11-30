import type { StatusVendor } from '@/components/StatusLabel';
import { formatRupiah } from '@/lib/rupiah';
import { formatTanggal } from '@/lib/tanggal';

type Jenis = 'dp' | 'termin' | 'pelunasan';

export type InputLangkah = {
  status: StatusVendor;
  jumlahPaket: number;
  kontrak: { sisa: number; lunas: boolean } | null;
  terjadwal: { jenis: Jenis; nominal: number; jatuh_tempo: string }[];
};

export type Langkah = {
  pesan: string;
  rincian?: string;
  nada: 'perhatian' | 'biasa' | 'selesai';
  aksi?: { label: string; tab: 'paket' | 'kontrak' | 'log' };
};

const NAMA_JENIS: Record<Jenis, string> = { dp: 'DP', termin: 'Termin', pelunasan: 'Pelunasan' };

const AKSI_BAYAR = { label: 'Tandai dibayar', tab: 'kontrak' } as const;

export function langkahBerikutnya(input: InputLangkah, hariIni: string): Langkah {
  if (input.status === 'batal') return { pesan: 'Vendor ini dibatalkan.', nada: 'biasa' };

  const urut = [...input.terjadwal].sort((a, b) => a.jatuh_tempo.localeCompare(b.jatuh_tempo));
  const terlambat = urut.find((p) => p.jatuh_tempo < hariIni);
  if (terlambat) {
    return {
      pesan: `${NAMA_JENIS[terlambat.jenis]} ${formatRupiah(terlambat.nominal)} terlambat`,
      rincian: `Jatuh tempo ${formatTanggal(terlambat.jatuh_tempo)}`,
      nada: 'perhatian',
      aksi: AKSI_BAYAR,
    };
  }

  const berikut = urut[0];
  if (berikut) {
    return {
      pesan: `${NAMA_JENIS[berikut.jenis]} ${formatRupiah(berikut.nominal)}`,
      rincian: `Jatuh tempo ${formatTanggal(berikut.jatuh_tempo)}`,
      nada: 'biasa',
      aksi: AKSI_BAYAR,
    };
  }

  if (input.kontrak?.lunas) return { pesan: 'Lunas', nada: 'selesai' };

  if (input.kontrak && input.kontrak.sisa > 0) {
    return {
      pesan: `Sisa tagihan ${formatRupiah(input.kontrak.sisa)} belum dijadwalkan`,
      nada: 'biasa',
      aksi: { label: 'Tambah pembayaran', tab: 'kontrak' },
    };
  }

  if (input.jumlahPaket === 0) {
    return {
      pesan: 'Belum ada paket',
      rincian: 'Catat penawaran dari vendor ini.',
      nada: 'biasa',
      aksi: { label: 'Tambah paket', tab: 'paket' },
    };
  }

  return {
    pesan: `${input.jumlahPaket} paket tercatat`,
    rincian: 'Bandingkan di Komparasi, lalu pilih satu.',
    nada: 'biasa',
    aksi: { label: 'Bandingkan paket', tab: 'paket' },
  };
}
