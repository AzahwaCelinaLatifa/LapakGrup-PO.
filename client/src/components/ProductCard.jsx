import { useEffect, useState } from 'react';
import { BellRing, CalendarDays, Check, Clock3, MessageCircle, Minus, Plus, Store, Tag, UserRound, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export function formatRupiah(angka) {
  return 'Rp ' + Math.round(angka).toLocaleString('id-ID');
}

function PackageFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F4F4F0]">
      <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" className="text-ink">
        <path d="M3 8 L12 3 L21 8 L21 16 L12 21 L3 16 Z" />
        <path d="M3 8 L12 13 L21 8" />
        <path d="M12 13 L12 21" />
      </svg>
      <span className="font-grotesk text-[11px] font-bold uppercase tracking-wide">Foto belum tersedia</span>
    </div>
  );
}

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function QuickOrderModal({ product, nama, setNama, quantity, varianNama, totalHarga, namaLapak, onClose, onConfirm }) {
  const ringkasan = [
    ['Produk', product.title],
    ['Jumlah', `${quantity} pcs`],
    ['Varian', varianNama || '-'],
    ['Ready', product.readyDate],
    ['Total Harga', formatRupiah(totalHarga)],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0px_#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-ink pb-3">
          <div>
            <h3 className="font-grotesk text-lg font-bold uppercase tracking-wide">Konfirmasi Pesanan PO</h3>
            <p className="mt-1 text-xs font-medium text-ink/70">Isi namamu agar pelapak mengenali pemesannya.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup konfirmasi pesanan"
            className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B] transition-colors hover:bg-pastelred"
          >
            <X size={18} strokeWidth={2.5} strokeLinecap="square" />
          </button>
        </div>

        <div className="mt-4 rounded-lg border-2 border-ink bg-butter p-3">
          <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Ringkasan Pesanan</p>
          <ul className="mt-2 space-y-1.5">
            {ringkasan.map(([label, nilai]) => (
              <li key={label} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-grotesk text-[11px] font-bold uppercase tracking-wide">{label}</span>
                <span className="min-w-0 flex-1 truncate text-right font-medium">{nilai}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 border-t-2 border-dashed border-ink pt-1.5 text-sm">
              <span className="font-grotesk text-[11px] font-bold uppercase tracking-wide">Lapak</span>
              <span className="min-w-0 flex-1 truncate text-right font-medium">{namaLapak}</span>
            </li>
          </ul>
        </div>

        <label className="mt-4 block">
          <span className="font-grotesk text-[11px] font-bold uppercase tracking-widest">Nama Pemesan</span>
          <span className="mt-1 flex items-center gap-2 border-2 border-ink bg-cream px-3 focus-within:shadow-[3px_3px_0px_#18181B]">
            <UserRound size={16} strokeWidth={2.5} strokeLinecap="square" className="text-ink/60" />
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Masukkan nama kamu (cth: Budi)"
              className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-ink/40"
            />
          </span>
        </label>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border-2 border-ink bg-white px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-butter active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex flex-[2] items-center justify-center gap-2 border-2 border-ink bg-waprope px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-[#1eb85a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <MessageCircle size={18} strokeWidth={2.5} strokeLinecap="square" />
            Lanjut Kirim ke WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductCard({ product, index = 0 }) {
  const { user } = useAuth();
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const [varianId, setVarianId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [namaPelanggan, setNamaPelanggan] = useState('');

  useEffect(() => {
    setVarianId(variants.length > 0 ? variants[0].id : null);
    setQuantity(1);
    setImgError(false);
    setModalOpen(false);
    setNamaPelanggan(user && user.name ? user.name : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const varianAktif = variants.find((v) => v.id === varianId) || null;
  const habis = product.stock === 0;
  const stokMaks = Math.max(1, product.stock || 1);
  const totalHarga = (Number(product.price) + (varianAktif ? Number(varianAktif.extraPrice) : 0)) * quantity;

  const nomorWa = product.seller && product.seller.whatsappNumber ? String(product.seller.whatsappNumber) : '';
  const namaLapak = product.seller && product.seller.shopName ? product.seller.shopName : 'Pelapak Komunitas';

  const pesanKabar =
    `Halo ${namaLapak}, kabari saya kalau ${product.title} sudah buka slot PO lagi ya!`;
  const pesanOrder =
    `Halo ${namaLapak}, saya ${namaPelanggan.trim() || 'Pembeli'} mau ikut PO ${product.title} sebanyak ${quantity} pcs` +
    (varianAktif ? `, Varian: ${varianAktif.name}` : '') +
    `, Ready: ${product.readyDate}, Total: ${formatRupiah(totalHarga)}. Apakah slot masih tersedia?`;

  function bukaWhatsApp(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleClickOrder() {
    if (!nomorWa) return;
    setNamaPelanggan((current) => (current.trim() !== '' ? current : user && user.name ? user.name : ''));
    setModalOpen(true);
  }

  function handleConfirmOrder() {
    if (!nomorWa) return;
    api(`/products/${product.id}/track-wa`, { method: 'POST' }).catch(() => { });
    bukaWhatsApp(`https://wa.me/${nomorWa}?text=${encodeURIComponent(pesanOrder)}`);
    setModalOpen(false);
  }

  return (
    <article
      className={`card-reveal group flex flex-col rounded-xl border-2 border-ink bg-white p-3.5 shadow-[4px_4px_0px_#18181B] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#18181B] ${habis ? 'opacity-90' : ''
        }`}
      style={{ animationDelay: `${(index % 12) * 60}ms` }}
    >
      {/* Foto + badge */}
      <div className="relative aspect-square overflow-hidden rounded-lg border-2 border-ink bg-butter">
        {imgError ? (
          <PackageFallback />
        ) : (
          <img
            src={product.imageUrl}
            alt={product.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${habis ? 'grayscale-[65%] brightness-[75%]' : ''
              }`}
          />
        )}
        <span
          className={`absolute left-2 top-2 inline-flex items-center gap-1 border-2 border-ink px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#18181B] ${habis ? 'bg-pastelred text-ink' : 'bg-mint text-ink'
            }`}
        >
          {habis ? 'Stok Habis' : 'Open PO'}
        </span>
        <span className="absolute right-2 top-2 inline-flex items-center gap-1 border-2 border-ink bg-white px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#18181B]">
          <Tag size={12} strokeWidth={2.5} strokeLinecap="square" />
          {kategoriLabel(product.category)}
        </span>
      </div>

      {/* Pelapak */}
      <div className="mt-3 inline-flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center border-2 border-ink bg-turmeric shadow-[2px_2px_0px_#18181B]">
          <Store size={14} strokeWidth={2.5} strokeLinecap="square" />
        </span>
        <span className="font-grotesk text-xs font-bold uppercase tracking-wide">Lapak: {namaLapak}</span>
      </div>

      {/* Judul */}
      <h3 className="mt-2 line-clamp-2 font-grotesk text-base font-bold leading-snug">{product.title}</h3>

      {/* Jadwal */}
      <div className="mt-3 space-y-2 rounded-lg border-2 border-ink bg-butter p-2.5">
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-white">
            <CalendarDays size={14} strokeWidth={2.5} strokeLinecap="square" />
          </span>
          <div className="min-w-0">
            <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Periode PO</p>
            <p className="font-grotesk text-xs font-bold tabular-nums">{product.poPeriod}</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-white">
            <Clock3 size={14} strokeWidth={2.5} strokeLinecap="square" />
          </span>
          <div className="min-w-0">
            <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Ready</p>
            <p className="font-grotesk text-xs font-bold tabular-nums">{product.readyDate}</p>
          </div>
        </div>
        {habis && (
          <p className="border-t-2 border-dashed border-ink pt-2 font-grotesk text-[11px] font-bold uppercase tracking-wide">
            Slot PO Penuh
          </p>
        )}
      </div>

      {/* Varian dinamis */}
      {variants.length > 0 && !habis && (
        <div className="mt-3">
          <p className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Pilih Varian / Tambahan</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {variants.map((v) => {
              const aktif = varianId === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVarianId(v.id)}
                  className={`chip-varian inline-flex items-center gap-1 border-2 border-ink px-2 py-1 text-[11px] font-medium shadow-[2px_2px_0px_#18181B] hover:-translate-y-0.5 ${aktif ? 'scale-105 bg-ink text-cream' : 'bg-white text-ink'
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

      {/* Jumlah beli */}
      {!habis && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-grotesk text-[10px] font-bold uppercase tracking-widest">Jumlah Beli</span>
          <div className="inline-flex items-stretch border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B]">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="flex h-7 w-7 items-center justify-center border-r-2 border-ink transition-colors enabled:hover:bg-turmeric disabled:opacity-30"
            >
              <Minus size={14} strokeWidth={2.5} strokeLinecap="square" />
            </button>
            <span className="flex min-w-[2.5rem] items-center justify-center font-grotesk text-sm font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              aria-label="Tambah jumlah"
              onClick={() => setQuantity((q) => Math.min(stokMaks, q + 1))}
              disabled={quantity >= stokMaks}
              className="flex h-7 w-7 items-center justify-center border-l-2 border-ink transition-colors enabled:hover:bg-turmeric disabled:opacity-30"
            >
              <Plus size={14} strokeWidth={2.5} strokeLinecap="square" />
            </button>
          </div>
        </div>
      )}

      {/* Harga + WhatsApp */}
      <div className="mt-auto border-t-2 border-dashed border-ink px-1 pt-3">
        <p className="font-grotesk text-xl font-bold tabular-nums leading-none">{formatRupiah(totalHarga)}</p>
        <p className="mt-1 text-[11px] font-medium text-ink/60">{quantity > 1 ? 'Total Harga' : 'Harga Produk'}</p>

        {habis ? (
          <a
            href={nomorWa ? `https://wa.me/${nomorWa}?text=${encodeURIComponent(pesanKabar)}` : '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-3 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#18181B] transition-all duration-150 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <BellRing size={18} strokeWidth={2.5} strokeLinecap="square" />
            <span className="normal-case">Kabari saya kalau tersedia</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={handleClickOrder}
            className="mt-3 flex w-full items-center justify-center gap-2 border-2 border-ink bg-waprope px-3 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide text-white shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-[#1eb85a] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <MessageCircle size={18} strokeWidth={2.5} strokeLinecap="square" />
            <span className="normal-case">Pesan lewat WhatsApp</span>
          </button>
        )}
      </div>

      {modalOpen && (
        <QuickOrderModal
          product={product}
          nama={namaPelanggan}
          setNama={setNamaPelanggan}
          quantity={quantity}
          varianNama={varianAktif ? varianAktif.name : null}
          totalHarga={totalHarga}
          namaLapak={namaLapak}
          onClose={() => setModalOpen(false)}
          onConfirm={handleConfirmOrder}
        />
      )}
    </article>
  );
}
