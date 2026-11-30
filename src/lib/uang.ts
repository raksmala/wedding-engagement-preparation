export type BarisRingkasan = { total: number | null; terbayar: number | null; sisa: number | null };

// Sisa hanya menjumlah Kontrak yang masih bersisa, supaya kelebihan bayar di satu Kontrak
// tidak mengurangi tagihan Kontrak lain. Aturan yang sama dipakai Beranda.
export function ringkasUang(baris: BarisRingkasan[]): { total: number; terbayar: number; sisa: number } {
  let total = 0;
  let terbayar = 0;
  let sisa = 0;
  for (const b of baris) {
    total += Number(b.total ?? 0);
    terbayar += Number(b.terbayar ?? 0);
    const s = Number(b.sisa ?? 0);
    if (s > 0) sisa += s;
  }
  return { total, terbayar, sisa };
}
