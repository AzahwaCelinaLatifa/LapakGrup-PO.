import { useState } from 'react';
import { Clock3, Sparkle, X } from 'lucide-react';

function scrollToKatalog() {
  const el = document.getElementById('katalog');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Zigzag() {
  return (
    <svg viewBox="0 0 120 12" width="120" height="12" className="mt-8 text-ink/40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
      <path d="M2 10 L12 2 L22 10 L32 2 L42 10 L52 2 L62 10 L72 2 L82 10 L92 2 L102 10 L112 2 L118 10" />
    </svg>
  );
}

function CaraIkutPOModal({ open, onClose }) {
  if (!open) return null;
  const langkah = [
    ['01', 'Pilih item', 'Telusuri etalase, gunakan pencarian dan filter kategori.'],
    ['02', 'Atur varian & jumlah', 'Pilih varian atau tambahan dan jumlah beli; total harga terhitung otomatis.'],
    ['03', 'Cek tanggal Ready', 'Periode PO dan tanggal ready tertera pada setiap kartu produk.'],
    ['04', 'Klik order WA', 'Pesan otomatis terkirim ke WhatsApp pelapak pemilik produknya.'],
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl border-2 border-ink bg-cream p-5 shadow-[6px_6px_0px_#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-ink pb-3">
          <h3 className="font-grotesk text-lg font-bold uppercase tracking-wide">Cara Ikut PO</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B] transition-colors hover:bg-pastelred"
          >
            <X size={18} strokeWidth={2.5} strokeLinecap="square" />
          </button>
        </div>
        <ol className="mt-4 space-y-3">
          {langkah.map(([no, judul, isi]) => (
            <li key={no} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-ink font-grotesk text-xs font-bold text-cream shadow-[2px_2px_0px_#18181B]">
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
          className="mt-5 w-full border-2 border-ink bg-turmeric px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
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
      <div className="dot-grid-bg pointer-events-none absolute inset-0 opacity-[0.07]" />
      <Sparkle className="spin-slow absolute right-[8%] top-10 hidden text-turmeric drop-shadow-[3px_3px_0px_#18181B] lg:block" size={30} strokeWidth={2.5} />
      <Sparkle className="absolute bottom-8 left-[46%] hidden h-5 w-5 text-pastelred drop-shadow-[2px_2px_0px_#18181B] lg:block" size={18} strokeWidth={2.5} />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:py-16">
        <div className="lg:col-span-7">
          <span className="inline-block -rotate-1 border-2 border-ink bg-turmeric px-3 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-widest shadow-[3px_3px_0px_#18181B]">
            Etalase Resmi PO Komunitas
          </span>
          <h1 className="mt-5 font-grotesk text-5xl font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            LAPAKGRUP PO.
          </h1>
          <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-ink/80">
            Ikut pre-order sekarang tanpa ribet menyelam riwayat chat. Semua lapak anggota komunitas terkumpul di satu etalase: harga transparan, periode PO dan tanggal ready jelas di tiap kartu, varian pilihan langsung dipilih, dan pesanan terkirim otomatis ke WhatsApp pelapak pemilik produknya.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={scrollToKatalog}
              className="border-2 border-ink bg-turmeric px-5 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#18181B] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Jelajahi Katalog PO
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="border-2 border-ink bg-white px-5 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 hover:bg-butter active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Cara Ikut PO
            </button>
          </div>

          <Zigzag />
        </div>

        <div className="lg:col-span-5">
          <div className="relative rounded-xl border-2 border-ink bg-white p-4 shadow-[5px_5px_0px_#18181B]">
            <span className="absolute -right-2 -top-2 h-5 w-5 border-2 border-ink bg-turmeric" />
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-ink pb-3">
              <p className="font-grotesk text-xs font-bold uppercase tracking-widest">Tiket Etalase</p>
              <span className="border-2 border-ink bg-mint px-2 py-1 font-grotesk text-[10px] font-bold uppercase tracking-widest shadow-[2px_2px_0px_#18181B]">
                Open Kloter
              </span>
            </div>

            <ol className="mt-4 space-y-3">
              {[
                ['01', 'Pilih item', 'Telusuri etalase, gunakan pencarian dan filter kategori.'],
                ['02', 'Atur varian & jumlah', 'Varian atau tambahan dan jumlah beli, total harga otomatis.'],
                ['03', 'Cek tanggal Ready', 'Periode PO dan tanggal ready tertera di setiap kartu produk.'],
              ].map(([no, judul, isi]) => (
                <li key={no} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-ink font-grotesk text-xs font-bold text-cream shadow-[2px_2px_0px_#18181B]">
                    {no}
                  </span>
                  <div>
                    <p className="font-grotesk text-sm font-bold uppercase tracking-wide">{judul}</p>
                    <p className="text-xs font-medium leading-snug text-ink/70">{isi}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-4 border-t-2 border-dashed border-ink pt-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-turmeric">
                  <Clock3 size={16} strokeWidth={2.5} strokeLinecap="square" />
                </span>
                <p className="font-grotesk text-xs font-bold uppercase tracking-wide">
                  Jadwal tutup PO mengikuti masing-masing pelapak
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CaraIkutPOModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}
