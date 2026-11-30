import { Tab } from '@/components/Tab';

export function TabVendor({ aktif }: { aktif: 'daftar' | 'komparasi' }) {
  return (
    <Tab
      label="Bagian vendor"
      item={[
        { href: '/vendor', label: 'Daftar', aktif: aktif === 'daftar' },
        { href: '/komparasi', label: 'Komparasi', aktif: aktif === 'komparasi' },
      ]}
    />
  );
}
