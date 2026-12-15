import { useEffect, useState } from 'react';
import { formatRupiah } from '../data/mockData';

function getFallbackNeedImage(need) {
  const hay = `${need?.title || ''} ${need?.category || ''}`.toLowerCase();
  if (hay.includes('printer') || hay.includes('canon')) {
    return '/images/printer canon.jpeg';
  }
  if (hay.includes('editor') || hay.includes('video') || hay.includes('vlog')) {
    return '/images/editor.jpeg';
  }
  if (hay.includes('laptop')) {
    return '/images/laptop asus.jpeg';
  }
  return '/images/printer canon.jpeg';
}

function createSvgFallback(label) {
  const safe = String(label || 'Metro Store').slice(0, 32);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <rect width="800" height="450" fill="#e6f4ea"/>
    <text x="400" y="235" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" font-weight="700" fill="#15803d">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function NeedDetailPage({
  need,
  canDelete = false,
  onDeleteNeed,
  onBack,
  onContactRequester,
  onOpenOfferModal,
}) {
  if (!need) return null;

  const [imgSrc, setImgSrc] = useState(
    need.image || getFallbackNeedImage(need)
  );

  useEffect(() => {
    setImgSrc(need.image || getFallbackNeedImage(need));
  }, [need]);

  const handleImageError = () => {
    const localPreset = getFallbackNeedImage(need);
    if (imgSrc !== localPreset) {
      setImgSrc(localPreset);
    } else {
      setImgSrc(createSvgFallback(need.title));
    }
  };

  const handleDeleteClick = () => {
    if (
      window.confirm(
        `Tandai permintaan "${need.title}" selesai dan hapus iklan ini?`
      )
    ) {
      onDeleteNeed?.(need.id);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between text-xs text-[#5b6672]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBack}
            className="font-medium text-[#166b34] hover:underline"
          >
            Need It
          </button>
          <span>&gt;</span>
          <span className="font-semibold text-[#111827]">{need.title}</span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-[#d7e7dc] bg-white px-3 py-1.5 font-medium text-[#374151] hover:bg-[#eaf5ee]"
        >
          ← Kembali
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#d7e7dc] bg-white">
        {imgSrc && (
          <div className="h-64 w-full bg-[#f3f4f6] sm:h-80">
            <img
              src={imgSrc}
              alt={need.title}
              onError={handleImageError}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#eaf5ee] px-3 py-1 text-xs font-bold uppercase text-[#166b34]">
              DICARI
            </span>
            <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-medium text-[#374151]">
              {need.category || need.categoryTag}
            </span>
            <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#15803d]">
              Terbuka
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#111827]">{need.title}</h1>
          <p className="text-sm text-[#374151]">{need.description}</p>

          <div className="rounded-xl border border-[#e5efe8] bg-[#f8fcf9] p-4">
            <p className="text-sm font-bold text-[#166b34]">
              Anggaran acuan: {formatRupiah(need.budget)}
            </p>
            <p className="mt-0.5 text-xs text-[#5b6672]">
              Ini hanya acuan. Penjual boleh menawar dengan harga berapa pun.
            </p>
          </div>

          <div className="space-y-1 text-sm text-[#374151]">
            <p>
              <span className="font-bold">Tenggat:</span> {need.deadline}
            </p>
            <p>
              <span className="font-bold">Pemohon:</span> {need.requester} ·{' '}
              {need.major}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onContactRequester(need)}
              className="rounded-xl bg-[#166b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115529]"
            >
              Hubungi Pemohon
            </button>
            <button
              type="button"
              onClick={() => onOpenOfferModal(need)}
              className="rounded-xl bg-[#166b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115529]"
            >
              Beri Penawaran
            </button>

            {canDelete && onDeleteNeed && (
              <button
                type="button"
                onClick={handleDeleteClick}
                className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-2.5 text-sm font-semibold text-[#dc2626] transition hover:bg-[#fee2e2]"
              >
                Hapus Permintaan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}