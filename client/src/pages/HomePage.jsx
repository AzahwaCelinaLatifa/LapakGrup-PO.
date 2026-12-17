import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, SearchX, TriangleAlert } from 'lucide-react';
import { api } from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import SkeletonCard from '../components/SkeletonCard';

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Semua Kategori');
  const [urlCategory, setUrlCategory] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  /* Filter kategori dari link footer (/?category=slug) */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('category');
    if (slug) {
      setCategory(slug);
      setUrlCategory(slug);
    }
  }, []);

  const muatProduk = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api('/products');
      setProducts(Array.isArray(res.data.products) ? res.data.products : []);
    } catch (err) {
      setError(err.message || 'Etalase PO gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muatProduk();
  }, [muatProduk]);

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const cocokJudul =
        !q ||
        String(p.title).toLowerCase().includes(q) ||
        String((p.seller && p.seller.shopName) || '').toLowerCase().includes(q);
      const cocokKategori = category === 'Semua Kategori' || p.category === category || kategoriLabel(p.category) === category;
      return cocokJudul && cocokKategori;
    });
  }, [products, search, category]);

  const filterAktif = search.trim() !== '' || category !== 'Semua Kategori';

  function resetFilter() {
    setSearch('');
    setCategory('Semua Kategori');
    if (urlCategory) {
      setUrlCategory(null);
      window.history.replaceState(null, '', '/');
    }
  }

  return (
    <>
      {/* Sticky search & filter */}
      <div className="sticky top-[61px] z-20 border-b-2 border-ink bg-cream/95 py-3 backdrop-blur-sm lg:top-[65px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 sm:px-8 lg:flex-row lg:items-center">
          <label className="relative block w-full lg:max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink">
              <Search size={18} strokeWidth={2.5} strokeLinecap="square" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk atau nama lapak"
              className="w-full border-2 border-ink bg-white py-2 pl-10 pr-3 font-medium placeholder:text-ink/40 focus:outline-none focus:shadow-[3px_3px_0px_#18181B]"
            />
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full cursor-pointer appearance-none border-2 border-ink bg-white py-2 pl-3 pr-10 font-grotesk text-sm font-bold uppercase tracking-wide focus:outline-none focus:shadow-[3px_3px_0px_#18181B] lg:w-64"
          >
            <option value="Semua Kategori">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.category} value={c.category}>
                {kategoriLabel(c.category)}
              </option>
            ))}
          </select>

          <div className="flex flex-1 flex-wrap items-center justify-between gap-3 lg:justify-end">
            <p className="font-grotesk text-xs font-bold uppercase tracking-wide tabular-nums">
              {loading ? 'Memuat etalase PO' : `Menampilkan ${filtered.length} produk PO`}
            </p>
            {filterAktif && !loading && (
              <button
                type="button"
                onClick={resetFilter}
                className="border-2 border-ink bg-pastelred px-3 py-1.5 font-grotesk text-xs font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Grid produk */}
      <main id="katalog" className="mx-auto max-w-7xl scroll-mt-32 px-5 py-8 sm:px-8">
        {loading && (
          <div className="grid grid-cols-1 gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {error && (
          <div className="mx-auto max-w-xl rounded-xl border-2 border-ink bg-errorbg p-6 text-center shadow-[5px_5px_0px_#18181B]">
            <TriangleAlert size={40} strokeWidth={2.5} strokeLinecap="square" className="mx-auto" />
            <h2 className="mt-3 font-grotesk text-xl font-bold uppercase">Etalase gagal dimuat</h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-ink/80">{error}</p>
            <button
              type="button"
              onClick={muatProduk}
              className="mt-4 border-2 border-ink bg-white px-4 py-2 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-turmeric active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Coba Muat Ulang
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="mx-auto max-w-xl rounded-xl border-2 border-ink bg-white p-10 text-center shadow-[5px_5px_0px_#18181B]">
            <SearchX size={44} strokeWidth={2.5} strokeLinecap="square" className="mx-auto" />
            <h2 className="mt-4 font-grotesk text-2xl font-bold uppercase">Produk tidak ditemukan</h2>
            <p className="mt-2 text-sm font-medium text-ink/70">Coba kata kunci lain atau lihat semua kategori etalase ini.</p>
            <button
              type="button"
              onClick={resetFilter}
              className="mt-5 border-2 border-ink bg-turmeric px-4 py-2 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Reset Pencarian
            </button>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-x-7 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onOpen={setSelectedProduct} />
            ))}
          </div>
        )}

        {selectedProduct && (
          <ProductDetailModal
            product={selectedProduct}
            otherProducts={products.filter((p) => p.id !== selectedProduct.id)}
            onClose={() => setSelectedProduct(null)}
            onSelectOther={setSelectedProduct}
          />
        )}
      </main>
    </>
  );
}
