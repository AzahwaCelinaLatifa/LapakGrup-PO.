import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Plus } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Footer() {
  const [categories, setCategories] = useState([]);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    api('/products/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data.categories || []);
      })
      .catch(() => { });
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
    <footer className="border-t-4 border-turmeric bg-ink pt-10 pb-6 text-cream">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 sm:px-8 md:grid-cols-12">
        {/* Kolom 1: Brand */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-turmeric bg-turmeric font-grotesk text-sm font-bold text-ink shadow-[3px_3px_0px_rgba(250,247,240,0.85)]">
              .PO
            </span>
            <span className="font-grotesk text-base font-bold uppercase tracking-widest">LAPAKGRUP.PO</span>
          </div>
          <p className="mt-3 max-w-xs text-sm font-medium leading-relaxed text-cream/60">
            Etalase pre-order terpusat untuk komunitas dan grup WhatsApp, dari warga untuk warga.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border-2 border-turmeric px-3 py-1 font-grotesk text-[10px] font-bold uppercase tracking-widest text-mintlive shadow-[3px_3px_0px_rgba(250,247,240,0.85)]">
            <span className="live-dot h-2.5 w-2.5 rounded-full border border-cream/60 bg-mintlive" />
            Open Kloter
          </span>
        </div>

        {/* Kolom 2: Kategori */}
        <div className="md:col-span-4">
          <h3 className="font-grotesk text-[11px] font-bold uppercase tracking-widest text-cream/80">Kategori Etalase</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => pilihKategori('')}
              className="rounded-lg border-2 border-zinc-700 px-3 py-1.5 text-xs font-medium text-cream/70 transition-all duration-150 hover:-translate-y-0.5 hover:border-turmeric hover:bg-turmeric hover:text-ink"
            >
              Semua Kategori
            </button>
            {categories.map((c) => (
              <button
                key={c.category}
                type="button"
                onClick={() => pilihKategori(c.category)}
                className="rounded-lg border-2 border-zinc-700 px-3 py-1.5 text-xs font-medium text-cream/70 transition-all duration-150 hover:-translate-y-0.5 hover:border-turmeric hover:bg-turmeric hover:text-ink"
              >
                {kategoriLabel(c.category)}
              </button>
            ))}
          </div>
        </div>

        {/* Kolom 3: Aksi pelapak & admin */}
        <div className="md:col-span-3">
          <h3 className="font-grotesk text-[11px] font-bold uppercase tracking-widest text-cream/80">Punya Lapak Sendiri?</h3>
          <p className="mt-3 text-xs font-medium leading-relaxed text-cream/60">
            Pasang produk PO kamu di etalase ini dan pantau klik order pembeli.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-[#FACC15] bg-[#FACC15] px-3 py-2 font-grotesk text-[11px] font-bold uppercase tracking-wide text-ink shadow-[3px_3px_0px_rgba(250,247,240,0.85)] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <Plus size={14} strokeWidth={2.5} strokeLinecap="square" />
              Buka Lapak
            </Link>
            <a
              href={`https://wa.me/6281110002001?text=${encodeURIComponent('Halo admin LapakGrup PO, saya mau tanya-tanya soal etalase PO saat ini.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border-2 border-cream/80 px-3 py-2 font-grotesk text-[11px] font-bold uppercase tracking-wide text-cream transition-all duration-150 hover:-translate-y-0.5 hover:border-turmeric hover:text-turmeric active:translate-x-[2px] active:translate-y-[2px]"
            >
              <MessageCircle size={14} strokeWidth={2.5} strokeLinecap="square" />
              Tanya Admin Grup
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar bersih */}
      <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t border-zinc-800 px-5 pt-5 sm:px-8">
        <p className="text-xs font-medium text-cream/60">© 2026 LAPAKGRUP.PO — Etalase Pre-Order Komunitas</p>
        <p className="text-xs font-medium text-cream/60">Transaksi langsung ke WhatsApp masing-masing pelapak</p>
      </div>
    </footer>
  );
}
