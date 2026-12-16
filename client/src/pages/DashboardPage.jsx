import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Boxes,
  CalendarDays,
  CheckCheck,
  Clock3,
  MessageCircle,
  PackageOpen,
  Pencil,
  Phone,
  Plus,
  Power,
  Store,
  Tag,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductFormModal from '../components/ProductFormModal';
import { formatRupiah } from '../components/ProductCard';

function kategoriLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function StatCard({ icon: Icon, judul, nilai, warna, sub }) {
  return (
    <div className="rounded-xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0px_#18181B]">
      <div className="flex items-center justify-between gap-2">
        <p className="font-grotesk text-[11px] font-bold uppercase tracking-widest">{judul}</p>
        <span className={`flex h-8 w-8 items-center justify-center border-2 border-ink ${warna}`}>
          <Icon size={16} strokeWidth={2.5} strokeLinecap="square" />
        </span>
      </div>
      <p className="mt-3 font-grotesk text-4xl font-bold tabular-nums leading-none">{nilai}</p>
      <p className="mt-2 text-[11px] font-medium text-ink/60">{sub}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ totalProducts: 0, outOfStockCount: 0, totalWaClicks: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [confirmHapus, setConfirmHapus] = useState(null);

  const muatData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api('/products/mine', { auth: true });
      setProducts(Array.isArray(res.data.products) ? res.data.products : []);
      setStats(res.data.stats || stats);
    } catch (err) {
      setError(err.message || 'Dashboard gagal dimuat.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    muatData();
  }, [muatData]);

  async function toggleStok(product) {
    setBusyId(product.id);
    try {
      await api(`/products/${product.id}`, {
        method: 'PUT',
        body: { stock: product.stock === 0 ? 10 : 0 },
      });
      await muatData();
    } catch (err) {
      setError(err.message || 'Gagal mengubah status stok.');
    } finally {
      setBusyId(null);
    }
  }

  async function hapusProduk(product) {
    setBusyId(product.id);
    try {
      await api(`/products/${product.id}`, { method: 'DELETE' });
      setConfirmHapus(null);
      await muatData();
    } catch (err) {
      setError(err.message || 'Gagal menghapus produk.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      {/* Header dashboard */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 font-grotesk text-xs font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-turmeric active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <ArrowLeft size={16} strokeWidth={2.5} strokeLinecap="square" />
            Lihat Etalase Publik
          </Link>
          <h1 className="mt-4 font-grotesk text-3xl font-bold leading-tight sm:text-4xl">KELOLA LAPAK SAYA</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 border-2 border-ink bg-turmeric px-3 py-1.5 font-grotesk text-xs font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B]">
              <Store size={14} strokeWidth={2.5} strokeLinecap="square" />
              {user ? user.shopName : 'Lapak Kamu'}
            </span>
            <span className="inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-1.5 font-grotesk text-xs font-bold uppercase tracking-wide tabular-nums shadow-[2px_2px_0px_#18181B]">
              <Phone size={14} strokeWidth={2.5} strokeLinecap="square" />
              Order masuk ke: {user ? user.whatsappNumber : '-'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 border-2 border-ink bg-turmeric px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <Plus size={18} strokeWidth={2.5} strokeLinecap="square" />
          Tambah Produk PO
        </button>
      </div>

      {/* Statistik bento */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard icon={Boxes} judul="Total Produk di Lapak" nilai={stats.totalProducts} warna="bg-turmeric" sub="Produk PO aktif yang kamu pasang di etalase." />
        <StatCard icon={PackageOpen} judul="Produk Slot Penuh" nilai={stats.outOfStockCount} warna="bg-pastelred" sub="Produk berstatus stok habis; buka lagi kapan pun." />
        <StatCard icon={MessageCircle} judul="Total Klik Order WA" nilai={stats.totalWaClicks} warna="bg-mint" sub="Berapa kali pembeli menekan tombol order produkmu." />
      </div>

      {error && (
        <div className="mt-6 flex items-start gap-2 border-2 border-ink bg-errorbg p-4 shadow-[3px_3px_0px_#18181B]">
          <TriangleAlert size={18} strokeWidth={2.5} strokeLinecap="square" className="mt-0.5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      {/* Daftar produk milik pelapak */}
      <section className="mt-8">
        <h2 className="font-grotesk text-xl font-bold uppercase tracking-wide">Produk Lapakmu</h2>

        {loading && (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-xl border-2 border-ink bg-white shadow-[4px_4px_0px_#18181B]" />
            ))}
          </div>
        )}

        {!loading && products.length === 0 && (
          <div className="mt-4 rounded-xl border-2 border-ink bg-white p-8 text-center shadow-[5px_5px_0px_#18181B]">
            <p className="font-grotesk text-lg font-bold uppercase">Belum ada produk PO</p>
            <p className="mt-2 text-sm font-medium text-ink/70">Pasang produk pertamamu dengan tombol "Tambah Produk PO".</p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-x-7 gap-y-8 lg:grid-cols-2">
            {products.map((p) => {
              const habis = p.stock === 0;
              return (
                <article
                  key={p.id}
                  className="flex flex-col gap-4 rounded-xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0px_#18181B] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#18181B] sm:flex-row"
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-butter sm:h-28 sm:w-36">
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className={`h-full w-full object-cover ${habis ? 'grayscale-[65%] brightness-[75%]' : ''}`}
                    />
                    <span
                      className={`absolute left-1.5 top-1.5 border-2 border-ink px-1.5 py-0.5 font-grotesk text-[9px] font-bold uppercase tracking-wider ${
                        habis ? 'bg-pastelred' : 'bg-mint'
                      }`}
                    >
                      {habis ? 'Stok Habis' : 'Open PO'}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 border-2 border-ink bg-butter px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider">
                        <Tag size={11} strokeWidth={2.5} strokeLinecap="square" />
                        {kategoriLabel(p.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 border-2 border-ink bg-mint px-2 py-0.5 font-grotesk text-[10px] font-bold uppercase tracking-wider tabular-nums">
                        <MessageCircle size={11} strokeWidth={2.5} strokeLinecap="square" />
                        Diklik {p.waClickCount} kali
                      </span>
                    </div>

                    <h3 className="mt-2 line-clamp-1 font-grotesk text-lg font-bold leading-snug">{p.title}</h3>
                    <p className="mt-1 font-grotesk text-xl font-bold tabular-nums">{formatRupiah(p.price)}</p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-ink/70">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={12} strokeWidth={2.5} strokeLinecap="square" />
                        PO: {p.poPeriod}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={12} strokeWidth={2.5} strokeLinecap="square" />
                        Ready: {p.readyDate}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Boxes size={12} strokeWidth={2.5} strokeLinecap="square" />
                        Stok: {p.stock}
                      </span>
                    </div>

                    {Array.isArray(p.variants) && p.variants.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.variants.map((v) => (
                          <span key={v.id} className="border-2 border-ink bg-cream px-1.5 py-0.5 text-[10px] font-medium tabular-nums">
                            {v.name}
                            {Number(v.extraPrice) > 0 ? ` +${formatRupiah(v.extraPrice)}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink pt-3">
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => toggleStok(p)}
                        className={`inline-flex items-center gap-1 border-2 border-ink px-2.5 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-50 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                          habis ? 'bg-mint' : 'bg-pastelred'
                        }`}
                      >
                        <Power size={12} strokeWidth={2.5} strokeLinecap="square" />
                        {habis ? 'Buka PO Lagi (stok 10)' : 'Tandai Habis (stok 0)'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                      >
                        <Pencil size={12} strokeWidth={2.5} strokeLinecap="square" />
                        Edit
                      </button>

                      {confirmHapus === p.id ? (
                        <>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => hapusProduk(p)}
                            className="inline-flex items-center gap-1 border-2 border-ink bg-errorbg px-2.5 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] disabled:opacity-50"
                          >
                            <Trash2 size={12} strokeWidth={2.5} strokeLinecap="square" />
                            Ya, hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmHapus(null)}
                            className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2.5 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide"
                          >
                            <CheckCheck size={12} strokeWidth={2.5} strokeLinecap="square" />
                            Batal
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmHapus(p.id)}
                          className="inline-flex items-center gap-1 border-2 border-ink bg-errorbg px-2.5 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                        >
                          <Trash2 size={12} strokeWidth={2.5} strokeLinecap="square" />
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ProductFormModal
        open={modalOpen}
        product={editing}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSaved={muatData}
      />
    </main>
  );
}
