import Link from 'next/link';
import type { Langkah } from '@/lib/langkahVendor';

function tujuan(vendorId: string, aksi: NonNullable<Langkah['aksi']>): string {
  if (aksi.tab === 'paket' && aksi.label === 'Tambah paket') {
    return `/vendor/${vendorId}/paket/baru`;
  }
  return `/vendor/${vendorId}?tab=${aksi.tab}#isi-tab`;
}

export function LangkahBerikutnya({ vendorId, langkah }: { vendorId: string; langkah: Langkah }) {
  return (
    <section
      className={`kartu langkah-berikutnya${langkah.nada === 'perhatian' ? ' langkah-perhatian' : ''}`}
      aria-labelledby="judul-langkah"
    >
      <p id="judul-langkah" className="label-kecil">
        Langkah berikutnya
      </p>
      {langkah.nada === 'perhatian' ? <span className="chip chip-primer">Terlambat</span> : null}
      {langkah.nada === 'selesai' ? <span className="chip chip-aksen">Lunas</span> : null}
      <p className="nominal-besar">{langkah.pesan}</p>
      {langkah.rincian ? <p className="label-kecil">{langkah.rincian}</p> : null}
      {langkah.aksi ? (
        <Link href={tujuan(vendorId, langkah.aksi)} className="tombol-utama">
          {langkah.aksi.label}
        </Link>
      ) : null}
    </section>
  );
}
