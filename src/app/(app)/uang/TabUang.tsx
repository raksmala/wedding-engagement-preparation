import { Tab } from '@/components/Tab';

export function TabUang({ aktif }: { aktif: 'pembayaran' | 'kontribusi' }) {
  return (
    <Tab
      label="Bagian uang"
      item={[
        { href: '/uang', label: 'Pembayaran', aktif: aktif === 'pembayaran' },
        { href: '/kontribusi', label: 'Kontribusi', aktif: aktif === 'kontribusi' },
      ]}
    />
  );
}
