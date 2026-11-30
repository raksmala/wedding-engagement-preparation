import { describe, expect, test } from 'vitest';
import { bacaPilihan, hrefFilter } from '@/lib/filterUrl';

describe('hrefFilter', () => {
  test('menambah key dan mempertahankan key lain', () => {
    expect(hrefFilter('/vendor', { acara: 'a1' }, 'status', 'booked')).toBe('/vendor?acara=a1&status=booked');
  });
  test('null menghapus hanya key itu', () => {
    expect(hrefFilter('/vendor', { acara: 'a1', status: 'booked' }, 'status', null)).toBe('/vendor?acara=a1');
  });
  test('tanpa key tersisa tidak menyisakan tanda tanya', () => {
    expect(hrefFilter('/vendor', { status: 'booked' }, 'status', null)).toBe('/vendor');
  });
  test('mengganti nilai key yang sudah ada', () => {
    expect(hrefFilter('/vendor', { status: 'kandidat' }, 'status', 'booked')).toBe('/vendor?status=booked');
  });
});

describe('bacaPilihan', () => {
  const pilihan = ['paket', 'kontrak', 'log'] as const;
  test('nilai tidak dikenal jatuh ke bawaan', () => {
    expect(bacaPilihan('xyz', pilihan, 'paket')).toBe('paket');
  });
  test('array memakai elemen pertama', () => {
    expect(bacaPilihan(['log', 'paket'], pilihan, 'paket')).toBe('log');
  });
  test('undefined jatuh ke bawaan', () => {
    expect(bacaPilihan(undefined, pilihan, 'kontrak')).toBe('kontrak');
  });
});
