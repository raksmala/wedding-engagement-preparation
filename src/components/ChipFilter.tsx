import Link from 'next/link';
import type { ItemNav } from './Tab';

export function ChipFilter({ label, item }: { label: string; item: ItemNav[] }) {
  return (
    <nav aria-label={label} className="chip-filter">
      {item.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.aktif ? 'true' : undefined}
          className={i.aktif ? 'chip chip-primer' : 'chip chip-netral'}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
