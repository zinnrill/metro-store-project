import { useEffect } from 'react';

/** Pilihan jenis iklan, sama seperti lembar "Pasang Iklan" di aplikasi mobile. */
export function PostPicker({ open, onClose, onChoose }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={() => onClose?.()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-picker-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h2 id="post-picker-title" className="text-lg font-extrabold text-[#111827]">
          Pasang Iklan
        </h2>
        <p className="mt-1 text-xs text-[#4b5563]">Pilih jenis iklan yang ingin kamu buat.</p>

        <div className="mt-4 grid gap-3">
          <button
            type="button"
            onClick={() => onChoose?.('post-market')}
            className="rounded-2xl border-2 border-[#c2d6c8] bg-[#e8f6ee] p-4 text-left transition hover:border-[#15803d]"
          >
            <p className="text-sm font-extrabold text-[#0b4d2a]">🛍️ MARKET</p>
            <p className="mt-0.5 text-xs text-[#374151]">Jual barang atau jasa</p>
          </button>

          <button
            type="button"
            onClick={() => onChoose?.('post-need')}
            className="rounded-2xl border-2 border-[#c2d6c8] bg-[#e8f6ee] p-4 text-left transition hover:border-[#15803d]"
          >
            <p className="text-sm font-extrabold text-[#0b4d2a]">🔍 NEED</p>
            <p className="mt-0.5 text-xs text-[#374151]">Cari barang atau jasa</p>
          </button>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="rounded-xl border border-[#d1d5db] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb]"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
