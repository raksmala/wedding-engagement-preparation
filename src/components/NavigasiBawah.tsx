'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DotsThreeCircle, House, ListChecks, Storefront, Wallet } from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';

type Item = { href: string; label: string; ikon: Icon; awalan: string[] };

const ITEM: Item[] = [
  { href: '/', label: 'Beranda', ikon: House, awalan: [] },
  { href: '/vendor', label: 'Vendor', ikon: Storefront, awalan: ['/vendor', '/komparasi'] },
  { href: '/tugas', label: 'Tugas', ikon: ListChecks, awalan: ['/tugas'] },
  { href: '/uang', label: 'Uang', ikon: Wallet, awalan: ['/uang', '/kontribusi'] },
  { href: '/lainnya', label: 'Lainnya', ikon: DotsThreeCircle, awalan: ['/lainnya', '/acara', '/share', '/pengaturan'] },
];

function aktif(pathname: string, item: Item): boolean {
  if (item.href === '/') return pathname === '/';
  return item.awalan.some((a) => pathname === a || pathname.startsWith(`${a}/`));
}

export function NavigasiBawah() {
  const pathname = usePathname();

  return (
    <nav className="navigasi-bawah" aria-label="Navigasi utama">
      <ul>
        {ITEM.map((t) => {
          const menyala = aktif(pathname, t);
          const Ikon = t.ikon;
          return (
            <li key={t.href}>
              <Link href={t.href} className="tautan-navigasi" aria-current={menyala ? 'page' : undefined}>
                <Ikon size={24} weight={menyala ? 'fill' : 'regular'} aria-hidden="true" />
                <span>{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
