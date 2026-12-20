import { formatRupiah } from '../lib/format';
import { ItemImage } from '../components/ItemImage';

export function NeedDetailPage({
  need,
  loading = false,
  canDelete = false,
  onDeleteNeed,
  onBack,
  onContactRequester,
  onOpenOfferModal,
}) {
  if (!need) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 text-center sm:px-6">
        <p className="text-sm font-semibold text-[#374151]">
          {loading ? 'Memuat data dari server...' : 'Permintaan tidak ditemukan atau sudah dihapus.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-lg border border-[#d7e7dc] bg-white px-4 py-2 text-xs font-semibold text-[#374151] hover:bg-[#eaf5ee]"
        >
          ← Kembali ke Need It
        </button>
      </div>
    );
  }

  const handleDeleteClick = () => {
    if (window.confirm(`Hapus permintaan "${need.title}"? Permintaan ini hilang dari Need It.`)) {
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
        <div className="h-64 w-full overflow-hidden bg-[#f3f4f6] sm:h-80">
          <ItemImage
            src={need.image}
            title={need.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#eaf5ee] px-3 py-1 text-xs font-bold uppercase text-[#166b34]">
              DICARI
            </span>
            <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-medium text-[#374151]">
              {need.category}
            </span>
            <span className="rounded-full bg-[#dcfce7] px-3 py-1 text-xs font-semibold text-[#15803d]">
              {need.fulfilled ? 'Terpenuhi' : 'Terbuka'}
            </span>
            {need.urgent && (
              <span className="rounded-full bg-[#fee2e2] px-3 py-1 text-xs font-semibold text-[#dc2626]">
                Mendesak
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold text-[#111827]">{need.title}</h1>
          <p className="whitespace-pre-wrap text-sm text-[#374151]">{need.description}</p>

          {(need.serviceType || need.duration || need.neededAt) && (
            <div className="space-y-0.5 text-xs text-[#4b5563]">
              {need.serviceType && <p>Jenis jasa: {need.serviceType}</p>}
              {need.duration && <p>Durasi: {need.duration}</p>}
              {need.neededAt && <p>Dibutuhkan: {need.neededAt}</p>}
            </div>
          )}

          <div className="rounded-xl border border-[#e5efe8] bg-[#f8fcf9] p-4">
            <p className="text-sm font-bold text-[#166b34]">
              Anggaran acuan: {formatRupiah(need.budget)}
            </p>
            <p className="mt-0.5 text-xs text-[#5b6672]">
              Sifatnya acuan. Penjual boleh menawar dengan harga berapa pun.
            </p>
          </div>

          <div className="space-y-1 text-sm text-[#374151]">
            <p>
              <span className="font-bold">Tenggat:</span> {need.deadline}
            </p>
            <p>
              <span className="font-bold">Pemohon:</span> {need.requester} · {need.major}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {!need.mine && (
              <>
                <button
                  type="button"
                  onClick={() => onContactRequester?.(need)}
                  className="rounded-xl bg-[#166b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115529]"
                >
                  Hubungi Pemohon
                </button>
                <button
                  type="button"
                  disabled={need.fulfilled}
                  onClick={() => onOpenOfferModal?.(need)}
                  title={need.fulfilled ? 'Permintaan ini sudah terpenuhi' : undefined}
                  className="rounded-xl bg-[#166b34] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115529] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Beri Penawaran
                </button>
              </>
            )}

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
