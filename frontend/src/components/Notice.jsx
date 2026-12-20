import { useEffect } from 'react';

/** Pesan singkat di atas layar (sukses, info, atau gagal). Hilang sendiri. */
export function Notice({ notice, onClose }) {
  const id = notice?.id;
  const isError = notice?.kind === 'error';

  useEffect(() => {
    if (!id) return undefined;
    const timer = setTimeout(() => onClose?.(), isError ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [id, isError, onClose]);

  if (!notice) return null;

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-3"
    >
      <div
        className={`pointer-events-auto flex max-w-lg items-start gap-3 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg ${
          isError
            ? 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
            : 'border-[#bbf7d0] bg-white text-[#14532d]'
        }`}
      >
        <span className="leading-relaxed">{notice.text}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pesan"
          className="shrink-0 text-sm leading-none opacity-60 hover:opacity-100"
        >
          ×
        </button>
      </div>
    </div>
  );
}

/** Kotak "gagal memuat data" dengan tombol coba lagi (sama seperti di aplikasi mobile). */
export function LoadNotice({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="mx-auto mt-3 max-w-6xl px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5 text-xs text-[#92400e]">
        <span className="font-medium">{message}</span>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-[#f59e0b] bg-white px-3 py-1 text-xs font-bold text-[#92400e] hover:bg-[#fef3c7]"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
