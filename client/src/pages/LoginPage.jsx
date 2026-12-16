import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, LogIn, Mail, Sparkle, TriangleAlert, Wand2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa email dan password kamu.');
    } finally {
      setSubmitting(false);
    }
  }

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
            <Sparkle size={14} strokeWidth={2.5} strokeLinecap="square" />
            Mode Pelapak
          </span>
          <h1 className="mt-4 font-grotesk text-3xl font-bold leading-tight">MASUK KE LAPAKMU</h1>
          <p className="mt-2 text-sm font-medium text-ink/70">
            Kelola produk PO, varian, stok, dan lihat performa klik order pembeli.
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 border-2 border-ink bg-errorbg p-3 shadow-[3px_3px_0px_#18181B]">
              <TriangleAlert size={18} strokeWidth={2.5} strokeLinecap="square" className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="font-grotesk text-[11px] font-bold uppercase tracking-widest">Email</span>
              <span className="mt-1 flex items-center gap-2 border-2 border-ink bg-cream px-3 focus-within:shadow-[3px_3px_0px_#18181B]">
                <Mail size={16} strokeWidth={2.5} strokeLinecap="square" className="text-ink/60" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="namalapak@contoh.id"
                  className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-ink/40"
                />
              </span>
            </label>

            <label className="block">
              <span className="font-grotesk text-[11px] font-bold uppercase tracking-widest">Password</span>
              <span className="mt-1 flex items-center gap-2 border-2 border-ink bg-cream px-3 focus-within:shadow-[3px_3px_0px_#18181B]">
                <KeyRound size={16} strokeWidth={2.5} strokeLinecap="square" className="text-ink/60" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password akun lapak"
                  className="w-full bg-transparent py-2 font-medium outline-none placeholder:text-ink/40"
                />
              </span>
            </label>

            <button
              type="button"
              onClick={() => {
                setEmail('dapur@lapakgrup.id');
                setPassword('password123');
                setError(null);
              }}
              className="inline-flex items-center gap-2 border-2 border-ink bg-butter px-3 py-1.5 font-grotesk text-[11px] font-bold uppercase tracking-wide shadow-[2px_2px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <Wand2 size={14} strokeWidth={2.5} strokeLinecap="square" />
              Isi Akun Demo
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-turmeric px-4 py-3 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[4px_4px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-60 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <LogIn size={18} strokeWidth={2.5} strokeLinecap="square" />
              {submitting ? 'Memproses...' : 'Masuk ke Lapak'}
            </button>
          </form>

          <p className="mt-5 border-t-2 border-dashed border-ink pt-4 text-sm font-medium text-ink/70">
            Belum punya lapak di etalase ini?{' '}
            <Link to="/register" className="font-bold text-ink underline decoration-turmeric decoration-4 underline-offset-2">
              Buka lapak baru
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
