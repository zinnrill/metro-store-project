import { useState } from 'react';
import { formatRupiah } from '../data/mockData';

export function ProfilePage({
  profile,
  onUpdateProfile,
  myMarketItems = [],
  myNeedItems = [],
  favoriteItems = [],
  onSelectMarketItem,
  onSelectNeedItem,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [orgText, setOrgText] = useState(profile.organization || '-');
  const [expText, setExpText] = useState(profile.experience || '-');
  const [noteText, setNoteText] = useState(profile.note || '-');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateProfile({
      organization: orgText.trim() || '-',
      experience: expText.trim() || '-',
      note: noteText.trim() || '-',
    });
    setIsEditing(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header Profil Card */}
      <section className="rounded-2xl border border-[#cde5d4] bg-gradient-to-r from-[#eaf6ee] via-[#f4fbf6] to-[#e4f3e9] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#c2410c] text-xl font-bold text-white">
              {profile.initials || 'AP'}
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-[#111827]">
                {profile.name}
              </h1>
              <p className="text-xs font-semibold text-[#374151]">
                NIM {profile.nim}
              </p>
              <p className="text-xs font-medium text-[#374151]">
                {profile.faculty} · {profile.major}
              </p>

              <div className="space-y-0.5 pt-2 text-xs text-[#374151]">
                <p>Organisasi: {profile.organization || '-'}</p>
                <p>Pengalaman: {profile.experience || '-'}</p>
                <p>Catatan kecil: {profile.note || '-'}</p>
              </div>

              <p className="pt-2 text-xs font-medium text-[#166b34]">
                ✓ Syarat dan Ketentuan {profile.termsVersion || 'v1.0'} disetujui{' '}
                {profile.termsAcceptedAt || '5/12/2026, 14.32.50'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="self-start rounded-lg border border-[#c8e0d0] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f2f9f4]"
          >
            {isEditing ? 'Tutup Edit' : 'Edit Profil'}
          </button>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 space-y-3 rounded-xl border border-[#d7e7dc] bg-white p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111827]">
                  Organisasi
                </label>
                <input
                  type="text"
                  value={orgText}
                  onChange={(e) => setOrgText(e.target.value)}
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111827]">
                  Pengalaman
                </label>
                <input
                  type="text"
                  value={expText}
                  onChange={(e) => setExpText(e.target.value)}
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111827]">
                  Catatan kecil
                </label>
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-[#166b34] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#115529]"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Iklan MARKET saya */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <h2 className="text-lg font-bold text-[#111827]">Iklan MARKET saya</h2>
        {myMarketItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">
            Kamu belum memasang iklan MARKET.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myMarketItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectMarketItem(item)}
                className="cursor-pointer rounded-xl border border-[#e5efe8] p-3.5 hover:border-[#166b34]"
              >
                <p className="text-sm font-bold text-[#111827]">{item.title}</p>
                <p className="mt-1 text-xs font-bold text-[#166b34]">
                  {formatRupiah(item.price)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Kebutuhan NEED saya */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <h2 className="text-lg font-bold text-[#111827]">Kebutuhan NEED saya</h2>
        {myNeedItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">
            Kamu belum memasang kebutuhan.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myNeedItems.map((need) => (
              <div
                key={need.id}
                onClick={() => onSelectNeedItem(need)}
                className="cursor-pointer rounded-xl border border-[#e5efe8] p-3.5 hover:border-[#166b34]"
              >
                <p className="text-sm font-bold text-[#111827]">{need.title}</p>
                <p className="mt-1 text-xs font-bold text-[#166b34]">
                  Anggaran maks. {formatRupiah(need.budget)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorit */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <h2 className="text-lg font-bold text-[#111827]">Favorit</h2>
        {favoriteItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">
            Belum ada favorit. Tekan pada produk untuk menyimpan.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectMarketItem(item)}
                className="cursor-pointer overflow-hidden rounded-xl border border-[#e5efe8] hover:border-[#166b34]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-32 w-full object-cover"
                />
                <div className="p-3">
                  <p className="line-clamp-1 text-xs font-bold text-[#111827]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#166b34]">
                    {formatRupiah(item.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}