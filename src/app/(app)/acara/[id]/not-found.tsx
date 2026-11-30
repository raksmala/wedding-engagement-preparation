import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';

export default function AcaraTidakDitemukan() {
  return (
    <>
      <KepalaHalaman judul="Acara tidak ditemukan" />
      <Kosong pesan="Acara ini tidak ada atau sudah dihapus." aksi={{ label: 'Kembali ke daftar acara', href: '/acara' }} />
    </>
  );
}
