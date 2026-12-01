import Link from 'next/link';
import { ChipFilter } from '@/components/ChipFilter';
import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';
import { LABEL_STATUS_VENDOR, StatusLabel, type StatusVendor } from '@/components/StatusLabel';
import { embedSatu } from '@/lib/embed';
import { bacaPilihan, hrefFilter } from '@/lib/filterUrl';
import { createClient } from '@/lib/supabase/server';
import { TabVendor } from './TabVendor';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function satu(nilai: string | string[] | undefined): string | undefined {
  return Array.isArray(nilai) ? nilai[0] : nilai;
}

export default async function VendorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const kategoriParam = satu(sp.kategori);
  const statusParam = satu(sp.status);
  const acaraParam = satu(sp.acara);

  const kategoriId = kategoriParam && UUID.test(kategoriParam) ? kategoriParam : '';
  const status = bacaPilihan(statusParam, Object.keys(LABEL_STATUS_VENDOR) as StatusVendor[], '');
  const acaraId = acaraParam && UUID.test(acaraParam) ? acaraParam : '';
  const adaFilter = !!(kategoriId || status || acaraId);

  const supabase = await createClient();

  let idDiAcara: string[] | null = null;
  if (acaraId) {
    const { data, error } = await supabase.from('vendor_acara').select('vendor_id').eq('acara_id', acaraId);
    if (error) throw new Error('Gagal memuat vendor');
    idDiAcara = data.map((r) => r.vendor_id);
  }

  let kueri = supabase
    .from('vendor')
    .select('id, nama, status, kategori_vendor(nama), vendor_acara(acara(nama))')
    .order('nama');
  if (kategoriId) kueri = kueri.eq('kategori_vendor_id', kategoriId);
  if (status) kueri = kueri.eq('status', status);
  if (idDiAcara) kueri = kueri.in('id', idDiAcara);

  const [vendor, kategori, acara] = await Promise.all([
    kueri,
    supabase.from('kategori_vendor').select('id, nama').order('urutan'),
    supabase.from('acara').select('id, nama').order('tanggal', { nullsFirst: false }).order('nama'),
  ]);
  if (vendor.error || kategori.error || acara.error) throw new Error('Gagal memuat vendor');

  const sekarang: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    const pertama = satu(v);
    if (pertama !== undefined) sekarang[k] = pertama;
  }
  const href = (kunci: string, nilai: string | null) => hrefFilter('/vendor', sekarang, kunci, nilai);

  return (
    <>
      <KepalaHalaman judul="Vendor" aksi={{ href: '/vendor/baru', label: 'Tambah vendor' }} />
      <TabVendor aktif="daftar" />

      <ChipFilter
        label="Filter status"
        item={[
          { href: href('status', null), label: 'Semua status', aktif: !status },
          ...(Object.keys(LABEL_STATUS_VENDOR) as StatusVendor[]).map((s) => ({
            href: href('status', s),
            label: LABEL_STATUS_VENDOR[s],
            aktif: status === s,
          })),
        ]}
      />
      <ChipFilter
        label="Filter acara"
        item={[
          { href: href('acara', null), label: 'Semua acara', aktif: !acaraId },
          ...acara.data.map((a) => ({ href: href('acara', a.id), label: a.nama, aktif: acaraId === a.id })),
        ]}
      />
      <ChipFilter
        label="Filter kategori"
        item={[
          { href: href('kategori', null), label: 'Semua kategori', aktif: !kategoriId },
          ...kategori.data.map((k) => ({ href: href('kategori', k.id), label: k.nama, aktif: kategoriId === k.id })),
        ]}
      />

      {vendor.data.length === 0 ? (
        adaFilter ? (
          <Kosong
            pesan="Tidak ada vendor yang cocok dengan filter ini."
            aksi={{ label: 'Lihat semua vendor', href: '/vendor' }}
          />
        ) : (
          <Kosong pesan="Belum ada vendor." aksi={{ label: 'Tambah vendor', href: '/vendor/baru' }} />
        )
      ) : (
        <ul className="daftar-kartu">
          {vendor.data.map((v) => {
            const namaAcara = v.vendor_acara.map((r) => embedSatu(r.acara)?.nama).filter(Boolean);
            return (
              <li key={v.id} className="kartu kartu-ketuk kartu-vendor">
                <div className="vendor-atas">
                  <p className="vendor-nama">
                    <Link href={`/vendor/${v.id}`}>{v.nama}</Link>
                  </p>
                  <StatusLabel status={v.status} />
                </div>
                <p className="label-kecil">
                  {[embedSatu(v.kategori_vendor)?.nama ?? '-', ...namaAcara].join(' · ')}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
