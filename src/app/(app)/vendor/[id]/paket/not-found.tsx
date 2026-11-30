import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';

export default function PaketTidakDitemukan() {
  return (
    <>
      <KepalaHalaman judul="Paket tidak ditemukan" />
      <Kosong pesan="Paket atau vendor ini tidak ada atau sudah dihapus." aksi={{ label: 'Kembali ke daftar vendor', href: '/vendor' }} />
    </>
  );
}
