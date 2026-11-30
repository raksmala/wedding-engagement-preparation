// Membangun href untuk satu baris chip filter tanpa menghapus key baris lain.
export function hrefFilter(
  dasar: string,
  sekarang: Record<string, string>,
  kunci: string,
  nilai: string | null,
): string {
  const params = new URLSearchParams(sekarang);
  if (nilai === null) params.delete(kunci);
  else params.set(kunci, nilai);
  const query = params.toString();
  return query ? `${dasar}?${query}` : dasar;
}

// Search param dari URL bisa apa saja. Nilai di luar daftar jatuh ke bawaan.
export function bacaPilihan<T extends string>(
  nilai: string | string[] | undefined,
  pilihan: readonly T[],
  bawaan: T,
): T {
  const pertama = Array.isArray(nilai) ? nilai[0] : nilai;
  return pilihan.find((p) => p === pertama) ?? bawaan;
}
