import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Link2, PackagePlus, Trash2, TriangleAlert, X } from 'lucide-react';
import { api, buildProductFormData } from '../services/api';

export const KATEGORI_OPTIONS = [
  { slug: 'makanan-minuman', label: 'Makanan & Minuman' },
  { slug: 'buah-segar', label: 'Buah & Segar' },
  { slug: 'kue-dessert', label: 'Kue & Dessert' },
  { slug: 'barang-harian', label: 'Barang & Harian' },
  { slug: 'kecantikan-perawatan', label: 'Kecantikan & Perawatan' },
];

function kategoriLabel(slug) {
  const found = KATEGORI_OPTIONS.find((k) => k.slug === slug);
  if (found) return found.label;
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

const inputBase =
  'w-full border-2 border-ink bg-cream px-3 py-2 font-medium outline-none focus:shadow-[3px_3px_0px_#18181B] placeholder:text-ink/40';
const labelBase = 'font-grotesk text-[11px] font-bold uppercase tracking-widest';

export default function ProductFormModal({ open, onClose, onSaved, product = null }) {
  const isEdit = Boolean(product);
  const [title, setTitle] = useState('');
  const [categoryText, setCategoryText] = useState(KATEGORI_OPTIONS[0].label);
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [poPeriod, setPoPeriod] = useState('');
  const [readyDate, setReadyDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState(null);
  const [variants, setVariants] = useState([{ name: 'Original', extraPrice: 0 }]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setFile(null);
    if (product) {
      setTitle(product.title || '');
      setCategoryText(kategoriLabel(product.category));
      setPrice(String(product.price ?? ''));
      setStock(String(product.stock ?? ''));
      setPoPeriod(product.poPeriod || '');
      setReadyDate(product.readyDate || '');
      setImageUrl(product.imageUrl || '');
      setVariants(
        Array.isArray(product.variants) && product.variants.length > 0
          ? product.variants.map((v) => ({ name: v.name, extraPrice: v.extraPrice }))
          : [{ name: 'Original', extraPrice: 0 }]
      );
    } else {
      setTitle('');
      setCategoryText(KATEGORI_OPTIONS[0].label);
      setPrice('');
      setStock('');
      setPoPeriod('');
      setReadyDate('');
      setImageUrl('');
      setVariants([{ name: 'Original', extraPrice: 0 }]);
    }
  }, [open, product]);

  const previewSrc = useMemo(() => {
    if (file) return URL.createObjectURL(file);
    if (imageUrl && imageUrl.trim() !== '') return imageUrl.trim();
    if (product && product.imageUrl) return product.imageUrl;
    return null;
  }, [file, imageUrl, product]);

  if (!open) return null;

  function ubahVarian(index, key, value) {
    setVariants((rows) => rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !price || !poPeriod.trim() || !readyDate.trim()) {
      setError('Judul, harga, periode PO, dan tanggal ready wajib diisi.');
      return;
    }
    if (!file && !imageUrl.trim() && !(product && product.imageUrl)) {
      setError('Produk membutuhkan foto: pilih file gambar atau isi URL gambar HD.');
      return;
    }

    const payload = {
      title: title.trim(),
      category: categoryText.trim() || KATEGORI_OPTIONS[0].label,
      price: Number(price) || 0,
      stock: stock === '' ? 10 : Number(stock) || 0,
      poPeriod: poPeriod.trim(),
      readyDate: readyDate.trim(),
      imageUrl: imageUrl.trim(),
      variants: variants
        .filter((v) => v.name && v.name.trim() !== '')
        .map((v) => ({ name: v.name.trim(), extraPrice: Number(v.extraPrice) || 0 })),
    };

    setSaving(true);
    try {
      const path = isEdit ? `/products/${product.id}` : '/products';
      await api(path, { method: isEdit ? 'PUT' : 'POST', formData: buildProductFormData(payload, file) });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm">
      <div className="my-6 w-full max-w-2xl rounded-xl border-2 border-ink bg-white shadow-[6px_6px_0px_#18181B]">
        <div className="flex items-start justify-between gap-3 border-b-2 border-dashed border-ink p-5">
          <div>
            <h3 className="font-grotesk text-xl font-bold uppercase tracking-wide">
              {isEdit ? 'Edit Produk PO' : 'Tambah Produk PO'}
            </h3>
            <p className="mt-1 text-xs font-medium text-ink/70">
              Lengkapi detail produk, jadwal, foto, dan opsi varian tambahan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form produk"
            className="flex h-8 w-8 shrink-0 items-center justify-center border-2 border-ink bg-white shadow-[2px_2px_0px_#18181B] transition-colors hover:bg-pastelred"
          >
            <X size={18} strokeWidth={2.5} strokeLinecap="square" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {error && (
            <div className="flex items-start gap-2 border-2 border-ink bg-errorbg p-3 shadow-[3px_3px_0px_#18181B]">
              <TriangleAlert size={18} strokeWidth={2.5} strokeLinecap="square" className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className={labelBase}>Judul Produk</span>
              <input className={`${inputBase} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Pizza Frozen Mozarella" />
            </label>

            <label className="block sm:col-span-2">
              <span className={labelBase}>Kategori (pilih atau ketik baru)</span>
              <input
                className={`${inputBase} mt-1`}
                list="kategori-saran"
                value={categoryText}
                onChange={(e) => setCategoryText(e.target.value)}
                placeholder="Contoh: Frozen Food, Hampers, Kerajinan, Preloved..."
              />
              <datalist id="kategori-saran">
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k.slug} value={k.label} />
                ))}
              </datalist>
              <span className="mt-1 block text-[10px] font-medium text-ink/50">
                Kategori baru otomatis tersimpan dan langsung muncul di filter etalase.
              </span>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className={labelBase}>Harga (Rp)</span>
                <input className={`${inputBase} mt-1 tabular-nums`} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="92000" />
              </label>
              <label className="block">
                <span className={labelBase}>Stok Slot</span>
                <input className={`${inputBase} mt-1 tabular-nums`} type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="10" />
              </label>
            </div>

            <label className="block">
              <span className={labelBase}>Periode PO</span>
              <input className={`${inputBase} mt-1`} value={poPeriod} onChange={(e) => setPoPeriod(e.target.value)} placeholder="18-20 Des 2026" />
            </label>
            <label className="block">
              <span className={labelBase}>Tanggal Ready</span>
              <input className={`${inputBase} mt-1`} value={readyDate} onChange={(e) => setReadyDate(e.target.value)} placeholder="Selasa, 22 Des 2026" />
            </label>
          </div>

          {/* Foto produk */}
          <div className="rounded-lg border-2 border-ink bg-cream p-3">
            <p className={labelBase}>Foto Produk</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-ink bg-white px-3 py-4 text-center transition-colors hover:bg-butter">
                <ImagePlus size={22} strokeWidth={2.5} strokeLinecap="square" />
                <span className="font-grotesk text-[11px] font-bold uppercase tracking-wide">
                  {file ? file.name.slice(0, 24) : 'Pilih file gambar'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
                />
              </label>
              <label className="block">
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-ink/60">
                  <Link2 size={12} strokeWidth={2.5} strokeLinecap="square" />
                  Atau tempel URL gambar HD
                </span>
                <input className={`${inputBase} mt-1`} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
              </label>
            </div>
            <div className="mt-3 aspect-square w-40 overflow-hidden rounded-lg border-2 border-ink bg-butter">
              {previewSrc ? (
                <img src={previewSrc} alt="Pratinjau foto produk" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-grotesk text-[11px] font-bold uppercase tracking-wide text-ink/40">
                  Pratinjau foto
                </div>
              )}
            </div>
          </div>

          {/* Varian dinamis */}
          <div className="rounded-lg border-2 border-ink bg-cream p-3">
            <div className="flex items-center justify-between gap-2">
              <p className={labelBase}>Opsi Varian / Tambahan</p>
              <button
                type="button"
                onClick={() => setVariants((rows) => [...rows, { name: '', extraPrice: 0 }])}
                className="inline-flex items-center gap-1 border-2 border-ink bg-turmeric px-2 py-1 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <PackagePlus size={14} strokeWidth={2.5} strokeLinecap="square" />
                Tambah Opsi Varian
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {variants.map((row, i) => (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <input
                    className={`${inputBase} min-w-0 flex-1`}
                    value={row.name}
                    onChange={(e) => ubahVarian(i, 'name', e.target.value)}
                    placeholder="Nama varian (mis. Extra Keju)"
                  />
                  <input
                    className={`${inputBase} w-32 tabular-nums`}
                    type="number"
                    min="0"
                    value={row.extraPrice}
                    onChange={(e) => ubahVarian(i, 'extraPrice', e.target.value)}
                    placeholder="Tambahan Rp"
                  />
                  <button
                    type="button"
                    aria-label="Hapus varian"
                    onClick={() => setVariants((rows) => rows.filter((_, idx) => idx !== i))}
                    className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-pastelred shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                  >
                    <Trash2 size={14} strokeWidth={2.5} strokeLinecap="square" />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] font-medium text-ink/60">
              Contoh: Original (0), Extra Keju (5000), Kupas &amp; Potong (3000). Kosongkan seluruhnya untuk produk tanpa varian.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-turmeric px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-60 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan Produk' : 'Simpan Produk Baru'}
          </button>
        </form>
      </div>
    </div>
  );
}
