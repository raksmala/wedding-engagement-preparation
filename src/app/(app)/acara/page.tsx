import Link from 'next/link';
import { Kosong } from '@/components/Kosong';
import { KepalaHalaman } from '@/components/KepalaHalaman';
import { createClient } from '@/lib/supabase/server';
import { formatTanggal } from '@/lib/tanggal';

export default async function AcaraPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('acara')
    .select('id, nama, tanggal, perkiraan, lokasi')
    .order('tanggal', { ascending: true, nullsFirst: false })
    .order('jenis')
    .order('nama');
  if (error) throw new Error('Gagal memuat acara');

  return (
    <>
      <KepalaHalaman
        judul="Acara"
        kembali={{ href: '/lainnya', label: 'Kembali ke Lainnya' }}
        aksi={{ href: '/acara/baru', label: 'Tambah acara' }}
      />
      {data.length === 0 ? (
        <Kosong pesan="Belum ada acara." aksi={{ label: 'Tambah acara', href: '/acara/baru' }} />
      ) : (
        <ul className="daftar-kartu">
          {data.map((a) => (
            <li key={a.id} className="kartu kartu-ketuk kartu-acara">
              {a.tanggal ? (
                <p className="nominal-besar">{formatTanggal(a.tanggal)}</p>
              ) : (
                <p>
                  <span className="chip chip-lembut">
                    {a.perkiraan ? `Perkiraan: ${a.perkiraan}` : 'Tanggal belum pasti'}
                  </span>
                </p>
              )}
              <h2>
                <Link href={`/acara/${a.id}`}>{a.nama}</Link>
              </h2>
              {a.lokasi && <p className="label-kecil">{a.lokasi}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
