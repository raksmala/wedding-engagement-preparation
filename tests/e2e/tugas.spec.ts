import { test, expect, type Page } from '@playwright/test';
import type { SupabaseClient } from '@supabase/supabase-js';
import { admin, bersihkanTest, buatEditorTest } from '../db/helpers';
import { masukSebagaiEditor } from './helpers';

// Nama Editor diambil dari bagian depan email: rendy@test.local menjadi "Rendy".
const EMAIL = 'rendy@test.local';
const EMAIL_DINAR = 'dinar@test.local';
let editor: SupabaseClient;

async function bersihkan() {
  const { error } = await admin.from('tugas').delete().like('judul', 'Uji %');
  if (error) throw error;
  const { error: e2 } = await admin.from('vendor').delete().like('nama', 'Uji %');
  if (e2) throw e2;
}

test.beforeAll(async () => {
  editor = await buatEditorTest(EMAIL);
  await buatEditorTest(EMAIL_DINAR);
});

test.beforeEach(async ({ page }) => {
  await bersihkan();
  await masukSebagaiEditor(page, EMAIL);
});

test.afterAll(async () => {
  try {
    await bersihkan();
  } finally {
    await bersihkanTest();
  }
});

async function vendorFoto(nama = 'Uji Foto A'): Promise<string> {
  const { data: k, error: ek } = await editor.from('kategori_vendor').select('id').eq('nama', 'Foto & Video').single();
  if (ek) throw ek;
  const { data, error } = await editor
    .from('vendor')
    .insert({ nama, kategori_vendor_id: k.id })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

async function buatTugas(judul: string, terkait: { vendor_id?: string; acara_id?: string } = {}): Promise<void> {
  const { data: pic, error: ep } = await editor.rpc('editor_saat_ini');
  if (ep) throw ep;
  const { error } = await editor.from('tugas').insert({ judul, pic_id: pic as string, ...terkait });
  if (error) throw error;
}

const logKontak = (page: Page) => page.getByRole('region', { name: 'Log Kontak' });
const daftarTugas = (page: Page) => page.getByRole('list', { name: 'Daftar tugas' });

const chip = (page: Page, baris: string, label: string) =>
  page.getByRole('navigation', { name: baris }).getByRole('link', { name: label, exact: true });
const kartu = (page: Page, judul: string) =>
  daftarTugas(page).getByRole('listitem').filter({ hasText: judul });
const tombolJudul = (page: Page, judul: string) =>
  daftarTugas(page).getByRole('button', { name: judul, exact: true });
const sheetTambah = (page: Page) => page.getByRole('dialog', { name: 'Tambah tugas' });
const sheetUbah = (page: Page) => page.getByRole('dialog', { name: 'Ubah tugas' });

function parameter(page: Page, kunci: string): string | null {
  return new URL(page.url()).searchParams.get(kunci);
}

test('log kontak whatsapp dan follow-up untuk Dinar tampil di halaman tugas', async ({ page }) => {
  const vendorId = await vendorFoto();
  await page.goto(`/vendor/${vendorId}?tab=log`);

  const seksi = logKontak(page);
  await expect(seksi.getByText('Belum ada log kontak.')).toBeVisible();
  await seksi.getByRole('button', { name: 'Catat kontak' }).click();
  const form = page.getByRole('dialog', { name: 'Catat kontak' }).getByRole('form', { name: 'Form log kontak' });
  await form.getByLabel('Saluran').selectOption({ label: 'WhatsApp' });
  await form.getByLabel('Isi').fill('Minta revisi pricelist');
  await form.getByRole('button', { name: 'Simpan log kontak' }).click();
  await expect(form).toHaveCount(0);

  const log = seksi.getByRole('listitem').filter({ hasText: 'Minta revisi pricelist' });
  await expect(log).toContainText('WhatsApp');
  await log.getByRole('button', { name: 'Buat follow-up' }).click();
  const fu = page.getByRole('dialog', { name: 'Buat follow-up' }).getByRole('form', { name: 'Form follow-up' });
  await fu.getByLabel('Judul').fill('Uji Cek revisi pricelist Foto A');
  await fu.getByLabel('Jatuh tempo').fill('2026-12-01');
  await fu.getByLabel('PIC').selectOption({ label: 'Dinar' });
  await fu.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(fu).toHaveCount(0);
  await expect(log).toContainText('Uji Cek revisi pricelist Foto A');

  await page.goto('/tugas');
  const item = kartu(page, 'Uji Cek revisi pricelist Foto A');
  await expect(item).toContainText('PIC Dinar');
  await expect(item).toContainText('1 Desember 2026');
  await expect(item).toContainText('Uji Foto A');

  await chip(page, 'Filter PIC', 'Rendy').click();
  await expect(page).toHaveURL(/pic=/);
  await expect(page.getByText('Uji Cek revisi pricelist Foto A')).toHaveCount(0);
  await expect(page.getByText('Tidak ada tugas yang cocok dengan filter ini.')).toBeVisible();

  await chip(page, 'Filter PIC', 'Dinar').click();
  await expect(chip(page, 'Filter PIC', 'Dinar')).toHaveAttribute('aria-current', 'true');
  await expect(page.getByText('Uji Cek revisi pricelist Foto A')).toBeVisible();
});

test('param vendor menyaring tugas dan bertahan saat chip lain dipilih', async ({ page }) => {
  const idA = await vendorFoto('Uji Foto A');
  const idB = await vendorFoto('Uji Foto B');
  await buatTugas('Uji Tugas Vendor A', { vendor_id: idA });
  await buatTugas('Uji Tugas Vendor B', { vendor_id: idB });
  await buatTugas('Uji Tugas Tanpa Vendor');

  await page.goto('/tugas');
  await expect(page.getByText('Uji Tugas Vendor A')).toBeVisible();
  await expect(page.getByText('Uji Tugas Tanpa Vendor')).toBeVisible();

  await page.goto(`/tugas?vendor=${idA}`);
  await expect(page.getByText('Uji Tugas Vendor A')).toBeVisible();
  await expect(page.getByText('Uji Tugas Vendor B')).toHaveCount(0);
  await expect(page.getByText('Uji Tugas Tanpa Vendor')).toHaveCount(0);

  await expect(page.getByText('Menyaring vendor Uji Foto A')).toBeVisible();
  await chip(page, 'Filter status', 'Semua').click();
  await expect(page).toHaveURL(/status=semua/);
  expect(parameter(page, 'vendor')).toBe(idA);

  await page.getByRole('link', { name: 'Hapus filter vendor' }).click();
  await expect(page).not.toHaveURL(/vendor=/);
  expect(parameter(page, 'status')).toBe('semua');
  await expect(page.getByText('Menyaring vendor')).toHaveCount(0);

  // Vendor tanpa tugas yang cocok: tampilan kosong dengan tombol hapus filter.
  await page.goto(`/tugas?vendor=${idB}&status=selesai`);
  await expect(page.getByText('Tidak ada tugas yang cocok dengan filter ini.')).toBeVisible();
  await page.getByRole('link', { name: 'Hapus filter', exact: true }).click();
  await expect(page).toHaveURL(/\/tugas$/);
  await expect(page.getByText('Uji Tugas Vendor B')).toBeVisible();
});

test('filter acara lewat chip, id tidak valid diabaikan', async ({ page }) => {
  const { data: acara, error } = await editor.from('acara').select('id, nama').in('nama', ['Lamaran', 'Resepsi']);
  if (error) throw error;
  const lamaran = acara.find((a) => a.nama === 'Lamaran')!;
  const resepsi = acara.find((a) => a.nama === 'Resepsi')!;
  await buatTugas('Uji Tugas Lamaran', { acara_id: lamaran.id });
  await buatTugas('Uji Tugas Resepsi', { acara_id: resepsi.id });

  await page.goto('/tugas');
  await chip(page, 'Filter acara', 'Lamaran').click();
  await expect(page).toHaveURL(new RegExp(`acara=${lamaran.id}`));
  await expect(chip(page, 'Filter acara', 'Lamaran')).toHaveAttribute('aria-current', 'true');
  await expect(kartu(page, 'Uji Tugas Lamaran')).toContainText('Lamaran');
  await expect(page.getByText('Uji Tugas Resepsi')).toHaveCount(0);

  await page.goto('/tugas?acara=bukan-uuid');
  await expect(chip(page, 'Filter acara', 'Semua acara')).toHaveAttribute('aria-current', 'true');
  await expect(page.getByText('Uji Tugas Lamaran')).toBeVisible();
  await expect(page.getByText('Uji Tugas Resepsi')).toBeVisible();
});

test('chip tidak saling menghapus dan Semua hanya menghapus key barisnya', async ({ page }) => {
  const { data: acara, error } = await editor.from('acara').select('id').eq('nama', 'Lamaran').single();
  if (error) throw error;
  await page.goto('/tugas');
  await chip(page, 'Filter acara', 'Lamaran').click();
  await expect(page).toHaveURL(/acara=/);
  await chip(page, 'Filter PIC', 'Dinar').click();
  await expect(page).toHaveURL(/pic=/);
  await chip(page, 'Filter status', 'Semua').click();
  await expect(page).toHaveURL(/status=semua/);
  expect(parameter(page, 'acara')).toBe(acara.id);
  expect(parameter(page, 'pic')).not.toBeNull();

  await chip(page, 'Filter PIC', 'Semua PIC').click();
  await expect(page).not.toHaveURL(/pic=/);
  expect(parameter(page, 'acara')).toBe(acara.id);
  expect(parameter(page, 'status')).toBe('semua');

  // Belum adalah bawaan: chipnya menghapus key status saja.
  await chip(page, 'Filter status', 'Belum').click();
  await expect(page).not.toHaveURL(/status=/);
  expect(parameter(page, 'acara')).toBe(acara.id);
});

test('param tidak dikenal jatuh ke bawaan tanpa error', async ({ page }) => {
  await page.goto('/tugas?status=toString&pic=bukan&acara=x');
  await expect(page.getByRole('heading', { name: 'Tugas', level: 1 })).toBeVisible();
  await expect(chip(page, 'Filter status', 'Belum')).toHaveAttribute('aria-current', 'true');
  await expect(chip(page, 'Filter PIC', 'Semua PIC')).toHaveAttribute('aria-current', 'true');
  await expect(chip(page, 'Filter acara', 'Semua acara')).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('search')).toHaveCount(0);
});

test('sheet Tambah tugas: fokus masuk, Escape kembali ke tombol, Simpan menutup sheet', async ({ page }) => {
  await page.goto('/tugas');
  const pemicu = page.getByRole('button', { name: 'Tambah tugas' });
  await pemicu.click();
  await expect(sheetTambah(page)).toBeVisible();
  const fokusDiDalam = await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement));
  expect(fokusDiDalam).toBe(true);
  await page.keyboard.press('Escape');
  await expect(sheetTambah(page)).toBeHidden();
  await expect(pemicu).toBeFocused();

  await pemicu.click();
  const form = sheetTambah(page).getByRole('form', { name: 'Form tugas' });
  await form.getByLabel('Judul').fill('Uji Tugas Dari Sheet');
  await form.getByLabel('PIC').selectOption({ label: 'Rendy' });
  await form.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(sheetTambah(page)).toBeHidden();
  await expect(pemicu).toBeFocused();
  await expect(kartu(page, 'Uji Tugas Dari Sheet')).toContainText('Tanpa jatuh tempo');

  await pemicu.click();
  await sheetTambah(page).getByRole('button', { name: 'Batal' }).click();
  await expect(sheetTambah(page)).toBeHidden();
  await expect(pemicu).toBeFocused();
});

test('ketuk kartu membuka sheet Ubah tugas, simpan menutup dan fokus kembali ke kartu', async ({ page }) => {
  await buatTugas('Uji Tugas Ubah');
  await page.goto('/tugas');
  await tombolJudul(page, 'Uji Tugas Ubah').click();
  const sheet = sheetUbah(page);
  await expect(sheet).toBeVisible();
  const fokusDiDalam = await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement));
  expect(fokusDiDalam).toBe(true);
  await expect(sheet).toContainText('Terakhir diubah oleh Rendy');

  const form = sheet.getByRole('form', { name: 'Form tugas' });
  await expect(form.getByLabel('Judul')).toHaveValue('Uji Tugas Ubah');
  await form.getByLabel('Judul').fill('Uji Tugas Diubah');
  await form.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(sheet).toBeHidden();
  await expect(tombolJudul(page, 'Uji Tugas Diubah')).toBeFocused();
  await expect(page.getByText('Uji Tugas Ubah', { exact: true })).toHaveCount(0);

  await tombolJudul(page, 'Uji Tugas Diubah').click();
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(tombolJudul(page, 'Uji Tugas Diubah')).toBeFocused();
});

test('hapus tugas dari sheet Ubah memakai dialog konfirmasi', async ({ page }) => {
  await buatTugas('Uji Tugas Hapus');
  await page.goto('/tugas');
  await tombolJudul(page, 'Uji Tugas Hapus').click();
  await sheetUbah(page).getByRole('button', { name: 'Hapus tugas' }).click();
  const konfirmasi = page.getByRole('dialog', { name: 'Hapus tugas?' });
  await expect(konfirmasi.getByRole('button', { name: 'Batal' })).toBeFocused();
  await konfirmasi.getByRole('button', { name: 'Batal' }).click();
  await expect(konfirmasi).toBeHidden();
  await expect(sheetUbah(page)).toBeVisible();

  await sheetUbah(page).getByRole('button', { name: 'Hapus tugas' }).click();
  await konfirmasi.getByRole('button', { name: 'Hapus' }).click();
  await expect(sheetUbah(page)).toBeHidden();
  await expect(page.getByText('Uji Tugas Hapus')).toHaveCount(0);
});

test('tugas tanpa jatuh tempo, selesai lewat tombol centang, lalu dibuka lagi', async ({ page }) => {
  await page.goto('/tugas');
  await page.getByRole('button', { name: 'Tambah tugas' }).click();
  const form = sheetTambah(page).getByRole('form', { name: 'Form tugas' });
  await form.getByLabel('Judul').fill('Uji Beli map dokumen');
  await form.getByLabel('PIC').selectOption({ label: 'Rendy' });
  await form.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(sheetTambah(page)).toBeHidden();

  await expect(kartu(page, 'Uji Beli map dokumen')).toContainText('Tanpa jatuh tempo');

  const centang = page.getByRole('button', { name: 'Tandai selesai: Uji Beli map dokumen' });
  const kotak = (await centang.boundingBox())!;
  expect(kotak.width).toBeGreaterThanOrEqual(44);
  expect(kotak.height).toBeGreaterThanOrEqual(44);
  await centang.click();
  await expect(page.getByText('Uji Beli map dokumen')).toHaveCount(0);

  await chip(page, 'Filter status', 'Selesai').click();
  await expect(kartu(page, 'Uji Beli map dokumen')).toBeVisible();
  await expect(tombolJudul(page, 'Uji Beli map dokumen')).toHaveCSS('text-decoration-line', 'line-through');
  await page.getByRole('button', { name: 'Buka lagi: Uji Beli map dokumen' }).click();
  await expect(page.getByText('Uji Beli map dokumen')).toHaveCount(0);

  await chip(page, 'Filter status', 'Belum').click();
  await expect(page.getByText('Uji Beli map dokumen')).toBeVisible();
});

test('tugas lewat jatuh tempo berlabel terlambat dan form menolak judul kosong', async ({ page }) => {
  const { data: pic } = await editor.rpc('editor_saat_ini');
  const { error } = await editor
    .from('tugas')
    .insert({ judul: 'Uji Tugas Lama', pic_id: pic as string, jatuh_tempo: '2026-01-01' });
  if (error) throw error;

  await page.goto('/tugas');
  const item = kartu(page, 'Uji Tugas Lama');
  await expect(item.locator('.chip-primer', { hasText: 'Terlambat' })).toBeVisible();

  await page.getByRole('button', { name: 'Tambah tugas' }).click();
  const form = sheetTambah(page).getByRole('form', { name: 'Form tugas' });
  await form.getByRole('button', { name: 'Simpan tugas' }).click();
  await expect(form.getByRole('alert')).toHaveText('Judul tugas wajib diisi.');
});

test('halaman tugas tidak melebar di 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/tugas');
  const lebar = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(lebar).toBeLessThanOrEqual(375);
});

test('375px: judul 60 karakter tanpa spasi pecah di kartu dan tombol Tambah tugas 44px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await buatTugas('Uji ' + 'T'.repeat(56));
  await page.goto('/tugas');
  await expect(daftarTugas(page).getByRole('listitem').filter({ hasText: 'Uji TTTT' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  const kotak = (await page.getByRole('button', { name: 'Tambah tugas' }).boundingBox())!;
  expect(kotak.width).toBeGreaterThanOrEqual(44);
  expect(kotak.height).toBeGreaterThanOrEqual(44);
});
