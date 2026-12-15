import { useEffect, useState } from 'react';
import { formatRupiah } from '../data/mockData';

const QUICK_LOCATIONS = [
  {
    label: 'Rektorat Universitas Andalas',
    query: 'Rektorat Universitas Andalas Padang',
  },
  {
    label: 'Perpustakaan Pusat',
    query: 'Perpustakaan Pusat Universitas Andalas Padang',
  },
  {
    label: 'Fak. Teknologi Informasi',
    query: 'Fakultas Teknologi Informasi Universitas Andalas Padang',
  },
  {
    label: 'Masjid Raya Kampus',
    query: 'Masjid Nurul Ilmi Universitas Andalas Padang',
  },
  {
    label: 'Kantin Pusat',
    query: 'Kantin Pusat Universitas Andalas Padang',
  },
  {
    label: 'Fak. Ekonomi dan Bisnis',
    query: 'Fakultas Ekonomi dan Bisnis Universitas Andalas Padang',
  },
  {
    label: 'Gerbang Limau Manis',
    query: 'Gerbang Utama Universitas Andalas Limau Manis Padang',
  },
];

export function CodModal({ thread, onClose, onSubmitCod }) {
  const [location, setLocation] = useState('Rektorat Universitas Andalas');
  const [mapQuery, setMapQuery] = useState('Universitas Andalas Padang');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!thread) return;
    setLocation('Rektorat Universitas Andalas');
    setMapQuery('Universitas Andalas Padang');
    setDate('');
    setTime('');
    setNote('');
  }, [thread]);

  if (!thread) return null;

  const handleSelectPreset = (preset) => {
    setLocation(preset.label);
    setMapQuery(preset.query);
  };

  const handleLocationChange = (val) => {
    setLocation(val);
    if (val.trim()) {
      setMapQuery(`${val.trim()}, Universitas Andalas Padang`);
    }
  };

  const encodedQuery = encodeURIComponent(mapQuery || 'Universitas Andalas');
  const mapEmbedUrl =
    'https://www.openstreetmap.org/export/embed.html?bbox=100.4530%2C-0.9220%2C100.4660%2C-0.9100&layer=mapnik&marker=-0.9158%2C100.4596';
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim()) return;

    onSubmitCod?.({
      threadId: thread.id,
      partnerName: thread.peerName || thread.partnerName,
      itemTitle: thread.itemTitle,
      agreedPrice: thread.agreedPrice || thread.basePrice || 0,
      location: location.trim(),
      date: date || 'Sesuai kesepakatan',
      time: time || '13:00',
      note: note.trim(),
    });
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-lg rounded-2xl border border-[#d6e4da] bg-white p-5 font-sans text-[#111827] shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
              Atur Lokasi dan Waktu COD
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[#374151]">
              {thread.itemTitle} · Harga sepakat{' '}
              <span className="font-bold text-[#15803d]">
                {formatRupiah(thread.agreedPrice || thread.basePrice || 0)}
              </span>
            </p>
          </div>
        </div>

        {/* Peta Lokasi Kampus Universitas Andalas */}
        <div className="mt-3 overflow-hidden rounded-xl border border-[#d1d5db] bg-[#eef8f1]">
          <div className="relative h-44 w-full sm:h-48">
            <iframe
              title="Peta Universitas Andalas"
              src={mapEmbedUrl}
              className="h-full w-full border-0"
              loading="lazy"
            />
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute left-2.5 top-2.5 rounded-xl border border-[#d1d5db] bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#1d4ed8] shadow-2xs hover:bg-white"
            >
              Open in Maps ↗
            </a>
          </div>
        </div>

        {/* Pilihan Cepat Lokasi Kampus Unand */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_LOCATIONS.map((preset) => {
            const active =
              location.toLowerCase() === preset.label.toLowerCase();
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`rounded-xl border px-2.5 py-1 text-[11px] transition ${
                  active
                    ? 'border-[#15803d] bg-[#eaf5ee] font-bold text-[#15803d]'
                    : 'border-[#d1d5db] bg-white font-semibold text-[#1f2937] hover:bg-[#f4fbf6]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2">
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#15803d] hover:underline"
          >
            <span>Buka di Google Maps</span>
            <span>↗</span>
          </a>
        </div>

        {/* Form Lokasi, Tanggal, Waktu & Catatan */}
        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Lokasi pertemuan (pilih di bawah, cari, atau ketik lokasi lain di
              luar kampus)
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => handleLocationChange(e.target.value)}
              placeholder="mis. Rektorat Universitas Andalas"
              className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#111827]">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111827]">
                Waktu (WIB)
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Catatan (opsional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: dekat tangga utama / bawa uang pas"
              className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white hover:bg-[#116330]"
            >
              Kirim Usulan Lokasi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}