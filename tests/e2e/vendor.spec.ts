import { test, expect, type Page } from '@playwright/test';
import type { SupabaseClient } from '@supabase/supabase-js';
import { bersihkanTest, buatEditorTest, hapusDataUji } from '../db/helpers';
import { masukSebagaiEditor } from './helpers';

const EMAIL = 'vendor@test.local';
let editor: SupabaseClient;

async function bersihkanVendor() {
  const { error } = await editor.from('vendor').delete().like('nama', 'Foto A%');
  if (error) throw error;
  const { error: e2 } = await editor.from('vendor').delete().like('nama', 'Vendor Uji %');
  if (e2) throw e2;
  await hapusDataUji();
}

function kartu(page: Page, nama: string) {
  return page.locator('li.kartu-ketuk').filter({ has: page.getByRole('link', { name: nama, exact: true }) });
}

function chipStatus(page: Page, nama: string) {
  return page.getByRole('navigation', { name: 'Filter status' }).getByRole('link', { name: nama, exact: true });
}

test.beforeAll(async () => {
  editor = await buatEditorTest(EMAIL);
});

test.beforeEach(async ({ page }) => {
  await bersihkanVendor();
  await masukSebagaiEditor(page, EMAIL);
});

test.afterAll(async () => {
  try {
    await bersihkanVendor();
  } finally {
    await bersihkanTest();
  }
});

async function tambahFotoA(page: Page) {
  await page.goto('/vendor/baru');
  await page.getByLabel('Nama', { exact: true }).fill('Foto A');
  await page.getByLabel('Kategori').selectOption({ label: 'Foto & Video' });
  await page.getByLabel('Lamaran').check();
  await page.getByLabel('WhatsApp').fill('0812-3456-7890');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL(/\/vendor\/[0-9a-f-]{36}$/);
}

test('tambah vendor, tombol Chat WhatsApp, dan filter Status', async ({ page }) => {
  await tambahFotoA(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Foto A' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Chat WhatsApp' })).toHaveAttribute(
    'href',
    'https://wa.me/6281234567890',
  );
  await expect(page.getByText(/Terakhir diubah oleh .+, /)).toBeVisible();

  await page.goto('/vendor');
  await chipStatus(page, 'Kandidat').click();
  await expect(page).toHaveURL(/status=kandidat/);
  await expect(page.getByRole('link', { name: 'Foto A', exact: true })).toBeVisible();

  await chipStatus(page, 'Booked').click();
  await expect(page).toHaveURL(/status=booked/);
  await expect(chipStatus(page, 'Booked')).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('link', { name: 'Foto A', exact: true })).toHaveCount(0);
});

test('filter lewat chip langsung berlaku tanpa tombol Terapkan', async ({ page }) => {
  await tambahFotoA(page);
  await page.goto('/vendor');
  await expect(page.getByRole('button', { name: 'Terapkan' })).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Filter kategori' }).getByRole('link', { name: 'Venue', exact: true }).click();
  await expect(page).toHaveURL(/kategori=/);
  await expect(page.getByRole('link', { name: 'Foto A', exact: true })).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'Filter kategori' })
    .getByRole('link', { name: 'Foto & Video', exact: true })
    .click();
  await expect(page.getByRole('navigation', { name: 'Filter kategori' }).getByRole('link', { name: 'Foto & Video' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await page.getByRole('navigation', { name: 'Filter acara' }).getByRole('link', { name: 'Lamaran', exact: true }).click();
  await expect(page).toHaveURL(/kategori=.*acara=|acara=.*kategori=/);
  await expect(page.getByRole('link', { name: 'Foto A', exact: true })).toBeVisible();
});

test('chip tidak saling menghapus dan Semua hanya menghapus key barisnya', async ({ page }) => {
  await page.goto('/vendor');
  await page.getByRole('navigation', { name: 'Filter acara' }).getByRole('link', { name: 'Resepsi', exact: true }).click();
  await expect(page).toHaveURL(/acara=[0-9a-f-]{36}/);
  await chipStatus(page, 'Survei/Nego').click();
  await expect(page).toHaveURL(/acara=[0-9a-f-]{36}/);
  await expect(page).toHaveURL(/status=survei_nego/);
  await chipStatus(page, 'Semua status').click();
  await expect(page).toHaveURL(/acara=[0-9a-f-]{36}/);
  await expect(page).not.toHaveURL(/status=/);
});

test('mengetuk bagian mana pun di kartu membuka detail vendor', async ({ page }) => {
  await tambahFotoA(page);
  const id = page.url().split('/').pop()!;
  await page.goto('/vendor');
  const k = kartu(page, 'Foto A');
  const kotak = (await k.boundingBox())!;
  await page.mouse.click(kotak.x + kotak.width - 8, kotak.y + kotak.height - 8);
  await expect(page).toHaveURL(new RegExp(`/vendor/${id}$`));
});

test('filter tidak dikenal jatuh ke Semua tanpa error', async ({ page }) => {
  await page.goto('/vendor?status=apa');
  await expect(page.getByRole('heading', { level: 1, name: 'Vendor' })).toBeVisible();
  await expect(chipStatus(page, 'Semua status')).toHaveAttribute('aria-current', 'true');
});

test('status berupa kunci prototype jatuh ke Semua status tanpa error', async ({ page }) => {
  for (const nilai of ['constructor', 'toString', '__proto__']) {
    await page.goto(`/vendor?status=${nilai}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Vendor' })).toBeVisible();
    await expect(chipStatus(page, 'Semua status')).toHaveAttribute('aria-current', 'true');
    await expect(page.getByText('Gagal memuat vendor')).toHaveCount(0);
  }
});

test('kombinasi filter tanpa hasil menampilkan tampilan kosong dengan aksi', async ({ page }) => {
  const { data: a, error } = await editor
    .from('acara')
    .insert({ nama: `Uji Acara Kosong ${Date.now()}`, jenis: 'lainnya' })
    .select('id')
    .single();
  if (error) throw error;
  try {
    await page.goto(`/vendor?acara=${a.id}&status=booked`);
    await expect(page.getByText('Tidak ada vendor yang cocok dengan filter ini.')).toBeVisible();
    await page.getByRole('link', { name: 'Lihat semua vendor' }).click();
    await expect(page).toHaveURL(/\/vendor$/);
  } finally {
    await editor.from('vendor_acara').delete().eq('acara_id', a.id);
    await editor.from('acara').delete().eq('id', a.id);
  }
});

test('detail vendor: header, tab default Paket, tab tidak dikenal, dan Kontak dan catatan bisa dibuka', async ({ page }) => {
  await tambahFotoA(page);
  const awal = page.url();
  await expect(page.getByRole('link', { name: 'Kembali ke daftar vendor' })).toHaveAttribute('href', '/vendor');
  await expect(page.getByRole('link', { name: 'Ubah', exact: true })).toHaveAttribute('href', /\/vendor\/[0-9a-f-]{36}\/ubah$/);
  await expect(page.getByRole('region', { name: 'Langkah berikutnya' })).toContainText('Belum ada paket');
  const tab = page.getByRole('navigation', { name: 'Bagian vendor ini' });
  for (const alamat of [awal, `${awal}?tab=xyz`]) {
    await page.goto(alamat);
    await expect(tab.getByRole('link', { name: 'Paket' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Gagal memuat')).toHaveCount(0);
  }
  await expect(page.getByText('Kontrak bisa dicatat setelah vendor masuk Survei/Nego atau Booked.')).toHaveCount(0);
  await tab.getByRole('link', { name: 'Kontrak & Bayar' }).click();
  await expect(page).toHaveURL(/\?tab=kontrak/);
  await expect(page.getByText('Kontrak bisa dicatat setelah vendor masuk Survei/Nego atau Booked.')).toBeVisible();
  await tab.getByRole('link', { name: 'Log' }).click();
  await expect(page.getByRole('region', { name: 'Log Kontak' })).toBeVisible();

  const ringkas = page.getByText('Kontak dan catatan');
  await expect(page.getByText('6281234567890', { exact: true })).toBeHidden();
  await ringkas.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('6281234567890', { exact: true })).toBeVisible();
});

test('sheet Ubah status: fokus masuk, Escape menutup dan fokus kembali ke tombol', async ({ page }) => {
  await tambahFotoA(page);
  const pemicu = page.getByRole('button', { name: 'Ubah status' });
  const sheet = page.getByRole('dialog', { name: 'Ubah status' });
  await pemicu.click();
  await expect(sheet).toBeVisible();
  expect(await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(pemicu).toBeFocused();
});

test('tab Daftar aktif di /vendor', async ({ page }) => {
  await page.goto('/vendor');
  const tab = page.getByRole('navigation', { name: 'Bagian vendor' });
  await expect(tab.getByRole('link', { name: 'Daftar' })).toHaveAttribute('aria-current', 'page');
  await expect(tab.getByRole('link', { name: 'Komparasi' })).not.toHaveAttribute('aria-current', 'page');
});

test('375px: nama vendor 60 karakter tanpa spasi pecah baris di dalam kartu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const nama = 'Uji ' + 'X'.repeat(56); // dibersihkan oleh bersihkanVendor (hapusDataUji) di beforeEach dan afterAll
  const { data: k } = await editor.from('kategori_vendor').select('id').eq('nama', 'Venue').single();
  const { error } = await editor.from('vendor').insert({ nama, kategori_vendor_id: k!.id });
  if (error) throw error;
  await page.goto('/vendor');
  const lebih = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(lebih).toBe(false);
  const link = page.getByRole('link', { name: nama, exact: true });
  await expect(link).toBeVisible();
  const kotakKartu = (await link.locator('xpath=ancestor::li[1]').boundingBox())!;
  const kotakLink = (await link.boundingBox())!;
  expect(kotakLink.x + kotakLink.width).toBeLessThanOrEqual(kotakKartu.x + kotakKartu.width + 1);
});

test('mengubah status, termasuk Batal dari status mana saja', async ({ page }) => {
  await tambahFotoA(page);
  const sheet = page.getByRole('dialog', { name: 'Ubah status' });
  await page.getByRole('button', { name: 'Ubah status' }).click();
  await sheet.getByRole('combobox', { name: /^Status/ }).selectOption('survei_nego');
  await sheet.getByRole('button', { name: 'Simpan status' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByTestId('status-vendor')).toHaveText('Survei/Nego');
  await page.getByRole('button', { name: 'Ubah status' }).click();
  await sheet.getByRole('combobox', { name: /^Status/ }).selectOption('batal');
  await sheet.getByRole('button', { name: 'Simpan status' }).click();
  await expect(page.getByTestId('status-vendor')).toHaveText('Batal');
});

test('nomor WhatsApp tidak dikenali menampilkan petunjuk dan tersimpan apa adanya', async ({ page }) => {
  await page.goto('/vendor/baru');
  await page.getByLabel('Nama', { exact: true }).fill('Vendor Uji Wa');
  await page.getByLabel('Kategori').selectOption({ label: 'Venue' });
  await page.getByLabel('WhatsApp').fill('abc');
  await expect(page.getByText('Nomor WhatsApp tidak dikenali')).toBeVisible();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL(/\/vendor\/[0-9a-f-]{36}$/);
  await page.getByText('Kontak dan catatan').click();
  await expect(page.getByText('abc')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Chat WhatsApp' })).toHaveCount(0);
});

test('menghapus Acara yang dipakai vendor menampilkan pesan', async ({ page }) => {
  await tambahFotoA(page);
  await page.goto('/acara');
  await page.getByRole('link', { name: 'Lamaran', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus acara' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus' }).click();
  await expect(
    page.getByRole('dialog').getByText('Acara ini masih dipakai vendor. Lepas vendornya dulu.'),
  ).toBeVisible();
});

test('filter tanpa hasil menampilkan tampilan kosong', async ({ page }) => {
  await page.goto('/vendor?kategori=00000000-0000-0000-0000-000000000000');
  await expect(page.getByText('Tidak ada vendor yang cocok dengan filter ini.')).toBeVisible();
});

test('layout 375px tanpa scroll horizontal dan tap target 44px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await tambahFotoA(page);
  for (const url of [page.url(), '/vendor', '/vendor/baru']) {
    await page.goto(url);
    const lebih = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(lebih).toBe(false);
    const kecil = await page.evaluate(() =>
      [...document.querySelectorAll('main a, main button, main select')]
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.height > 0 && r.height < 44).length,
    );
    expect(kecil).toBe(0);
  }
});

test('form vendor baru di 375px: bar Simpan dan Batal terlihat tanpa scroll dan tidak melebarkan halaman', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/vendor/baru');
  const simpan = page.getByRole('button', { name: 'Simpan' });
  const batal = page.getByRole('link', { name: 'Batal' });
  await expect(simpan).toBeInViewport({ ratio: 1 });
  await expect(batal).toBeInViewport({ ratio: 1 });
  const kotak = await simpan.boundingBox();
  expect(kotak!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  await expect(page.getByRole('group', { name: 'Data vendor' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Kontak' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Acara' })).toBeVisible();
  await batal.click();
  await expect(page).toHaveURL(/\/vendor$/);
});
