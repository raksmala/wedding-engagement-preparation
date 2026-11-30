import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';
import { Rupiah } from '@/components/Rupiah';
import { createClient } from '@/lib/supabase/server';
import { hariIniJakarta } from '@/lib/tanggal';
import { ringkasUang } from '@/lib/uang';
import { LABEL_JENIS } from '../vendor/[id]/kontrak/FormPembayaran';
import { BarisPembayaranUang, type BarisUang } from './BarisPembayaranUang';
import { TabUang } from './TabUang';

// Join many-to-one datang sebagai objek, tetapi tipe yang dihasilkan menyebutnya larik.
function satu<T>(nilai: T | T[] | null | undefined): T | null {
  return (Array.isArray(nilai) ? nilai[0] : nilai) ?? null;
}

// Search param tidak dibaca: /uang?tab=1 dan sejenisnya tampil sama seperti /uang.
export default async function UangPage() {
  const supabase = await createClient();
  const [kontrak, bayar, pihak] = await Promise.all([
    supabase.from('ringkasan_kontrak').select('total, terbayar, sisa'),
    supabase
      .from('pembayaran')
      .select(
        'id, jenis, nominal, status, jatuh_tempo, tanggal_bayar, kontrak(vendor_id, vendor(nama)), pihak(nama)',
      ),
    // Tandai dibayar hanya menerima Pihak yang tidak diarsipkan.
    supabase.from('pihak').select('id, nama').eq('arsip', false).order('urutan').order('nama'),
  ]);
  if (kontrak.error || bayar.error || pihak.error) throw new Error('Gagal memuat uang');

  const hariIni = hariIniJakarta();
  const ringkas = ringkasUang(
    kontrak.data.map((k) => ({
      total: k.total === null ? null : Number(k.total),
      terbayar: k.terbayar === null ? null : Number(k.terbayar),
      sisa: k.sisa === null ? null : Number(k.sisa),
    })),
  );

  const semua: BarisUang[] = [];
  for (const b of bayar.data) {
    const kontrakBaris = satu(b.kontrak);
    if (!kontrakBaris) continue;
    const jatuhTempo = b.jatuh_tempo;
    semua.push({
      id: b.id,
      vendorId: kontrakBaris.vendor_id,
      vendorNama: satu(kontrakBaris.vendor)?.nama ?? 'Vendor',
      jenis: LABEL_JENIS[b.jenis as keyof typeof LABEL_JENIS],
      nominal: Number(b.nominal),
      status: b.status,
      jatuhTempo,
      tanggalBayar: b.tanggal_bayar,
      pihakNama: satu(b.pihak)?.nama ?? null,
      terlambat: b.status === 'terjadwal' && !!jatuhTempo && jatuhTempo < hariIni,
    });
  }

  // Jatuh Tempo terdekat dulu, jadi yang Terlambat otomatis di atas. Tanpa Jatuh Tempo di akhir.
  const terjadwal = semua
    .filter((b) => b.status === 'terjadwal')
    .sort((a, b) => {
      if (a.jatuhTempo === b.jatuhTempo) return a.vendorNama.localeCompare(b.vendorNama);
      if (!a.jatuhTempo) return 1;
      if (!b.jatuhTempo) return -1;
      return a.jatuhTempo.localeCompare(b.jatuhTempo);
    });
  const dibayar = semua
    .filter((b) => b.status === 'dibayar')
    .sort((a, b) => (b.tanggalBayar ?? '').localeCompare(a.tanggalBayar ?? '') || a.vendorNama.localeCompare(b.vendorNama));

  const bagian = [
    { kunci: 'terjadwal', judul: 'Terjadwal', kosong: 'Tidak ada pembayaran terjadwal.', isi: terjadwal },
    { kunci: 'dibayar', judul: 'Dibayar', kosong: 'Belum ada pembayaran yang dibayar.', isi: dibayar },
  ];

  return (
    <>
      <KepalaHalaman judul="Uang" />
      <TabUang aktif="pembayaran" />
      {semua.length === 0 ? (
        <Kosong
          pesan="Belum ada pembayaran. Pembayaran dicatat dari kontrak vendor yang sudah Booked."
          aksi={{ label: 'Lihat vendor', href: '/vendor?status=booked' }}
        />
      ) : (
        <>
          <section className="kartu ringkasan-uang" aria-label="Ringkasan uang">
            <dl>
              <div>
                <dt className="label-kecil">Total kontrak</dt>
                <dd data-testid="uang-total">
                  <Rupiah nilai={ringkas.total} />
                </dd>
              </div>
              <div>
                <dt className="label-kecil">Sudah dibayar</dt>
                <dd data-testid="uang-terbayar">
                  <Rupiah nilai={ringkas.terbayar} />
                </dd>
              </div>
              <div>
                <dt className="label-kecil">Sisa tagihan</dt>
                <dd className="nominal-besar" data-testid="uang-sisa">
                  <Rupiah nilai={ringkas.sisa} />
                </dd>
              </div>
            </dl>
          </section>
          {bagian.map(({ kunci, judul, kosong, isi }) => {
            const idJudul = `bagian-${kunci}`;
            return (
              <section key={kunci} aria-labelledby={idJudul} className="bagian">
                <h2 id={idJudul} tabIndex={-1}>{`${judul} (${isi.length})`}</h2>
                {isi.length === 0 ? (
                  <p className="teks-lembut">{kosong}</p>
                ) : (
                  <ul className="daftar-kartu">
                    {isi.map((b) => (
                      <BarisPembayaranUang
                        key={b.id}
                        baris={b}
                        pihak={pihak.data}
                        hariIni={hariIni}
                        idJudulBagian={idJudul}
                      />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
