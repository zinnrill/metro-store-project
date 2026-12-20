import { formatRupiah } from '../lib/format';
import { ItemImage } from '../components/ItemImage';

export function ProductDetailPage({
  item,
  loading = false,
  isFavorite = false,
  canDelete = false,
  onDeleteItem,
  onToggleFavorite,
  onBack,
  onStartChat,
  onOpenOffer,
}) {
  if (!item) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] px-4 py-10 text-center">
        <p className="text-sm font-semibold text-[#374151]">
          {loading ? 'Memuat data dari server...' : 'Iklan tidak ditemukan atau sudah dihapus.'}
        </p>
        <button
          type="button"
          onClick={() => onBack?.()}
          className="mt-4 rounded-lg border border-[#c8dcd0] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#eaf5ee]"
        >
          ← Kembali ke Marketplace
        </button>
      </div>
    );
  }

  const isService = item.type === 'Jasa';
  const typeLabel = isService ? 'Jasa' : item.condition || 'Barang';

  const handleDeleteClick = () => {
    if (window.confirm(`Hapus iklan "${item.title}"? Iklan ini hilang dari Marketplace.`)) {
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
            <span>{item.category}</span>
            <span className="text-[#9ca3af]">&gt;</span>
            <span className="font-semibold text-[#111827]">{item.title}</span>
          </nav>
        </div>

        <div className="mt-2 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#d6e4da] bg-white shadow-2xs">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3f6f4]">
                <ItemImage
                  src={item.image}
                  title={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
              {item.title}
            </h1>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-[#e5ede8] px-2 py-0.5 text-[10px] font-semibold text-[#374151]">
                {item.category}
              </span>
              <span className="rounded bg-[#e5ede8] px-2 py-0.5 text-[10px] font-semibold text-[#374151]">
                {typeLabel}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                  item.sold ? 'bg-[#fee2e2] text-[#dc2626]' : 'bg-[#d8f3e2] text-[#15803d]'
                }`}
              >
                {item.sold ? 'TERJUAL' : 'TERSEDIA'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-lg font-extrabold text-[#15803d]">
                {formatRupiah(item.price)}
              </span>
              <span className="rounded border border-[#c8dcd0] bg-white px-2 py-0.5 text-[10px] font-bold text-[#4b5563]">
                Bisa nego
              </span>
            </div>

            <div className="space-y-1.5 pt-0.5 text-xs leading-relaxed text-[#374151]">
              <p className="font-bold text-[#111827]">Deskripsi</p>
              <p className="whitespace-pre-wrap text-[#1f2937]">{item.description}</p>
              {item.serviceTerms && (
                <p className="whitespace-pre-wrap text-[#1f2937]">Ketentuan: {item.serviceTerms}</p>
              )}
              {item.postedAt && (
                <p className="text-[11px] text-[#6b7280]">Diposting {item.postedAt}</p>
              )}
            </div>

            <div className="rounded-xl border border-[#c8dcd0] bg-[#f5fbf7] p-3.5">
              <p className="text-xs font-extrabold text-[#111827]">{item.seller}</p>
              <p className="mt-0.5 text-[11px] text-[#4b5563]">
                {item.major} · Terverifikasi (simulasi)
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!item.mine && (
                  <>
                    <button
                      type="button"
                      onClick={() => onStartChat?.(item)}
                      className="rounded-lg bg-[#15803d] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#116330]"
                    >
                      Chat Penjual
                    </button>

                    <button
                      type="button"
                      disabled={item.sold}
                      title={item.sold ? 'Iklan ini sudah terjual' : undefined}
                      onClick={() => onOpenOffer?.(item)}
                      className="rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111827] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Tawar
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite?.(item.id)}
                      className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition ${
                        isFavorite
                          ? 'border-[#15803d] bg-[#eaf5ee] text-[#15803d]'
                          : 'border-[#cbd5e1] bg-white text-[#111827] hover:bg-[#f9fafb]'
                      }`}
                    >
                      {isFavorite ? '♥ Tersimpan' : '♡ Simpan'}
                    </button>
                  </>
                )}

                {item.mine && (
                  <p className="text-[11px] font-medium text-[#4b5563]">
                    Ini iklanmu. Penawaran dari pembeli masuk lewat menu Chat.
                  </p>
                )}

                {canDelete && onDeleteItem && (
                  <button
                    type="button"
                    onClick={handleDeleteClick}
                    className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-1.5 text-xs font-bold text-[#dc2626] transition hover:bg-[#fee2e2]"
                  >
                    Hapus Iklan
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
