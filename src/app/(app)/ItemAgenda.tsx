'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { LembarBawah } from '@/components/LembarBawah';
import { Rupiah } from '@/components/Rupiah';
import { StatusLabel } from '@/components/StatusLabel';
import { formatTanggal } from '@/lib/tanggal';
import { selesaikanTugas } from './tugas/actions';
import type { PihakPilihan } from './vendor/[id]/kontrak/FormPembayaran';
import { FormTandaiDibayar } from './vendor/[id]/kontrak/FormTandaiDibayar';

type Tautan = { id: string; nama: string };

export type BarisAgenda = {
  jenis: 'tugas' | 'pembayaran';
  id: string;
  judul: string;
  jatuh_tempo: string;
  nominal: number | null;
  pic_nama: string | null;
  vendor: Tautan | null;
  acara: Tautan | null;
};

export function ItemAgenda({
  item,
  terlambat,
  pihak,
  hariIni,
  idJudulKelompok,
}: {
  item: BarisAgenda;
  terlambat: boolean;
  pihak: PihakPilihan[];
  hariIni: string;
  // Judul kelompok (tabIndex -1) yang menerima fokus setelah item ini selesai.
  idJudulKelompok: string;
}) {
  const [bayar, setBayar] = useState(false);
  const [galat, setGalat] = useState<string>();
  const [memproses, mulai] = useTransition();
  const berhasilRef = useRef(false);

  // Setelah berhasil, revalidatePath('/') di action membuat item hilang dari dashboard.
  // Fokus dipindah ke judul kelompok supaya tidak jatuh ke body saat tombolnya hilang.
  const fokusKeJudul = useCallback(() => {
    document.getElementById(idJudulKelompok)?.focus();
  }, [idJudulKelompok]);

  function selesai() {
    setGalat(undefined);
    mulai(async () => {
      const hasil = await selesaikanTugas(item.id);
      if (hasil.error) setGalat(hasil.error);
      else fokusKeJudul();
    });
  }

  // Setelah tersimpan, sheet menutup dan item hilang dari Beranda. Fokus dipindah ke judul kelompok
  // sesudah sheet tertutup, supaya tidak ditimpa pengembalian fokus ke tombol yang akan hilang.
  useEffect(() => {
    if (!bayar && berhasilRef.current) {
      berhasilRef.current = false;
      fokusKeJudul();
    }
  }, [bayar, fokusKeJudul]);

  const tujuan = item.jenis === 'tugas' ? '/tugas' : item.vendor ? `/vendor/${item.vendor.id}?tab=kontrak` : '/vendor';

  return (
    <li className="kartu kartu-ketuk kartu-agenda">
      <div className="agenda-atas">
        <span className="chip chip-netral">{item.jenis === 'tugas' ? 'Tugas' : 'Pembayaran'}</span>
        <span className="label-kecil">Jatuh tempo {formatTanggal(item.jatuh_tempo)}</span>
        {terlambat && <StatusLabel status="terlambat" />}
      </div>
      <p className="agenda-judul">
        <Link href={tujuan}>{item.judul}</Link>
      </p>
      {item.nominal !== null && (
        <p className="nominal-besar">
          <Rupiah nilai={item.nominal} />
        </p>
      )}
      {item.pic_nama && <p className="label-kecil">PIC {item.pic_nama}</p>}
      {item.vendor && <p className="label-kecil">Vendor {item.vendor.nama}</p>}
      {item.acara && <p className="label-kecil">Acara {item.acara.nama}</p>}
      {galat && (
        <p role="alert" className="pesan-galat">
          {galat}
        </p>
      )}
      <div className="baris-tombol aksi-agenda">
        {item.jenis === 'tugas' ? (
          <button
            type="button"
            className="tombol-utama"
            aria-label={`Tandai selesai: ${item.judul}`}
            disabled={memproses}
            onClick={selesai}
          >
            {memproses ? 'Menyimpan...' : 'Tandai selesai'}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="tombol-utama"
              aria-label={`Tandai dibayar: ${item.judul}`}
              aria-haspopup="dialog"
              onClick={() => setBayar(true)}
            >
              Tandai dibayar
            </button>
            <LembarBawah judul="Tandai dibayar" terbuka={bayar} onTutup={() => setBayar(false)}>
              <FormTandaiDibayar
                pembayaranId={item.id}
                pihak={pihak}
                hariIni={hariIni}
                label={`Tandai dibayar: ${item.judul}`}
                berhasil={() => {
                  berhasilRef.current = true;
                }}
                selesai={() => setBayar(false)}
              />
            </LembarBawah>
          </>
        )}
      </div>
    </li>
  );
}
