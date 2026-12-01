import Link from 'next/link';
import { ChipFilter } from '@/components/ChipFilter';
import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';
import { embedSatu } from '@/lib/embed';
import { bacaPilihan, hrefFilter } from '@/lib/filterUrl';
import { jejakAudit } from '@/lib/jejak';
import { createClient } from '@/lib/supabase/server';
import { hariIniJakarta } from '@/lib/tanggal';
import { tugasTerlambat } from '@/lib/tugas';
import { adalahUuid } from '@/lib/validasi';
import { DaftarTugas, type BarisTugas } from './DaftarTugas';
import { TombolTambahTugas } from './TombolTambahTugas';

const CHIP_STATUS = { belum: 'Belum', selesai: 'Selesai', semua: 'Semua' } as const;
type FilterStatus = keyof typeof CHIP_STATUS;

function satu(nilai: string | string[] | undefined): string | undefined {
  return Array.isArray(nilai) ? nilai[0] : nilai;
}

export default async function TugasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const picParam = satu(sp.pic);
  const statusParam = satu(sp.status);
  const acaraParam = satu(sp.acara);
  const vendorParam = satu(sp.vendor);
  const picId = picParam && adalahUuid(picParam) ? picParam : '';
  const acaraId = acaraParam && adalahUuid(acaraParam) ? acaraParam : '';
  const vendorId = vendorParam && adalahUuid(vendorParam) ? vendorParam : '';
  const status = bacaPilihan(statusParam, Object.keys(CHIP_STATUS) as FilterStatus[], 'belum');
  const adaFilter = !!(picId || acaraId || vendorId) || status !== 'belum';

  const supabase = await createClient();

  let kueri = supabase
    .from('tugas')
    .select(
      'id, judul, catatan, pic_id, jatuh_tempo, status, selesai_pada, diubah_pada, diubah_oleh, vendor(id, nama), acara(id, nama), log_kontak(tanggal)',
    );
  if (picId) kueri = kueri.eq('pic_id', picId);
  if (acaraId) kueri = kueri.eq('acara_id', acaraId);
  if (vendorId) kueri = kueri.eq('vendor_id', vendorId);
  if (status !== 'semua') kueri = kueri.eq('status', status);
  // Belum selesai: Jatuh Tempo terdekat dulu, tanpa Jatuh Tempo di akhir. Selesai: yang terbaru dulu.
  kueri =
    status === 'selesai'
      ? kueri.order('selesai_pada', { ascending: false })
      : kueri.order('status').order('jatuh_tempo', { nullsFirst: false }).order('dibuat_pada');

  const [tugas, editor, vendor, acara, saatIni] = await Promise.all([
    kueri,
    supabase.from('editor').select('id, nama').order('nama'),
    supabase.from('vendor').select('id, nama').order('nama'),
    supabase.from('acara').select('id, nama').order('tanggal', { nullsFirst: false }).order('nama'),
    supabase.rpc('editor_saat_ini'),
  ]);
  if (tugas.error || editor.error || vendor.error || acara.error || saatIni.error) {
    throw new Error('Gagal memuat tugas');
  }

  const hariIni = hariIniJakarta();
  const nama = new Map(editor.data.map((e) => [e.id, e.nama]));
  const baris: BarisTugas[] = tugas.data.map((t) => ({
    id: t.id,
    judul: t.judul,
    catatan: t.catatan,
    pic_id: t.pic_id,
    pic_nama: nama.get(t.pic_id) ?? 'Editor tidak dikenal',
    jatuh_tempo: t.jatuh_tempo,
    status: t.status,
    terlambat: tugasTerlambat(t, hariIni),
    vendor: embedSatu(t.vendor),
    acara: embedSatu(t.acara),
    dari_log: embedSatu(t.log_kontak)?.tanggal ?? null,
    diubah: jejakAudit(t.diubah_oleh, t.diubah_pada, nama),
  }));

  const sekarang: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) {
    const pertama = satu(v);
    if (pertama !== undefined) sekarang[k] = pertama;
  }
  const href = (kunci: string, nilai: string | null) => hrefFilter('/tugas', sekarang, kunci, nilai);

  return (
    <>
      <KepalaHalaman
        judul="Tugas"
        aksiKustom={
          <TombolTambahTugas editor={editor.data} vendor={vendor.data} acara={acara.data} picAwal={saatIni.data ?? ''} />
        }
      />

      <ChipFilter
        label="Filter status"
        item={(Object.keys(CHIP_STATUS) as FilterStatus[]).map((s) => ({
          // Belum adalah bawaan, jadi chipnya hanya menghapus key status.
          href: href('status', s === 'belum' ? null : s),
          label: CHIP_STATUS[s],
          aktif: status === s,
        }))}
      />
      <ChipFilter
        label="Filter PIC"
        item={[
          { href: href('pic', null), label: 'Semua PIC', aktif: !picId },
          ...editor.data.map((e) => ({ href: href('pic', e.id), label: e.nama, aktif: picId === e.id })),
        ]}
      />
      <ChipFilter
        label="Filter acara"
        item={[
          { href: href('acara', null), label: 'Semua acara', aktif: !acaraId },
          ...acara.data.map((a) => ({ href: href('acara', a.id), label: a.nama, aktif: acaraId === a.id })),
        ]}
      />

      {vendorId && (
        <p className="filter-vendor-aktif">
          <span>Menyaring vendor {vendor.data.find((v) => v.id === vendorId)?.nama ?? 'tidak dikenal'}</span>
          <Link href={href('vendor', null)} className="tautan-aksi">
            Hapus filter vendor
          </Link>
        </p>
      )}

      <DaftarTugas
        baris={baris}
        editor={editor.data}
        vendor={vendor.data}
        acara={acara.data}
        picAwal={saatIni.data ?? ''}
        kosong={
          adaFilter ? (
            <Kosong
              pesan="Tidak ada tugas yang cocok dengan filter ini."
              aksi={{ label: 'Hapus filter', href: '/tugas' }}
            />
          ) : (
            <Kosong pesan="Belum ada tugas yang perlu dikerjakan." />
          )
        }
      />
    </>
  );
}
