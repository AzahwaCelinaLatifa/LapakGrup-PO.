import { useEffect } from 'react';
import { Loader2, TriangleAlert } from 'lucide-react';

/**
 * Modal konfirmasi reusable bergaya Neo-Brutalist Lokal .PO
 * variant: 'danger' (merah #EF4444) atau 'default' (kuning #FACC15)
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  variant = 'default',
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape' && !isLoading) onCancel && onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = sebelumnya;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const konfirmasiClass =
    variant === 'danger'
      ? 'border-2 border-ink bg-[#EF4444] text-white shadow-[3px_3px_0px_#18181B] hover:brightness-95'
      : 'border-2 border-ink bg-turmeric text-ink shadow-[3px_3px_0px_#18181B] hover:brightness-95';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isLoading && onCancel) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0px_#18181B]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-ink ${
              variant === 'danger' ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-turmeric text-ink'
            }`}
          >
            <TriangleAlert size={20} strokeWidth={2.5} strokeLinecap="square" />
          </span>
          <div className="min-w-0">
            <h3 className="font-grotesk text-lg font-bold uppercase leading-tight tracking-wide">{title}</h3>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#52525B]">{message}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              if (!isLoading && onCancel) onCancel();
            }}
            disabled={isLoading}
            className="flex-1 rounded-lg border-2 border-ink bg-white px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide shadow-[3px_3px_0px_#18181B] transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-60 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-grotesk text-sm font-bold uppercase tracking-wide transition-all duration-150 hover:-translate-y-0.5 disabled:opacity-60 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${konfirmasiClass}`}
          >
            {isLoading && <Loader2 size={16} strokeWidth={2.5} strokeLinecap="square" className="animate-spin" />}
            {isLoading ? 'Memproses...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
