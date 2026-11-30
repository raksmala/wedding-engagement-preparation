import { notFound } from 'next/navigation';
import { KepalaHalaman } from '@/components/KepalaHalaman';
import { createClient } from '@/lib/supabase/server';
import { FormAcara } from './FormAcara';
import { TombolHapus } from './TombolHapus';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function UbahAcaraPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (id === 'baru') {
    return (
      <>
        <KepalaHalaman judul="Tambah acara" kembali={{ href: '/acara', label: 'Kembali ke daftar acara' }} />
        <FormAcara />
      </>
    );
  }

  if (!UUID.test(id)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('acara')
    .select('id, nama, jenis, tanggal, perkiraan, lokasi, catatan')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error('Gagal memuat acara');
  if (!data) notFound();

  return (
    <>
      <KepalaHalaman judul={data.nama} kembali={{ href: '/acara', label: 'Kembali ke daftar acara' }} />
      <FormAcara acara={data} />
      <TombolHapus id={data.id} nama={data.nama} />
    </>
  );
}
