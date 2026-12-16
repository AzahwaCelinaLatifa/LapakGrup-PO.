import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Mail, Phone, Store, TriangleAlert, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', shopName: '', whatsappNumber: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registrasi gagal. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  }

  const fields = [
    { key: 'name', label: 'Nama Lengkap', icon: UserRound, type: 'text', placeholder: 'Ratna Sari' },
    { key: 'shopName', label: 'Nama Lapak', icon: Store, type: 'text', placeholder: 'Dapur Sore' },
    { key: 'whatsappNumber', label: 'Nomor WhatsApp Aktif', icon: Phone, type: 'text', placeholder: '081234567890' },
    { key: 'email', label: 'Email', icon: Mail, type: 'email', placeholder: 'lapak@contoh.id' },
    { key: 'password', label: 'Password (min. 6 karakter)', icon: KeyRound, type: 'password', placeholder: 'Password akun lapak' },
  ];

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-5 py-12 sm:px-8">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-2 font-grotesk text-xs font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-turmeric active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          <ArrowLeft size={16} strokeWidth={2.5} strokeLinecap="square" />
          Kembali ke Etalase PO
        </Link>

        <div className="rounded-xl border-2 border-ink bg-white p-6 shadow-[5px_5px_0px_#18181B]">
          <span className="inline-flex items-center gap-2 border-2 border-ink bg-turmeric px-3 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-widest shadow-[2px_2px_0px_#18181B]">
            <Store size={14} strokeWidth={2.5} strokeLinecap="square" />
            Buka Lapak Baru
          </span>
          <h1 className="mt-4 font-grotesk text-3xl font-bold leading-tight">DAFTAR PELAPAK</h1>
          <p className="mt-2 text-sm font-medium text-ink/70">
            Satu akun untuk dua mode: kelola lapakmu sekaligus tetap ikut belanja di lapak lain.
          </p>

          <div className="mt-4 flex items-start gap-2 border-2 border-ink bg-butter p-3 shadow-[2px_2px_0px_#18181B]">
            <Phone size={16} strokeWidth={2.5} strokeLinecap="square" className="mt-0.5 shrink-0" />
            <p className="text-xs font-medium leading-snug">
              Nomor WhatsApp ini otomatis menjadi tujuan order pembeli. Format apa pun diterima (contoh 0812 atau 62812), sistem akan menormalkannya ke awalan 62.
            </p>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 border-2 border-ink bg-errorbg p-3 shadow-[3px_3px_0px_#18181B]">
              <TriangleAlert size={18} strokeWidth={2.5} strokeLinecap="square" className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {fields.map(({ key, label, icon: Icon, type, placeholder }) => (
              <label key={key} className="block">
                <span className="font-grotesk text-[11px] font-bold uppercase tracking-widest">{label}</span>
                <span className="mt-1 flex items-center gap-2 border-2 border-ink bg-cream px-3 focus-within:shadow-[3px_3px_0px_#18181B]">
                  <Icon size={16} strokeWidth={2.5} strokeLinecap="square" className="text-ink/60" />
                  <input
                    type={type}
                    required
                    value={form[key]}
                    onChange={set(key)}
                    placeholder={placeholder}
                    className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-ink/40"
                  />
                </span>
              </label>
            ))}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-turmeric px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-60 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <Store size={18} strokeWidth={2.5} strokeLinecap="square" />
              {submitting ? 'Membuka lapak...' : 'Buka Lapak Sekarang'}
            </button>
          </form>

          <p className="mt-5 border-t-2 border-dashed border-ink pt-4 text-sm font-medium text-ink/70">
            Sudah punya lapak?{' '}
            <Link to="/login" className="font-bold text-ink underline decoration-turmeric decoration-4 underline-offset-2">
              Masuk ke lapak
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
