import { useState } from 'react';
import { formatDateLong, formatRupiah } from '../lib/format';
import { ItemImage } from '../components/ItemImage';
import { ListingCard } from '../components/ListingCard';

const joinOrDash = (list) => (list && list.length > 0 ? list.join(', ') : '-');

export function ProfilePage({
  profile,
  organizations = [],
  onUpdateProfile,
  onLogout,
  myMarketItems = [],
  myNeedItems = [],
  favoriteItems = [],
  onSelectMarketItem,
  onSelectNeedItem,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [nameText, setNameText] = useState('');
  const [orgSelection, setOrgSelection] = useState([]);
  const [experienceList, setExperienceList] = useState([]);
  const [experienceInput, setExperienceInput] = useState('');
  const [noteText, setNoteText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (!profile) return null;

  const openEditor = () => {
    setNameText(profile.name);
    setOrgSelection(profile.organizations || []);
    setExperienceList(profile.experiences || []);
    setExperienceInput('');
    setNoteText(profile.note || '');
    setErrorMsg('');
    setIsEditing(true);
  };

  const toggleOrg = (name) => {
    setOrgSelection((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const addExperience = () => {
    const text = experienceInput.trim();
    if (!text) return;
    setExperienceList((prev) => [...prev, text]);
    setExperienceInput('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!nameText.trim()) {
      setErrorMsg('Nama tidak boleh kosong.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    const experiences = experienceInput.trim()
      ? [...experienceList, experienceInput.trim()]
      : experienceList;
    const result = await onUpdateProfile?.({
      name: nameText.trim(),
      organizations: orgSelection,
      experiences,
      note: noteText.trim(),
    });
    setSaving(false);
    if (result?.ok) setIsEditing(false);
    else setErrorMsg(result?.message || 'Perubahan belum tersimpan. Coba lagi.');
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await onLogout?.();
  };

  // Organisasi yang tersimpan tetapi tidak ada di daftar server tetap ditampilkan agar tidak hilang.
  const knownNames = organizations.map((o) => o.name);
  const orgChoices = [
    ...organizations,
    ...orgSelection.filter((n) => !knownNames.includes(n)).map((name) => ({ name })),
  ];

  const termsDate = profile.termsAcceptedAt ? formatDateLong(profile.termsAcceptedAt) : '';

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header Profil */}
      <section className="rounded-2xl border border-[#cde5d4] bg-gradient-to-r from-[#eaf6ee] via-[#f4fbf6] to-[#e4f3e9] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#c2410c] text-xl font-bold text-white">
              {profile.initials}
            </div>

            <div className="min-w-0 space-y-1">
              <h1 className="break-words text-2xl font-bold text-[#111827]">{profile.name}</h1>
              <p className="text-xs font-semibold text-[#374151]">NIM {profile.nim}</p>
              <p className="text-xs font-medium text-[#374151]">
                {profile.faculty} · {profile.major}
              </p>
              <p className="break-all text-xs text-[#4b5563]">{profile.email}</p>

              <div className="space-y-0.5 pt-2 text-xs text-[#374151]">
                <p>Organisasi: {joinOrDash(profile.organizations)}</p>
                <p>Pengalaman: {joinOrDash(profile.experiences)}</p>
                <p>Catatan kecil: {profile.note || '-'}</p>
              </div>

              {termsDate && (
                <p className="pt-2 text-xs font-medium text-[#166b34]">
                  ✓ Syarat dan Ketentuan v1.0 disetujui {termsDate}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 self-start">
            <button
              type="button"
              onClick={() => (isEditing ? setIsEditing(false) : openEditor())}
              className="rounded-lg border border-[#c8e0d0] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f2f9f4]"
            >
              {isEditing ? 'Tutup Edit' : 'Edit Profil'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-[#fecaca] bg-white px-4 py-2 text-xs font-semibold text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-60"
            >
              {loggingOut ? 'Keluar…' : 'Keluar'}
            </button>
          </div>
        </div>

        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-5 space-y-4 rounded-xl border border-[#d7e7dc] bg-white p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-name" className="mb-1 block text-xs font-semibold text-[#111827]">
                  Nama
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={nameText}
                  onChange={(e) => setNameText(e.target.value)}
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label htmlFor="edit-note" className="mb-1 block text-xs font-semibold text-[#111827]">
                  Catatan kecil
                </label>
                <input
                  id="edit-note"
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold text-[#111827]">Organisasi</p>
              <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
                {orgChoices.map((org) => {
                  const active = orgSelection.includes(org.name);
                  return (
                    <button
                      key={org.name}
                      type="button"
                      onClick={() => toggleOrg(org.name)}
                      aria-pressed={active}
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'border-[#156b34] bg-[#156b34] text-white'
                          : 'border-[#c8e0d0] bg-white text-[#111827] hover:bg-[#f2f9f4]'
                      }`}
                    >
                      {org.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="edit-exp" className="mb-1 block text-xs font-semibold text-[#111827]">
                Pengalaman
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="edit-exp"
                  type="text"
                  value={experienceInput}
                  onChange={(e) => setExperienceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addExperience();
                    }
                  }}
                  placeholder="mis. Panitia LKMM"
                  className="w-full rounded-lg border border-[#d7e7dc] px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addExperience}
                  className="shrink-0 rounded-lg border border-[#c8e0d0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#f2f9f4]"
                >
                  Tambah
                </button>
              </div>
              {experienceList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {experienceList.map((exp, idx) => (
                    <span
                      key={`${exp}-${idx}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-[#c8e0d0] bg-white px-3 py-1 text-xs font-medium text-[#156b34]"
                    >
                      <span className="break-words">{exp}</span>
                      <button
                        type="button"
                        onClick={() => setExperienceList((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Hapus ${exp}`}
                        className="shrink-0 text-[#5b6672] hover:text-[#b91c1c]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-semibold text-[#dc2626]">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#166b34] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#115529] disabled:opacity-60"
              >
                {saving ? 'Menyimpan…' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Iklan MARKET saya */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold text-[#111827]">Iklan MARKET saya</h2>
          {myMarketItems.length > 0 && (
            <span className="text-xs font-bold text-[#166b34]">{myMarketItems.length} iklan</span>
          )}
        </div>
        {myMarketItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">Kamu belum memasang iklan MARKET.</p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {myMarketItems.map((item) => (
              <ListingCard key={item.id} item={item} own onSelect={onSelectMarketItem} />
            ))}
          </div>
        )}
      </section>

      {/* Kebutuhan NEED saya */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold text-[#111827]">Kebutuhan NEED saya</h2>
          {myNeedItems.length > 0 && (
            <span className="text-xs font-bold text-[#166b34]">
              {myNeedItems.length} kebutuhan
            </span>
          )}
        </div>
        {myNeedItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">Kamu belum memasang kebutuhan.</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {myNeedItems.map((need) => (
              <div
                key={need.id}
                onClick={() => onSelectNeedItem?.(need)}
                className="cursor-pointer rounded-xl border border-[#e5efe8] p-3.5 hover:border-[#166b34]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-[#111827]">{need.title}</p>
                  <span className="shrink-0 rounded-md bg-[#d8f3e2] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                    {need.status}
                  </span>
                </div>
                <p className="mt-1 text-xs font-bold text-[#166b34]">
                  Anggaran maks. {formatRupiah(need.budget)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6b7280]">
                  Tenggat {need.deadline} · {need.offersCount} penawaran
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorit */}
      <section className="rounded-2xl border border-[#d7e7dc] bg-white p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold text-[#111827]">Favorit</h2>
          {favoriteItems.length > 0 && (
            <span className="text-xs font-bold text-[#166b34]">
              {favoriteItems.length} tersimpan
            </span>
          )}
        </div>
        {favoriteItems.length === 0 ? (
          <p className="mt-2 text-sm text-[#5b6672]">
            Belum ada favorit. Tekan ♡ pada produk untuk menyimpan.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {favoriteItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectMarketItem?.(item)}
                className="cursor-pointer overflow-hidden rounded-xl border border-[#e5efe8] hover:border-[#166b34]"
              >
                <div className="h-32 w-full overflow-hidden bg-[#f3f4f6]">
                  <ItemImage
                    src={item.image}
                    title={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="line-clamp-1 text-xs font-bold text-[#111827]">{item.title}</p>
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
