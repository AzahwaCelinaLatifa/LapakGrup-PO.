import { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Tag,
  UserRound,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from './ProductCard';

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const PRESET_QTY = [1, 2, 3, 5];

export default function ProductDetailModal({ product, otherProducts = [], onClose, onSelectOther }) {
  const { user } = useAuth();
  const variants = Array.isArray(product.variants) ? product.variants : [];

  const [varianId, setVarianId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [namaPelanggan, setNamaPelanggan] = useState('');
  const [judulTampil, setJudulTampil] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setVarianId(variants.length > 0 ? variants[0].id : null);
    setQuantity(1);
    setNamaPelanggan(user && user.name ? user.name : '');
    setJudulTampil(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  /* Kunci scroll body + tombol Escape */
  useEffect(() => {
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = sebelumnya;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const varianAktif = variants.find((v) => v.id === varianId) || null;
  const habis = product.stock === 0;
  const stokMaks = Math.max(1, product.stock || 1);
  const totalHarga =
    (Number(product.price) + (varianAktif ? Number(varianAktif.extraPrice) : 0)) * quantity;

  const nomorWa = product.seller && product.seller.whatsappNumber ? String(product.seller.whatsappNumber) : '';
  const namaLapak = product.seller && product.seller.shopName ? product.seller.shopName : 'Pelapak Komunitas';

  const pesanKabar = `Halo ${namaLapak}, kabari saya kalau ${product.title} sudah buka slot PO lagi ya!`;
  const pesanOrder =
    `Halo ${namaLapak}, saya ${namaPelanggan.trim() || 'Pembeli'} mau ikut PO ${product.title} sebanyak ${quantity} pcs` +
    (varianAktif ? `, Varian: ${varianAktif.name}` : '') +
    `, Ready: ${product.readyDate}, Total: ${formatRupiah(totalHarga)}. Apakah slot masih tersedia?`;

  function handlePesanWa() {
    if (!nomorWa) return;
    api(`/products/${product.id}/track-wa`, { method: 'POST' }).catch(() => {});
    window.open(`https://wa.me/${nomorWa}?text=${encodeURIComponent(pesanOrder)}`, '_blank', 'noopener,noreferrer');
  }

  function handleKabari() {
    if (!nomorWa) return;
    window.open(`https://wa.me/${nomorWa}?text=${encodeURIComponent(pesanKabar)}`, '_blank', 'noopener,noreferrer');
  }

  function handleScroll(e) {
    setJudulTampil(e.currentTarget.scrollTop > 180);
  }

  function pilihProdukLain(p) {
    if (onSelectOther) onSelectOther(p);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] sm:items-center"
      onClick={onClose}
    >
      <div
        className="flex h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border-2 border-ink bg-cream shadow-[8px_8px_0px_#18181B] sm:h-[85vh] sm:max-w-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Area scrollable */}
        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto overscroll-contain">
          {/* Sticky header */}
          <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b-2 border-ink bg-cream px-4 py-3">
            <p
              className={`min-w-0 flex-1 truncate font-grotesk text-sm font-bold uppercase tracking-wide transition-opacity duration-200 ${
                judulTampil ? 'opacity-100' : 'opacity-0'
              }`}
              title={product.title}
            >
              {product.title}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail produk"
              className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B] transition-colors hover:bg-pastelred"
            >
              <X size={18} strokeWidth={2.5} strokeLinecap="square" />
            </button>
          </div>

          {/* Foto produk */}
          <div className="aspect-[4/3] w-full bg-butter">
            <img
              src={product.imageUrl}
              alt={product.title}
              className={`h-full w-full object-cover ${habis ? 'grayscale-[65%] brightness-[75%]' : ''}`}
            />
          </div>

          {/* Kartu konten menumpuk (scrollable card) */}
          <div className="relative z-10 -mt-5 rounded-t-2xl border-t-2 border-ink bg-white px-4 pb-6 pt-4">
            {/* Meta lapak / kategori / status */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 border-2 border-ink bg-turmeric px-2 py-1 font-grotesk text-[10px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B]">
                <Store size={11} strokeWidth={2.5} strokeLinecap="square" />
                {namaLapak}
              </span>
              <span className="inline-flex items-center gap-1 border-2 border-ink bg-ink px-2 py-1 font-grotesk text-[10px] font-bold uppercase tracking-wide text-cream">
                <Tag size={11} strokeWidth={2.5} strokeLinecap="square" />
                {kategoriLabel(product.category)}
              </span>
              <span
                className={`inline-flex items-center border-2 border-ink px-2 py-1 font-grotesk text-[10px] font-bold uppercase tracking-wide ${
                  habis ? 'bg-pastelred text-ink' : 'bg-mint text-ink'
                }`}
              >
                {habis ? 'Stok Habis' : 'Open PO'}
              </span>
            </div>

            {/* Judul + harga satuan */}
            <h2 className="mt-3 font-grotesk text-2xl font-bold leading-tight">{product.title}</h2>
            <p className="mt-2 font-grotesk text-2xl font-bold tabular-nums leading-none">
              {formatRupiah(product.price)}
              <span className="ml-2 align-middle text-[11px] font-medium text-ink/60">harga satuan</span>
            </p>

            {/* Jadwal */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2 rounded-lg border-2 border-ink bg-butter p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-white">
                  <CalendarDays size={14} strokeWidth={2.5} strokeLinecap="square" />
                </span>
                <div className="min-w-0">
                  <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Periode PO</p>
                  <p className="font-grotesk text-sm font-bold tabular-nums">{product.poPeriod}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-lg border-2 border-ink bg-butter p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink bg-white">
                  <Clock3 size={14} strokeWidth={2.5} strokeLinecap="square" />
                </span>
                <div className="min-w-0">
                  <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Ready</p>
                  <p className="font-grotesk text-sm font-bold tabular-nums">{product.readyDate}</p>
                </div>
              </div>
            </div>

            {/* Varian */}
            {variants.length > 0 && !habis && (
              <div className="mt-4">
                <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Pilih Varian / Tambahan</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((v) => {
                    const aktif = varianId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVarianId(v.id)}
                        className={`chip-varian inline-flex items-center gap-1 border-2 border-ink px-2.5 py-1.5 text-xs font-medium shadow-[2px_2px_0px_#18181B] transition-all hover:-translate-y-0.5 ${
                          aktif ? 'scale-105 bg-ink text-cream' : 'bg-white text-ink'
                        }`}
                      >
                        {aktif && <Check size={12} strokeWidth={2.5} strokeLinecap="square" className="text-turmeric" />}
                        {v.name}
                        {Number(v.extraPrice) > 0 && <span className="tabular-nums">+{formatRupiah(v.extraPrice)}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Jumlah cepat */}
            {!habis && (
              <div className="mt-4">
                <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Jumlah Cepat</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRESET_QTY.map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={n > stokMaks}
                      onClick={() => setQuantity(n)}
                      className={`h-9 w-11 border-2 border-ink font-grotesk text-sm font-bold tabular-nums shadow-[2px_2px_0px_#18181B] transition-all disabled:cursor-not-allowed disabled:opacity-30 ${
                        quantity === n ? 'bg-ink text-cream' : 'bg-white text-ink enabled:hover:bg-turmeric'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Nama pemesan */}
            {!habis && (
              <label className="mt-4 block">
                <span className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Nama Pemesan</span>
                <span className="mt-1 flex items-center gap-2 border-2 border-ink bg-cream px-3 focus-within:shadow-[3px_3px_0px_#18181B]">
                  <UserRound size={16} strokeWidth={2.5} strokeLinecap="square" className="text-ink/60" />
                  <input
                    type="text"
                    value={namaPelanggan}
                    onChange={(e) => setNamaPelanggan(e.target.value)}
                    placeholder="Masukkan nama kamu (cth: Budi)"
                    className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-ink/40"
                  />
                </span>
              </label>
            )}

            {/* Produk lainnya */}
            {otherProducts.length > 0 && (
              <div className="mt-6 border-t-2 border-dashed border-ink pt-4">
                <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Produk Lainnya di Etalase</p>
                <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                  {otherProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => pilihProdukLain(p)}
                      className="w-36 shrink-0 cursor-pointer rounded-lg border-2 border-ink bg-white p-2 text-left shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:-translate-y-1 hover:shadow-[4px_4px_0px_#18181B]"
                    >
                      <div className="h-20 w-full overflow-hidden rounded border-2 border-ink bg-butter">
                        <img src={p.imageUrl} alt={p.title} loading="lazy" className={`h-full w-full object-cover ${p.stock === 0 ? 'grayscale-[65%]' : ''}`} />
                      </div>
                      <p className="mt-2 line-clamp-2 font-grotesk text-[11px] font-bold leading-snug">{p.title}</p>
                      <p className="mt-1 font-grotesk text-xs font-bold tabular-nums">{formatRupiah(p.price)}</p>
                      <span className="mt-1 inline-flex items-center gap-0.5 font-grotesk text-[9px] font-bold uppercase tracking-wide text-ink/60">
                        Lihat detail
                        <ChevronRight size={10} strokeWidth={2.5} strokeLinecap="square" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky bottom action bar */}
        <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink bg-cream p-3">
          {habis ? (
            <button
              type="button"
              onClick={handleKabari}
              className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#18181B] transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <BellRing size={18} strokeWidth={2.5} strokeLinecap="square" />
              <span className="normal-case">Kabari saya kalau tersedia</span>
            </button>
          ) : (
            <>
              <div className="inline-flex items-stretch border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B]">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center border-r-2 border-ink transition-colors enabled:hover:bg-turmeric disabled:opacity-30"
                >
                  <Minus size={14} strokeWidth={2.5} strokeLinecap="square" />
                </button>
                <span className="flex min-w-[2.75rem] items-center justify-center font-grotesk text-sm font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  onClick={() => setQuantity((q) => Math.min(stokMaks, q + 1))}
                  disabled={quantity >= stokMaks}
                  className="flex h-9 w-9 items-center justify-center border-l-2 border-ink transition-colors enabled:hover:bg-turmeric disabled:opacity-30"
                >
                  <Plus size={14} strokeWidth={2.5} strokeLinecap="square" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePesanWa}
                className="flex flex-1 items-center justify-center gap-2 border-2 border-ink bg-waprope px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-[#1eb85a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <MessageCircle size={18} strokeWidth={2.5} strokeLinecap="square" />
                Pesan WA <span className="tabular-nums">• {formatRupiah(totalHarga)}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
