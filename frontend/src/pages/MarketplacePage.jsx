import { useMemo, useState } from 'react';
import { formatRupiah } from '../data/mockData';

const FALLBACK_IMAGES_BY_KEYWORD = [
  {
    match: ['pengetikan', 'layout', 'skripsi', 'jasa', 'ketik', 'dokumen'],
    url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['fotografi', 'kamera', 'foto'],
    url: 'jasa-fotografi.jpeg',
  },
  {
    match: ['desain', 'poster', 'grafis'],
    url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['headset', 'audio', 'earphone'],
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['buku', 'kalkulus'],
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['kulkas', 'furnitur', 'kursi'],
    url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
  },
];

function getBackupImageForItem(item) {
  const hay = `${item?.title || ''} ${item?.category || ''}`.toLowerCase();
  const found = FALLBACK_IMAGES_BY_KEYWORD.find((entry) =>
    entry.match.some((kw) => hay.includes(kw))
  );
  return (
    found?.url ||
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'
  );
}

function ItemImageFallback({ title }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#eaf5ee] p-3 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#c2d6c8] bg-white text-sm font-extrabold text-[#156b34]">
        M
      </div>
      <span className="line-clamp-2 text-xs font-bold text-[#156b34]">
        {title}
      </span>
    </div>
  );
}

export function MarketplacePage({
  items = [],
  favorites = [],
  onToggleFavorite,
  onSelectItem,
  initialSearch = '',
}) {
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'barang' | 'jasa'
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [imageStage, setImageStage] = useState({});

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice ? Number(minPrice.replace(/\D/g, '')) : 0;
    const maxVal = maxPrice ? Number(maxPrice.replace(/\D/g, '')) : Infinity;

    const list = items.filter((item) => {
      const titleLower = (item.title || '').toLowerCase();
      if (titleLower.includes('vivobook')) return false;

      const isService =
        item.type === 'jasa' ||
        item.condition?.toLowerCase() === 'jasa' ||
        ['fotografi', 'pengetikan', 'desain', 'jasa'].some((k) =>
          item.category?.toLowerCase().includes(k)
        );

      if (typeFilter === 'barang' && isService) return false;
      if (typeFilter === 'jasa' && !isService) return false;

      if (q) {
        const hay = `${item.title || ''} ${item.category || ''} ${
          item.seller || ''
        } ${item.major || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const priceNum = Number(item.price || 0);
      if (minVal > 0 && priceNum < minVal) return false;
      if (maxVal < Infinity && priceNum > maxVal) return false;

      if (conditionFilter !== 'all') {
        const cond = (item.condition || '').toLowerCase();
        if (conditionFilter === 'jasa' && !cond.includes('jasa')) return false;
        if (conditionFilter === 'bekas' && !cond.includes('bekas')) return false;
        if (conditionFilter === 'baru' && !cond.includes('baru')) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    }
    return list;
  }, [
    items,
    searchQuery,
    typeFilter,
    minPrice,
    maxPrice,
    conditionFilter,
    sortBy,
  ]);

  return (
    <div className="min-h-screen bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-7 sm:px-6">
        {/* Header Marketplace */}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            Marketplace
          </h1>
          <p className="mt-1 text-xs font-normal text-[#4b5563] sm:text-sm">
            Cari, beli, dan jual barang atau jasa dengan aman di lingkungan
            kampus.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-3.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari barang, jasa, atau penjual..."
            className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
          />

          {/* Baris 1 Filter: Semua | Barang | Jasa */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'barang', label: 'Barang' },
              { id: 'jasa', label: 'Jasa' },
            ].map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`rounded-xl px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'border-2 border-[#156b34] bg-[#156b34] text-white'
                      : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Baris 2 Filter: Min Rp | Max Rp | Semua kondisi | Terbaru */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Rp"
              className="h-10 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
            />

            <input
              type="text"
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Rp"
              className="h-10 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
            />

            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="h-10 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
            >
              <option value="all">Semua kondisi</option>
              <option value="bekas">Bekas</option>
              <option value="baru">Seperti Baru</option>
              <option value="jasa">Jasa</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Grid Produk & Jasa */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#111827]">
              Tidak ada barang atau jasa yang sesuai filter.
            </p>
            <p className="mt-1 text-xs text-[#4b5563]">
              Coba reset filter harga, kondisi, atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredItems.map((item) => {
              const isFav = favorites.includes(item.id);
              const stage = imageStage[item.id] || 0;
              const activeSrc =
                stage === 0
                  ? item.image || getBackupImageForItem(item)
                  : stage === 1
                    ? getBackupImageForItem(item)
                    : null;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem?.(item)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white transition hover:border-[#156b34]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f3f4f6]">
                    {activeSrc ? (
                      <img
                        src={activeSrc}
                        alt={item.title}
                        onError={() =>
                          setImageStage((prev) => ({
                            ...prev,
                            [item.id]: (prev[item.id] || 0) + 1,
                          }))
                        }
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ItemImageFallback title={item.title} />
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite?.(item.id);
                      }}
                      aria-label={`Simpan ${item.title}`}
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#d3e2d8] bg-white/95 text-sm shadow-2xs transition hover:scale-105"
                    >
                      <span
                        className={
                          isFav ? 'text-[#e11d48]' : 'text-[#6b7280]'
                        }
                      >
                        {isFav ? '♥' : '♡'}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-1.5 p-3.5">
                    <h2 className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug text-[#111827] sm:text-sm">
                      {item.title}
                    </h2>
                    <p className="text-xs font-extrabold text-[#156b34] sm:text-sm">
                      {formatRupiah(item.price)}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="rounded-md bg-[#eaf5ee] px-2 py-0.5 text-[10px] font-semibold text-[#156b34]">
                        {item.category}
                      </span>
                      <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#4b5563]">
                        {item.condition}
                      </span>
                    </div>
                    <p className="pt-0.5 text-[11px] font-medium text-[#6b7280]">
                      {item.seller} · {item.major}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}