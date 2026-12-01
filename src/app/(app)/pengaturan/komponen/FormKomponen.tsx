'use client';

import { useActionState, useEffect, useRef } from 'react';
import { LABEL_TIPE_KOMPONEN } from '@/lib/komponen';
import { simpanKomponen, type HasilSimpanKomponen, type NilaiKomponen } from './actions';

export function FormKomponen({
  kategoriId,
  awal,
  selesai,
}: {
  kategoriId: string;
  awal?: NilaiKomponen;
  selesai: () => void;
}) {
  const [hasil, aksi, memproses] = useActionState(
    (_sebelumnya: HasilSimpanKomponen, formData: FormData) => simpanKomponen(formData),
    {},
  );
  const nilai = hasil.nilai ?? awal;

  const fokusAwal = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasil.ok) selesai();
  }, [hasil, selesai]);

  // Sheet baru dibuka setelah isinya dipasang, jadi fokus ke isian dipindah sesudahnya.
  useEffect(() => {
    const t = setTimeout(() => fokusAwal.current?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <form action={aksi} className="form" aria-label="Form komponen">
      <input type="hidden" name="kategori_vendor_id" value={kategoriId} />
      {nilai?.id && <input type="hidden" name="id" value={nilai.id} />}
      {hasil.error && (
        <p role="alert" className="pesan-galat">
          {hasil.error}
        </p>
      )}
      <label>
        Nama komponen
        <input ref={fokusAwal} name="nama" required defaultValue={nilai?.nama ?? ''} placeholder="Durasi" />
      </label>
      <label>
        Tipe
        <select name="tipe" defaultValue={nilai?.tipe ?? 'teks'}>
          {Object.entries(LABEL_TIPE_KOMPONEN).map(([nilaiTipe, label]) => (
            <option key={nilaiTipe} value={nilaiTipe}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Satuan
        <input name="satuan" defaultValue={nilai?.satuan ?? ''} placeholder="jam" />
      </label>
      <div className="baris-tombol">
        <button type="submit" className="tombol-utama" disabled={memproses}>
          {memproses ? 'Menyimpan...' : 'Simpan komponen'}
        </button>
        <button type="button" className="tombol-sekunder" onClick={selesai}>
          Batal
        </button>
      </div>
    </form>
  );
}
