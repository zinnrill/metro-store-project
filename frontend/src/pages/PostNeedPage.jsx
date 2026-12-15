import { useState } from 'react';

const BARANG_CATEGORIES = [
  'Elektronik',
  'Laptop',
  'Buku & Modul',
  'Perlengkapan Kost',
  'Kendaraan',
  'Lainnya',
];

const JASA_CATEGORIES = [
  'Desain',
  'Editing Video',
  'Fotografi',
  'Les & Bimbingan',
  'Pemrograman & Tugas',
  'Lainnya',
];

function formatDateDisplay(rawDate) {
  if (!rawDate) return '31 Desember 2026';
  const parts = String(rawDate).split('-');
  if (parts.length !== 3) return rawDate;
  const [year, month, day] = parts;
  const months = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const monthName = months[Number(month) - 1] || month;
  return `${Number(day)} ${monthName} ${year}`;
}

export function PostNeedPage({ onCancel, onPublish }) {
  const [needKind, setNeedKind] = useState('barang'); // 'barang' | 'jasa'
  const [serviceType, setServiceType] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Elektronik');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [jobDuration, setJobDuration] = useState('');
  const [neededAt, setNeededAt] = useState('');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [fileName, setFileName] = useState('');

  const handleSwitchKind = (nextKind) => {
    setNeedKind(nextKind);
    if (nextKind === 'barang') {
      setCategory('Elektronik');
    } else {
      setCategory('Desain');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName('');
      setImagePreview('');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const numericBudget = Number(String(budget).replace(/\D/g, '')) || 0;
    const isJasa = needKind === 'jasa';

    const extraServiceInfo = isJasa
      ? [
          serviceType.trim() ? `Jenis jasa: ${serviceType.trim()}` : '',
          jobDuration.trim() ? `Durasi: ${jobDuration.trim()}` : '',
          neededAt ? `Waktu dibutuhkan: ${neededAt}` : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '';

    const combinedDescription = [description.trim(), extraServiceInfo]
      .filter(Boolean)
      .join(' — ');

    const newNeed = {
      id: `need-${Date.now()}`,
      type: isJasa ? 'Jasa' : 'Barang',
      title: cleanTitle,
      category,
      serviceType: isJasa ? serviceType.trim() : '',
      jobDuration: isJasa ? jobDuration.trim() : '',
      neededAt: isJasa ? neededAt : '',
      requester: 'Andi Pratama',
      major: 'S1 Universitas Andalas',
      budget: numericBudget,
      deadline: formatDateDisplay(deadline),
      offersCount: 0,
      urgent: false,
      description:
        combinedDescription ||
        (isJasa
          ? 'Membutuhkan bantuan jasa mahasiswa Unand.'
          : 'Mencari barang sesuai spesifikasi.'),
      image: imagePreview || undefined,
      fileName: fileName || undefined,
    };

    onPublish?.(newNeed);
  };

  const activeCategories =
    needKind === 'barang' ? BARANG_CATEGORIES : JASA_CATEGORIES;

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-lg rounded-2xl border border-[#d6e4da] bg-white p-5 font-sans text-[#111827] shadow-2xl sm:p-6"
      >
        <h2 className="text-base font-extrabold tracking-tight text-[#111827] sm:text-lg">
          Form Iklan NEED
        </h2>

        {/* Toggle Tab: Membutuhkan barang | Membutuhkan jasa */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => handleSwitchKind('barang')}
            className={`h-9 rounded-xl border text-xs font-bold transition ${
              needKind === 'barang'
                ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d]'
                : 'border-[#cbd5e1] bg-white text-[#1f2937] hover:bg-[#f9fafb]'
            }`}
          >
            Membutuhkan barang
          </button>

          <button
            type="button"
            onClick={() => handleSwitchKind('jasa')}
            className={`h-9 rounded-xl border text-xs font-bold transition ${
              needKind === 'jasa'
                ? 'border-[#15803d] bg-[#f4fbf6] text-[#15803d]'
                : 'border-[#cbd5e1] bg-white text-[#1f2937] hover:bg-[#f9fafb]'
            }`}
          >
            Membutuhkan jasa
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {needKind === 'jasa' && (
            <div>
              <label className="block text-xs font-bold text-[#111827]">
                Jenis jasa
              </label>
              <input
                type="text"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                placeholder="mis. Editing video"
                className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Judul kebutuhan
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                needKind === 'barang'
                  ? 'Contoh: Printer Bekas (Canon G2010)'
                  : 'Contoh: Editor Video untuk Vlog Wisuda'
              }
              className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
            >
              {activeCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Anggaran acuan / harga maksimum (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Contoh: 800000"
              className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
            />
          </div>

          {needKind === 'barang' ? (
            <div>
              <label className="block text-xs font-bold text-[#111827]">
                Tenggat waktu
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
              />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Tenggat waktu
                  </label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Durasi pekerjaan
                  </label>
                  <input
                    type="text"
                    value={jobDuration}
                    onChange={(e) => setJobDuration(e.target.value)}
                    placeholder="mis. 3 Jam"
                    className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Tanggal atau waktu dibutuhkan
                </label>
                <input
                  type="datetime-local"
                  value={neededAt}
                  onChange={(e) => setNeededAt(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 text-xs font-medium text-[#111827] focus:border-[#15803d] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              {needKind === 'barang'
                ? 'Deskripsi dan spesifikasi'
                : 'Deskripsi pekerjaan'}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                needKind === 'barang'
                  ? 'Tuliskan kondisi, merek, atau spesifikasi yang diinginkan...'
                  : 'Tuliskan detail pekerjaan, hasil akhir yang diharapkan, atau catatan...'
              }
              className="mt-1 w-full rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5 text-xs font-medium text-[#111827] placeholder-[#6b7280] focus:border-[#15803d] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111827]">
              Foto referensi (opsional)
            </label>
            <div className="mt-1 flex h-10 w-full items-center gap-2.5 rounded-xl border border-[#cbd5e1] bg-white px-3">
              <label className="cursor-pointer rounded-lg border border-[#9ca3af] bg-[#f3f4f6] px-2.5 py-1 text-[11px] font-bold text-[#111827] hover:bg-[#e5e7eb]">
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <span className="truncate text-xs font-medium text-[#4b5563]">
                {fileName || 'No file chosen'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-bold text-[#111827] hover:bg-[#f9fafb]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-bold text-white hover:bg-[#116330]"
            >
              Publikasikan Iklan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}