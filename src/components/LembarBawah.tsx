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
      onTutup();
    }
    function saatClose() {
      // Event `close` bisa tiba terlambat, setelah sheet dibuka lagi. Abaikan kalau begitu.
      if (el!.open) return;
      pemicu.current?.focus();
      pemicu.current = null;
      onTutup();
    }
    el.addEventListener('cancel', saatCancel);
    el.addEventListener('close', saatClose);
    return () => {
      el.removeEventListener('cancel', saatCancel);
      el.removeEventListener('close', saatClose);
    };
  }, [onTutup]);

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
