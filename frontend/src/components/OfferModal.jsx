import { useState } from 'react';
import { formatRupiah, parsePrice } from '../lib/format';

/**
 * Penawaran harga langsung dari halaman iklan (Tawar) atau kebutuhan (Beri Penawaran).
 * `target`: { kind: 'listing' | 'need', item }. Penawaran dikirim lewat chat; yang dikirim hanya uang.
 */
export function OfferModal({ target, onClose, onSubmitOffer }) {
  const item = target?.item;
  const isListing = target?.kind === 'listing';
  const reference = Number(isListing ? item?.price : item?.budget) || 0;

  // Isian dimulai ulang setiap target berganti (App memberi key per iklan atau kebutuhan).
  const [rawAmount, setRawAmount] = useState(reference > 0 ? String(reference) : '');
  const [errorMsg, setErrorMsg] = useState('');
  const [sending, setSending] = useState(false);

  if (!target || !item) return null;

  const amount = parsePrice(rawAmount);

  const handleSubmit = async (event) => {
    event?.preventDefault();
    if (amount <= 0) {
      setErrorMsg('Masukkan nominal penawaran yang valid.');
      return;
    }
    setSending(true);
    await onSubmitOffer?.(target, amount);
    setSending(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-[#d6e4da] bg-white p-6 shadow-2xl">
        <h2 className="text-base font-extrabold text-[#111827]">
          {isListing ? 'Ajukan Penawaran' : 'Beri Penawaran'}
        </h2>

        <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">
          <span className="font-semibold text-[#111827]">{item.title}</span>
          {reference > 0
            ? ` · ${isListing ? 'Harga iklan' : 'Anggaran acuan'} ${formatRupiah(reference)}`
            : ''}
          . {isListing ? 'Penjual bisa menyetujui atau menolak.' : 'Kamu boleh menawar di atas anggaran.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="offer-price-input"
              className="block text-xs font-bold text-[#111827]"
            >
              Harga penawaran (Rp)
            </label>
            <input
              id="offer-price-input"
              type="text"
              inputMode="numeric"
              value={rawAmount}
              onChange={(e) => {
                setRawAmount(e.target.value.replace(/\D/g, ''));
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: 350000"
              autoFocus
              className="mt-1.5 w-full rounded-xl border-2 border-[#15803d] bg-white px-3.5 py-2 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#15803d]/25"
            />
            {amount > 0 && (
              <p className="mt-1 text-[11px] font-semibold text-[#15803d]">
                {formatRupiah(amount)}
              </p>
            )}
            {errorMsg && (
              <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onClose?.()}
              className="rounded-xl border border-[#d1d5db] bg-white px-4 py-2 text-xs font-bold text-[#111827] transition hover:bg-[#f9fafb]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={sending}
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#116330] disabled:opacity-60"
            >
              {sending ? 'Mengirim…' : 'Kirim Penawaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
