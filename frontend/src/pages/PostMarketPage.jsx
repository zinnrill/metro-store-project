import { useEffect, useRef, useState } from 'react';
import { formatRupiah, parsePrice } from '../lib/format';
import { CONDITIONS, FALLBACK_CATEGORIES } from '../api/reference';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PRICE = 9999999999999;

const inputClass =
  'mt-1.5 w-full rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20';

export function PostMarketPage({ categories = FALLBACK_CATEGORIES, onCancel, onPublish }) {
  const [listingType, setListingType] = useState('Barang'); // 'Barang' | 'Jasa'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState(CONDITIONS[1]);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [serviceTerms, setServiceTerms] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isService = listingType === 'Jasa';
  const categoryOptions = (isService ? categories.service : categories.goods) || [];
  const numericPrice = parsePrice(price);

  // Pratinjau foto memakai URL sementara; dilepas saat foto diganti atau halaman ditutup.
  const previewUrlRef = useRef('');
  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    []
  );

  const clearError = () => {
    if (errorMsg) setErrorMsg('');
  };

  const handleSelectType = (nextType) => {
    setListingType(nextType);
    setCategory('');
    clearError();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setErrorMsg('Foto harus berformat JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrorMsg('Ukuran foto maksimal 5 MB.');
      return;
    }
    setErrorMsg('');
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = URL.createObjectURL(file);
    setPhotoPreview(previewUrlRef.current);
    setPhoto(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();

    if (!cleanTitle || !category || numericPrice < 1 || !cleanDesc) {
      setErrorMsg('Lengkapi judul, kategori, harga, dan deskripsi.');
      return;
    }
    if (numericPrice > MAX_PRICE) {
      setErrorMsg('Harga terlalu besar.');
      return;
    }
    if (!isService && !photo) {
      setErrorMsg('Foto produk wajib diisi.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const result = await onPublish?.({
      title: cleanTitle,
      type: listingType,
      category,
      price: numericPrice,
      description: cleanDesc,
      condition: isService ? null : condition,
      serviceTerms: isService ? serviceTerms.trim() : '',
      photo,
    });
    // Bila berhasil, App membuka halaman Marketplace dan form ini ditutup.
    if (result && result.ok === false) {
      setErrorMsg(result.message || 'Iklan belum bisa dipublikasikan. Coba lagi.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] px-4 py-7 font-sans text-[#111827] sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#d6e4da] bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-[#eef3ef] pb-4">
          <h1 className="text-lg font-extrabold tracking-tight text-[#111827]">
            Form Iklan MARKET
          </h1>
          <p className="mt-1 text-xs text-[#4b5563]">
            Lengkapi detail barang atau jasa yang ingin kamu tawarkan di area kampus Unand.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'Barang', label: 'Barang' },
              { id: 'Jasa', label: 'Jasa' },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectType(option.id)}
                className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  listingType === option.id
                    ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d] ring-1 ring-[#15803d]'
                    : 'border-[#d1d5db] bg-white text-[#374151] hover:bg-[#f9fafb]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="market-title" className="block text-xs font-bold text-[#111827]">
              Judul
            </label>
            <input
              id="market-title"
              type="text"
              maxLength={150}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError();
              }}
              placeholder={
                isService ? 'Contoh: Jasa Desain Poster Kegiatan' : 'Contoh: Kalkulator Casio FX-991EX'
              }
              className={`${inputClass} h-10`}
            />
          </div>

          <div className={`grid grid-cols-1 gap-4 ${isService ? '' : 'sm:grid-cols-2'}`}>
            <div>
              <label htmlFor="market-category" className="block text-xs font-bold text-[#111827]">
                Kategori
              </label>
              <select
                id="market-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  clearError();
                }}
                className={`${inputClass} h-10 px-3`}
              >
                <option value="">
                  {isService ? 'Pilih kategori jasa' : 'Pilih kategori barang'}
                </option>
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {!isService && (
              <div>
                <label htmlFor="market-condition" className="block text-xs font-bold text-[#111827]">
                  Kondisi
                </label>
                <select
                  id="market-condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className={`${inputClass} h-10 px-3`}
                >
                  {CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="market-price" className="block text-xs font-bold text-[#111827]">
              Harga (Rp)
            </label>
            <input
              id="market-price"
              type="text"
              inputMode="numeric"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value.replace(/\D/g, ''));
                clearError();
              }}
              placeholder={isService ? 'Contoh: 75000' : 'Contoh: 250000'}
              className={`${inputClass} h-10`}
            />
            <p className="mt-1.5 text-[11px]">
              {numericPrice > 0 ? (
                <span className="font-semibold text-[#15803d]">{formatRupiah(numericPrice)}</span>
              ) : (
                <span className="text-[#6b7280]">Masukkan angka tanpa titik atau tanda Rp</span>
              )}
            </p>
          </div>

          {isService && (
            <div>
              <label htmlFor="market-terms" className="block text-xs font-bold text-[#111827]">
                Durasi atau ketentuan layanan
              </label>
              <input
                id="market-terms"
                type="text"
                value={serviceTerms}
                onChange={(e) => setServiceTerms(e.target.value)}
                placeholder="Contoh: Pengerjaan 1–2 hari, maksimal 2x revisi"
                className={`${inputClass} h-10`}
              />
            </div>
          )}

          <div>
            <label htmlFor="market-description" className="block text-xs font-bold text-[#111827]">
              Deskripsi
            </label>
            <textarea
              id="market-description"
              rows={4}
              maxLength={5000}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError();
              }}
              placeholder={
                isService
                  ? 'Jelaskan detail layanan yang ditawarkan...'
                  : 'Jelaskan kondisi barang, kelengkapan, dan lokasi COD...'
              }
              className={`${inputClass} p-3.5`}
            />
          </div>

          <div>
            <label htmlFor="market-photo" className="block text-xs font-bold text-[#111827]">
              {isService ? 'Foto (opsional)' : 'Foto produk (wajib)'}
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <input
                id="market-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="block w-full text-xs text-[#4b5563] file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#d1d5db] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#111827] hover:file:bg-[#f9fafb]"
              />
              {photo && (
                <span className="text-[11px] font-medium text-[#15803d]">Dipilih: {photo.name}</span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-[#6b7280]">JPG, PNG, atau WEBP, maksimal 5 MB.</p>

            {photoPreview && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#d6e4da] bg-[#f8fcf9] p-2">
                <img
                  src={photoPreview}
                  alt={title || 'Pratinjau foto'}
                  className="h-44 w-full rounded-lg object-cover"
                />
              </div>
            )}
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-lg bg-[#fef2f2] px-3 py-2 text-xs font-semibold text-[#dc2626]"
            >
              {errorMsg}
            </p>
          )}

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
              disabled={submitting}
              className="rounded-xl bg-[#15803d] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#116330] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Mengirim...' : isService ? 'Publikasikan Iklan' : 'Publikasikan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
