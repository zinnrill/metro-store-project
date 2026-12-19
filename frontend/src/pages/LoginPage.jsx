import { useState } from 'react';
import { loginWithEmail } from '../api/auth';

const DEMO_ACCOUNTS = [
  { name: 'Pramudya', nim: '2310952047', email: 'pramudya@student.unand.ac.id' },
  { name: 'Dimas A.', nim: '2110952004', email: 'dimas@student.unand.ac.id' },
  { name: 'Bima P.', nim: '2110952006', email: 'bima@student.unand.ac.id' },
];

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

export function LoginPage({
  registeredUsers = [],
  currentProfile,
  onBackToLanding,
  onGoRegister,
  onLoginSuccess,
}) {
  const [name, setName] = useState('');
  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accountChips = registeredUsers.length > 0 ? registeredUsers : DEMO_ACCOUNTS;

  const handleApiLogin = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPassword = password;

    if (!cleanEmail || !cleanPassword) {
      setErrorMsg('Masukkan email mahasiswa dan password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const authData = await loginWithEmail({
        email: cleanEmail,
        password: cleanPassword,
      });

      const user = authData?.user || {};
      const result = onLoginSuccess?.({
        ...user,
        token: authData?.token,
        name: user.name || name.trim(),
        nim: user.nim || nim.trim(),
        email: user.email || cleanEmail,
      });

      if (result && result.ok === false) {
        setErrorMsg(result.message || 'Gagal memproses sesi login.');
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Email atau password salah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAccount = (user) => {
    setName(user.name || '');
    setNim(user.nim || '');
    setEmail(user.email || '');
    setPassword('password123');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#edf7f0] px-4 py-6 text-[#111827] sm:px-8 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
              Login
            </h1>
            <p className="mt-1 text-xs text-[#4b5563] sm:text-sm">
              Masuk ke akun Metro Store Anda untuk mulai jual beli di kampus.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToLanding}
            className="shrink-0 rounded-full border border-[#c8dfd0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] hover:bg-[#e3f3e8] sm:px-4"
          >
            Kembali
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-2xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-xs font-medium text-[#b91c1c]">
            <p className="break-words">{errorMsg}</p>
            <button
              type="button"
              onClick={onGoRegister}
              className="mt-1 font-bold text-[#156b34] underline"
            >
              Belum punya akun? Daftar sekarang
            </button>
          </div>
        )}

        <form onSubmit={handleApiLogin} className="space-y-3.5 sm:space-y-4 sm:pt-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => handleSelectAccount(accountChips[0])}
              className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-full border border-[#d3e5d9] bg-white px-4 text-xs font-semibold text-[#111827] shadow-2xs hover:bg-[#f7fcf9] sm:gap-2.5 sm:px-5 sm:text-sm"
            >
              <GoogleIcon />
              <span className="truncate">Lanjutkan dengan Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectAccount(accountChips[0])}
              className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-full border border-[#d3e5d9] bg-white px-4 text-xs font-semibold text-[#111827] shadow-2xs hover:bg-[#f7fcf9] sm:gap-2.5 sm:px-5 sm:text-sm"
            >
              <span className="grid shrink-0 grid-cols-2 gap-0.5">
                <span className="h-1.5 w-1.5 bg-[#F25022]" />
                <span className="h-1.5 w-1.5 bg-[#7FBA00]" />
                <span className="h-1.5 w-1.5 bg-[#00A4EF]" />
                <span className="h-1.5 w-1.5 bg-[#FFB900]" />
              </span>
              <span className="truncate">Lanjutkan dengan Microsoft</span>
            </button>
          </div>

          <p className="text-xs text-[#4b5563]">
            Terhubung ke API Laravel lokal (<code>/api/login</code>). Klik akun demo di bawah untuk mengisi cepat.
          </p>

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
              placeholder="pramudya@student.unand.ac.id"
              className="h-11 w-full rounded-full border border-[#d3e5d9] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#166b34] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#111827]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Masukkan password (demo: password123)"
              className="h-11 w-full rounded-full border border-[#d3e5d9] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#166b34] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                Nama lengkap (opsional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Terisi otomatis dari akun"
                className="h-11 w-full rounded-full border border-[#d3e5d9] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#166b34] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#111827]">
                NIM (opsional)
              </label>
              <input
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Terisi otomatis dari akun"
                className="h-11 w-full rounded-full border border-[#d3e5d9] bg-white px-4 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#166b34] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#d3e5d9] bg-white p-3.5 text-xs">
            <p className="font-bold text-[#156b34]">
              {registeredUsers.length > 0
                ? `Akun terdaftar (${registeredUsers.length}):`
                : 'Akun demo backend (password: password123):'}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {accountChips.map((u) => (
                <button
                  key={u.email || u.nim}
                  type="button"
                  onClick={() => handleSelectAccount(u)}
                  className="max-w-full truncate rounded-full border border-[#c8dfd0] bg-[#f4fbf6] px-3 py-1 font-medium text-[#111827] hover:border-[#156b34] hover:text-[#156b34]"
                >
                  {u.name} · {u.nim}
                </button>
              ))}
            </div>
          </div>

          {currentProfile?.email && registeredUsers.length === 0 && (
            <p className="text-[11px] text-[#6b7280]">
              Belum ada akun yang didaftarkan di browser ini. Klik &ldquo;Belum
              punya akun? Daftar&rdquo; untuk membuat akun baru.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 sm:pt-4">
            <button
              type="button"
              onClick={onGoRegister}
              className="text-xs font-semibold text-[#166b34] hover:underline sm:text-sm"
            >
              Belum punya akun? Daftar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#156b34] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#115529] disabled:opacity-60 sm:px-7 sm:text-sm"
            >
              {isSubmitting ? 'Memproses...' : 'Login'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}