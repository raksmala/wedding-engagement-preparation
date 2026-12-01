'use client';

import { useCallback, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Kosong } from '@/components/Kosong';
import { LembarBawah } from '@/components/LembarBawah';
import { LABEL_TIPE_KOMPONEN, type TipeKomponen } from '@/lib/komponen';
import { hapusKomponen, urutkanKomponen } from './actions';
import { FormKomponen } from './FormKomponen';

export type KomponenBaris = {
  id: string;
  nama: string;
  tipe: TipeKomponen;
  satuan: string | null;
  jumlahNilai: number;
};

export function BarisKomponen({ kategoriId, daftar }: { kategoriId: string; daftar: KomponenBaris[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const tombolBatal = useRef<HTMLButtonElement>(null);
  const [target, setTarget] = useState<KomponenBaris>();
  const [galat, setGalat] = useState<string>();
  const [memproses, mulai] = useTransition();
  // Sheet form: 'baru' untuk tambah, id komponen untuk ubah, undefined kalau tertutup.
  const [form, setForm] = useState<'baru' | string>();
  const tutupForm = useCallback(() => setForm(undefined), []);
  const diubah = form && form !== 'baru' ? daftar.find((k) => k.id === form) : undefined;

  function geser(indeks: number, arah: -1 | 1) {
    const urutan = daftar.map((k) => k.id);
    [urutan[indeks], urutan[indeks + arah]] = [urutan[indeks + arah], urutan[indeks]];
    setGalat(undefined);
    mulai(async () => {
      const hasil = await urutkanKomponen(kategoriId, urutan);
      if (hasil.error) setGalat(hasil.error);
      else router.refresh();
    });
  }

  function hapus() {
    if (!target) return;
    const id = target.id;
    mulai(async () => {
      const hasil = await hapusKomponen(id);
      if (hasil.error) setGalat(hasil.error);
      else router.refresh();
      dialog.current?.close();
    });
  }

  return (
    <>
      {galat && (
        <p role="alert" className="pesan-galat">
          {galat}
        </p>
      )}
      {daftar.length === 0 ? (
        <Kosong pesan="Kategori ini belum punya komponen. Tambahkan yang pertama lewat tombol di bawah." />
      ) : (
        <div className="kartu">
          <ol className="daftar-baris">
            {daftar.map((k, i) => (
              <li key={k.id} className="baris-pengaturan">
                <h3>{k.nama}</h3>
                <p className="label-kecil">
                  {LABEL_TIPE_KOMPONEN[k.tipe]}
                  {k.satuan ? `, satuan ${k.satuan}` : ''}
                </p>
                <div className="baris-tombol">
                  <button
                    type="button"
                    className="tombol-sekunder"
                    aria-label={`Naik ${k.nama}`}
                    disabled={memproses || i === 0}
                    onClick={() => geser(i, -1)}
                  >
                    Naik
                  </button>
                  <button
                    type="button"
                    className="tombol-sekunder"
                    aria-label={`Turun ${k.nama}`}
                    disabled={memproses || i === daftar.length - 1}
                    onClick={() => geser(i, 1)}
                  >
                    Turun
                  </button>
                  <button
                    type="button"
                    className="tombol-sekunder"
                    aria-haspopup="dialog"
                    aria-label={`Ubah ${k.nama}`}
                    onClick={() => setForm(k.id)}
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    className="tombol-bahaya"
                    aria-label={`Hapus ${k.nama}`}
                    onClick={() => {
                      setTarget(k);
                      setGalat(undefined);
                      dialog.current?.showModal();
                      tombolBatal.current?.focus();
                    }}
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p className="aksi-bagian">
        <button type="button" className="tombol-sekunder" aria-haspopup="dialog" onClick={() => setForm('baru')}>
          Tambah komponen
        </button>
      </p>
      <LembarBawah
        judul={diubah ? `Ubah ${diubah.nama}` : 'Tambah komponen'}
        terbuka={form === 'baru' || !!diubah}
        onTutup={tutupForm}
      >
        {(form === 'baru' || diubah) && (
          <FormKomponen
            key={diubah?.id ?? 'baru'}
            kategoriId={kategoriId}
            selesai={tutupForm}
            awal={
              diubah
                ? {
                    id: diubah.id,
                    kategori_vendor_id: kategoriId,
                    nama: diubah.nama,
                    tipe: diubah.tipe,
                    satuan: diubah.satuan ?? '',
                  }
                : undefined
            }
          />
        )}
      </LembarBawah>
      <dialog ref={dialog} className="dialog" aria-labelledby="judul-hapus-komponen">
        <h2 id="judul-hapus-komponen">Hapus {target?.nama}?</h2>
        <p>
          {target && target.jumlahNilai > 0
            ? `Nilainya di ${target.jumlahNilai} paket ikut terhapus.`
            : 'Komponen yang dihapus tidak bisa dikembalikan.'}
        </p>
        <div className="baris-tombol">
          <button type="button" className="tombol-bahaya" onClick={hapus} disabled={memproses}>
            Hapus
          </button>
          <button type="button" className="tombol-sekunder" ref={tombolBatal} onClick={() => dialog.current?.close()}>
            Batal
          </button>
        </div>
      </dialog>
    </>
  );
}
