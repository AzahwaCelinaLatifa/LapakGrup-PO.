import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from './ConfirmModal';

function scrollToKatalog() {
  const el = document.getElementById('katalog');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-cream">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link to="/" className="group inline-flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-ink bg-turmeric font-grotesk text-sm font-bold shadow-[2px_2px_0px_#18181B] transition-transform duration-150 group-hover:-translate-y-0.5">
            .PO
          </span>
          <span className="font-grotesk text-base font-bold uppercase leading-none tracking-tight text-ink">
            LAPAKGRUP.PO
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-3 py-2 shadow-[3px_3px_0px_#18181B]">
            <span className="live-dot h-3 w-3 rounded-full border-2 border-ink bg-mintlive" />
            <span className="font-grotesk text-xs font-bold uppercase tracking-widest">Etalase PO Aktif</span>
          </span>

          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="rounded-lg border-2 border-ink bg-white px-3 py-2 font-grotesk text-xs font-bold uppercase tracking-widest shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-mint active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                Dashboard Lapak
              </Link>
              <button
                type="button"
                title="Keluar akun"
                aria-label="Keluar akun"
                onClick={() => setConfirmLogout(true)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-ink bg-pastelred shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                <LogOut size={16} strokeWidth={2.5} strokeLinecap="square" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border-2 border-ink bg-white px-3 py-2 font-grotesk text-xs font-bold uppercase tracking-widest shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:bg-turmeric active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              Buka Lapak / Login
            </Link>
          )}
        </div>
      </div>

      <button type="button" onClick={scrollToKatalog} className="sr-only">
        Lihat Katalog
      </button>

      <ConfirmModal
        isOpen={confirmLogout}
        title="Keluar dari Lapak?"
        message="Kamu perlu login kembali untuk mengelola produk di lapak ini."
        confirmText="Ya, Keluar"
        cancelText="Batal"
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
          navigate('/');
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </header>
  );
}
