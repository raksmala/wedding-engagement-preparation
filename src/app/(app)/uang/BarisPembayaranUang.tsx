'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LembarBawah } from '@/components/LembarBawah';
import { Rupiah } from '@/components/Rupiah';
import { StatusLabel } from '@/components/StatusLabel';
import { formatRupiah } from '@/lib/rupiah';
import { formatTanggal } from '@/lib/tanggal';
import type { PihakPilihan } from '../vendor/[id]/kontrak/FormPembayaran';
import { FormTandaiDibayar } from '../vendor/[id]/kontrak/FormTandaiDibayar';

export type BarisUang = {
  id: string;
  vendorId: string;
  vendorNama: string;
  jenis: string;
  nominal: number;
  status: 'terjadwal' | 'dibayar';
  jatuhTempo: string | null;
  tanggalBayar: string | null;
  pihakNama: string | null;
  terlambat: boolean;
};

export function BarisPembayaranUang({
  baris,
  pihak,
  hariIni,
  idJudulBagian,
}: {
  baris: BarisUang;
  pihak: PihakPilihan[];
  hariIni: string;
  // Judul bagian (tabIndex -1) yang menerima fokus setelah baris pindah ke Dibayar.
  idJudulBagian: string;
}) {
  const [bayar, setBayar] = useState(false);
  const berhasilRef = useRef(false);
  const fokusKeJudul = useCallback(() => document.getElementById(idJudulBagian)?.focus(), [idJudulBagian]);

  // Setelah tersimpan, baris pindah ke Dibayar dan tombolnya hilang. Fokus dipindah ke judul bagian
  // sesudah sheet tertutup, supaya tidak ditimpa pengembalian fokus ke tombol yang sudah tidak ada.
  useEffect(() => {
    if (!bayar && berhasilRef.current) {
      berhasilRef.current = false;
      fokusKeJudul();
    }
  }, [bayar, fokusKeJudul]);

  const terjadwal = baris.status === 'terjadwal';
  const nama = `${baris.jenis} ${baris.vendorNama} ${formatRupiah(baris.nominal)}`;

  return (
    <li className="kartu kartu-ketuk kartu-agenda">
      <div className="agenda-atas">
        <span className="chip chip-netral">{baris.jenis}</span>
        {baris.terlambat ? <StatusLabel status="terlambat" /> : <StatusLabel status={baris.status} />}
      </div>
      <p className="agenda-judul">
        <Link href={`/vendor/${baris.vendorId}?tab=kontrak`}>{baris.vendorNama}</Link>
      </p>
      <p className="nominal-besar">
        <Rupiah nilai={baris.nominal} />
      </p>
      {terjadwal ? (
        <p className="label-kecil">
          {baris.jatuhTempo ? `Jatuh tempo ${formatTanggal(baris.jatuhTempo)}` : 'Jatuh tempo belum diisi'}
        </p>
      ) : (
        <p className="label-kecil">
          Dibayar {baris.tanggalBayar ? formatTanggal(baris.tanggalBayar) : ''} oleh{' '}
          {baris.pihakNama ?? 'pihak tidak dikenal'}
        </p>
      )}
      {terjadwal && (
        <div className="baris-tombol aksi-agenda">
          <button
            type="button"
            className="tombol-utama"
            aria-label={`Tandai dibayar: ${nama}`}
            aria-haspopup="dialog"
            onClick={() => setBayar(true)}
          >
            Tandai dibayar
          </button>
          <LembarBawah judul="Tandai dibayar" terbuka={bayar} onTutup={() => setBayar(false)}>
            <FormTandaiDibayar
              pembayaranId={baris.id}
              pihak={pihak}
              hariIni={hariIni}
              label={`Tandai dibayar: ${nama}`}
              berhasil={() => {
                berhasilRef.current = true;
              }}
              selesai={() => setBayar(false)}
            />
          </LembarBawah>
        </div>
      )}
    </li>
  );
}
