import { KepalaHalaman } from '@/components/KepalaHalaman';
import { Kosong } from '@/components/Kosong';

export default function VendorTidakDitemukan() {
  return (
    <>
      <KepalaHalaman judul="Vendor tidak ditemukan" />
      <Kosong pesan="Vendor ini tidak ada atau sudah dihapus." aksi={{ label: 'Kembali ke daftar vendor', href: '/vendor' }} />
    </>
  );
}
