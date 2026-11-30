import { describe, expect, it } from 'vitest';
import { langkahBerikutnya, type InputLangkah } from '@/lib/langkahVendor';

const HARI_INI = '2026-11-30';

function input(sebagian: Partial<InputLangkah> = {}): InputLangkah {
  return { status: 'booked', jumlahPaket: 2, kontrak: null, terjadwal: [], ...sebagian };
}

describe('langkahBerikutnya', () => {
  it('aturan 1: vendor batal', () => {
    expect(langkahBerikutnya(input({ status: 'batal' }), HARI_INI)).toEqual({
      pesan: 'Vendor ini dibatalkan.',
      nada: 'biasa',
    });
  });

  it('aturan 1 menang atas pembayaran terlambat', () => {
    const hasil = langkahBerikutnya(
      input({
        status: 'batal',
        terjadwal: [{ jenis: 'dp', nominal: 1000000, jatuh_tempo: '2026-11-01' }],
      }),
      HARI_INI,
    );
    expect(hasil.pesan).toBe('Vendor ini dibatalkan.');
  });

  it('aturan 2: pembayaran terlambat', () => {
    expect(
      langkahBerikutnya(
        input({ terjadwal: [{ jenis: 'dp', nominal: 5000000, jatuh_tempo: '2026-11-20' }] }),
        HARI_INI,
      ),
    ).toEqual({
      pesan: 'DP Rp 5.000.000 terlambat',
      rincian: 'Jatuh tempo 20 November 2026',
      nada: 'perhatian',
      aksi: { label: 'Tandai dibayar', tab: 'kontrak' },
    });
  });

  it('terlambat menang atas terjadwal yang lebih dekat, pilih yang paling lama', () => {
    const hasil = langkahBerikutnya(
      input({
        terjadwal: [
          { jenis: 'pelunasan', nominal: 3000000, jatuh_tempo: '2026-12-01' },
          { jenis: 'termin', nominal: 2000000, jatuh_tempo: '2026-11-25' },
          { jenis: 'dp', nominal: 1000000, jatuh_tempo: '2026-11-20' },
        ],
      }),
      HARI_INI,
    );
    expect(hasil.pesan).toBe('DP Rp 1.000.000 terlambat');
    expect(hasil.rincian).toBe('Jatuh tempo 20 November 2026');
    expect(hasil.nada).toBe('perhatian');
  });

  it('aturan 3: pembayaran terjadwal terdekat', () => {
    expect(
      langkahBerikutnya(
        input({
          terjadwal: [
            { jenis: 'pelunasan', nominal: 3000000, jatuh_tempo: '2026-12-20' },
            { jenis: 'termin', nominal: 2000000, jatuh_tempo: '2026-12-05' },
          ],
        }),
        HARI_INI,
      ),
    ).toEqual({
      pesan: 'Termin Rp 2.000.000',
      rincian: 'Jatuh tempo 5 Desember 2026',
      nada: 'biasa',
      aksi: { label: 'Tandai dibayar', tab: 'kontrak' },
    });
  });

  it('jatuh tempo sama dengan hari ini bukan terlambat', () => {
    const hasil = langkahBerikutnya(
      input({ terjadwal: [{ jenis: 'pelunasan', nominal: 700000, jatuh_tempo: HARI_INI }] }),
      HARI_INI,
    );
    expect(hasil.pesan).toBe('Pelunasan Rp 700.000');
    expect(hasil.nada).toBe('biasa');
  });

  it('aturan 4: kontrak lunas', () => {
    expect(
      langkahBerikutnya(input({ kontrak: { sisa: 0, lunas: true } }), HARI_INI),
    ).toEqual({ pesan: 'Lunas', nada: 'selesai' });
  });

  it('kelebihan bayar tetap Lunas', () => {
    expect(
      langkahBerikutnya(input({ kontrak: { sisa: -500000, lunas: true } }), HARI_INI),
    ).toEqual({ pesan: 'Lunas', nada: 'selesai' });
  });

  it('aturan 5: sisa tagihan belum dijadwalkan', () => {
    expect(
      langkahBerikutnya(input({ kontrak: { sisa: 4500000, lunas: false } }), HARI_INI),
    ).toEqual({
      pesan: 'Sisa tagihan Rp 4.500.000 belum dijadwalkan',
      nada: 'biasa',
      aksi: { label: 'Tambah pembayaran', tab: 'kontrak' },
    });
  });

  it('aturan 6: belum ada paket', () => {
    expect(langkahBerikutnya(input({ jumlahPaket: 0 }), HARI_INI)).toEqual({
      pesan: 'Belum ada paket',
      rincian: 'Catat penawaran dari vendor ini.',
      nada: 'biasa',
      aksi: { label: 'Tambah paket', tab: 'paket' },
    });
  });

  it('aturan 7: paket tercatat', () => {
    expect(langkahBerikutnya(input({ jumlahPaket: 3 }), HARI_INI)).toEqual({
      pesan: '3 paket tercatat',
      rincian: 'Bandingkan di Komparasi, lalu pilih satu.',
      nada: 'biasa',
      aksi: { label: 'Bandingkan paket', tab: 'paket' },
    });
  });
});
