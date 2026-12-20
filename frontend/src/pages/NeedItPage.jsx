import { useMemo, useState } from 'react';
import { formatRupiah } from '../lib/format';
import { ItemImage } from '../components/ItemImage';

const TYPE_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'Barang', label: 'Barang' },
  { id: 'Jasa', label: 'Jasa' },
];

export function NeedItPage({
  needs = [],
  loading = false,
  onSelectNeed,
  onOpenCreateNeed,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [urgentOnly, setUrgentOnly] = useState(false);

  const filteredNeeds = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return needs.filter((need) => {
      if (typeFilter !== 'all' && need.type !== typeFilter) return false;
      if (urgentOnly && !need.urgent) return false;
      if (!keyword) return true;
      return (
        need.title.toLowerCase().includes(keyword) ||
        String(need.description || '').toLowerCase().includes(keyword)
      );
    });
  }, [needs, searchQuery, typeFilter, urgentOnly]);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <section className="rounded-3xl border-2 border-[#bdd5c5] bg-gradient-to-r from-[#e5f5ea] via-[#eaf7ee] to-[#cbead6] p-6 sm:p-9">
          <p className="text-xs font-semibold text-[#15803d]">Fitur Need It</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Need It. Biar Penjual yang Datang Padamu.
          </h1>
          <p className="mt-2 max-w-2xl text-xs font-normal leading-relaxed text-[#374151] sm:text-sm">
            Jelaskan kebutuhanmu dan tentukan anggaran sebagai acuan. Penjual mengirim
            penawaran dan kamu bisa menegosiasikannya.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => onOpenCreateNeed?.()}
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330] sm:text-sm"
            >
              + Buat Permintaan
            </button>
          </div>
        </section>

        <section className="space-y-3.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari permintaan..."
            aria-label="Cari permintaan"
            className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-normal text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none sm:text-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {TYPE_TABS.map((tab) => {
                const isActive = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={`rounded-xl px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                      isActive
                        ? 'border-2 border-[#15803d] bg-[#15803d] font-semibold text-white'
                        : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setUrgentOnly((prev) => !prev)}
              className={`rounded-xl px-4 py-1.5 text-xs font-medium transition sm:text-sm ${
                urgentOnly
                  ? 'border-2 border-[#15803d] bg-[#e5f5ea] font-semibold text-[#15803d]'
                  : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
              }`}
            >
              Segera berakhir
            </button>
          </div>
        </section>

        {needs.length === 0 && loading && (
          <p className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-6 text-center text-xs font-semibold text-[#4b5563]">
            Memuat data dari server...
          </p>
        )}

        {filteredNeeds.length === 0 && !(needs.length === 0 && loading) ? (
          <div className="rounded-2xl border-2 border-[#c2d6c8] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#111827]">Tidak ada hasil.</p>
            <p className="mt-1 text-xs font-normal text-[#4b5563]">
              Coba ubah kata kunci atau filter.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredNeeds.map((need) => (
              <div
                key={need.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectNeed?.(need)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNeed?.(need);
                  }
                }}
                className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#c2d6c8] bg-white text-left transition hover:border-[#15803d] focus:border-[#15803d] focus:outline-none"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f3f4f6]">
                    <ItemImage
                      src={need.image}
                      title={need.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="space-y-1.5 p-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#eaf5ee] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#15803d]">
                        {need.fulfilled ? 'Terpenuhi' : 'DICARI'}
                      </span>
                      <span className="rounded-md bg-[#f3f4f6] px-2 py-0.5 text-[10px] font-medium text-[#374151]">
                        {need.type}
                      </span>
                      {need.urgent && (
                        <span className="rounded-md bg-[#fee2e2] px-2 py-0.5 text-[10px] font-bold text-[#dc2626]">
                          Mendesak
                        </span>
                      )}
                    </div>

                    <h2 className="pt-0.5 text-sm font-bold text-[#111827] sm:text-[15px]">
                      {need.title}
                    </h2>

                    <p className="text-xs font-normal text-[#4b5563]">
                      oleh {need.requester} · {need.major}
                    </p>

                    <p className="line-clamp-2 pt-1 text-xs font-normal leading-relaxed text-[#4b5563]">
                      {need.description}
                    </p>

                    <p className="pt-1.5 text-xs font-medium text-[#374151]">
                      Anggaran maks.{' '}
                      <span className="font-bold text-[#15803d]">{formatRupiah(need.budget)}</span>
                    </p>
                  </div>
                </div>

                <div className="mx-4 flex items-center gap-1.5 border-t border-[#e5efe8] py-3 text-xs">
                  <span className="font-bold text-[#111827]">Tenggat {need.deadline}</span>
                  <span className="text-[#6b7280]">·</span>
                  <span className="font-normal text-[#4b5563]">{need.offersCount} penawaran</span>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
