import { formatRupiah } from '../lib/format';
import { ItemImage } from './ItemImage';

/** Kartu iklan untuk Beranda, Marketplace, dan Profil. */
export function ListingCard({ item, isFavorite = false, onToggleFavorite, onSelect, own = false }) {
  return (
    <div
      onClick={() => onSelect?.(item)}
      className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white transition hover:border-[#156b34]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f3f4f6]">
        <ItemImage
          src={item.image}
          title={item.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        {item.sold && (
          <span className="absolute left-2 top-2 rounded-md bg-[#fee2e2] px-2 py-0.5 text-[10px] font-extrabold text-[#dc2626]">
            TERJUAL
          </span>
        )}

        {!own && onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.id);
            }}
            aria-label={isFavorite ? `Hapus ${item.title} dari favorit` : `Simpan ${item.title}`}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#d3e2d8] bg-white/95 text-xs shadow-2xs transition hover:scale-105 sm:right-2.5 sm:top-2.5 sm:h-8 sm:w-8 sm:text-sm"
          >
            <span className={isFavorite ? 'text-[#e11d48]' : 'text-[#6b7280]'}>
              {isFavorite ? '♥' : '♡'}
            </span>
          </button>
        )}
      </div>

      <div className="space-y-1.5 p-2.5 sm:p-3.5">
        <h2 className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug text-[#111827] sm:text-sm">
          {item.title}
        </h2>
        <p className="text-xs font-extrabold text-[#156b34] sm:text-sm">
          {formatRupiah(item.price)}
        </p>
        <div className="flex flex-wrap items-center gap-1 pt-0.5 sm:gap-1.5">
          {own && !item.sold && (
            <span className="rounded-md bg-[#d8f3e2] px-1.5 py-0.5 text-[10px] font-bold text-[#15803d] sm:px-2">
              Aktif
            </span>
          )}
          <span className="rounded-md bg-[#eaf5ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#156b34] sm:px-2">
            {item.category}
          </span>
          {!own && (
            <span className="max-w-full truncate rounded-md bg-[#f3f4f6] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563] sm:px-2">
              {item.condition}
            </span>
          )}
        </div>
        {!own && (
          <p className="truncate pt-0.5 text-[11px] font-medium text-[#6b7280]">
            {item.seller} · {item.major}
          </p>
        )}
      </div>
    </div>
  );
}
