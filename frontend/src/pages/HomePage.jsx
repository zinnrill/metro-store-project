import { useState } from 'react';
import { formatRupiah } from '../data/mockData';
import { resolveInitialItemImage } from '../data/imageOverrides';

const PDF_HOME_RECOMMENDATIONS = [
  {
    id: 'home-rec-1',
    title: 'Laptop Asus Vivobook',
    price: 4500000,
    category: 'Laptop',
    condition: 'Bekas · Baik',
    seller: 'Dimas A',
    major: 'S1 Informatika',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'home-rec-2',
    title: 'Kalkulator Casio FX-991EX',
    price: 310000,
    category: 'Elektronik',
    condition: 'Bekas · Baik',
    seller: 'Bima P',
    major: 'S1 Sistem Informasi',
    image:
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'home-rec-3',
    title: 'Kursi Belajar',
    price: 150000,
    category: 'Furnitur',
    condition: 'Bekas · Baik',
    seller: 'Sari W',
    major: 'S1 Akuntansi',
    image:
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'home-rec-4',
    title: 'Kulkas Mini',
    price: 850000,
    category: 'Furnitur',
    condition: 'Bekas · Baik',
    seller: 'Raka D',
    major: 'S1 Teknik Sipil',
    image:
      'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'home-rec-5',
    title: 'Buku Kalkulus Edisi 9',
    price: 150000,
    category: 'Buku',
    condition: 'Bekas · Layak',
    seller: 'Tika N',
    major: 'S1 Matematika',
    image:
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'home-rec-6',
    title: 'Headset Gaming',
    price: 120000,
    category: 'Elektronik',
    condition: 'Bekas · Baik',
    seller: 'Dimas A',
    major: 'S1 Informatika',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
];

const FALLBACK_IMAGES_BY_KEYWORD = [
  {
    match: ['laptop', 'vivobook'],
    url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['kalkulator', 'casio'],
    url: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['kursi', 'belajar', 'furnitur'],
    url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['kulkas'],
    url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['buku', 'kalkulus'],
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
  },
  {
    match: ['headset', 'gaming', 'elektronik'],
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
];

function getBackupImageForItem(item) {
  const hay = `${item?.title || ''} ${item?.category || ''}`.toLowerCase();
  const found = FALLBACK_IMAGES_BY_KEYWORD.find((entry) =>
    entry.match.some((kw) => hay.includes(kw))
  );
  return found?.url || PDF_HOME_RECOMMENDATIONS[0].image;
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

export function HomePage({
  items = [],
  favorites = [],
  onToggleFavorite,
  onSelectItem,
  onNavigate,
  onSearchSubmit,
}) {
  const [query, setQuery] = useState('');
  const [imageStage, setImageStage] = useState({});

  const recommendedItems = PDF_HOME_RECOMMENDATIONS.map((baseItem) => {
    const matchedFromStore = items.find(
      (storeItem) =>
        storeItem?.title?.trim().toLowerCase() === baseItem.title.toLowerCase()
    );
    const merged = matchedFromStore
      ? {
          ...baseItem,
          ...matchedFromStore,
          id: matchedFromStore.id ?? baseItem.id,
        }
      : baseItem;

    return {
      ...merged,
      image: resolveInitialItemImage(merged, baseItem.image),
    };
  });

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
                  onClick={() => onNavigate?.('post-market')}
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
                <div className="min-w-0 overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white shadow-xs">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#f3f4f6]">
                    <img
                      src={PDF_HOME_RECOMMENDATIONS[0].image}
                      alt="MacBook Air M1"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-bold text-[#111827]">
                      MacBook Air M1
                    </p>
                    <p className="text-[11px] font-semibold text-[#4b5563]">
                      Rp 8.500.000
                    </p>
                  </div>
                </div>

                <div className="min-w-0 overflow-hidden rounded-2xl border-2 border-[#115529] bg-[#156b34] text-white shadow-xs">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-white/10">
                    <img
                      src={PDF_HOME_RECOMMENDATIONS[1].image}
                      alt="Kalkulator FX-991EX"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-bold text-white">
                      Kalkulator FX-991EX
                    </p>
                    <p className="text-[11px] font-medium text-[#dcfce7]">
                      Rp 310.000
                    </p>
                  </div>
                </div>

                <div className="col-span-2 flex min-w-0 items-center gap-3 rounded-2xl border-2 border-[#c2d6c8] bg-white p-2.5 shadow-xs">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-[#eaf5ee]">
                    <img
                      src="/images/printer canon.jpeg"
                      alt="Printer bekas"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#156b34]">
                      DICARI
                    </p>
                    <p className="truncate text-xs font-bold text-[#111827]">
                      Printer bekas
                    </p>
                    <p className="truncate text-[11px] font-medium text-[#4b5563]">
                      Maks. Rp 800.000
                    </p>
                  </div>
                </div>
              </div>

              {/* Tablet & Desktop (>= 640px): komposisi floating */}
              <div className="relative hidden min-h-[220px] items-center justify-center sm:flex">
                <div className="w-44 -translate-x-10 -translate-y-7 -rotate-3 rounded-2xl border-2 border-[#c2d6c8] bg-white p-3.5 shadow-sm">
                  <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[#d3e2d8] bg-[#f4fbf6] text-xs font-bold text-[#156b34]">
                    💻
                  </div>
                  <p className="text-[11px] font-bold text-[#111827]">
                    MacBook Air M1
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#4b5563]">
                    Rp 8.500.000
                  </p>
                </div>

                <div className="w-44 translate-x-12 -translate-y-9 rotate-3 rounded-2xl border-2 border-[#115529] bg-[#156b34] p-3.5 text-white shadow-sm">
                  <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 text-xs font-bold text-white">
                    🧮
                  </div>
                  <p className="text-[11px] font-bold text-white">
                    Kalkulator FX-991EX
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#dcfce7]">
                    Rp 310.000
                  </p>
                </div>

                <div className="absolute bottom-1 right-6 w-48 translate-y-2 rotate-1 rounded-2xl border-2 border-[#c2d6c8] bg-white p-3.5 shadow-sm">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#156b34]">
                    DICARI
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#111827]">
                    Printer bekas
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-[#4b5563]">
                    Maks. Rp 800.000
                  </p>
                </div>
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
                onClick={() => onNavigate?.('need-it')}
                className="text-xs font-bold text-[#156b34] hover:underline sm:text-sm"
              >
                Buat Permintaan
              </button>
            </div>
          </div>
        </section>

        {/* Rekomendasi untuk Kamu (6 Item Sesuai PDF) */}
        <section className="space-y-3.5 pt-1 sm:space-y-4">
          <h2 className="text-base font-extrabold text-[#111827] sm:text-lg">
            Rekomendasi untuk Kamu
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {recommendedItems.map((item) => {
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
                  className="group min-w-0 cursor-pointer overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white transition hover:border-[#156b34]"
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
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#d3e2d8] bg-white/95 text-xs shadow-2xs transition hover:scale-105 sm:right-2.5 sm:top-2.5 sm:h-8 sm:w-8 sm:text-sm"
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

                  <div className="space-y-1 p-2.5 sm:space-y-1.5 sm:p-3.5">
                    <h3 className="line-clamp-1 text-xs font-bold text-[#111827] sm:text-sm">
                      {item.title}
                    </h3>
                    <p className="text-xs font-extrabold text-[#156b34] sm:text-sm">
                      {formatRupiah(item.price)}
                    </p>
                    <div className="flex flex-wrap items-center gap-1 pt-0.5 sm:gap-1.5">
                      <span className="rounded-md bg-[#eaf5ee] px-1.5 py-0.5 text-[10px] font-semibold text-[#156b34] sm:px-2">
                        {item.category}
                      </span>
                      <span className="max-w-full truncate rounded-md bg-[#f3f4f6] px-1.5 py-0.5 text-[10px] font-medium text-[#4b5563] sm:px-2">
                        {item.condition}
                      </span>
                    </div>
                    <p className="truncate pt-0.5 text-[11px] font-medium text-[#6b7280]">
                      {item.seller} · {item.major}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}