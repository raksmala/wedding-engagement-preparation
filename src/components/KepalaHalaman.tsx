import Link from 'next/link';
import { CaretLeft, Plus } from '@phosphor-icons/react/dist/ssr';

type Tautan = { href: string; label: string };

export function KepalaHalaman({
  judul,
  kembali,
  aksi,
  aksiKustom,
}: {
  judul: string;
  kembali?: Tautan;
  aksi?: Tautan;
  // Aksi yang bukan link (misalnya membuka sheet). Dipakai hanya kalau `aksi` tidak diberikan.
  aksiKustom?: React.ReactNode;
}) {
  return (
    <header className="kepala-halaman">
      {kembali ? (
        <Link href={kembali.href} className="kepala-halaman-kembali" aria-label={kembali.label}>
          <CaretLeft size={24} aria-hidden="true" />
        </Link>
      ) : null}
      <h1>{judul}</h1>
      {aksi ? (
        <Link href={aksi.href} className="kepala-halaman-aksi">
          <Plus size={20} aria-hidden="true" />
          <span className="sr-saja kepala-halaman-aksi-teks">{aksi.label}</span>
        </Link>
      ) : (
        (aksiKustom ?? null)
      )}
    </header>
  );
}
