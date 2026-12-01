import Link from 'next/link';
import { notFound } from 'next/navigation';
import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr';
import { KepalaHalaman } from '@/components/KepalaHalaman';
import { StatusLabel } from '@/components/StatusLabel';
import { Tab } from '@/components/Tab';
import { embedSatu } from '@/lib/embed';
import { bacaPilihan } from '@/lib/filterUrl';
import { langkahBerikutnya } from '@/lib/langkahVendor';
import { createClient } from '@/lib/supabase/server';
import { formatTanggalJamWib, hariIniJakarta } from '@/lib/tanggal';
import { linkWhatsApp } from '@/lib/whatsapp';
import { urlLampiran } from '@/lib/urlLampiran';
import { adalahUuid } from '@/lib/validasi';
import type { TipeKomponen } from '@/lib/komponen';
import { DaftarPaket } from './DaftarPaket';
import { LangkahBerikutnya } from './LangkahBerikutnya';
import { SeksiKontrak } from './kontrak/SeksiKontrak';
import { SeksiLogKontak } from './log/SeksiLogKontak';
import { UbahStatus } from './UbahStatus';

const TAB = ['paket', 'kontrak', 'log'] as const;

export default async function VendorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  if (!adalahUuid(id)) notFound();
  const sp = await searchParams;

  const supabase = await createClient();
  const { data: v, error } = await supabase
    .from('vendor')
    .select(
      'id, nama, status, kategori_vendor_id, nama_kontak, whatsapp, instagram, link, catatan, diubah_pada, diubah_oleh, kategori_vendor(nama), vendor_acara(acara(id, nama))',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error('Gagal memuat vendor');
  if (!v) notFound();

  let pengubah: string | null = null;
  if (v.diubah_oleh) {
    const { data: editor } = await supabase.from('editor').select('nama').eq('id', v.diubah_oleh).maybeSingle();
    pengubah = editor?.nama ?? null;
  }

  const [kontrakRes, jumlahPaketRes] = await Promise.all([
    supabase.from('kontrak').select('id').eq('vendor_id', v.id).maybeSingle(),
    supabase.from('paket').select('id', { count: 'exact', head: true }).eq('vendor_id', v.id),
  ]);
  if (kontrakRes.error || jumlahPaketRes.error) throw new Error('Gagal memuat vendor');
  const kontrakId = kontrakRes.data?.id ?? null;

  const [ringkasanRes, terjadwalRes] = kontrakId
    ? await Promise.all([
        supabase.from('ringkasan_kontrak').select('sisa, lunas').eq('kontrak_id', kontrakId).maybeSingle(),
        supabase
          .from('pembayaran')
          .select('jenis, nominal, jatuh_tempo')
          .eq('kontrak_id', kontrakId)
          .eq('status', 'terjadwal')
          .not('jatuh_tempo', 'is', null),
      ])
    : [null, null];
  if (ringkasanRes?.error || terjadwalRes?.error) throw new Error('Gagal memuat vendor');

  const ringkasan = ringkasanRes?.data;
  const langkah = langkahBerikutnya(
    {
      status: v.status,
      jumlahPaket: jumlahPaketRes.count ?? 0,
      kontrak: kontrakId ? { sisa: Number(ringkasan?.sisa ?? 0), lunas: ringkasan?.lunas ?? false } : null,
      terjadwal: (terjadwalRes?.data ?? []).map((p) => ({
        jenis: p.jenis,
        nominal: Number(p.nominal),
        jatuh_tempo: p.jatuh_tempo as string,
      })),
    },
    hariIniJakarta(),
  );

  const tab = bacaPilihan(sp.tab, TAB, kontrakId ? 'kontrak' : 'paket');
  const hrefTab = (t: (typeof TAB)[number]) => `/vendor/${v.id}?tab=${t}`;

  const linkWa = v.whatsapp ? linkWhatsApp(v.whatsapp) : null;
  const linkAman = v.link && /^https?:\/\//i.test(v.link) ? v.link : null;
  const namaAcara = v.vendor_acara.map((r) => embedSatu(r.acara)?.nama).filter((n): n is string => !!n);

  const kategori = embedSatu(v.kategori_vendor)?.nama ?? '-';
  const adaKontak = !!(v.nama_kontak || v.whatsapp || v.instagram || v.link || v.catatan);

  return (
    <>
      <KepalaHalaman judul={v.nama} kembali={{ href: '/vendor', label: 'Kembali ke daftar vendor' }} />
      <p className="baris-status">
        <span data-testid="status-vendor">
          <StatusLabel status={v.status} />
        </span>
        <span className="label-kecil">
          {kategori}
          {namaAcara.length > 0 ? ` · ${namaAcara.join(', ')}` : ' · Belum terhubung ke acara'}
        </span>
      </p>

      <div className="baris-tombol baris-aksi-vendor">
        {linkWa && (
          <a href={linkWa} target="_blank" rel="noopener noreferrer" className="tombol-utama">
            <WhatsappLogo size={20} aria-hidden="true" />
            Chat WhatsApp
          </a>
        )}
        <Link href={`/vendor/${v.id}/ubah`} className="tombol-sekunder">
          Ubah
        </Link>
        <UbahStatus id={v.id} status={v.status} />
      </div>

      <LangkahBerikutnya vendorId={v.id} langkah={langkah} />

      <details className="kartu kontak-catatan">
        <summary>Kontak dan catatan</summary>
        {adaKontak ? (
          <dl className="rincian">
            {v.nama_kontak && (
              <div>
                <dt>Nama kontak</dt>
                <dd>{v.nama_kontak}</dd>
              </div>
            )}
            {v.whatsapp && (
              <div>
                <dt>WhatsApp</dt>
                <dd>{v.whatsapp}</dd>
              </div>
            )}
            {v.instagram && (
              <div>
                <dt>Instagram</dt>
                <dd>{v.instagram}</dd>
              </div>
            )}
            {v.link && (
              <div>
                <dt>Link</dt>
                <dd>
                  {linkAman ? (
                    <a href={linkAman} target="_blank" rel="noopener noreferrer" className="tautan-aksi">
                      {v.link}
                    </a>
                  ) : (
                    v.link
                  )}
                </dd>
              </div>
            )}
            {v.catatan && (
              <div>
                <dt>Catatan</dt>
                <dd>{v.catatan}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="teks-lembut">Belum ada kontak atau catatan. Isi lewat tombol Ubah.</p>
        )}
      </details>

      <Tab
        label="Bagian vendor ini"
        item={[
          { href: hrefTab('paket'), label: 'Paket', aktif: tab === 'paket' },
          { href: hrefTab('kontrak'), label: 'Kontrak & Bayar', aktif: tab === 'kontrak' },
          { href: hrefTab('log'), label: 'Log', aktif: tab === 'log' },
        ]}
      />

      <div id="isi-tab">
        {tab === 'paket' && <TabPaket vendorId={v.id} kategoriId={v.kategori_vendor_id} />}
        {tab === 'kontrak' && <SeksiKontrak vendorId={v.id} status={v.status} />}
        {tab === 'log' && <SeksiLogKontak vendorId={v.id} />}
      </div>

      <p className="jejak-audit">
        Terakhir diubah oleh {pengubah ?? 'Editor tidak dikenal'}, {formatTanggalJamWib(v.diubah_pada)}
      </p>
    </>
  );
}

async function TabPaket({ vendorId, kategoriId }: { vendorId: string; kategoriId: string }) {
  const supabase = await createClient();
  const [paket, komponen] = await Promise.all([
    supabase
      .from('paket')
      .select(
        'id, nama, harga, syarat_dp, lain_lain, catatan, status, lampiran, nilai_komponen(komponen_id, nilai)',
      )
      .eq('vendor_id', vendorId)
      .order('dibuat_pada'),
    supabase
      .from('komponen')
      .select('id, nama, tipe, satuan')
      .eq('kategori_vendor_id', kategoriId)
      .order('urutan')
      .order('nama'),
  ]);
  if (paket.error || komponen.error) throw new Error('Gagal memuat paket');
  const urlBerkas = await urlLampiran(
    supabase,
    paket.data.flatMap((p) => p.lampiran),
  );

  return (
    <>
      <p>
        <Link href={`/komparasi/${kategoriId}`} className="tautan-aksi">
          Bandingkan paket di kategori ini
        </Link>
      </p>
      <DaftarPaket
        vendorId={vendorId}
        paket={paket.data}
        komponen={komponen.data.map((k) => ({ ...k, tipe: k.tipe as TipeKomponen }))}
        url={urlBerkas}
      />
    </>
  );
}
