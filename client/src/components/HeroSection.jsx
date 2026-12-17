import { useState } from 'react';
import { CalendarDays, ClipboardList, MessageCircle, Store, X } from 'lucide-react';

function scrollToKatalog() {
  const el = document.getElementById('katalog');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function CaraIkutPOModal({ open, onClose }) {
  if (!open) return null;
  const langkah = [
    ['01', 'Pilih item', 'Telusuri etalase, gunakan pencarian dan filter kategori.'],
    ['02', 'Atur varian & jumlah', 'Pilih varian atau tambahan dan jumlah beli; total harga terhitung otomatis.'],
    ['03', 'Cek tanggal Ready', 'Periode PO dan tanggal ready tertera pada setiap kartu produk.'],
    ['04', 'Pesan via WA pelapak', 'Pesan otomatis terkirim ke WhatsApp pelapak pemilik produknya.'],
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl border-2 border-ink bg-cream p-5 shadow-[6px_6px_0px_#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3">
          <h3 className="font-grotesk text-lg font-bold uppercase tracking-wide">Cara Ikut PO</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-ink bg-white transition-colors hover:bg-pastelred"
          >
            <X size={18} strokeWidth={2.5} strokeLinecap="square" />
          </button>
        </div>
        <ol className="mt-4 space-y-3">
          {langkah.map(([no, judul, isi]) => (
            <li key={no} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-ink font-grotesk text-xs font-bold text-cream">
                {no}
              </span>
              <div>
                <p className="font-grotesk text-sm font-bold uppercase tracking-wide">{judul}</p>
                <p className="text-xs font-medium leading-snug text-ink/70">{isi}</p>
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            onClose();
            scrollToKatalog();
          }}
          className="mt-5 w-full rounded-lg border-2 border-ink bg-turmeric px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Mulai Jelajah Etalase
        </button>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section className="relative overflow-hidden bg-cream">
      <div className="dot-grid-bg pointer-events-none absolute inset-0 opacity-[0.06]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-14">
        {/* Kolom kiri */}
        <div className="lg:col-span-7">
          <span className="inline-block rounded-md border-2 border-ink bg-turmeric px-3 py-1 font-grotesk text-[10px] font-bold uppercase tracking-[0.2em]">
            Etalase Resmi PO Komunitas
          </span>
          <h1 className="mt-4 font-grotesk text-4xl font-bold leading-none tracking-tight sm:text-5xl lg:text-6xl">
            LAPAKGRUP PO.
          </h1>
          <p className="mt-3 max-w-md text-sm font-medium leading-relaxed text-[#52525B]">
            Semua lapak komunitas dalam satu etalase: harga transparan, tanggal ready jelas,
            pesanan langsung ke WhatsApp pelapaknya.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={scrollToKatalog}
              className="rounded-lg border-2 border-ink bg-turmeric px-5 py-2.5 font-grotesk text-xs font-bold uppercase tracking-wide transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Jelajahi Katalog PO
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-lg border-2 border-ink bg-white px-5 py-2.5 font-grotesk text-xs font-bold uppercase tracking-wide transition-all duration-150 hover:-translate-y-0.5 hover:bg-butter active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Cara Ikut PO
            </button>
          </div>
        </div>

        {/* Kolom kanan: Tiket Etalase */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border-2 border-ink bg-white p-4 shadow-[5px_5px_0px_#18181B]">
            <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] pb-3">
              <p className="font-grotesk text-[11px] font-bold uppercase tracking-widest">Tiket Etalase</p>
              <span className="rounded-md border-2 border-ink bg-mint px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-widest">
                Open Kloter
              </span>
            </div>

            <ul className="mt-3 space-y-3">
              {[
                ['01', ClipboardList, 'Pilih Item', 'Cari dan filter produk PO sesuai kebutuhan.'],
                ['02', Store, 'Atur Varian & Jumlah', 'Tambahan dan jumlah beli, total harga otomatis.'],
                ['03', MessageCircle, 'Pesan via WA Pelapak', 'Order terkirim langsung ke pelapak produknya.'],
              ].map(([no, Ikon, judul, isi]) => {
                const IkonKomponen = Ikon;
                return (
                  <li key={no} className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-ink text-cream">
                      <IkonKomponen size={14} strokeWidth={2.5} strokeLinecap="square" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-grotesk text-sm font-bold uppercase tracking-wide">{judul}</p>
                      <p className="text-xs font-medium leading-snug text-[#52525B]">{isi}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-butter px-3 py-2">
              <CalendarDays size={14} strokeWidth={2.5} strokeLinecap="square" className="shrink-0" />
              <p className="text-xs font-medium text-ink/80">
                Jadwal tutup PO &amp; ready mengikuti masing-masing pelapak.
              </p>
            </div>
          </div>
        </div>
      </div>

      <CaraIkutPOModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}
