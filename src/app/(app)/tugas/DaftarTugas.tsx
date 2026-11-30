'use client';

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import { LembarBawah } from '@/components/LembarBawah';
import { formatTanggal } from '@/lib/tanggal';
import type { StatusTugas } from '@/lib/tugas';
import { bukaLagiTugas, hapusTugas, selesaikanTugas, type NilaiTugas } from './actions';
import { FormTugas, type Pilihan } from './FormTugas';

export type BarisTugas = {
  id: string;
  judul: string;
  catatan: string | null;
  pic_id: string;
  pic_nama: string;
  jatuh_tempo: string | null;
  status: StatusTugas;
  terlambat: boolean;
  vendor: Pilihan | null;
  acara: Pilihan | null;
  // Tanggal Log Kontak asal, kalau Tugas ini follow-up.
  dari_log: string | null;
  diubah: string;
};

function awalDari(b: BarisTugas): NilaiTugas {
  return {
    id: b.id,
    judul: b.judul,
    catatan: b.catatan ?? '',
    pic_id: b.pic_id,
    jatuh_tempo: b.jatuh_tempo ?? '',
    vendor_id: b.vendor?.id ?? '',
    acara_id: b.acara?.id ?? '',
  };
}

export function DaftarTugas({
  baris,
  editor,
  vendor,
  acara,
  picAwal,
  kosong,
}: {
  baris: BarisTugas[];
  editor: Pilihan[];
  vendor: Pilihan[];
  acara: Pilihan[];
  picAwal: string;
  kosong: React.ReactNode;
}) {
  const [ubahId, setUbahId] = useState<string | null>(null);
  const [hapus, setHapus] = useState<BarisTugas>();
  const [galat, setGalat] = useState<string>();
  const [galatHapus, setGalatHapus] = useState<string>();
  const [memproses, mulai] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const tombolBatal = useRef<HTMLButtonElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const fokusKeIsiNanti = useRef(false);
  const tutup = useCallback(() => {
    setGalatHapus(undefined);
    setUbahId(null);
  }, []);
  const pilihan = { editor, vendor, acara, picAwal };
  const diubah = baris.find((b) => b.id === ubahId);

  // Kartu yang selesai atau terhapus hilang dari daftar, jadi fokus dipindah ke area daftar
  // sesudah sheet tertutup supaya tidak jatuh ke body.
  useEffect(() => {
    if (ubahId === null && fokusKeIsiNanti.current) {
      fokusKeIsiNanti.current = false;
      isi.current?.focus({ preventScroll: true });
    }
  }, [ubahId]);

  function jalankan(aksi: () => Promise<{ error?: string }>) {
    setGalat(undefined);
    mulai(async () => {
      const hasil = await aksi();
      setGalat(hasil.error);
      if (!hasil.error) isi.current?.focus({ preventScroll: true });
    });
  }

  function konfirmasiHapus() {
    if (!hapus) return;
    const id = hapus.id;
    mulai(async () => {
      const hasil = await hapusTugas(id);
      setGalatHapus(hasil.error);
      dialog.current?.close();
      setHapus(undefined);
      if (!hasil.error) {
        fokusKeIsiNanti.current = true;
        setUbahId(null);
      }
    });
  }

  return (
    <div ref={isi} tabIndex={-1} className="isi-tugas">
      {galat && (
        <p role="alert" className="pesan-galat">
          {galat}
        </p>
      )}

      {baris.length === 0 ? (
        kosong
      ) : (
        <ul className="daftar-kartu" aria-label="Daftar tugas">
          {baris.map((b) => {
            const selesai = b.status === 'selesai';
            const label = [
              `PIC ${b.pic_nama}`,
              b.jatuh_tempo ? formatTanggal(b.jatuh_tempo) : 'Tanpa jatuh tempo',
              b.vendor?.nama,
              b.acara?.nama,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <li key={b.id} className={`kartu kartu-ketuk kartu-tugas${selesai ? ' tugas-selesai' : ''}`}>
                <button
                  type="button"
                  className="tugas-centang"
                  aria-label={selesai ? `Buka lagi: ${b.judul}` : `Tandai selesai: ${b.judul}`}
                  disabled={memproses}
                  onClick={() => jalankan(() => (selesai ? bukaLagiTugas(b.id) : selesaikanTugas(b.id)))}
                >
                  <CheckCircle size={28} weight={selesai ? 'fill' : 'regular'} aria-hidden="true" />
                </button>
                <div className="tugas-isi">
                  {!selesai && b.terlambat && <span className="chip chip-primer">Terlambat</span>}
                  <p className="tugas-judul">
                    <button
                      type="button"
                      className="tombol-judul"
                      aria-haspopup="dialog"
                      onClick={() => setUbahId(b.id)}
                    >
                      {b.judul}
                    </button>
                  </p>
                  <p className="label-kecil">{label}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <LembarBawah judul="Ubah tugas" terbuka={diubah !== undefined} onTutup={tutup}>
        {diubah && (
          <>
            <FormTugas
              key={diubah.id}
              {...pilihan}
              awal={awalDari(diubah)}
              vendorTerkunci={diubah.dari_log ? (diubah.vendor?.nama ?? 'Vendor tidak dikenal') : undefined}
              selesai={tutup}
            />
            {diubah.dari_log && <p className="teks-lembut">Follow-up dari log kontak {formatTanggal(diubah.dari_log)}</p>}
            <p className="jejak-audit">{diubah.diubah}</p>
            {galatHapus && (
              <p role="alert" className="pesan-galat">
                {galatHapus}
              </p>
            )}
            <div className="baris-tombol">
              <button
                type="button"
                className="tombol-bahaya"
                disabled={memproses}
                onClick={() => {
                  setGalatHapus(undefined);
                  setHapus(diubah);
                  dialog.current?.showModal();
                  tombolBatal.current?.focus();
                }}
              >
                Hapus tugas
              </button>
            </div>
          </>
        )}
      </LembarBawah>

      <dialog ref={dialog} className="dialog" aria-labelledby="judul-hapus-tugas" onClose={() => setHapus(undefined)}>
        <h2 id="judul-hapus-tugas">Hapus tugas?</h2>
        <p>{hapus ? `"${hapus.judul}"` : 'Tugas ini'} akan dihapus dan tidak bisa dikembalikan.</p>
        <div className="baris-tombol">
          <button type="button" className="tombol-bahaya" onClick={konfirmasiHapus} disabled={memproses}>
            Hapus
          </button>
          <button type="button" className="tombol-sekunder" ref={tombolBatal} onClick={() => dialog.current?.close()}>
            Batal
          </button>
        </div>
      </dialog>
    </div>
  );
}
