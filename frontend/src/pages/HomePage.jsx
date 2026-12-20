import { useMemo, useState } from 'react';
import { formatRupiah } from '../lib/format';
import { ItemImage } from '../components/ItemImage';
import { ListingCard } from '../components/ListingCard';

const RECOMMENDATION_COUNT = 6;

export function HomePage({
  items = [],
  needs = [],
  loading = false,
  favorites = [],
  onToggleFavorite,
  onSelectItem,
  onNavigate,
  onSearchSubmit,
}) {
  const [query, setQuery] = useState('');

  // Rekomendasi: iklan tersedia dari mahasiswa lain, yang terbaru dulu; bila belum ada, iklan sendiri.
  const recommendedItems = useMemo(() => {
    const available = items.filter((item) => !item.sold);
    const others = available.filter((item) => !item.mine);
    const pool = others.length > 0 ? others : available;
    return pool.slice(0, RECOMMENDATION_COUNT);
  }, [items]);

  // Kartu pratinjau di banner memakai data asli yang sedang tayang.
  const heroListings = recommendedItems.slice(0, 2);
  const heroNeed = useMemo(() => needs.find((need) => !need.fulfilled) || null, [needs]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(query);
    } else {
      onNavigate?.('marketplace', query);
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-6xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-7">
        {/* Hero Banner */}
        <section className="overflow-hidden rounded-3xl border-2 border-[#bdd5c5] bg-gradient-to-r from-[#e5f5ea] via-[#eaf7ee] to-[#cbead6] p-4 sm:p-10">
          <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Kolom Kiri */}
            <div className="min-w-0 space-y-3.5 sm:space-y-4 lg:col-span-7">
              <p className="text-[11px] font-bold text-[#156b34] sm:text-xs">
                Marketplace Mahasiswa Universitas Andalas
              </p>

              <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#111827] sm:text-4xl">
                Temukan Kebutuhanmu.{' '}
                <span className="block sm:inline">Jual yang Tak Terpakai.</span>
              </h1>

              <p className="max-w-xl text-xs font-normal leading-relaxed text-[#374151] sm:text-sm">
                Metro Store adalah tempat mahasiswa membeli dan menjual barang
                serta jasa, ikut mengajukan kebutuhan, dan menerima penawaran
                terbaik dari sesama mahasiswa.
              </p>

              <form
                onSubmit={handleSearch}
                className="flex max-w-xl items-center rounded-xl border-2 border-[#c2d6c8] bg-white p-1 focus-within:border-[#156b34] sm:p-1.5"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari barang, jasa, atau permintaan..."
                  className="h-9 min-w-0 flex-1 bg-transparent px-3 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:outline-none sm:px-3.5 sm:text-sm"
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-xl bg-[#156b34] px-4 text-xs font-bold text-white hover:bg-[#115529] sm:px-5 sm:text-sm"
                >
                  Cari
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 pt-0.5 sm:gap-2.5 sm:pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate?.('marketplace')}
                  className="rounded-xl bg-[#156b34] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#115529] sm:px-4 sm:text-sm"
                >
                  Jelajahi Marketplace
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate?.('post')}
                  className="rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 py-2 text-xs font-bold text-[#111827] hover:bg-[#f4fbf6] sm:px-4 sm:text-sm"
                >
                  Pasang Iklan
                </button>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Pratinjau */}
            <div className="min-w-0 lg:col-span-5">
              {/* Mobile (< 640px): grid rapi tanpa overlap/clipping */}
              <div className="grid grid-cols-2 gap-2.5 sm:hidden">
                {heroListings.map((item, index) => (
                  <div
                    key={item.id}
                    className={`min-w-0 overflow-hidden rounded-2xl border-2 shadow-xs ${
                      index === 1
                        ? 'border-[#115529] bg-[#156b34] text-white'
                        : 'border-[#c2d6c8] bg-white'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3f4f6]">
                      <ItemImage
                        src={item.image}
                        title={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-[11px] font-bold">{item.title}</p>
                      <p
                        className={`text-[11px] font-semibold ${
                          index === 1 ? 'text-[#dcfce7]' : 'text-[#4b5563]'
                        }`}
                      >
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                  </div>
                ))}

                {heroNeed && (
                  <div className="col-span-2 flex min-w-0 items-center gap-3 rounded-2xl border-2 border-[#c2d6c8] bg-white p-2.5 shadow-xs">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-[#eaf5ee]">
                      <ItemImage
                        src={heroNeed.image}
                        title={heroNeed.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#156b34]">
                        DICARI
                      </p>
                      <p className="truncate text-xs font-bold text-[#111827]">{heroNeed.title}</p>
                      <p className="truncate text-[11px] font-medium text-[#4b5563]">
                        Maks. {formatRupiah(heroNeed.budget)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Tablet & Desktop (>= 640px): komposisi floating */}
              <div className="relative hidden min-h-[220px] items-center justify-center sm:flex">
                {heroListings[0] && (
                  <div className="w-44 -translate-x-10 -translate-y-7 -rotate-3 rounded-2xl border-2 border-[#c2d6c8] bg-white p-3.5 shadow-sm">
                    <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[#d3e2d8] bg-[#f4fbf6] text-xs font-bold text-[#156b34]">
                      {heroListings[0].type === 'Jasa' ? '🛠️' : '🛍️'}
                    </div>
                    <p className="line-clamp-2 text-[11px] font-bold text-[#111827]">
                      {heroListings[0].title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold text-[#4b5563]">
                      {formatRupiah(heroListings[0].price)}
                    </p>
                  </div>
                )}

                {heroListings[1] && (
                  <div className="w-44 translate-x-12 -translate-y-9 rotate-3 rounded-2xl border-2 border-[#115529] bg-[#156b34] p-3.5 text-white shadow-sm">
                    <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-white">
                      {heroListings[1].type === 'Jasa' ? '🛠️' : '🛍️'}
                    </div>
                    <p className="line-clamp-2 text-[11px] font-bold text-white">
                      {heroListings[1].title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#dcfce7]">
                      {formatRupiah(heroListings[1].price)}
                    </p>
                  </div>
                )}

                {heroNeed && (
                  <div className="absolute bottom-1 right-6 w-48 translate-y-2 rotate-1 rounded-2xl border-2 border-[#c2d6c8] bg-white p-3.5 shadow-sm">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#156b34]">
                      DICARI
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs font-bold text-[#111827]">
                      {heroNeed.title}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#4b5563]">
                      Maks. {formatRupiah(heroNeed.budget)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Dua Kartu Fitur: Marketplace & Need It */}
        <section className="grid gap-3.5 sm:gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border-2 border-[#c2d6c8] bg-white p-4 sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#db2777]">🛍️</span>
                <h2 className="text-base font-extrabold text-[#111827]">
                  Marketplace
                </h2>
              </div>
              <p className="mt-2 text-xs font-normal leading-relaxed text-[#4b5563] sm:text-sm">
                Jual barang bekas atau tawarkan jasamu, dan beli dari sesama
                mahasiswa. Harga bisa dinego sampai sepakat.
              </p>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => onNavigate?.('marketplace')}
                className="text-xs font-bold text-[#156b34] hover:underline sm:text-sm"
              >
                Lihat Marketplace
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border-2 border-[#c2d6c8] bg-white p-4 sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#156b34]">🔍</span>
                <h2 className="text-base font-extrabold text-[#111827]">
                  Need It
                </h2>
              </div>
              <p className="mt-2 text-xs font-normal leading-relaxed text-[#4b5563] sm:text-sm">
                Butuh sesuatu tapi belum ketemu? Pasang kebutuhan dan anggaran
                acuan, lalu penjual yang datang menawarkan. Anggaran hanya acuan,
                penawaran boleh lebih tinggi.
              </p>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => onNavigate?.('post-need')}
                className="text-xs font-bold text-[#156b34] hover:underline sm:text-sm"
              >
                Buat Permintaan
              </button>
            </div>
          </div>
        </section>

        {/* Rekomendasi untuk Kamu */}
        <section className="space-y-3.5 pt-1 sm:space-y-4">
          <h2 className="text-base font-extrabold text-[#111827] sm:text-lg">
            Rekomendasi untuk Kamu
          </h2>

          {recommendedItems.length === 0 ? (
            loading && (
              <p className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-6 text-center text-xs font-semibold text-[#4b5563]">
                Memuat data dari server...
              </p>
            )
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {recommendedItems.map((item) => (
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
        </section>
      </div>
    </div>
  );
}