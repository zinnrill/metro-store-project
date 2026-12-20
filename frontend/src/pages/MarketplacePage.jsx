import { useMemo, useState } from 'react';
import { parsePrice } from '../lib/format';
import { ListingCard } from '../components/ListingCard';

export function MarketplacePage({
  items = [],
  loading = false,
  favorites = [],
  onToggleFavorite,
  onSelectItem,
  initialQuery = '',
}) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [seenInitialQuery, setSeenInitialQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'barang' | 'jasa'
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Pencarian dari Beranda mengisi kolom cari (disesuaikan saat render, tanpa effect).
  if (seenInitialQuery !== initialQuery) {
    setSeenInitialQuery(initialQuery);
    setSearchQuery(initialQuery);
  }

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = parsePrice(minPrice);
    const maxVal = maxPrice ? parsePrice(maxPrice) : Infinity;

    // Iklan milik sendiri tampil lebih dulu, lalu iklan lain (urutan terbaru dari server).
    const list = items.filter((item) => {
      if (typeFilter === 'barang' && item.type !== 'Barang') return false;
      if (typeFilter === 'jasa' && item.type !== 'Jasa') return false;

      if (q) {
        const hay = `${item.title} ${item.category} ${item.seller} ${item.major}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (minVal > 0 && item.price < minVal) return false;
      if (item.price > maxVal) return false;

      if (conditionFilter !== 'all' && item.condition !== conditionFilter) return false;

      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => Number(b.mine) - Number(a.mine));
  }, [items, searchQuery, typeFilter, minPrice, maxPrice, conditionFilter, sortBy]);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-6xl space-y-5 px-3.5 py-6 sm:px-6 sm:py-7">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
            Marketplace
          </h1>
          <p className="mt-1 text-xs font-normal text-[#4b5563] sm:text-sm">
            Cari, beli, dan jual barang atau jasa dengan aman di lingkungan
            kampus.
          </p>
        </div>

        <div className="space-y-3.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari barang, jasa, atau penjual..."
            className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
          />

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

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
            <input
              type="text"
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min Rp"
              className="h-10 w-full min-w-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
            />

            <input
              type="text"
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max Rp"
              className="h-10 w-full min-w-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
            />

            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="h-10 w-full min-w-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
            >
              <option value="all">Semua kondisi</option>
              <option value="Baru">Baru</option>
              <option value="Bekas · Baik">Bekas · Baik</option>
              <option value="Bekas · Layak">Bekas · Layak</option>
              <option value="Jasa">Jasa</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 w-full min-w-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
            >
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
            </select>
          </div>
        </div>

        {loading && items.length === 0 ? (
          <div className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-8 text-center text-xs font-semibold text-[#4b5563]">
            Memuat data dari server...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-8 text-center">
            <p className="text-sm font-bold text-[#111827]">
              Tidak ada barang atau jasa yang sesuai filter.
            </p>
            <p className="mt-1 text-xs text-[#4b5563]">
              Coba reset filter harga, kondisi, atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <ListingCard
                key={item.id}
                item={item}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={onSelectItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}