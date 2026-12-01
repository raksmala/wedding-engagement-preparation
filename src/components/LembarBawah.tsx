'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from '@phosphor-icons/react';

type Props = {
  judul: string;
  terbuka: boolean;
  onTutup: () => void;
  children: ReactNode;
};

export function LembarBawah({ judul, terbuka, onTutup, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pemicu = useRef<HTMLElement | null>(null);
  const idJudul = useId();
  const terbukaRef = useRef(terbuka);
  const onTutupRef = useRef(onTutup);

  // Dideklarasikan sebelum effect lain supaya ref sudah terbaru saat event datang.
  useEffect(() => {
    terbukaRef.current = terbuka;
    onTutupRef.current = onTutup;
  });

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (terbuka && !el.open) {
      pemicu.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      el.showModal();
    } else if (!terbuka && el.open) {
      el.close();
    }
  }, [terbuka]);

  // Escape memicu `cancel`. Penutupan sebenarnya menunggu induk menurunkan `terbuka`.
  // `close` bisa datang dari luar (misalnya form method="dialog"), jadi induk diberi tahu juga.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    function saatCancel(e: Event) {
      e.preventDefault();
      onTutupRef.current();
    }
    function saatClose() {
      // Event `close` bisa tiba terlambat, setelah sheet dibuka lagi. Abaikan kalau begitu.
      if (el!.open) return;
      // Fokus hanya dikembalikan kalau belum dipindahkan induk (misalnya ke judul kelompok setelah item hilang).
      const aktif = document.activeElement;
      if (!aktif || aktif === document.body || el!.contains(aktif)) pemicu.current?.focus();
      pemicu.current = null;
      // Hanya lapor kalau penutupan datang dari luar. Kalau induk sendiri yang menurunkan `terbuka`, jangan panggil lagi.
      if (terbukaRef.current) onTutupRef.current();
    }
    el.addEventListener('cancel', saatCancel);
    el.addEventListener('close', saatClose);
    return () => {
      el.removeEventListener('cancel', saatCancel);
      el.removeEventListener('close', saatClose);
    };
  }, []);

  return (
    <dialog ref={dialog} className="dialog lembar" aria-labelledby={idJudul}>
      <div className="lembar-kepala">
        <h2 id={idJudul}>{judul}</h2>
        <button type="button" className="lembar-tutup" onClick={onTutup} aria-label="Tutup">
          <X size={24} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
