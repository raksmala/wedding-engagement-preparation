import { KepalaHalaman } from '@/components/KepalaHalaman';
import { createClient } from '@/lib/supabase/server';
import { FormVendor } from '../FormVendor';

export default async function VendorBaruPage() {
  const supabase = await createClient();
  const [kategori, acara] = await Promise.all([
    supabase.from('kategori_vendor').select('id, nama').eq('arsip', false).order('urutan'),
    supabase.from('acara').select('id, nama').order('tanggal', { nullsFirst: false }).order('nama'),
  ]);
  if (kategori.error || acara.error) throw new Error('Gagal memuat pilihan');

  return (
    <>
      <KepalaHalaman judul="Tambah vendor" kembali={{ href: '/vendor', label: 'Kembali ke daftar vendor' }} />
      <FormVendor kategori={kategori.data} acara={acara.data} />
    </>
  );
}
