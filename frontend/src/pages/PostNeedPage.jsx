import { useEffect, useRef, useState } from 'react';
import { dateToApiDeadline, dateToApiNoon, formatRupiah, parsePrice, todayKey } from '../lib/format';
import { FALLBACK_CATEGORIES } from '../api/reference';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PRICE = 9999999999999;

const inputClass =
  'mt-1 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none focus:ring-2 focus:ring-[#15803d]/20';

export function PostNeedPage({ categories = FALLBACK_CATEGORIES, onCancel, onPublish }) {
  const [needKind, setNeedKind] = useState('Barang'); // 'Barang' | 'Jasa'
  const [serviceType, setServiceType] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [duration, setDuration] = useState('');
  const [neededAt, setNeededAt] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isService = needKind === 'Jasa';
  const categoryOptions = (isService ? categories.service : categories.goods) || [];
  const numericBudget = parsePrice(budget);
  const today = todayKey();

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

  const handleSwitchKind = (nextKind) => {
    setNeedKind(nextKind);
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

    if (!cleanTitle || !category || numericBudget < 1 || !cleanDesc) {
      setErrorMsg('Lengkapi judul, kategori, harga, dan deskripsi.');
      return;
    }
    if (numericBudget > MAX_PRICE) {
      setErrorMsg('Anggaran terlalu besar.');
      return;
    }
    if (!deadline) {
      setErrorMsg('Tentukan tenggat waktu.');
      return;
    }
    if (deadline < today) {
      setErrorMsg('Tenggat waktu tidak boleh sebelum hari ini.');
      return;
    }
    if (isService && (!serviceType.trim() || !duration.trim() || !neededAt)) {
      setErrorMsg('Lengkapi jenis jasa, durasi, dan tanggal dibutuhkan.');
      return;
    }

    const deadlineIso = dateToApiDeadline(deadline);
    const neededIso = isService ? dateToApiNoon(neededAt) : null;
    if (!deadlineIso || (isService && !neededIso)) {
      setErrorMsg('Tanggal tidak valid. Pilih tanggal dari kalender.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    const result = await onPublish?.({
      title: cleanTitle,
      type: needKind,
      category,
      budget: numericBudget,
      deadline: deadlineIso,
      description: cleanDesc,
      serviceType: isService ? serviceType.trim() : '',
      duration: isService ? duration.trim() : '',
      neededAt: neededIso,
      photo,
    });
    // Bila berhasil, App membuka halaman Need It dan form ini ditutup.
    if (result && result.ok === false) {
      setErrorMsg(result.message || 'Kebutuhan belum bisa dipublikasikan. Coba lagi.');
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] px-4 py-7 font-sans text-[#111827] sm:px-6">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#d6e4da] bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-[#eef3ef] pb-4">
          <h1 className="text-lg font-extrabold tracking-tight text-[#111827]">Form Iklan NEED</h1>
          <p className="mt-1 text-xs text-[#4b5563]">
            Jelaskan apa yang kamu cari. Anggaran hanya acuan, penjual boleh menawar dengan
            harga berapa pun.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { id: 'Barang', label: 'Membutuhkan Barang' },
              { id: 'Jasa', label: 'Membutuhkan Jasa' },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSwitchKind(option.id)}
                className={`h-9 rounded-xl border text-xs font-bold transition ${
                  needKind === option.id
                    ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d] ring-1 ring-[#15803d]'
                    : 'border-[#cbd5e1] bg-white text-[#1f2937] hover:bg-[#f9fafb]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {isService && (
            <div>
              <label htmlFor="need-service-type" className="block text-xs font-bold text-[#111827]">
                Jenis jasa
              </label>
              <input
                id="need-service-type"
                type="text"
                maxLength={100}
                value={serviceType}
                onChange={(e) => {
                  setServiceType(e.target.value);
                  clearError();
                }}
                placeholder="Contoh: Editing Video"
                className={`${inputClass} h-10`}
              />
            </div>
          )}

          <div>
            <label htmlFor="need-title" className="block text-xs font-bold text-[#111827]">
              Judul kebutuhan
            </label>
            <input
              id="need-title"
              type="text"
              maxLength={150}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError();
              }}
              placeholder={
                isService
                  ? 'Contoh: Editor Video untuk Vlog Wisuda'
                  : 'Contoh: Printer Bekas (Canon G2010)'
              }
              className={`${inputClass} h-10`}
            />
          </div>

          <div>
            <label htmlFor="need-category" className="block text-xs font-bold text-[#111827]">
              Kategori
            </label>
            <select
              id="need-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                clearError();
              }}
              className={`${inputClass} h-10`}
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

          <div>
            <label htmlFor="need-budget" className="block text-xs font-bold text-[#111827]">
              Anggaran acuan / harga maksimum (Rp)
            </label>
            <input
              id="need-budget"
              type="text"
              inputMode="numeric"
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value.replace(/\D/g, ''));
                clearError();
              }}
              placeholder={isService ? 'Contoh: 400000' : 'Contoh: 500000'}
              className={`${inputClass} h-10`}
            />
            {numericBudget > 0 && (
              <p className="mt-1 text-[11px] font-semibold text-[#15803d]">
                {formatRupiah(numericBudget)}
              </p>
            )}
          </div>

          <div className={`grid grid-cols-1 gap-3 ${isService ? 'sm:grid-cols-2' : ''}`}>
            <div>
              <label htmlFor="need-deadline" className="block text-xs font-bold text-[#111827]">
                Tenggat waktu
              </label>
              <input
                id="need-deadline"
                type="date"
                min={today}
                value={deadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  clearError();
                }}
                className={`${inputClass} h-10`}
              />
            </div>

            {isService && (
              <div>
                <label htmlFor="need-duration" className="block text-xs font-bold text-[#111827]">
                  Durasi pekerjaan
                </label>
                <input
                  id="need-duration"
                  type="text"
                  maxLength={100}
                  value={duration}
                  onChange={(e) => {
                    setDuration(e.target.value);
                    clearError();
                  }}
                  placeholder="Contoh: 3 hari"
                  className={`${inputClass} h-10`}
                />
              </div>
            )}
          </div>

          {isService && (
            <div>
              <label htmlFor="need-needed-at" className="block text-xs font-bold text-[#111827]">
                Tanggal dibutuhkan
              </label>
              <input
                id="need-needed-at"
                type="date"
                min={today}
                value={neededAt}
                onChange={(e) => {
                  setNeededAt(e.target.value);
                  clearError();
                }}
                className={`${inputClass} h-10`}
              />
            </div>
          )}

          <div>
            <label htmlFor="need-description" className="block text-xs font-bold text-[#111827]">
              {isService ? 'Deskripsi pekerjaan' : 'Deskripsi dan spesifikasi'}
            </label>
            <textarea
              id="need-description"
              rows={4}
              maxLength={5000}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError();
              }}
              placeholder={
                isService
                  ? 'Jelaskan detail pekerjaan yang dibutuhkan...'
                  : 'Jelaskan spesifikasi barang yang dicari...'
              }
              className={`${inputClass} py-2.5`}
            />
          </div>

          <div>
            <label htmlFor="need-photo" className="block text-xs font-bold text-[#111827]">
              Foto referensi (opsional)
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <input
                id="need-photo"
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
              className="rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white hover:bg-[#116330] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Mengirim...' : 'Publikasikan Iklan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
