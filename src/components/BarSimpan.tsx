import Link from 'next/link';

export function BarSimpan({
  memproses,
  labelSimpan,
  batal,
}: {
  memproses: boolean;
  labelSimpan: string;
  batal: string;
}) {
  return (
    <div className="bar-simpan">
      <button type="submit" className="tombol-utama" disabled={memproses}>
        {memproses ? 'Menyimpan...' : labelSimpan}
      </button>
      <Link href={batal} className="tombol-sekunder">
        Batal
      </Link>
    </div>
  );
}
