'use client';

import { useActionState, useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { flushSync } from 'react-dom';
import { Kosong } from '@/components/Kosong';
import { LembarBawah } from '@/components/LembarBawah';
import {
  aktifkanKategori,
  aktifkanPihak,
  arsipkanKategori,
  arsipkanPihak,
  hapusKategori,
  hapusPihak,
  simpanKategori,
  simpanPihak,
  type HasilSimpanPengaturan,
} from './actions';

export type JenisPengaturan = 'pihak' | 'kategori';

export type ItemPengaturan = {
  id: string;
  nama: string;
  arsip: boolean;
  // Teks pemakaian, misalnya "Dipakai: 2 pembayaran". null berarti belum dipakai dan boleh dihapus.
  pemakaian: string | null;
};

const AKSI = {
  pihak: {
    simpan: simpanPihak,
    arsipkan: arsipkanPihak,
    aktifkan: aktifkanPihak,
    hapus: hapusPihak,
    benda: 'pihak',
    contoh: 'Om Budi',
  },
  kategori: {
    simpan: simpanKategori,
    arsipkan: arsipkanKategori,
    aktifkan: aktifkanKategori,
    hapus: hapusKategori,
    benda: 'kategori',
    contoh: 'Henna',
  },
} as const;

const PANJANG_MAKS = 60;

// Server Action di actions.ts memanggil revalidatePath, jadi daftar ikut segar tanpa router.refresh().
export function DaftarPengaturan({
  jenis,
  daftar,
  judulId,
}: {
  jenis: JenisPengaturan;
  daftar: ItemPengaturan[];
  // id judul section (tabIndex -1), tujuan fokus setelah baris dihapus.
  judulId: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tombolBatal = useRef<HTMLButtonElement>(null);
  const [target, setTarget] = useState<ItemPengaturan>();
  const [galat, setGalat] = useState<string>();
  // Baris yang sedang diarsipkan atau diaktifkan lagi.
  const [diproses, setDiproses] = useState<string>();
  const [memproses, mulai] = useTransition();
  const aksi = AKSI[jenis];
  const adaAktif = daftar.some((i) => !i.arsip);

  function ubahArsip(item: ItemPengaturan) {
    if (memproses) return;
    setGalat(undefined);
    setDiproses(item.id);
    mulai(async () => {
      const hasil = await (item.arsip ? aksi.aktifkan(item.id) : aksi.arsipkan(item.id));
      if (hasil.error) setGalat(hasil.error);
      setDiproses(undefined);
    });
  }

  function mintaHapus(item: ItemPengaturan) {
    // Isi dialog harus sudah berisi nama baris ini sebelum dibuka, supaya pembaca layar membacakan nama yang benar.
    flushSync(() => {
      setTarget(item);
      setGalat(undefined);
    });
    dialog.current?.showModal();
    tombolBatal.current?.focus();
  }

  function hapus() {
    if (!target) return;
    const id = target.id;
    mulai(async () => {
      const hasil = await aksi.hapus(id);
      dialog.current?.close();
      if (hasil.error) {
        setGalat(hasil.error);
        return;
      }
      // Baris dan tombol Hapus-nya hilang, jadi fokus pindah ke judul section.
      document.getElementById(judulId)?.focus();
    });
  }

  return (
    <>
      {galat && (
        <p role="alert" className="pesan-galat">
          {galat}
        </p>
      )}
      {!adaAktif && (
        <Kosong
          pesan={`Belum ada ${aksi.benda} aktif. Tambahkan lewat tombol di bawah, atau aktifkan lagi yang diarsipkan.`}
        />
      )}
      {daftar.length > 0 && (
        <div className="kartu">
          <ul className="daftar-baris">
            {daftar.map((item) => (
              <BarisItem
                key={item.id}
                jenis={jenis}
                item={item}
                sibuk={memproses && diproses === item.id}
                ubahArsip={() => ubahArsip(item)}
                mintaHapus={() => mintaHapus(item)}
              />
            ))}
          </ul>
        </div>
      )}

      <div className="aksi-bagian">
        <TombolTambah jenis={jenis} judulId={judulId} />
      </div>

      <dialog ref={dialog} className="dialog" aria-labelledby={`judul-hapus-${jenis}`}>
        <h2 id={`judul-hapus-${jenis}`}>Hapus {target?.nama}?</h2>
        <p>
          {aksi.benda === 'pihak' ? 'Pihak' : 'Kategori'} ini belum dipakai. Yang sudah dihapus tidak bisa dikembalikan.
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

function BarisItem({
  jenis,
  item,
  sibuk,
  ubahArsip,
  mintaHapus,
}: {
  jenis: JenisPengaturan;
  item: ItemPengaturan;
  sibuk: boolean;
  ubahArsip: () => void;
  mintaHapus: () => void;
}) {
  const [ubah, setUbah] = useState(false);
  const tutup = useCallback(() => setUbah(false), []);

  return (
    <li className="baris-pengaturan">
      <h3>{item.nama}</h3>
      <p className="label-kecil">
        {item.arsip && (
          <>
            <span className="chip chip-lembut">Diarsipkan</span>{' '}
          </>
        )}
        {item.pemakaian ?? 'Belum dipakai'}
      </p>
      <div className="baris-tombol">
        <button
          type="button"
          className="tombol-sekunder"
          aria-haspopup="dialog"
          aria-label={`Ubah nama ${item.nama}`}
          onClick={() => setUbah(true)}
        >
          Ubah nama
        </button>
        {/* Satu tombol untuk dua keadaan, supaya fokus keyboard tetap di tempat setelah diklik. */}
        <button
          type="button"
          className="tombol-sekunder"
          aria-label={sibuk ? `Menyimpan ${item.nama}` : `${item.arsip ? 'Aktifkan lagi' : 'Arsipkan'} ${item.nama}`}
          aria-busy={sibuk}
          onClick={ubahArsip}
        >
          {sibuk ? 'Menyimpan...' : item.arsip ? 'Aktifkan lagi' : 'Arsipkan'}
        </button>
        {item.pemakaian === null && (
          <button type="button" className="tombol-bahaya" aria-label={`Hapus ${item.nama}`} onClick={mintaHapus}>
            Hapus
          </button>
        )}
      </div>
      <LembarBawah judul={`Ubah nama ${item.nama}`} terbuka={ubah} onTutup={tutup}>
        {ubah && <FormUbahNama jenis={jenis} item={item} selesai={tutup} />}
      </LembarBawah>
    </li>
  );
}

function FormUbahNama({ jenis, item, selesai }: { jenis: JenisPengaturan; item: ItemPengaturan; selesai: () => void }) {
  const fokusAwal = useFokusAwal();
  const [hasil, aksi, memproses] = useActionState(async (_sebelumnya: HasilSimpanPengaturan, formData: FormData) => {
    const h = await AKSI[jenis].simpan(formData);
    if (h.ok) selesai();
    return h;
  }, {});

  return (
    <form action={aksi} className="form" aria-label={`Ubah nama ${item.nama}`}>
      <input type="hidden" name="id" value={item.id} />
      {hasil.error && (
        <p role="alert" className="pesan-galat">
          {hasil.error}
        </p>
      )}
      <label>
        Nama baru
        <input ref={fokusAwal} name="nama" required maxLength={PANJANG_MAKS} defaultValue={hasil.nama ?? item.nama} />
      </label>
      <div className="baris-tombol">
        <button type="submit" className="tombol-utama" disabled={memproses}>
          {memproses ? 'Menyimpan...' : 'Simpan nama'}
        </button>
        <button type="button" className="tombol-sekunder" onClick={selesai}>
          Batal
        </button>
      </div>
    </form>
  );
}

// Sheet baru dibuka setelah isinya dipasang, jadi fokus ke isian dipindah sesudahnya.
function useFokusAwal() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(t);
  }, []);
  return ref;
}

function TombolTambah({ jenis, judulId }: { jenis: JenisPengaturan; judulId: string }) {
  const { benda } = AKSI[jenis];
  const [terbuka, setTerbuka] = useState(false);
  const tutup = useCallback(() => setTerbuka(false), []);
  // Setelah tersimpan, fokus dipindah ke judul section sesudah sheet tertutup.
  const berhasilRef = useRef(false);
  const selesai = useCallback(() => {
    berhasilRef.current = true;
    setTerbuka(false);
  }, []);
  useEffect(() => {
    if (!terbuka && berhasilRef.current) {
      berhasilRef.current = false;
      document.getElementById(judulId)?.focus({ preventScroll: true });
    }
  }, [terbuka, judulId]);

  return (
    <>
      <button type="button" className="tombol-sekunder" aria-haspopup="dialog" onClick={() => setTerbuka(true)}>
        Tambah {benda}
      </button>
      <LembarBawah judul={`Tambah ${benda}`} terbuka={terbuka} onTutup={tutup}>
        {terbuka && <FormTambah jenis={jenis} selesai={selesai} />}
      </LembarBawah>
    </>
  );
}

function FormTambah({ jenis, selesai }: { jenis: JenisPengaturan; selesai: () => void }) {
  const { simpan, benda, contoh } = AKSI[jenis];
  const fokusAwal = useFokusAwal();
  const [hasil, aksi, memproses] = useActionState(
    (_sebelumnya: HasilSimpanPengaturan, formData: FormData) => simpan(formData),
    {},
  );

  useEffect(() => {
    if (hasil.ok) selesai();
  }, [hasil, selesai]);

  return (
    <form action={aksi} className="form" aria-label={`Tambah ${benda}`}>
      {hasil.error && (
        <p role="alert" className="pesan-galat">
          {hasil.error}
        </p>
      )}
      <label>
        Nama {benda} baru
        <input
          ref={fokusAwal}
          name="nama"
          required
          maxLength={PANJANG_MAKS}
          defaultValue={hasil.nama ?? ''}
          placeholder={contoh}
        />
      </label>
      <div className="baris-tombol">
        <button type="submit" className="tombol-utama" disabled={memproses}>
          {memproses ? 'Menyimpan...' : `Tambah ${benda}`}
        </button>
      </div>
    </form>
  );
}
