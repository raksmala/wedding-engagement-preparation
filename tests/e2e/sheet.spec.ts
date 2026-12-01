import { test, expect } from '@playwright/test';
import type { SupabaseClient } from '@supabase/supabase-js';
import { bersihkanTest, buatEditorTest } from '../db/helpers';
import { masukSebagaiEditor } from './helpers';

const EMAIL = 'sheet@test.local';
const NAMA = 'Acara Uji Sheet';

let editor: SupabaseClient;
let idAcara: string;

async function hapusAcaraUji() {
  const { error } = await editor.from('acara').delete().eq('nama', NAMA);
  if (error) throw error;
}

test.beforeAll(async () => {
  editor = await buatEditorTest(EMAIL);
  await hapusAcaraUji();
  const { data, error } = await editor.from('acara').insert({ nama: NAMA, jenis: 'lainnya' }).select('id').single();
  if (error) throw error;
  idAcara = data.id;
});

test.beforeEach(async ({ page }) => {
  await masukSebagaiEditor(page, EMAIL);
});

test.afterAll(async () => {
  await hapusAcaraUji();
  await bersihkanTest();
});

test('dialog menempel di bawah layar 375px, Escape menutup dan fokus kembali ke pemicu', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(`/acara/${idAcara}`);
  const pemicu = page.getByRole('button', { name: 'Hapus acara' });
  await pemicu.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // tunggu animasi masuk selesai
  await expect
    .poll(async () => {
      const kotak = await dialog.boundingBox();
      return kotak ? Math.abs(kotak.y + kotak.height - 667) <= 1 : false;
    })
    .toBe(true);
  const kotak = (await dialog.boundingBox())!;
  expect(kotak.width).toBeGreaterThanOrEqual(374);
  const fokusDiDalam = await page.evaluate(() =>
    document.querySelector('dialog')?.contains(document.activeElement),
  );
  expect(fokusDiDalam).toBe(true);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(pemicu).toBeFocused();
});

test('isi sheet bisa digulir saat layar pendek', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 400 });
  await page.goto(`/acara/${idAcara}`);
  await page.getByRole('button', { name: 'Hapus acara' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  // Isi dibuat lebih tinggi dari layar, seperti form panjang dengan keyboard HP terbuka.
  await dialog.evaluate((el) => {
    const isi = document.createElement('div');
    isi.style.height = '800px';
    el.insertBefore(isi, el.querySelector('.baris-tombol'));
  });
  const ukuran = await dialog.evaluate((el) => ({ scroll: el.scrollHeight, klien: el.clientHeight }));
  expect(ukuran.scroll).toBeGreaterThan(ukuran.klien);
  const kotak = (await dialog.boundingBox())!;
  expect(kotak.height).toBeLessThanOrEqual(400);
  const terakhir = dialog.getByRole('button', { name: 'Batal' });
  await expect(terakhir).not.toBeInViewport();
  await terakhir.scrollIntoViewIfNeeded();
  await expect(terakhir).toBeInViewport();
});
