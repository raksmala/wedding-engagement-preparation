import { KepalaHalaman } from '@/components/KepalaHalaman';
import { TombolGoogle } from './TombolGoogle';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="halaman-mandiri">
      <KepalaHalaman judul="Rendy & Dinar" />
      <section className="kartu" aria-label="Masuk">
        <p>Masuk dengan akun Google yang terdaftar.</p>
        {error === 'bukan-editor' && (
          <p role="alert" className="pesan-galat">
            Akun ini tidak terdaftar sebagai Editor.
          </p>
        )}
        {error === 'gagal-masuk' && (
          <p role="alert" className="pesan-galat">
            Gagal masuk. Coba lagi.
          </p>
        )}
        <TombolGoogle />
      </section>
    </main>
  );
}
