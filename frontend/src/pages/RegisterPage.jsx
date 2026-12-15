import { useMemo, useState } from 'react';

const UNAND_FACULTIES = {
  'Fakultas Hukum (FH)': ['Hukum'],
  'Fakultas Teknologi Informasi (FTI)': [
    'Informatika',
    'Sistem Informasi',
    'Teknik Komputer',
  ],
  'Fakultas Ekonomi dan Bisnis (FEB)': [
    'Akuntansi',
    'Manajemen',
    'Ekonomi',
  ],
  'Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA)': [
    'Matematika',
    'Fisika',
    'Kimia',
    'Biologi',
  ],
  'Fakultas Teknik (FT)': [
    'Teknik Sipil',
    'Teknik Mesin',
    'Teknik Elektro',
    'Teknik Industri',
    'Teknik Lingkungan',
    'Arsitektur',
  ],
  'Fakultas Ilmu Sosial dan Ilmu Politik (FISIP)': [
    'Ilmu Komunikasi',
    'Sosiologi',
    'Ilmu Politik',
    'Administrasi Publik',
  ],
  'Fakultas Ilmu Budaya (FIB)': ['Sastra Indonesia', 'Sastra Inggris', 'Sejarah'],
};

const GROUPED_ORGS = [
  {
    name: 'MPM KM UNAND',
    desc: 'Majelis Permusyawaratan Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  },
  {
    name: 'BEM KM UNAND',
    desc: 'Badan Eksekutif Mahasiswa Keluarga Mahasiswa Universitas Andalas',
  },
  {
    name: 'UKPM Genta Andalas',
    desc: 'Unit Kegiatan Pers Mahasiswa Genta Andalas',
  },
  {
    name: 'UKS',
    desc: 'Unit Kegiatan Seni',
  },
  {
    name: 'FKI Rabbani',
    desc: null,
  },
];

const EXTRA_ORGS = ['Lainnya', 'Tidak mengikuti UKM atau organisasi'];

const STEP_TITLES = {
  1: 'Tahap 1 dari 4: Identitas',
  2: 'Tahap 2 dari 4: Fakultas',
  3: 'Tahap 3 dari 4: Organisasi',
  4: 'Tahap 4 dari 4: Konfirmasi',
};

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

export function RegisterPage({
  initialData,
  onBackToLanding,
  onGoLogin,
  onCompleteRegister,
}) {
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState(initialData?.name || '');
  const [nim, setNim] = useState(initialData?.nim || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [ktmFileName, setKtmFileName] = useState('');
  const [faceScanned, setFaceScanned] = useState(false);

  const [faculty, setFaculty] = useState(
    initialData?.faculty || 'Fakultas Hukum (FH)'
  );
  const [prodiQuery, setProdiQuery] = useState('');
  const [major, setMajor] = useState(initialData?.major || 'Hukum');

  const [selectedOrgs, setSelectedOrgs] = useState(
    initialData?.organizations || []
  );
  const [experienceInput, setExperienceInput] = useState('');
  const [experiences, setExperiences] = useState(
    initialData?.experiencesList || []
  );

  const [note, setNote] = useState(initialData?.note || '');
  const [showFullTerms, setShowFullTerms] = useState(false);
  const [agreedRead, setAgreedRead] = useState(true);
  const [agreedRules, setAgreedRules] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const availableMajors = useMemo(() => {
    const list = UNAND_FACULTIES[faculty] || [];
    if (!prodiQuery.trim()) return list;
    return list.filter((m) =>
      m.toLowerCase().includes(prodiQuery.trim().toLowerCase())
    );
  }, [faculty, prodiQuery]);

  const allTermsChecked = agreedRead && agreedRules;

  const handleToggleAllTerms = () => {
    const nextState = !allTermsChecked;
    setAgreedRead(nextState);
    setAgreedRules(nextState);
  };

  const handleSimulatedProvider = (provider) => {
    setErrorMsg('');
    if (!fullName.trim()) setFullName('Andi Pratama');
    if (!nim.trim()) setNim('2110322017');
    if (!email.trim()) setEmail('andi.pratama@student.unand.ac.id');
    setFaceScanned(true);
    setNote((prev) => prev || `Terhubung via simulasi ${provider}`);
  };

  const handleToggleOrg = (orgName) => {
    if (orgName === 'Tidak mengikuti UKM atau organisasi') {
      setSelectedOrgs((prev) => (prev.includes(orgName) ? [] : [orgName]));
      return;
    }

    setSelectedOrgs((prev) => {
      const withoutNone = prev.filter(
        (item) => item !== 'Tidak mengikuti UKM atau organisasi'
      );
      if (withoutNone.includes(orgName)) {
        return withoutNone.filter((item) => item !== orgName);
      }
      return [...withoutNone, orgName];
    });
  };

  const handleAddExperience = () => {
    if (!experienceInput.trim()) return;
    setExperiences((prev) => [...prev, experienceInput.trim()]);
    setExperienceInput('');
  };

  const handleNextStep1 = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !nim.trim() || !email.trim()) {
      setErrorMsg('Lengkapi Nama lengkap, NIM, dan Email mahasiswa.');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    if (!agreedRead || !agreedRules) {
      setErrorMsg(
        'Centang kedua persetujuan Syarat dan Ketentuan terlebih dahulu.'
      );
      return;
    }

    const allExperiences = experienceInput.trim()
      ? [...experiences, experienceInput.trim()]
      : experiences;

    const orgSummary =
      selectedOrgs.length > 0
        ? selectedOrgs.join(', ')
        : 'Tidak mengikuti UKM atau organisasi';
    const expSummary =
      allExperiences.length > 0 ? allExperiences.join(', ') : '-';

    const result = onCompleteRegister?.({
      name: fullName.trim(),
      nim: nim.trim(),
      email: email.trim(),
      ktmFileName,
      faceScanned,
      faculty,
      major,
      organizations: selectedOrgs,
      organization: orgSummary,
      experiencesList: allExperiences,
      experience: expSummary,
      note: note.trim() || '-',
      termsVersion: 'v1.0',
      termsAcceptedAt: new Date().toLocaleString('id-ID'),
    });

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

        <p className="mt-3 text-xs font-bold text-[#111827]">
          {STEP_TITLES[step]}
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-xl border-2 border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-xs font-medium text-[#b91c1c]">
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
              Login dan verifikasi hanya simulasi dan tidak terhubung ke sistem
              eksternal.
            </p>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Nama lengkap
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                NIM
              </label>
              <input
                type="text"
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Email mahasiswa
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Unggah atau foto KTM (JPG/PNG, maks. 5 MB)
              </label>
              <div className="flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border-2 border-[#c2d6c8] bg-white px-3 text-xs text-[#6b7280]">
                <label className="shrink-0 cursor-pointer rounded-xl border border-[#cbd5e1] bg-[#f3f4f6] px-2.5 py-1 font-medium text-[#111827] hover:bg-[#e5e7eb]">
                  Choose File
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) =>
                      setKtmFileName(e.target.files?.[0]?.name || '')
                    }
                    className="hidden"
                  />
                </label>
                <span className="truncate">
                  {ktmFileName || 'No file chosen'}
                </span>
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setFaceScanned(true)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  faceScanned
                    ? 'border-2 border-[#156b34] bg-[#156b34] text-white'
                    : 'border-2 border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f8fcfa]'
                }`}
              >
                {faceScanned
                  ? '✓ Wajah terkonfirmasi (simulasi)'
                  : 'Pindai wajah (simulasi)'}
              </button>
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
              <label className="block text-xs font-bold text-[#111827]">
                Fakultas
              </label>
              <select
                value={faculty}
                onChange={(e) => {
                  const nextFac = e.target.value;
                  setFaculty(nextFac);
                  const firstMajor = UNAND_FACULTIES[nextFac]?.[0] || '';
                  setMajor(firstMajor);
                  setProdiQuery('');
                }}
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-3.5 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:px-4 sm:text-sm"
              >
                {Object.keys(UNAND_FACULTIES).map((fac) => (
                  <option key={fac} value={fac}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Cari program studi
              </label>
              <input
                type="text"
                value={prodiQuery}
                onChange={(e) => setProdiQuery(e.target.value)}
                placeholder="Ketik nama program studi..."
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] focus:border-[#156b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Program studi (Sarjana)
              </label>
              <select
                value={major}
                onChange={(e) => setMajor(e.target.value)}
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
                onClick={() => setStep(3)}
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

            <div className="divide-y divide-[#dfe9e2] overflow-hidden rounded-xl border-2 border-[#c2d6c8] bg-white">
              {GROUPED_ORGS.map((org) => {
                const checked = selectedOrgs.includes(org.name);
                return (
                  <button
                    key={org.name}
                    type="button"
                    onClick={() => handleToggleOrg(org.name)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition ${
                      checked ? 'bg-[#f4fbf6]' : 'bg-white hover:bg-[#f9fcfa]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        checked
                          ? 'border-[#156b34] bg-[#156b34]'
                          : 'border-[#b4c6ba] bg-white'
                      }`}
                    >
                      {checked && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <div className="min-w-0 leading-snug">
                      <p className="text-xs font-bold text-[#111827]">
                        {org.name}
                      </p>
                      {org.desc && (
                        <p className="mt-0.5 text-[11px] text-[#5b6672]">
                          {org.desc}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 pt-0.5">
              {EXTRA_ORGS.map((orgName) => {
                const checked = selectedOrgs.includes(orgName);
                return (
                  <button
                    key={orgName}
                    type="button"
                    onClick={() => handleToggleOrg(orgName)}
                    className="flex w-full items-center gap-3 px-1 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        checked
                          ? 'border-[#156b34] bg-[#156b34]'
                          : 'border-[#b4c6ba] bg-white'
                      }`}
                    >
                      {checked && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    <span className="text-xs font-bold text-[#111827]">
                      {orgName}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-bold text-[#111827]">
                Pengalaman dan Aktivitas (opsional)
              </label>
              <p className="text-xs text-[#4b5563]">
                Kepanitiaan, organisasi, sukarelawan, pekerjaan, proyek,
                keahlian khusus, atau kegiatan lainnya.
              </p>
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:gap-2.5">
                <input
                  type="text"
                  value={experienceInput}
                  onChange={(e) => setExperienceInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddExperience();
                    }
                  }}
                  placeholder="mis. Panitia Dies Natalis..."
                  className="h-11 w-full min-w-0 rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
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
                        onClick={() =>
                          setExperiences((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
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
                onClick={() => setStep(4)}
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
              <p className="text-sm font-bold text-[#111827]">
                {fullName || 'Andi Pratama'}
              </p>
              <p className="text-[#4b5563]">
                NIM {nim || '2110322017'} ·{' '}
                {email || 'andi.pratama@student.unand.ac.id'}
              </p>
              <p className="text-[#4b5563]">
                {faculty} · {major}
              </p>
              <p className="text-[#4b5563]">
                Organisasi:{' '}
                {selectedOrgs.length > 0
                  ? selectedOrgs.join(', ')
                  : 'Tidak mengikuti UKM atau organisasi'}
              </p>
              <p className="text-[#4b5563]">
                Pengalaman:{' '}
                {experiences.length > 0 || experienceInput.trim()
                  ? [...experiences, experienceInput.trim()]
                      .filter(Boolean)
                      .join(', ')
                  : '-'}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Catatan kecil (opsional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="mis. Hanya melayani COD di lingkungan kampus"
                className="h-11 w-full rounded-xl border-2 border-[#c2d6c8] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#156b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-3 rounded-xl border-2 border-[#c2d6c8] bg-[#f4faf6] p-4 text-xs text-[#374151] sm:p-5">
              <div className="flex items-start gap-2.5">
                <GreenCheckCircle
                  checked={allTermsChecked}
                  onClick={handleToggleAllTerms}
                />
                <span className="text-xs font-extrabold tracking-wide text-[#111827]">
                  SYARAT DAN KETENTUAN PENGGUNAAN METRO STORE
                </span>
              </div>

              <p className="leading-relaxed text-[#4b5563]">
                Dengan menggunakan Metro Store, Anda dianggap memahami dan
                menyetujui seluruh ketentuan penggunaan platform berikut.
              </p>

              <div className="space-y-2 rounded-xl border-2 border-[#d2e2d7] bg-white p-3.5 sm:p-4">
                <p className="text-xs font-bold text-[#111827]">
                  A. Ketentuan Umum
                </p>
                <ul className="list-disc space-y-1.5 pl-4 text-[11px] leading-relaxed text-[#4b5563]">
                  <li>
                    Metro Store merupakan platform yang dirancang untuk
                    mempertemukan mahasiswa dalam kegiatan jual beli barang, jasa,
                    dan pemenuhan kebutuhan.
                  </li>
                  <li>
                    Pengguna wajib memberikan informasi identitas dan biodata
                    yang benar sesuai dengan kondisi sebenarnya.
                  </li>
                  <li>
                    Pengguna bertanggung jawab atas seluruh informasi, iklan,
                    penawaran, dan komunikasi yang dilakukan melalui platform.
                  </li>
                  {showFullTerms && (
                    <li>
                      Seluruh kesepakatan harga dan pertemuan COD dilakukan
                      langsung antar pengguna di lingkungan kampus tanpa
                      pembayaran online di dalam aplikasi.
                    </li>
                  )}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[#4b5563]">
                <span>Versi 1.0. Diperbarui 1 Desember 2026</span>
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
                    Saya telah membaca, memahami, dan menyetujui seluruh Syarat
                    dan Ketentuan penggunaan Metro Store.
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
                    Saya bersedia mengikuti aturan dan menjaga etika selama
                    menggunakan platform Metro Store.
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
                className="rounded-xl bg-[#156b34] px-5 py-2 text-xs font-semibold text-white hover:bg-[#115529] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Daftar Sekarang
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}