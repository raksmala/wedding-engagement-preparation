import Link from 'next/link';
import { Rupiah } from '@/components/Rupiah';

// Halaman Uang baru ada di Task 10. Sampai itu, Sisa tagihan membuka daftar Vendor (tempat Kontrak dan tagihannya).
const TUJUAN_SISA_TAGIHAN = '/vendor';

export function RingkasanBeranda({ sisaTagihan, tugasBelum }: { sisaTagihan: number; tugasBelum: number }) {
  return (
    <div className="ringkasan-beranda">
      <Link href={TUJUAN_SISA_TAGIHAN} className="kotak-ringkasan">
        <span className="label-kecil">Sisa tagihan</span>
        <span className="nominal-besar">
          <Rupiah nilai={sisaTagihan} />
        </span>
      </Link>
      <Link href="/tugas" className="kotak-ringkasan">
        <span className="label-kecil">Tugas belum selesai</span>
        <span className="nominal-besar">{tugasBelum}</span>
      </Link>
    </div>
  );
}
