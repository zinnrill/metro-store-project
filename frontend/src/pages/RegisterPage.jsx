import { useMemo, useState } from 'react';
import { toApiTime } from '../lib/format';

const MIN_PASSWORD = 8;
const MAX_KTM_BYTES = 5 * 1024 * 1024;
const NONE_LABEL = 'Tidak mengikuti UKM atau organisasi';

const STEP_TITLES = {
  1: 'Tahap 1 dari 4: Identitas',
  2: 'Tahap 2 dari 4: Fakultas',
  3: 'Tahap 3 dari 4: Organisasi',
  4: 'Tahap 4 dari 4: Konfirmasi',
};

const TERMS_VERSION_LINE = 'Versi 1.0. Diperbarui 1 Desember 2026';

const TERMS_SECTIONS = [
  [
    'A. Ketentuan Umum',
    'Metro Store adalah platform untuk mempertemukan mahasiswa dalam jual beli barang, jasa, dan pemenuhan kebutuhan. Pengguna wajib memberikan identitas dan biodata yang benar.',
  ],
  [
    'B. Akun',
    'Satu mahasiswa memakai satu akun. Pengguna bertanggung jawab atas aktivitas di akunnya.',
  ],
  [
    'C. Iklan dan Permintaan',
    'Informasi, harga, kondisi, dan foto harus sesuai kenyataan. Barang atau jasa yang melanggar hukum atau aturan kampus dilarang.',
  ],
  [
    'D. Transaksi',
    'Harga disepakati lewat chat. Pertemuan COD dilakukan di tempat dan waktu yang disetujui kedua pihak. Metro Store tidak memproses pembayaran.',
  ],
  [
    'E. Etika',
    'Gunakan bahasa yang sopan, tepati janji, dan kabari lawan transaksi bila ada perubahan.',
  ],
  [
    'F. Privasi',
    'Data dipakai untuk keperluan aplikasi dan tidak dibagikan tanpa persetujuan.',
  ],
  [
    'G. Sanksi',
    'Pelanggaran dapat berakibat penghapusan iklan atau penonaktifan akun.',
  ],
];

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.27v3.1C3.25 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.27A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.27 5.38l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.62l4.01 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <span className="grid shrink-0 grid-cols-2 gap-0.5" aria-hidden="true">
      <span className="h-1.5 w-1.5 bg-[#F25022]" />
      <span className="h-1.5 w-1.5 bg-[#7FBA00]" />
      <span className="h-1.5 w-1.5 bg-[#00A4EF]" />
      <span className="h-1.5 w-1.5 bg-[#FFB900]" />
    </span>
  );
}

function GreenCheckCircle({ checked, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition ${
        checked
          ? 'border-[#156b34] bg-[#156b34] text-white'
          : 'border-[#b4c6ba] bg-white text-transparent hover:border-[#156b34]'
      }`}
    >
      <svg
        className="h-2.5 w-2.5"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 6.2L5 8.7L9.5 3.5" />
      </svg>
    </button>
  );
}

const inputClass =
  'h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm';

const NO_ITEMS = [];

export function RegisterPage({ reference, onBackToLanding, onGoLogin, onRegister }) {
  const faculties = reference?.faculties ?? NO_ITEMS;
  const organizations = reference?.organizations ?? NO_ITEMS;

  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ktmFile, setKtmFile] = useState(null);

  const [faculty, setFaculty] = useState('');
  const [prodiQuery, setProdiQuery] = useState('');
  const [major, setMajor] = useState('');

  const [selectedOrgs, setSelectedOrgs] = useState([]);
  const [useOther, setUseOther] = useState(false);
  const [otherOrg, setOtherOrg] = useState('');
  const [noOrg, setNoOrg] = useState(false);
  const [experienceInput, setExperienceInput] = useState('');
  const [experiences, setExperiences] = useState([]);

  const [note, setNote] = useState('');
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [agreedRead, setAgreedRead] = useState(false);
  const [agreedRules, setAgreedRules] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fakultas dan prodi terpilih mengikuti daftar dari server (bisa baru tiba setelah halaman terbuka).
  const activeFaculty = useMemo(
    () => faculties.find((f) => f.name === faculty) || faculties[0] || { name: '', programs: [] },
    [faculties, faculty]
  );
  const availableMajors = useMemo(() => {
    const list = activeFaculty.programs || [];
    const q = prodiQuery.trim().toLowerCase();
    return q ? list.filter((m) => m.toLowerCase().includes(q)) : list;
  }, [activeFaculty, prodiQuery]);
  const activeMajor = availableMajors.includes(major) ? major : availableMajors[0] || '';

  const allTermsChecked = agreedRead && agreedRules;

  const clearMessages = () => {
    if (errorMsg) setErrorMsg('');
    if (infoMsg) setInfoMsg('');
  };

  const handleToggleAllTerms = () => {
    const next = !allTermsChecked;
    setAgreedRead(next);
    setAgreedRules(next);
  };

  // Login Google/Microsoft hanya simulasi: tidak terhubung ke sistem luar dan tidak mengisi data.
  const handleSimulatedProvider = (provider) => {
    setErrorMsg('');
    setInfoMsg(`Akun ${provider} terhubung (simulasi). Lengkapi data di bawah untuk mendaftar.`);
  };

  const handleKtmChange = (e) => {
    const file = e.target.files?.[0] || null;
    clearMessages();
    if (!file) {
      setKtmFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setKtmFile(null);
      e.target.value = '';
      setErrorMsg('Foto KTM harus berformat JPG atau PNG.');
      return;
    }
    if (file.size > MAX_KTM_BYTES) {
      setKtmFile(null);
      e.target.value = '';
      setErrorMsg('Ukuran foto KTM maksimal 5 MB.');
      return;
    }
    setKtmFile(file);
  };

  const handleToggleOrg = (orgName) => {
    setNoOrg(false);
    setSelectedOrgs((prev) =>
      prev.includes(orgName) ? prev.filter((x) => x !== orgName) : [...prev, orgName]
    );
  };

  const handleToggleOther = () => {
    setNoOrg(false);
    setUseOther((prev) => !prev);
  };

  const handleToggleNone = () => {
    if (noOrg) {
      setNoOrg(false);
      return;
    }
    setNoOrg(true);
    setSelectedOrgs([]);
    setUseOther(false);
    setOtherOrg('');
  };

  const handleAddExperience = () => {
    const text = experienceInput.trim();
    if (!text) return;
    setExperiences((prev) => [...prev, text]);
    setExperienceInput('');
  };

  const handleNextStep1 = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !nim.trim() || !isValidEmail(email) || !ktmFile || !password) {
      setErrorMsg('Lengkapi nama, NIM, email mahasiswa, foto KTM, dan password.');
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setErrorMsg(`Password minimal ${MIN_PASSWORD} karakter.`);
      return;
    }
    setErrorMsg('');
    setInfoMsg('');
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!activeFaculty.name || !activeMajor) {
      setErrorMsg('Pilih fakultas dan program studi.');
      return;
    }
    setErrorMsg('');
    setStep(3);
  };

  const otherOrgName = useOther ? otherOrg.trim() : '';

  const handleNextStep3 = () => {
    if (!noOrg && selectedOrgs.length === 0 && !otherOrgName) {
      setErrorMsg('Pilih organisasi atau "Tidak mengikuti".');
      return;
    }
    setErrorMsg('');
    setStep(4);
  };

  // Server hanya mengenal organisasi dari daftarnya. Organisasi yang diketik sendiri disimpan
  // sebagai pengalaman supaya tidak hilang.
  const allExperiences = useMemo(() => {
    const list = [...experiences];
    if (experienceInput.trim()) list.push(experienceInput.trim());
    if (otherOrgName) list.push(`Organisasi lain: ${otherOrgName}`);
    return list;
  }, [experiences, experienceInput, otherOrgName]);

  const orgSummary =
    noOrg || (selectedOrgs.length === 0 && !otherOrgName)
      ? NONE_LABEL
      : selectedOrgs.join(', ') || '-';

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    if (!agreedRead || !agreedRules) {
      setErrorMsg('Centang kedua persetujuan Syarat dan Ketentuan terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    const result = await onRegister?.({
      name: fullName.trim(),
      nim: nim.trim(),
      email: email.trim(),
      password,
      faculty: activeFaculty.name,
      program: activeMajor,
      organizations: noOrg ? [] : selectedOrgs,
      experiences: allExperiences,
      note: note.trim(),
      termsAcceptedAt: toApiTime(Date.now()),
      ktmFile,
    });
    setSubmitting(false);
    if (result && result.ok === false) {
      setErrorMsg(result.message || 'Pendaftaran gagal.');
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#eef8f1] px-4 py-6 text-[#111827] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Buat akun mahasiswa
            </h1>
            <p className="mt-1 text-xs text-[#374151] sm:text-sm">
              Cukup 4 langkah singkat untuk mulai jual beli di Metro Store.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToLanding}
            className="shrink-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#e5f4ea] sm:px-4"
          >
            Kembali
          </button>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className={`h-1 rounded-xl transition-colors ${
                num <= step ? 'bg-[#156b34]' : 'bg-[#cbd8cf]'
              }`}
            />
          ))}
        </div>

        <p className="mt-3 text-xs font-bold text-[#111827]">{STEP_TITLES[step]}</p>

        {infoMsg && (
          <div className="mt-4 rounded-xl border-2 border-[#bbf7d0] bg-[#f0fdf4] px-4 py-2.5 text-xs font-medium text-[#14532d]">
            {infoMsg}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border-2 border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]"
          >
            <p className="break-words">{errorMsg}</p>
            {onGoLogin && (
              <button
                type="button"
                onClick={onGoLogin}
                className="mt-1.5 font-bold text-[#156b34] underline"
              >
                Pindah ke halaman Login
              </button>
            )}
          </div>
        )}

        {!reference?.fromServer && (
          <p className="mt-3 text-[11px] text-[#92400e]">
            Daftar fakultas dan organisasi sementara memakai data bawaan karena server belum
            menjawab.
          </p>
        )}

        {step === 1 && (
          <form onSubmit={handleNextStep1} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
              <button
                type="button"
                onClick={() => handleSimulatedProvider('Google')}
                className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:gap-2.5 sm:px-5 sm:text-sm"
              >
                <GoogleIcon />
                <span className="truncate">Lanjutkan dengan Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleSimulatedProvider('Microsoft')}
                className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:gap-2.5 sm:px-5 sm:text-sm"
              >
                <MicrosoftIcon />
                <span className="truncate">Lanjutkan dengan Microsoft</span>
              </button>
            </div>

            <p className="text-xs text-[#4b5563]">
              Login dan verifikasi hanya simulasi dan tidak terhubung ke sistem eksternal.
            </p>

            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-xs font-bold text-[#111827]">
                Nama lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearMessages();
                }}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-nim" className="block text-xs font-bold text-[#111827]">
                NIM
              </label>
              <input
                id="reg-nim"
                type="text"
                inputMode="numeric"
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value);
                  clearMessages();
                }}
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-bold text-[#111827]">
                Email mahasiswa
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearMessages();
                }}
                placeholder="nama@student.unand.ac.id"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Unggah atau foto KTM (JPG/PNG, maks. 5 MB)
              </label>
              <div className="flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border-2 border-[#c2d6c8] bg-white px-3 text-xs text-[#6b7280]">
                <label className="shrink-0 cursor-pointer rounded-xl border border-[#cbd5e1] bg-[#f3f4f6] px-2.5 py-1 font-medium text-[#111827] hover:bg-[#e5e7eb]">
                  Pilih File
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleKtmChange}
                    className="hidden"
                  />
                </label>
                <span className="truncate">{ktmFile ? ktmFile.name : 'Belum ada file'}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-xs font-bold text-[#111827]">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearMessages();
                  }}
                  placeholder={`Masukkan password (minimal ${MIN_PASSWORD} karakter)`}
                  className={`${inputClass} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#156b34] hover:underline"
                >
                  {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              {onGoLogin ? (
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="text-xs font-semibold text-[#156b34] hover:underline"
                >
                  Sudah punya akun? Login
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className="rounded-xl bg-[#156b34] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#115529] sm:text-sm"
              >
                Lanjutkan
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-faculty" className="block text-xs font-bold text-[#111827]">
                Fakultas
              </label>
              <select
                id="reg-faculty"
                value={activeFaculty.name}
                onChange={(e) => {
                  setFaculty(e.target.value);
                  setMajor('');
                  setProdiQuery('');
                  setErrorMsg('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:px-4 sm:text-sm"
              >
                {faculties.map((fac) => (
                  <option key={fac.name} value={fac.name}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-prodi-search" className="block text-xs font-bold text-[#111827]">
                Cari program studi
              </label>
              <input
                id="reg-prodi-search"
                type="text"
                value={prodiQuery}
                onChange={(e) => setProdiQuery(e.target.value)}
                placeholder="Ketik nama program studi..."
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-prodi" className="block text-xs font-bold text-[#111827]">
                Program studi (Sarjana)
              </label>
              <select
                id="reg-prodi"
                value={activeMajor}
                onChange={(e) => {
                  setMajor(e.target.value);
                  setErrorMsg('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:px-4 sm:text-sm"
              >
                {availableMajors.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <p className="pt-0.5 text-xs text-[#6b7280]">
                Pilihan mengacu pada Program Sarjana (S1) Universitas Andalas.
              </p>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border-2 border-[#c2d6c8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleNextStep2}
                className="rounded-xl bg-[#156b34] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115529] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Lanjutkan
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="mt-4 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">
                UKM dan organisasi mahasiswa Universitas Andalas
              </h2>
              <p className="text-xs text-[#4b5563]">
                Boleh memilih lebih dari satu, atau tidak mengikuti sama sekali.
              </p>
            </div>

            <div className="max-h-80 divide-y divide-[#dfe9e2] overflow-y-auto rounded-xl border-2 border-[#c2d6c8] bg-white">
              {organizations.map((org) => {
                const checked = selectedOrgs.includes(org.name);
                return (
                  <button
                    key={org.name}
                    type="button"
                    onClick={() => {
                      handleToggleOrg(org.name);
                      setErrorMsg('');
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                      checked ? 'bg-[#f4fbf6]' : 'bg-white hover:bg-[#f9fcfa]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        checked ? 'border-[#156b34] bg-[#156b34]' : 'border-[#b4c6ba] bg-white'
                      }`}
                    >
                      {checked && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    <div className="min-w-0 leading-snug">
                      <p className="text-xs font-bold text-[#111827]">{org.name}</p>
                      {org.description && (
                        <p className="mt-0.5 text-[11px] text-[#5b6672]">{org.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  handleToggleOther();
                  setErrorMsg('');
                }}
                className="flex w-full items-center gap-3 px-1 text-left"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                    useOther ? 'border-[#156b34] bg-[#156b34]' : 'border-[#b4c6ba] bg-white'
                  }`}
                >
                  {useOther && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-xs font-bold text-[#111827]">Lainnya</span>
              </button>
              {useOther && (
                <input
                  type="text"
                  value={otherOrg}
                  onChange={(e) => setOtherOrg(e.target.value)}
                  placeholder="Nama UKM atau organisasi"
                  className={inputClass}
                />
              )}

              <button
                type="button"
                onClick={() => {
                  handleToggleNone();
                  setErrorMsg('');
                }}
                className="flex w-full items-center gap-3 px-1 text-left"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                    noOrg ? 'border-[#156b34] bg-[#156b34]' : 'border-[#b4c6ba] bg-white'
                  }`}
                >
                  {noOrg && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span className="text-xs font-bold text-[#111827]">{NONE_LABEL}</span>
              </button>
            </div>

            <div className="space-y-1.5 pt-2">
              <label
                htmlFor="reg-experience"
                className="block text-xs font-bold text-[#111827]"
              >
                Pengalaman dan Aktivitas (opsional)
              </label>
              <p className="text-xs text-[#4b5563]">
                Kepanitiaan, organisasi, sukarelawan, pekerjaan, proyek, keahlian khusus, atau
                kegiatan lainnya.
              </p>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:gap-2.5">
                <input
                  id="reg-experience"
                  type="text"
                  value={experienceInput}
                  onChange={(e) => setExperienceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddExperience();
                    }
                  }}
                  placeholder="mis. Panitia LKMM"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="h-11 shrink-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa]"
                >
                  Tambah Pengalaman
                </button>
              </div>

              {experiences.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {experiences.map((exp, idx) => (
                    <span
                      key={`${exp}-${idx}`}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-xl border-2 border-[#c2d6c8] bg-white px-3 py-1 text-xs font-medium text-[#156b34]"
                    >
                      <span className="break-words">{exp}</span>
                      <button
                        type="button"
                        onClick={() => setExperiences((prev) => prev.filter((_, i) => i !== idx))}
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

            <div className="flex flex-wrap justify-end gap-2.5 pt-5">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border-2 border-[#c2d6c8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleNextStep3}
                className="rounded-xl bg-[#156b34] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115529] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Lanjutkan
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <form onSubmit={handleFinalSubmit} className="mt-4 space-y-4">
            <div className="space-y-1 break-words rounded-xl border-2 border-[#c2d6c8] bg-white px-4 py-3.5 text-xs leading-relaxed sm:px-5 sm:py-4">
              <p className="text-sm font-bold text-[#111827]">{fullName}</p>
              <p className="text-[#4b5563]">
                NIM {nim} · {email}
              </p>
              <p className="text-[#4b5563]">
                {activeFaculty.name} · {activeMajor}
              </p>
              <p className="text-[#4b5563]">Organisasi: {orgSummary}</p>
              <p className="text-[#4b5563]">
                Pengalaman: {allExperiences.length > 0 ? allExperiences.join(', ') : '-'}
              </p>
              {otherOrgName && (
                <p className="text-[11px] text-[#6b7280]">
                  Organisasi yang diketik sendiri dicatat di bagian Pengalaman.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-note" className="block text-xs font-bold text-[#111827]">
                Catatan kecil (opsional)
              </label>
              <input
                id="reg-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="mis. Hanya melayani COD di lingkungan kampus"
                className={inputClass}
              />
            </div>

            <div className="space-y-3 rounded-xl border-2 border-[#c2d6c8] bg-[#f4faf6] p-4 text-xs text-[#374151] sm:p-5">
              <div className="flex items-start gap-2.5">
                <GreenCheckCircle checked={allTermsChecked} onClick={handleToggleAllTerms} />
                <span className="text-xs font-extrabold tracking-wide text-[#111827]">
                  SYARAT DAN KETENTUAN PENGGUNAAN METRO STORE
                </span>
              </div>

              <p className="leading-relaxed text-[#4b5563]">
                Dengan menggunakan Metro Store, Anda dianggap memahami dan menyetujui seluruh
                ketentuan penggunaan platform berikut.
              </p>

              <div
                className={`space-y-2.5 overflow-y-auto rounded-xl border-2 border-[#d2e2d7] bg-white p-3.5 sm:p-4 ${
                  showFullTerms ? 'max-h-96' : 'max-h-36'
                }`}
              >
                {TERMS_SECTIONS.map(([title, body]) => (
                  <div key={title}>
                    <p className="text-xs font-bold text-[#111827]">{title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#4b5563]">{body}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[#4b5563]">
                <span>{TERMS_VERSION_LINE}</span>
                <button
                  type="button"
                  onClick={() => setShowFullTerms((prev) => !prev)}
                  className="font-semibold text-[#156b34] hover:underline"
                >
                  {showFullTerms ? 'Sembunyikan' : 'Baca Selengkapnya'}
                </button>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-start gap-2.5">
                  <GreenCheckCircle
                    checked={agreedRead}
                    onClick={() => setAgreedRead((prev) => !prev)}
                  />
                  <span
                    onClick={() => setAgreedRead((prev) => !prev)}
                    className="cursor-pointer leading-relaxed text-[#111827]"
                  >
                    Saya telah membaca, memahami, dan menyetujui seluruh Syarat dan Ketentuan
                    penggunaan Metro Store.
                  </span>
                </div>

                <div className="flex items-start gap-2.5">
                  <GreenCheckCircle
                    checked={agreedRules}
                    onClick={() => setAgreedRules((prev) => !prev)}
                  />
                  <span
                    onClick={() => setAgreedRules((prev) => !prev)}
                    className="cursor-pointer leading-relaxed text-[#111827]"
                  >
                    Saya bersedia mengikuti aturan dan menjaga etika selama menggunakan platform
                    Metro Store.
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl border-2 border-[#c2d6c8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border-2 border-[#c2d6c8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#f8fcfa] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                Edit
              </button>
              <button
                type="submit"
                disabled={submitting || !allTermsChecked}
                className="rounded-xl bg-[#156b34] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115529] disabled:cursor-not-allowed disabled:opacity-60 sm:px-6 sm:py-2.5 sm:text-sm"
              >
                {submitting ? 'Mendaftar…' : 'Daftar Sekarang'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
