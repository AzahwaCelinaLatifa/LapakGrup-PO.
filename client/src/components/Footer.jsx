import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MessageCircle, Sparkle } from 'lucide-react';
import { api } from '../services/api';

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function Zigzag() {
  return (
    <svg viewBox="0 0 120 12" width="120" height="12" className="text-turmeric/50" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
      <path d="M2 10 L12 2 L22 10 L32 2 L42 10 L52 2 L62 10 L72 2 L82 10 L92 2 L102 10 L112 2 L118 10" />
    </svg>
  );
}

export default function Footer() {
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    api('/products/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function pilihKategori(slug) {
    navigate(slug ? `/?category=${encodeURIComponent(slug)}` : '/', { replace: false });
    requestAnimationFrame(() => {
      const el = document.getElementById('katalog');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  return (
    <footer className="border-t-[6px] border-turmeric bg-ink text-cream">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 md:grid-cols-3">
        <div>
          <div className="inline-flex items-center gap-2 border-2 border-cream bg-turmeric px-3 py-2 font-grotesk text-sm font-bold uppercase tracking-widest text-ink shadow-[3px_3px_0px_#FAF7F0]">
            <Sparkle size={16} strokeWidth={2.5} strokeLinecap="square" />
            LAPAKGRUP.PO
          </div>
          <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-cream/70">
            Etalase pre-order terpusat untuk komunitas dan grup WhatsApp. Semua lapak anggota tampil rapi dalam satu halaman: harga jelas, tanggal ready pasti, pesanan langsung ke WhatsApp pelapak pemilik produknya.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 border-2 border-cream px-3 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-widest text-mintlive">
            <span className="live-dot h-3 w-3 rounded-full border-2 border-cream bg-mintlive" />
            Open Kloter
          </span>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-turmeric">Jelajah Kategori</h3>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            <li>
              <button
                type="button"
                onClick={() => pilihKategori('')}
                className="w-full border-2 border-cream/60 px-2.5 py-1.5 text-left font-grotesk text-[11px] font-bold uppercase tracking-wide text-cream/80 transition-all duration-150 hover:-translate-y-0.5 hover:border-cream"
              >
                Semua Kategori
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.category}>
                <button
                  type="button"
                  onClick={() => pilihKategori(c.category)}
                  className="w-full border-2 border-cream/60 px-2.5 py-1.5 text-left font-grotesk text-[11px] font-bold uppercase tracking-wide text-cream/80 transition-all duration-150 hover:-translate-y-0.5 hover:border-cream"
                >
                  {kategoriLabel(c.category)} ({c.total})
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] font-medium text-cream/50">
            Klik kategori untuk memfilter etalase dan kembali ke daftar produk.
          </p>
        </div>

        <div>
          <h3 className="font-grotesk text-sm font-bold uppercase tracking-widest text-turmeric">Jadwal Pelapak</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-cream text-turmeric">
                <CalendarDays size={14} strokeWidth={2.5} strokeLinecap="square" />
              </span>
              <div>
                <p className="font-grotesk text-xs font-bold uppercase tracking-wide">Jadwal per pelapak</p>
                <p className="text-xs font-medium text-cream/70">
                  Jadwal tutup PO &amp; tanggal ready mengikuti masing-masing pelapak di setiap kartu produk.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-cream text-turmeric">
                <Sparkle size={14} strokeWidth={2.5} strokeLinecap="square" />
              </span>
              <div>
                <p className="font-grotesk text-xs font-bold uppercase tracking-wide">Punya lapak sendiri?</p>
                <p className="text-xs font-medium text-cream/70">Daftar akun pelapak dan pasang produk PO kamu di etalase ini.</p>
              </div>
            </li>
          </ul>
          <a
            href={`https://wa.me/6281110002001?text=${encodeURIComponent('Halo admin LapakGrup PO, saya mau tanya-tanya soal etalase PO saat ini.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 border-2 border-cream bg-waprope px-4 py-2.5 font-grotesk text-xs font-bold uppercase tracking-widest text-white shadow-[3px_3px_0px_#FAF7F0] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <MessageCircle size={16} strokeWidth={2.5} strokeLinecap="square" />
            Tanya Admin Grup
          </a>
        </div>
      </div>

      <div className="border-t-2 border-cream/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-5 sm:px-8">
          <p className="font-grotesk text-xs font-bold uppercase tracking-widest text-cream/80">
            LapakGrup PO — Etalase Komunitas
          </p>
          <Zigzag />
        </div>
      </div>
    </footer>
  );
}
