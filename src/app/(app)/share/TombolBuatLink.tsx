'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Plus } from '@phosphor-icons/react';
import { LembarBawah } from '@/components/LembarBawah';
import { FormShareLink } from './FormShareLink';

export function TombolBuatLink() {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = useCallback(() => setTerbuka(false), []);
  const berhasilRef = useRef(false);
  const selesai = useCallback(() => {
    berhasilRef.current = true;
    setTerbuka(false);
  }, []);

  // Setelah link dibuat, fokus pindah ke judul daftar. Effect ini jalan sesudah effect LembarBawah
  // menutup dialog, jadi fokus tidak ditimpa pengembalian fokus ke tombol pembuka.
  useEffect(() => {
    if (!terbuka && berhasilRef.current) {
      berhasilRef.current = false;
      document.getElementById('judul-daftar-share')?.focus({ preventScroll: true });
    }
  }, [terbuka]);

  return (
    <>
      <button type="button" className="kepala-halaman-aksi" aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        <Plus size={20} aria-hidden="true" />
        <span className="sr-saja kepala-halaman-aksi-teks">Buat link</span>
      </button>
      <LembarBawah judul="Buat link" terbuka={terbuka} onTutup={tutup}>
        {terbuka && <FormShareLink selesai={selesai} />}
      </LembarBawah>
    </>
  );
}
