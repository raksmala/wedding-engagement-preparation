'use client';

import { useState, useTransition } from 'react';
import { LembarBawah } from '@/components/LembarBawah';
import { LABEL_STATUS_VENDOR, type StatusVendor } from '@/components/StatusLabel';
import { ubahStatusVendor } from '../actions';

export function UbahStatus({ id, status }: { id: string; status: StatusVendor }) {
  const [terbuka, setTerbuka] = useState(false);

  return (
    <>
      <button type="button" className="tombol-sekunder" aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        Ubah status
      </button>
      <LembarBawah judul="Ubah status" terbuka={terbuka} onTutup={() => setTerbuka(false)}>
        {terbuka && <FormStatus id={id} status={status} tutup={() => setTerbuka(false)} />}
      </LembarBawah>
    </>
  );
}

function FormStatus({ id, status, tutup }: { id: string; status: StatusVendor; tutup: () => void }) {
  const [pilihan, setPilihan] = useState<StatusVendor>(status);
  const [galat, setGalat] = useState<string>();
  const [memproses, mulai] = useTransition();

  function simpan(e: React.FormEvent) {
    e.preventDefault();
    setGalat(undefined);
    mulai(async () => {
      const hasil = await ubahStatusVendor(id, pilihan);
      if (hasil.error) setGalat(hasil.error);
      else tutup();
    });
  }

  return (
    <form onSubmit={simpan} className="form" aria-label="Form ubah status">
      {galat && (
        <p role="alert" className="pesan-galat">
          {galat}
        </p>
      )}
      <label>
        Status
        <select value={pilihan} onChange={(e) => setPilihan(e.target.value as StatusVendor)}>
          {(Object.keys(LABEL_STATUS_VENDOR) as StatusVendor[]).map((s) => (
            <option key={s} value={s}>
              {LABEL_STATUS_VENDOR[s]}
            </option>
          ))}
        </select>
      </label>
      <div className="baris-tombol">
        <button type="submit" className="tombol-utama" disabled={memproses || pilihan === status}>
          {memproses ? 'Menyimpan...' : 'Simpan status'}
        </button>
        <button type="button" className="tombol-sekunder" onClick={tutup}>
          Batal
        </button>
      </div>
    </form>
  );
}
