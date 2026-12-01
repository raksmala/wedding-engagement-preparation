import { test, expect, type Page } from '@playwright/test';
import type { SupabaseClient } from '@supabase/supabase-js';
import { admin, bersihkanTest, buatEditorTest, hapusDataUji, hapusVendorId } from '../db/helpers';
import { formatRupiah } from '../../src/lib/rupiah';
import { ringkasUang } from '../../src/lib/uang';
import { masukSebagaiEditor } from './helpers';

const EMAIL = 'uang@test.local';
let editor: SupabaseClient;
// Id Vendor yang dibuat test ini, supaya bisa dihapus persis walau namanya tidak berawalan "Uji ".
const vendorDibuat: string[] = [];

const formatJakarta = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
function tanggalJakarta(geserHari = 0): string {
  const d = new Date(`${formatJakarta.format(new Date())}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + geserHari);
  return d.toISOString().slice(0, 10);
}

test.beforeAll(async () => {
  editor = await buatEditorTest(EMAIL);
});

test.beforeEach(async ({ page }) => {
  await hapusDataUji();
  await masukSebagaiEditor(page, EMAIL);
});

test.afterAll(async () => {
  try {
    await hapusVendorId(vendorDibuat);
    await hapusDataUji();
  } finally {
    await bersihkanTest();
  }
});

async function idByNama(tabel: string, nama: string): Promise<string> {
  const { data, error } = await editor.from(tabel).select('id').eq('nama', nama).single();
  if (error) throw error;
  return data.id;
}

type Bayar = { jenis: 'dp' | 'termin' | 'pelunasan'; nominal: number; jatuhTempo?: number; dibayar?: number };

// Vendor Uji Booked lewat pilih_paket, lalu Pembayaran. jatuhTempo dan dibayar adalah geseran hari dari hari ini.
async function vendorDenganBayar(nama: string, harga: number, bayar: Bayar[]): Promise<string> {
  const { data: v, error } = await editor
    .from('vendor')
    .insert({ nama, kategori_vendor_id: await idByNama('kategori_vendor', 'Venue') })
    .select('id')
    .single();
  if (error) throw error;
  vendorDibuat.push(v.id);
  const { error: e2 } = await editor
    .from('vendor_acara')
    .insert({ vendor_id: v.id, acara_id: await idByNama('acara', 'Resepsi') });
  if (e2) throw e2;
  const { data: paket, error: e3 } = await editor
    .from('paket')
    .insert({ vendor_id: v.id, nama: 'Uji Paket Uang', harga })
    .select('id')
    .single();
  if (e3) throw e3;
  const { error: e4 } = await editor.rpc('pilih_paket', { p_paket_id: paket.id });
  if (e4) throw e4;
  const { data: k, error: e5 } = await editor.from('kontrak').select('id').eq('vendor_id', v.id).single();
  if (e5) throw e5;
  const pihakId = await idByNama('pihak', 'Rendy');
  for (const b of bayar) {
    const { error: e6 } = await editor.from('pembayaran').insert(
      b.dibayar !== undefined
        ? {
            kontrak_id: k.id,
            jenis: b.jenis,
            nominal: b.nominal,
            status: 'dibayar',
            tanggal_bayar: tanggalJakarta(b.dibayar),
            pihak_id: pihakId,
          }
        : {
            kontrak_id: k.id,
            jenis: b.jenis,
            nominal: b.nominal,
            status: 'terjadwal',
            jatuh_tempo: tanggalJakarta(b.jatuhTempo ?? 0),
          },
    );
    if (e6) throw e6;
  }
  return v.id;
}

async function ringkasanDb() {
  const { data, error } = await admin.from('ringkasan_kontrak').select('total, terbayar, sisa');
  if (error) throw error;
  return ringkasUang(
    data.map((r) => ({
      total: r.total === null ? null : Number(r.total),
      terbayar: r.terbayar === null ? null : Number(r.terbayar),
      sisa: r.sisa === null ? null : Number(r.sisa),
    })),
  );
}

const bagian = (page: Page, nama: RegExp) => page.getByRole('region', { name: nama });
const baris = (page: Page, teks: string) => page.getByRole('listitem').filter({ hasText: teks });

test('ringkasan sama dengan data DB dan Sisa tagihan sama dengan Beranda', async ({ page }) => {
  await vendorDenganBayar('Uji Venue Uang Ringkasan', 8_500_000, [
    { jenis: 'dp', nominal: 2_550_000, dibayar: -5 },
    { jenis: 'pelunasan', nominal: 5_950_000, jatuhTempo: 20 },
  ]);
  const ada = await ringkasanDb();

  await page.goto('/uang');
  await expect(page.getByRole('heading', { level: 1, name: 'Uang' })).toBeVisible();
  await expect(page.getByTestId('uang-total')).toHaveText(formatRupiah(ada.total));
  await expect(page.getByTestId('uang-terbayar')).toHaveText(formatRupiah(ada.terbayar));
  await expect(page.getByTestId('uang-sisa')).toHaveText(formatRupiah(ada.sisa));
  await expect(page.getByTestId('uang-sisa')).toHaveClass(/nominal-besar/);

  await page.goto('/');
  await expect(page.getByRole('link', { name: /Sisa tagihan/ })).toContainText(formatRupiah(ada.sisa));
  await page.getByRole('link', { name: /Sisa tagihan/ }).click();
  await expect(page).toHaveURL(/\/uang$/);
  await expect(page.getByTestId('uang-sisa')).toHaveText(formatRupiah(ada.sisa));
});

test('Terjadwal diurut Jatuh Tempo dengan Terlambat di atas, Dibayar diurut tanggal bayar terbaru', async ({ page }) => {
  await vendorDenganBayar('Uji Uang Nanti', 10_000_000, [
    { jenis: 'termin', nominal: 1_000_000, jatuhTempo: 9 },
    { jenis: 'dp', nominal: 2_000_000, dibayar: -10 },
  ]);
  await vendorDenganBayar('Uji Uang Telat', 10_000_000, [
    { jenis: 'dp', nominal: 3_000_000, jatuhTempo: -4 },
    { jenis: 'pelunasan', nominal: 4_000_000, dibayar: -2 },
  ]);
  await vendorDenganBayar('Uji Uang Besok', 10_000_000, [{ jenis: 'termin', nominal: 5_000_000, jatuhTempo: 1 }]);

  await page.goto('/uang');
  const terjadwal = bagian(page, /^Terjadwal/);
  await expect(terjadwal.getByRole('link', { name: 'Uji Uang Besok' })).toBeVisible();
  const urutanT = (await terjadwal.getByRole('listitem').allInnerTexts()).filter((t) => t.includes('Uji Uang'));
  expect(urutanT.map((t) => /Uji Uang \w+/.exec(t)![0])).toEqual(['Uji Uang Telat', 'Uji Uang Besok', 'Uji Uang Nanti']);
  await expect(baris(page, 'Uji Uang Telat').filter({ hasText: 'Jatuh tempo' })).toContainText('Terlambat');
  await expect(baris(page, 'Uji Uang Besok')).not.toContainText('Terlambat');
  // Chip jenis dan nama tombol memakai label Jenis Pembayaran, bukan 'undefined'.
  await expect(baris(page, 'Uji Uang Besok').locator('.chip-netral').first()).toHaveText('Termin');
  await expect(baris(page, 'Uji Uang Besok').getByRole('button', { name: /^Tandai dibayar: Termin Uji Uang Besok/ })).toBeVisible();

  const dibayar = bagian(page, /^Dibayar/);
  const urutanD = (await dibayar.getByRole('listitem').allInnerTexts()).filter((t) => t.includes('Uji Uang'));
  expect(urutanD.map((t) => /Uji Uang \w+/.exec(t)![0])).toEqual(['Uji Uang Telat', 'Uji Uang Nanti']);
  await expect(dibayar.getByRole('listitem').filter({ hasText: 'Uji Uang Telat' })).toContainText('oleh Rendy');

  const vendorId = (await admin.from('vendor').select('id').eq('nama', 'Uji Uang Telat').single()).data!.id;
  await expect(terjadwal.getByRole('link', { name: 'Uji Uang Telat' })).toHaveAttribute(
    'href',
    `/vendor/${vendorId}?tab=kontrak`,
  );
});

test('Tandai dibayar lewat sheet: fokus masuk, Escape mengembalikan fokus, Simpan memindahkan baris ke Dibayar', async ({
  page,
}) => {
  await vendorDenganBayar('Uji Uang Sheet', 6_000_000, [{ jenis: 'pelunasan', nominal: 6_000_000, jatuhTempo: 3 }]);
  await page.goto('/uang');

  const kartu = bagian(page, /^Terjadwal/).getByRole('listitem').filter({ hasText: 'Uji Uang Sheet' });
  const pemicu = kartu.getByRole('button', { name: /Tandai dibayar/ });
  await pemicu.click();
  const sheet = page.getByRole('dialog', { name: 'Tandai dibayar' });
  await expect(sheet).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement))).toBe(true);

  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(pemicu).toBeFocused();

  await pemicu.click();
  const form = sheet.getByRole('form');
  await form.getByLabel('Dibayar oleh').selectOption({ label: 'Rendy' });
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(sheet).toBeHidden();
  await expect(bagian(page, /^Terjadwal/).getByText('Uji Uang Sheet')).toHaveCount(0);
  const masuk = bagian(page, /^Dibayar/).getByRole('listitem').filter({ hasText: 'Uji Uang Sheet' });
  await expect(masuk).toContainText('oleh Rendy');
  await expect(page.locator('#bagian-terjadwal')).toBeFocused();
});

test('navigasi Uang aktif di /uang dan /kontribusi, tab berpindah, param tidak dikenal diabaikan', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  await page.goto('/uang?tab=1');
  await expect(page.getByRole('heading', { level: 1, name: 'Uang' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Uang' })).toHaveAttribute('aria-current', 'page');
  const tab = page.getByRole('navigation', { name: 'Bagian uang' });
  await expect(tab.getByRole('link', { name: 'Pembayaran' })).toHaveAttribute('aria-current', 'page');

  await tab.getByRole('link', { name: 'Kontribusi' }).click();
  await expect(page).toHaveURL(/\/kontribusi$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Uang' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Uang' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('link', { name: 'Lainnya' })).not.toHaveAttribute('aria-current', 'page');
  await expect(tab.getByRole('link', { name: 'Kontribusi' })).toHaveAttribute('aria-current', 'page');

  await tab.getByRole('link', { name: 'Pembayaran' }).click();
  await expect(page).toHaveURL(/\/uang$/);
});

test('375px: nama vendor 60 karakter tanpa spasi tidak melebarkan halaman, tap target 44px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  // Berawalan "Uji " (dengan spasi) supaya hapusDataUji() ikut menghapusnya; 56 X tetap satu kata tanpa spasi.
  const panjang = `Uji ${'X'.repeat(56)}`;
  await vendorDenganBayar(panjang, 125_000_000, [
    { jenis: 'pelunasan', nominal: 125_000_000, jatuhTempo: -1 },
    { jenis: 'dp', nominal: 1_000_000, dibayar: -1 },
  ]);
  await page.goto('/uang');
  await expect(page.getByRole('link', { name: panjang }).first()).toBeVisible();
  const lebih = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(lebih).toBe(false);
  const kecil = await page.evaluate(() =>
    [...document.querySelectorAll('main a, main button')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.height > 0 && r.height < 44).length,
  );
  expect(kecil).toBe(0);
});
