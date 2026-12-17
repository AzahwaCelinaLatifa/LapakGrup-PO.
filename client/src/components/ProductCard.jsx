import { useState } from 'react';
import { CalendarDays, ChevronRight, Clock3, Store } from 'lucide-react';

export function formatRupiah(angka) {
  return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

function PackageFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F4F4F0]">
      <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="text-ink">
        <path d="M3 8 L12 3 L21 8 L21 16 L12 21 L3 16 Z" />
        <path d="M3 8 L12 13 L21 8" />
        <path d="M12 13 L12 21" />
      </svg>
      <span className="font-grotesk text-[10px] font-bold uppercase tracking-wide">Foto belum tersedia</span>
    </div>
  );
}

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ProductCard({ product, index = 0, onOpen }) {
  const [imgError, setImgError] = useState(false);
  const habis = product.stock === 0;
  const namaLapak = product.seller && product.seller.shopName ? product.seller.shopName : 'Pelapak Komunitas';

  return (
    <article
      onClick={() => onOpen && onOpen(product)}
      className={`card-reveal group flex cursor-pointer flex-col rounded-xl border-2 border-ink p-3 shadow-[4px_4px_0px_#18181B] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#18181B] ${habis ? 'grayscale bg-zinc-100 opacity-75' : 'bg-white'
        }`}
      style={{ animationDelay: `${(index % 12) * 60}ms` }}
    >
      {/* Foto + badge kontras solid */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border-2 border-ink bg-butter">
        {imgError ? (
          <PackageFallback />
        ) : (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${habis ? 'grayscale-[90%] brightness-[70%]' : ''
              }`}
          />
        )}
        {habis && (
          <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rotate-[-12deg] rounded-md border-[3px] border-[#DC2626] bg-[#FEF2F2]/95 px-4 py-1.5 font-grotesk text-lg font-extrabold tracking-[0.2em] text-[#DC2626] shadow-[3px_3px_0px_#18181B]">
            SOLD
          </span>
        )}
        {!habis && (
          <span className="absolute left-2 top-2 border-2 border-ink bg-mint px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider text-ink">
            Open PO
          </span>
        )}
        <span className="absolute right-2 top-2 border-2 border-ink bg-ink px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider text-cream">
          {kategoriLabel(product.category)}
        </span>
      </div>

      {/* Pelapak + judul */}
      <div className="mt-2.5 inline-flex items-center gap-1.5">
        <Store size={12} strokeWidth={2.5} strokeLinecap="square" className="shrink-0" />
        <span className="truncate font-grotesk text-[10px] font-bold uppercase tracking-wide">Lapak: {namaLapak}</span>
      </div>
      <h3 className="mt-1 line-clamp-2 min-h-[2.5rem] font-grotesk text-sm font-bold leading-snug">{product.title}</h3>

      {/* Strip jadwal 1 baris */}
      <div className="mt-2 grid grid-cols-2 divide-x-2 divide-ink rounded-lg border-2 border-ink bg-butter">
        <p className="flex items-center gap-1 px-2 py-1.5 font-grotesk text-[10px] font-bold uppercase tabular-nums">
          <CalendarDays size={11} strokeWidth={2.5} strokeLinecap="square" className="shrink-0" />
          <span className="truncate">PO: {product.poPeriod}</span>
        </p>
        <p className="flex items-center gap-1 px-2 py-1.5 font-grotesk text-[10px] font-bold uppercase tabular-nums">
          <Clock3 size={11} strokeWidth={2.5} strokeLinecap="square" className="shrink-0" />
          <span className="truncate">Ready: {product.readyDate}</span>
        </p>
      </div>

      {/* Baris bawah: harga + tombol detail */}
      <div className="mt-auto flex items-end justify-between gap-2 border-t-2 border-dashed border-ink px-1 pt-2.5">
        <p className="font-grotesk text-lg font-bold tabular-nums leading-none">{formatRupiah(product.price)}</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onOpen) onOpen(product);
          }}
          className="inline-flex shrink-0 items-center gap-1 border-2 border-ink bg-turmeric px-2.5 py-1.5 font-grotesk text-[10px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Detail / Pesan
          <ChevronRight size={12} strokeWidth={2.5} strokeLinecap="square" />
        </button>
      </div>
    </article>
  );
}
