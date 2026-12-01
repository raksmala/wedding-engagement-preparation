import Link from 'next/link';

export type ItemNav = { href: string; label: string; aktif: boolean };

export function Tab({ label, item }: { label: string; item: ItemNav[] }) {
  return (
    <nav aria-label={label} className="tab">
      {item.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.aktif ? 'page' : undefined}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
