import { describe, expect, it } from 'vitest';
import { ringkasUang } from '@/lib/uang';

describe('ringkasUang', () => {
  it('menjumlah total dan terbayar, sisa hanya dari baris yang masih bersisa', () => {
    expect(
      ringkasUang([
        { total: 10, terbayar: 4, sisa: 6 },
        { total: 5, terbayar: 7, sisa: -2 },
        { total: null, terbayar: null, sisa: null },
      ]),
    ).toEqual({ total: 15, terbayar: 11, sisa: 6 });
  });

  it('array kosong menghasilkan nol', () => {
    expect(ringkasUang([])).toEqual({ total: 0, terbayar: 0, sisa: 0 });
  });
});
