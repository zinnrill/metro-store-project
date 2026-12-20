import { apiData, apiRequest, setAuthToken } from './client';
import { userFromApi } from './mappers';

// Akun: daftar, masuk, keluar, profil. Semua langsung ke backend.

/** Masuk dengan email kampus + password. Mengembalikan data akun; token disimpan di browser. */
export async function login(email, password) {
  const data = await apiData('/login', {
    method: 'POST',
    auth: false,
    body: { email: String(email).trim().toLowerCase(), password },
  });
  setAuthToken(data.token);
  return userFromApi(data.user);
}

/**
 * Daftar akun baru. `ktmFile` adalah File foto KTM (wajib, JPG/PNG, maksimal 5 MB).
 * Backend langsung mengembalikan token, jadi pendaftar otomatis masuk.
 */
export async function register({
  name,
  nim,
  email,
  password,
  faculty,
  program,
  organizations,
  experiences,
  note,
  termsAcceptedAt,
  ktmFile,
}) {
  const form = new FormData();
  form.append('name', name);
  form.append('nim', nim);
  form.append('email', String(email).trim().toLowerCase());
  form.append('password', password);
  form.append('faculty', faculty);
  form.append('program', program);
  (organizations || []).forEach((org, i) => form.append(`organizations[${i}]`, org));
  (experiences || []).forEach((exp, i) => form.append(`experiences[${i}]`, exp));
  if (note) form.append('note', note);
  form.append('terms_accepted_at', termsAcceptedAt);
  form.append('ktm_photo', ktmFile);

  const data = await apiData('/register', { method: 'POST', auth: false, form });
  setAuthToken(data.token);
  return userFromApi(data.user);
}

export async function fetchMe() {
  return userFromApi(await apiData('/me'));
}

/** Simpan perubahan profil. Hanya organisasi yang dikenal server yang boleh dikirim. */
export async function updateMe({ name, faculty, program, organizations, experiences, note }) {
  const data = await apiData('/me', {
    method: 'PUT',
    body: { name, faculty, program, organizations, experiences, note },
  });
  return userFromApi(data);
}

/** Keluar: cabut token di server (kegagalan jaringan tidak menahan keluar) lalu hapus dari browser. */
export async function logout() {
  try {
    await apiRequest('/logout', { method: 'POST' });
  } catch {
    // Token tetap dihapus di perangkat ini.
  }
  setAuthToken('');
}
