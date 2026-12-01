'use client';

import { useCallback, useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { LembarBawah } from '@/components/LembarBawah';
import { FormTugas, type Pilihan } from './FormTugas';

export function TombolTambahTugas({
  editor,
  vendor,
  acara,
  picAwal,
}: {
  editor: Pilihan[];
  vendor: Pilihan[];
  acara: Pilihan[];
  picAwal: string;
}) {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = useCallback(() => setTerbuka(false), []);

  return (
    <>
      <button type="button" className="kepala-halaman-aksi" aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        <Plus size={20} aria-hidden="true" />
        <span className="sr-saja kepala-halaman-aksi-teks">Tambah tugas</span>
      </button>
      <LembarBawah judul="Tambah tugas" terbuka={terbuka} onTutup={tutup}>
        {terbuka && <FormTugas editor={editor} vendor={vendor} acara={acara} picAwal={picAwal} selesai={tutup} />}
      </LembarBawah>
    </>
  );
}
