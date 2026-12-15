import { useEffect, useState } from 'react';
import { formatRupiah } from '../data/mockData';

export function OfferModal({
  need,
  onClose,
  onSubmitOffer,
  onSubmit,
  onConfirm,
}) {
  const [rawAmount, setRawAmount] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (need) {
      const initialVal = Number(need.budget || 0);
      setRawAmount(initialVal > 0 ? String(initialVal) : '');
      setErrorMsg('');
    }
  }, [need]);

  if (!need) return null;

  const numericAmount = Number(String(rawAmount || '').replace(/\D/g, ''));

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!numericAmount || numericAmount <= 0) {
      setErrorMsg('Masukkan nominal penawaran yang valid.');
      return;
    }

    const submitHandler = onSubmitOffer || onSubmit || onConfirm;
    if (typeof submitHandler === 'function') {
      // Mendukung signature (need, offerPrice) maupun ({ need, amount: offerPrice })
      if (submitHandler.length >= 2 || onSubmitOffer) {
        submitHandler(need, numericAmount);
      } else {
        submitHandler({ need, amount: numericAmount });
      }
    }

    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-[#d6e4da] bg-white p-6 shadow-2xl">
        <h2 className="text-base font-extrabold text-[#111827]">
          Beri Penawaran
        </h2>

        <p className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">
          <span className="font-semibold text-[#111827]">{need.title}</span>
          {need.budget > 0 ? ` · Anggaran acuan ${formatRupiah(need.budget)}` : ''}.
          Kamu boleh menawar di atas anggaran.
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
                const digitsOnly = e.target.value.replace(/\D/g, '');
                setRawAmount(digitsOnly);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: 350000"
              autoFocus
              className="mt-1.5 w-full rounded-xl border-2 border-[#15803d] bg-white px-3.5 py-2 text-sm font-semibold text-[#111827] outline-none focus:ring-2 focus:ring-[#15803d]/25"
            />
            {numericAmount > 0 && (
              <p className="mt-1 text-[11px] font-semibold text-[#15803d]">
                {formatRupiah(numericAmount)}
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
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#116330]"
            >
              Kirim Penawaran
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}