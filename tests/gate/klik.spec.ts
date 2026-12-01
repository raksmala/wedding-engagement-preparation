// Delivery Gate (R-35): click-through hanya dengan keyboard di 375px dan 1280px untuk setiap rute gate.
// Per halaman: Tab melewati semua elemen dan mencatat elemen yang menerima fokus beserta cincin fokusnya.
// Lalu setiap tombol pembuka (bukan submit, bukan aksi yang mengubah data) ditekan Enter di halaman segar:
// fokus harus masuk ke sheet, Escape harus menutup, dan fokus harus kembali ke pembukanya.
// NON-MUTATING: tidak ada form dikirim, tidak ada konfirmasi hapus, dan semua request tulis ke app
// atau Supabase (selain GET/HEAD/OPTIONS, di semua host) dibatalkan oleh route guard, yang diuji dulu
// sebelum penyisiran dimulai. Penyisiran itu sendiri tidak menulis apa pun.
// Catatan: seed() di data.ts memang menulis ke DB dev (data uji "Uji ", dan sebelumnya juga mengubah
// Acara Resepsi asli). Itu diperbaiki: nilai asli Resepsi dicatat di seed() dan ditulis kembali
// oleh bersihkanGate().
// Hasil ditulis ke test-results/klik.json dan test-results/klik.md.
import fs from 'node:fs';
import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { EMAIL, bersihkanGate, rute, seed } from './data';
import { masukSebagaiEditor } from '../e2e/helpers';

const VIEWPORT = {
  '375px': { width: 375, height: 812 },
  '1280px': { width: 1280, height: 800 },
} as const;
type NamaViewport = keyof typeof VIEWPORT;

// Tombol yang tidak pernah ditekan Enter-nya: aksi langsung yang menulis data atau meninggalkan app.
const DILARANG = /hapus|simpan|keluar|cabut|selesai|buka lagi|batalkan|salin|kirim|unggah|google|masuk|pilih paket|logout|arsip|aktifkan|naik|turun/i;

type Henti = { urutan: number; elemen: string; cincin: boolean; gaya: string };
type Lembar = {
  pembuka: string;
  dibuka: boolean;
  fokusMasuk: string | null;
  fokusTerjebak: boolean | null;
  escapeMenutup: boolean | null;
  fokusKembali: boolean | null;
  efekLain?: string;
  judulSheet?: string;
};
type HasilHalaman = {
  path: string;
  viewport: NamaViewport;
  judul: string;
  henti: Henti[];
  lembar: Lembar[];
  galat: string[];
};
const hasil: HasilHalaman[] = [];

// Penjaga: semua request selain GET, HEAD, OPTIONS dibatalkan di semua host, kecuali yang cocok dengan
// IZIN_TULIS. Daftar izin sengaja kosong: sesi cukup pendek, jadi refresh token tidak dibutuhkan. Kalau
// suatu hari dibutuhkan, tambahkan pola yang persis (misalnya refresh token Supabase) beserta alasannya.
const IZIN_TULIS: RegExp[] = [];
let tulisDiblokir = 0;

async function pasangPenjaga(context: BrowserContext) {
  await context.route('**/*', (r) => {
    const req = r.request();
    const m = req.method();
    if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.continue();
    if (IZIN_TULIS.some((p) => p.test(req.url()))) return r.continue();
    tulisDiblokir++;
    return r.abort('blockedbyclient');
  });
}

// Uji mandiri penjaga sebelum penyisiran: POST ke localhost dan ke host Supabase palsu harus gagal
// dan terhitung diblokir. Kalau salah satunya lolos, seluruh run dibatalkan sebelum menyentuh halaman.
async function pastikanPenjaga(context: BrowserContext) {
  const page = await context.newPage();
  await page.goto('/login');
  const awal = tulisDiblokir;
  const hasil = await page.evaluate(async () => {
    const coba = (url: string) => fetch(url, { method: 'POST', mode: 'no-cors', body: 'x' }).then(() => 'lolos', () => 'diblokir');
    return [await coba('/api/uji-penjaga-klik'), await coba('https://uji-penjaga.supabase.co/rest/v1/pembayaran')];
  });
  await page.close();
  expect(hasil, 'penjaga request tulis harus memblokir POST ke localhost dan host lain').toEqual(['diblokir', 'diblokir']);
  expect(tulisDiblokir - awal).toBe(2);
}

const labelEl = `(el) => {
  const t = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('name') || el.getAttribute('value') || '').trim().replace(/\\s+/g, ' ');
  return el.tagName.toLowerCase() + (el.getAttribute('type') ? '[' + el.getAttribute('type') + ']' : '') + ' "' + t.slice(0, 50) + '"';
}`;

async function fokusSaatIni(page: Page) {
  return page.evaluate(`(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    if (el.tagName === 'NEXTJS-PORTAL') return { portal: true };
    const label = (${labelEl})(el);
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    // Sesuai :focus-visible di globals.css: outline 2px solid var(--primary) = rgb(128, 23, 44).
    const garis = s.outlineStyle === 'solid' && parseFloat(s.outlineWidth) >= 2 && s.outlineColor === 'rgb(128, 23, 44)';
    return {
      label,
      kunci: label + '|' + Math.round(r.top + window.scrollY) + '|' + Math.round(r.left),
      cincin: garis,
      gaya: 'outline ' + s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor,
      tag: el.tagName.toLowerCase(),
      tipe: el.getAttribute('type') || '',
      dalamDialog: !!el.closest('dialog'),
    };
  })()`) as Promise<null | {
    portal?: boolean;
    label: string;
    kunci: string;
    cincin: boolean;
    gaya: string;
    tag: string;
    tipe: string;
    dalamDialog: boolean;
  }>;
}

async function bukaSegar(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
}

// Satu-satunya pengecualian 404 dari origin app: dokumen halaman "tidak ditemukan" yang memang disengaja,
// yaitu rute uji /halaman-yang-tidak-ada dan id nol (00000000-...). Sumber daya lain tidak boleh 4xx.
function SENGAJA_404(url: string, path: string) {
  const u = new URL(url);
  return u.pathname === new URL(path, 'http://x').pathname && /tidak-ada|00000000/.test(path);
}

async function periksaHalaman(page: Page, path: string, viewport: NamaViewport): Promise<HasilHalaman> {
  const galat: string[] = [];
  const asal = new URL(page.url() === 'about:blank' ? 'http://localhost:3000' : page.url()).origin;
  const dengar = (m: import('@playwright/test').ConsoleMessage) => {
    // Pesan generik "Failed to load resource" tidak memuat URL, jadi dinilai lewat event response di bawah.
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) galat.push(m.text().slice(0, 200));
  };
  const jawab = (r: import('@playwright/test').Response) => {
    const st = r.status();
    const u = new URL(r.url());
    const info = `HTTP ${st} ${u.origin === asal ? '' : u.origin}${u.pathname}`;
    if (st >= 500) return galat.push(info);
    if (st >= 400 && u.origin === asal && !SENGAJA_404(r.url(), path)) galat.push(info);
  };
  const gagal = (r: import('@playwright/test').Request) => {
    // Pembatalan oleh penjaga request tulis adalah perilaku yang diharapkan.
    if (r.failure()?.errorText.includes('BLOCKED_BY_CLIENT')) return;
    // Next membatalkan prefetch dan RSC yang ditinggalkan saat navigasi.
    if (r.failure()?.errorText.includes('ERR_ABORTED')) return;
    galat.push(`request gagal ${new URL(r.url()).pathname}: ${r.failure()?.errorText}`);
  };
  page.on('console', dengar);
  page.on('response', jawab);
  page.on('requestfailed', gagal);
  page.on('pageerror', (e) => galat.push(e.message.slice(0, 200)));
  page.on('dialog', (d) => void d.dismiss());

  await bukaSegar(page, path);
  const judul = await page.title();

  // Lintasan 1: Tab melewati semua elemen, catat fokus dan cincinnya.
  const henti: Henti[] = [];
  const kandidat: { urutan: number; label: string }[] = [];
  const sudah = new Set<string>();
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const f = await fokusSaatIni(page);
    if (!f || f.portal || sudah.has(f.kunci)) break;
    sudah.add(f.kunci);
    henti.push({ urutan: i + 1, elemen: f.label, cincin: f.cincin, gaya: f.gaya });
    const submit = f.tipe === 'submit';
    if ((f.tag === 'button' || f.tag === 'summary') && !submit && !f.dalamDialog && !DILARANG.test(f.label)) {
      kandidat.push({ urutan: i + 1, label: f.label });
    }
  }

  // Lintasan 2: tiap pembuka potensial ditekan Enter di halaman segar.
  const lembar: Lembar[] = [];
  for (const k of kandidat) {
    await bukaSegar(page, path);
    let f = null;
    for (let i = 0; i < k.urutan; i++) {
      await page.keyboard.press('Tab');
      f = await fokusSaatIni(page);
    }
    if (!f || f.label !== k.label) {
      lembar.push({ pembuka: k.label, dibuka: false, fokusMasuk: null, fokusTerjebak: null, escapeMenutup: null, fokusKembali: null, efekLain: `urutan Tab bergeser (dapat ${f?.label ?? 'body'})` });
      continue;
    }
    await page.evaluate(() => document.activeElement?.setAttribute('data-klik-pemicu', '1'));
    const url0 = page.url();
    const teks0 = await page.evaluate(() => ({ n: document.body.innerText.length, f: document.querySelectorAll('form').length, d: document.querySelectorAll('details[open]').length }));
    const blokir0 = tulisDiblokir;
    await page.keyboard.press('Enter');
    await page.waitForTimeout(450);
    const terbuka = await page.evaluate(() => !!document.querySelector('dialog[open]'));
    if (!terbuka) {
      const teks1 = await page.evaluate(() => ({ n: document.body.innerText.length, f: document.querySelectorAll('form').length, d: document.querySelectorAll('details[open]').length }));
      const fo = await fokusSaatIni(page);
      const ubah = teks1.f !== teks0.f ? 'form inline muncul' : teks1.d !== teks0.d ? 'details berubah buka/tutup' : teks1.n !== teks0.n ? 'isi halaman berubah' : 'tidak ada perubahan';
      const efek =
        (page.url() !== url0 ? `navigasi ke ${new URL(page.url()).pathname}${new URL(page.url()).search}` : `tanpa sheet, ${ubah}`) +
        `; fokus sesudah: ${fo ? fo.label : 'body (fokus hilang)'}` +
        (tulisDiblokir > blokir0 ? '; request tulis dibatalkan penjaga' : '');
      // Form inline: Batal (type=button, tidak menulis data) harus mengembalikan fokus ke pembuka.
      if (teks1.f !== teks0.f) {
        const batal = page.getByRole('button', { name: 'Batal', exact: true });
        if (await batal.count()) {
          await batal.first().focus();
          await page.keyboard.press('Enter');
          await page.waitForTimeout(300);
          // Tombol pembuka dipasang ulang saat form menutup, jadi dikenali dari labelnya.
          const balik = (await fokusSaatIni(page))?.label === k.label;
          lembar.push({ pembuka: k.label, dibuka: false, fokusMasuk: null, fokusTerjebak: null, escapeMenutup: null, fokusKembali: null, efekLain: `${efek}; Batal menutup form, fokus kembali ke pembuka: ${balik}` });
          continue;
        }
      }
      lembar.push({ pembuka: k.label, dibuka: false, fokusMasuk: null, fokusTerjebak: null, escapeMenutup: null, fokusKembali: null, efekLain: efek });
      continue;
    }
    const masuk = await fokusSaatIni(page);
    const judulSheet = (await page.locator('dialog[open] h2').first().innerText()).trim();
    // Tab beberapa kali: fokus tidak boleh keluar dari sheet (showModal membuat sisa halaman inert).
    let terjebak = true;
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      const x = await fokusSaatIni(page);
      // Fokus boleh lepas ke body (UI browser) setelah elemen terakhir sheet, tapi tidak boleh ke isi halaman di balik sheet.
      if (x && !x.dalamDialog) terjebak = false;
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    const tertutup = await page.evaluate(() => !document.querySelector('dialog[open]'));
    const kembali = await page.evaluate(() => document.activeElement?.getAttribute('data-klik-pemicu') === '1');
    lembar.push({
      pembuka: k.label,
      dibuka: true,
      judulSheet,
      fokusMasuk: masuk && masuk.dalamDialog ? masuk.label : null,
      fokusTerjebak: terjebak,
      escapeMenutup: tertutup,
      fokusKembali: kembali,
    });
  }
  page.off('console', dengar);
  page.off('response', jawab);
  page.off('requestfailed', gagal);
  return { path, viewport, judul, henti, lembar, galat };
}

function tulisMarkdown() {
  const baris: string[] = ['# Hasil klik keyboard (Tab, Enter, Escape)', ''];
  for (const h of hasil) {
    const tanpaCincin = h.henti.filter((x) => !x.cincin);
    baris.push(`## ${h.viewport} ${h.path}`, `Judul: ${h.judul}. Berhenti Tab: ${h.henti.length}. Tanpa cincin: ${tanpaCincin.length}. Sheet: ${h.lembar.filter((l) => l.dibuka).length} dari ${h.lembar.length} pembuka.`, '');
    for (const x of h.henti) baris.push(`- Tab ${x.urutan}: ${x.elemen} (cincin: ${x.cincin ? x.gaya : 'TIDAK TERLIHAT'})`);
    for (const l of h.lembar) {
      baris.push(
        l.dibuka
          ? `- Enter ${l.pembuka}: sheet terbuka, fokus masuk ${l.fokusMasuk ?? 'LUAR SHEET'}, terjebak di sheet ${l.fokusTerjebak}, Escape menutup ${l.escapeMenutup}, fokus kembali ${l.fokusKembali}`
          : `- Enter ${l.pembuka}: ${l.efekLain}`,
      );
    }
    for (const g of h.galat) baris.push(`- console error: ${g}`);
    baris.push('');
  }
  fs.writeFileSync('test-results/klik.md', baris.join('\n'));
}

test.describe.configure({ mode: 'serial' });
test.setTimeout(45 * 60_000);

test.beforeAll(async () => {
  await seed();
});

test.afterAll(async () => {
  fs.mkdirSync('test-results', { recursive: true });
  fs.writeFileSync('test-results/klik.json', JSON.stringify(hasil, null, 2));
  tulisMarkdown();
  if (process.env.GATE_KEEP !== '1') await bersihkanGate();
});

for (const viewport of Object.keys(VIEWPORT) as NamaViewport[]) {
  test(`klik keyboard di ${viewport}`, async ({ browser }) => {
    const masuk = await browser.newContext({ viewport: VIEWPORT[viewport] });
    const awal = await masuk.newPage();
    await masukSebagaiEditor(awal, EMAIL);
    await awal.close();
    await pasangPenjaga(masuk);
    await pastikanPenjaga(masuk);
    const tamu = await browser.newContext({ viewport: VIEWPORT[viewport] });
    await pasangPenjaga(tamu);
    await pastikanPenjaga(tamu);
    for (const r of rute()) {
      const page = r.publik ? await tamu.newPage() : await masuk.newPage();
      hasil.push(await periksaHalaman(page, r.path, viewport));
      await page.close();
    }
    await masuk.close();
    await tamu.close();
  });
}

// Pembuka yang boleh tidak membuka sheet, disebut eksplisit: ringkasan details, dan dua tombol di tab
// Kontrak yang membuka form inline (fokus dan Batal-nya dites di bawah).
function bolehBukanSheet(l: Lembar) {
  return l.pembuka.startsWith('summary ') || (/Ubah harga per acara|Ubah data kontrak/.test(l.pembuka) && !!l.efekLain?.includes('form inline muncul'));
}

// Judul sheet yang wajib terbuka sedikitnya sekali per viewport. Datanya dari seed(), jadi tidak
// bergantung pada isi DB dev. Menjaga lantai: pembuka yang berhenti membuka sheet membuat test gagal.
const SHEET_WAJIB = [
  'Tandai dibayar',
  'Ubah status',
  'Tambah pembayaran',
  'Catat kontak',
  'Buat follow-up',
  'Tambah tugas',
  'Ubah tugas',
  'Buat link',
  'Tambah pihak',
  'Tambah kategori',
  'Tambah komponen',
  /^Ubah nama /,
];

test('keyboard: fokus terlihat dan sheet menjaga fokus di semua rute', () => {
  // Tanpa penyisiran (misalnya test ini dijalankan sendirian lewat --grep) tidak boleh lolos kosong.
  expect(hasil.length, 'penyisiran belum berjalan; jalankan bersama test klik keyboard').toBe(rute().length * 2);
  const temuan: string[] = [];
  for (const v of Object.keys(VIEWPORT)) {
    const judul = hasil.filter((h) => h.viewport === v).flatMap((h) => h.lembar.filter((l) => l.dibuka).map((l) => l.judulSheet ?? ''));
    for (const w of SHEET_WAJIB) {
      if (!judul.some((j) => (typeof w === 'string' ? j === w : w.test(j)))) temuan.push(`${v}: tidak ada sheet "${w}" yang terbuka`);
    }
  }
  for (const h of hasil) {
    for (const x of h.henti) if (!x.cincin) temuan.push(`${h.viewport} ${h.path}: tanpa cincin fokus (${x.gaya}) pada ${x.elemen}`);
    for (const l of h.lembar) {
      if (!l.dibuka) {
        if (!bolehBukanSheet(l)) temuan.push(`${h.viewport} ${h.path}: pembuka ${l.pembuka} tidak membuka sheet (${l.efekLain})`);
        // Form inline yang menggantikan tombolnya tidak boleh membuang fokus keyboard ke body.
        if (l.efekLain?.includes('fokus kembali ke pembuka: false')) temuan.push(`${h.viewport} ${h.path}: fokus tidak kembali setelah Batal pada ${l.pembuka}`);
        if (l.efekLain?.includes('form inline muncul') && l.efekLain.includes('fokus hilang')) temuan.push(`${h.viewport} ${h.path}: fokus hilang setelah Enter pada ${l.pembuka}`);
        continue;
      }
      if (!l.fokusMasuk) temuan.push(`${h.viewport} ${h.path}: fokus tidak masuk sheet ${l.pembuka}`);
      if (!l.fokusTerjebak) temuan.push(`${h.viewport} ${h.path}: fokus keluar dari sheet ${l.pembuka}`);
      if (!l.escapeMenutup) temuan.push(`${h.viewport} ${h.path}: Escape tidak menutup sheet ${l.pembuka}`);
      if (!l.fokusKembali) temuan.push(`${h.viewport} ${h.path}: fokus tidak kembali ke ${l.pembuka}`);
    }
    for (const g of h.galat) temuan.push(`${h.viewport} ${h.path}: ${g}`);
  }
  expect(temuan, temuan.join('\n')).toEqual([]);
});
