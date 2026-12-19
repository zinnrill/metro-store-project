import { formatRupiah } from '../data/mockData';

export function ProductDetailPage({
  item,
  isFavorite = false,
  canDelete = false,
  onDeleteItem,
  onToggleFavorite,
  onBack,
  onStartChat,
  onOpenOffer,
}) {
  if (!item) return null;

  const isService =
    String(item.type || item.listingType || '').toLowerCase() === 'jasa' ||
    String(item.condition || '').toLowerCase() === 'jasa';

  const typeBadge = isService ? 'Jasa' : 'Barang';
  const categoryLabel = item.category || 'Umum';
  const statusLabel = item.status || 'TERSEDIA';
  const conditionLabel =
    item.condition || (isService ? 'Jasa' : 'Bekas · Baik');
  const sellerName = item.seller || item.requester || 'Penjual Unand';
  const sellerMajor =
    item.sellerMajor || item.major || 'Mahasiswa Universitas Andalas';
  const postedAt = item.postedAt || item.createdAt || '28 Nov 2026';
  const sellerNote =
    item.note ||
    item.sellerNote ||
    (isService ? 'COD area kampus Unand' : 'Tidak menerima barter.');

  const handleSaveClick = () => {
    onToggleFavorite?.(item.id);
  };

  const handleOfferClick = () => {
    if (onOpenOffer) {
      onOpenOffer(item);
    } else {
      onStartChat?.(item);
    }
  };

  const handleDeleteClick = () => {
    if (
      window.confirm(
        `Tandai "${item.title}" sebagai Sold Out dan hapus iklan ini?`
      )
    ) {
      onDeleteItem?.(item.id);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#4b5563]"
          >
            <button
              type="button"
              onClick={() => onBack?.()}
              className="py-1 font-semibold text-[#15803d] hover:underline"
            >
              ← Marketplace
            </button>
            <span className="text-[#9ca3af]">&gt;</span>
            <span>{categoryLabel}</span>
            <span className="text-[#9ca3af]">&gt;</span>
            <span className="font-semibold text-[#111827]">{item.title}</span>
          </nav>
        </div>

        <div className="mt-2 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#d6e4da] bg-white shadow-2xs">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#f3f6f4] text-xs font-medium text-[#6b7280]">
                  Tidak ada foto
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
              {item.title}
            </h1>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-[#e5ede8] px-2 py-0.5 text-[10px] font-semibold text-[#374151]">
                {categoryLabel}
              </span>
              <span className="rounded bg-[#e5ede8] px-2 py-0.5 text-[10px] font-semibold text-[#374151]">
                {typeBadge}
              </span>
              <span className="rounded bg-[#d8f3e2] px-2 py-0.5 text-[10px] font-bold uppercase text-[#15803d]">
                {statusLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-lg font-extrabold text-[#15803d]">
                {formatRupiah(item.price)}
              </span>
              {(item.negotiable ?? true) && (
                <span className="rounded bg-[#d8f3e2] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                  Bisa nego
                </span>
              )}
            </div>

            <p className="text-xs text-[#1f2937]">
              <span className="font-bold text-[#111827]">Kondisi:</span>{' '}
              {conditionLabel}
            </p>

            <div className="space-y-1.5 pt-0.5 text-xs leading-relaxed text-[#374151]">
              <p className="font-bold text-[#111827]">Deskripsi</p>
              <p className="text-[#1f2937]">{item.description}</p>
              <p className="text-[11px] text-[#4b5563]">
                Catatan penjual: {sellerNote}
              </p>
              <p className="text-[11px] text-[#6b7280]">
                Diposting {postedAt}
              </p>
            </div>

            <div className="rounded-xl border border-[#c8dcd0] bg-[#f5fbf7] p-3.5">
              <p className="text-xs font-extrabold text-[#111827]">
                {sellerName}
              </p>
              <p className="mt-0.5 text-[11px] text-[#4b5563]">
                {sellerMajor} · Terverifikasi (simulasi)
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStartChat?.(item)}
                  className="rounded-lg bg-[#15803d] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#116330]"
                >
                  Chat Penjual
                </button>

                <button
                  type="button"
                  onClick={handleOfferClick}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] transition hover:bg-[#f9fafb]"
                >
                  Tawar
                </button>

                <button
                  type="button"
                  onClick={handleSaveClick}
                  className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition ${
                    isFavorite
                      ? 'border-[#15803d] bg-[#eaf5ee] text-[#15803d]'
                      : 'border-[#cbd5e1] bg-white text-[#111827] hover:bg-[#f9fafb]'
                  }`}
                >
                  {isFavorite ? '♥ Tersimpan' : '♡ Simpan'}
                </button>

                {canDelete && onDeleteItem && (
                  <button
                    type="button"
                    onClick={handleDeleteClick}
                    className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-1.5 text-xs font-bold text-[#dc2626] transition hover:bg-[#fee2e2]"
                  >
                    Hapus Iklan (Sold Out)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}