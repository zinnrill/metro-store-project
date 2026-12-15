import { useState } from 'react';
import { formatRupiah } from '../data/mockData';

const CATEGORIES = [
  'Elektronik',
  'Laptop',
  'Fotografi',
  'Pengetikan',
  'Buku & Modul',
  'Perlengkapan Kost',
  'Jasa & Editing',
  'Lainnya',
];

const CONDITIONS = [
  'Baru',
  'Bekas - Sangat Baik',
  'Bekas - Baik',
  'Jasa',
];

export function PostMarketPage({ onCancel, onPublish, currentProfile }) {
  const [listingType, setListingType] = useState('Barang'); // 'Barang' | 'Jasa'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Elektronik');
  const [condition, setCondition] = useState('Bekas - Baik');
  const [price, setPrice] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [description, setDescription] = useState('');
  const [sellerNote, setSellerNote] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [fileName, setFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSelectType = (nextType) => {
    setListingType(nextType);
    if (nextType === 'Jasa') {
      setCondition('Jasa');
    } else if (condition === 'Jasa') {
      setCondition('Bekas - Baik');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    if (errorMsg) setErrorMsg('');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const numericPrice = Number(String(price || '').replace(/\D/g, ''));

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();

    if (!cleanTitle) {
      setErrorMsg('Judul iklan wajib diisi.');
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      setErrorMsg('Harga (Rp) wajib diisi dengan angka valid.');
      return;
    }
    if (!imagePreview) {
      setErrorMsg('Foto produk wajib dipilih terlebih dahulu.');
      return;
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const newItem = {
      id: `m-${Date.now()}`,
      title: cleanTitle,
      type: listingType,
      category,
      condition: listingType === 'Jasa' ? 'Jasa' : condition,
      price: numericPrice,
      negotiable,
      status: 'TERSEDIA',
      postedAt: formattedDate,
      seller: currentProfile?.name || 'Andi Pratama',
      major: currentProfile?.major
        ? `${currentProfile.major}`
        : 'Mahasiswa Unand',
      description:
        cleanDesc ||
        `${cleanTitle} tersedia untuk mahasiswa Universitas Andalas.`,
      note:
        sellerNote.trim() ||
        (listingType === 'Jasa'
          ? 'COD area kampus Unand.'
          : 'Tidak menerima barter.'),
      image: imagePreview,
    };

    onPublish?.(newItem);
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] px-4 py-7 font-sans text-[#111827] sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#d6e4da] bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-[#eef3ef] pb-4">
          <h1 className="text-lg font-extrabold tracking-tight text-[#111827]">
            Form Iklan MARKET
          </h1>
          <p className="mt-1 text-xs text-[#4b5563]">
            Lengkapi detail barang atau jasa yang ingin kamu tawarkan di area
            kampus Unand.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Pilihan tipe bergaya kartu tombol berdampingan seperti Form Iklan NEED */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSelectType('Barang')}
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                listingType === 'Barang'
                  ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d] ring-1 ring-[#15803d]'
                  : 'border-[#d1d5db] bg-white text-[#374151] hover:bg-[#f9fafb]'
              }`}
            >
              Menjual barang
            </button>

            <button
              type="button"
              onClick={() => handleSelectType('Jasa')}
              className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                listingType === 'Jasa'
                  ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d] ring-1 ring-[#15803d]'
                  : 'border-[#d1d5db] bg-white text-[#374151] hover:bg-[#f9fafb]'
              }`}
            >
              Menawarkan jasa
            </button>
          </div>

          {/* Judul */}
          <div>
            <label
              htmlFor="market-title"
              className="block text-xs font-bold text-[#111827]"
            >
              Judul
            </label>
            <input
              id="market-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: Kalkulator Casio FX-991EX"
              className="mt-1.5 h-10 w-full rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
            />
          </div>

          {/* Kategori & Kondisi */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="market-category"
                className="block text-xs font-bold text-[#111827]"
              >
                Kategori
              </label>
              <select
                id="market-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#d1d5db] bg-white px-3 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="market-condition"
                className="block text-xs font-bold text-[#111827]"
              >
                Kondisi
              </label>
              <select
                id="market-condition"
                value={listingType === 'Jasa' ? 'Jasa' : condition}
                disabled={listingType === 'Jasa'}
                onChange={(e) => setCondition(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-[#d1d5db] bg-white px-3 text-xs font-medium text-[#111827] disabled:bg-[#f3f4f6] disabled:text-[#6b7280] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Harga (Rp) */}
          <div>
            <label
              htmlFor="market-price"
              className="block text-xs font-bold text-[#111827]"
            >
              Harga (Rp)
            </label>
            <input
              id="market-price"
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value.replace(/\D/g, ''));
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: 310000"
              className="mt-1.5 h-10 w-full rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              {numericPrice > 0 ? (
                <span className="text-[11px] font-semibold text-[#15803d]">
                  {formatRupiah(numericPrice)}
                </span>
              ) : (
                <span className="text-[11px] text-[#6b7280]">
                  Masukkan angka tanpa titik atau tanda Rp
                </span>
              )}

              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-[#374151]">
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => setNegotiable(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#d1d5db] text-[#15803d] focus:ring-[#15803d]"
                />
                Bisa nego
              </label>
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label
              htmlFor="market-description"
              className="block text-xs font-bold text-[#111827]"
            >
              Deskripsi
            </label>
            <textarea
              id="market-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tulis detail kondisi, spesifikasi, atau layanan..."
              className="mt-1.5 w-full rounded-xl border border-[#d1d5db] bg-white p-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
            />
          </div>

          {/* Catatan penjual (opsional) */}
          <div>
            <label
              htmlFor="market-note"
              className="block text-xs font-bold text-[#111827]"
            >
              Catatan penjual (opsional)
            </label>
            <input
              id="market-note"
              type="text"
              value={sellerNote}
              onChange={(e) => setSellerNote(e.target.value)}
              placeholder="Contoh: COD area kampus Unand / Tidak menerima barter"
              className="mt-1.5 h-10 w-full rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20"
            />
          </div>

          {/* Foto produk (wajib) */}
          <div>
            <label
              htmlFor="market-photo"
              className="block text-xs font-bold text-[#111827]"
            >
              Foto produk (wajib)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                id="market-photo"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-xs text-[#4b5563] file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#d1d5db] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#111827] hover:file:bg-[#f9fafb]"
              />
              {fileName && (
                <span className="text-[11px] font-medium text-[#15803d]">
                  Dipilih: {fileName}
                </span>
              )}
            </div>

            {imagePreview && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#d6e4da] bg-[#f8fcf9] p-2">
                <img
                  src={imagePreview}
                  alt={title || 'Preview produk'}
                  className="h-44 w-full rounded-lg object-cover"
                />
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs font-semibold text-[#dc2626]">
              {errorMsg}
            </p>
          )}

          {/* Tombol Batal & Publikasikan Iklan */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#eef3ef] pt-5">
            <button
              type="button"
              onClick={() => onCancel?.()}
              className="rounded-xl border border-[#d1d5db] bg-white px-4 py-2 text-xs font-bold text-[#111827] transition hover:bg-[#f9fafb]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#15803d] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#116330]"
            >
              Publikasikan Iklan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}