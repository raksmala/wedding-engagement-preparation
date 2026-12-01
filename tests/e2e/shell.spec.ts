import { test, expect } from '@playwright/test';
import { bersihkanTest, buatEditorTest } from '../db/helpers';
import { masukSebagaiEditor } from './helpers';

const EMAIL = 'shell@test.local';

test.beforeAll(async () => {
  await buatEditorTest(EMAIL);
});

test.afterAll(async () => {
  await bersihkanTest();
});


test('shell menampilkan wordmark dan tidak melebar di 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/login');
  await expect(page.getByText('Rendy & Dinar')).toBeVisible();
  const lebar = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(lebar).toBeLessThanOrEqual(375);
});

test('navigasi bawah 375px: ikon, label, dan item aktif mengikuti path', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await masukSebagaiEditor(page, EMAIL);
  await page.goto('/acara');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  await expect(nav.getByRole('link')).toHaveText(['Beranda', 'Vendor', 'Tugas', 'Uang', 'Lainnya']);
  await expect(nav.locator('svg[aria-hidden="true"]')).toHaveCount(5);
  await expect(nav.locator('details')).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Lainnya' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('link', { name: 'Vendor' })).not.toHaveAttribute('aria-current', 'page');

  await page.goto('/komparasi');
  await expect(nav.getByRole('link', { name: 'Vendor' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('link', { name: 'Lainnya' })).not.toHaveAttribute('aria-current', 'page');

  for (const path of ['/share', '/pengaturan']) {
    await page.goto(path);
    await expect(nav.getByRole('link', { name: 'Lainnya' })).toHaveAttribute('aria-current', 'page');
  }
});
