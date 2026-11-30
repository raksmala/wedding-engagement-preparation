import Link from 'next/link';
import { CalendarBlank, GearSix, HandCoins, ShareNetwork } from '@phosphor-icons/react/dist/ssr';
import { KepalaHalaman } from '@/components/KepalaHalaman';

// Kontribusi menumpang di sini sampai halaman Uang ada (Task 10).
const BARIS = [
  { href: '/acara', label: 'Acara', ikon: CalendarBlank, keterangan: 'Tanggal, lokasi, dan catatan tiap acara' },
  { href: '/kontribusi', label: 'Kontribusi', ikon: HandCoins, keterangan: 'Uang yang dijanjikan dan sudah diterima per Pihak' },
  { href: '/share', label: 'Share Link', ikon: ShareNetwork, keterangan: 'Bagikan ringkasan ke Pembaca lewat link' },
  { href: '/pengaturan', label: 'Pengaturan', ikon: GearSix, keterangan: 'Kategori Vendor, Pihak, dan Komponen pembanding' },
];

export default function LainnyaPage() {
  return (
    <>
      <KepalaHalaman judul="Lainnya" />
      <div className="kartu">
        <ul className="daftar-baris">
          {BARIS.map(({ href, label, ikon: Ikon, keterangan }) => (
            <li key={href}>
              <Link href={href} className="baris-lainnya">
                <Ikon size={24} aria-hidden="true" />
                <span className="baris-lainnya-teks">
                  <strong>{label}</strong>
                  <span className="label-kecil">{keterangan}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
