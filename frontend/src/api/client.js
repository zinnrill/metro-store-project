import { getApiBase } from '../config';

const TOKEN_KEY = 'metro_store_token';
const TIMEOUT_MS = 15000;

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// ---------------------------------------------------------------- token

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Penyimpanan browser tidak tersedia: sesi hanya berlaku selama halaman terbuka.
  }
}

// Dipanggil bila server menolak token (401). App memakainya untuk kembali ke halaman login.
let unauthorizedHandler = null;
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

// ----------------------------------------------------------- pesan error

// Nama isian pada pesan validasi Laravel (garis bawah menjadi spasi) dan padanannya di layar.
const FIELD_NAMES = {
  nim: 'NIM',
  email: 'Email',
  password: 'Password',
  name: 'Nama',
  photo: 'Foto',
  'ktm photo': 'Foto KTM',
  title: 'Judul',
  price: 'Harga',
  budget: 'Anggaran',
  deadline: 'Tenggat',
  description: 'Deskripsi',
  'category id': 'Kategori',
  category: 'Kategori',
  condition: 'Kondisi',
  'service type': 'Jenis jasa',
  place: 'Lokasi',
  'scheduled at': 'Waktu COD',
  body: 'Pesan',
};

const fieldName = (raw) => FIELD_NAMES[raw] || raw;

/** Pesan validasi server (Inggris) menjadi Indonesia untuk kasus yang paling sering. */
export function indonesian(message) {
  const text = String(message || '');
  let m = text.match(/^The (.+) has already been taken\.$/);
  if (m) return `${fieldName(m[1])} sudah dipakai.`;
  m = text.match(/^The (.+) field is required(?: when .+)?\.$/);
  if (m) return `${fieldName(m[1])} wajib diisi.`;
  m = text.match(/^The (.+?)(?: field)? must be at least (\d+) characters\.$/);
  if (m) return `${fieldName(m[1])} minimal ${m[2]} karakter.`;
  m = text.match(/^The (.+?) must be a date after now\.$/);
  if (m) return 'Jadwal harus di masa depan.';
  if (text.includes('must be a valid email address')) return 'Format email tidak valid.';
  return text;
}

function errorText(status, payload) {
  const errors = payload?.errors;
  if (errors && typeof errors === 'object') {
    const first = Object.values(errors)[0];
    const message = Array.isArray(first) ? first[0] : first;
    if (message) return indonesian(message);
  }
  if (typeof payload?.message === 'string' && payload.message) {
    return indonesian(payload.message);
  }
  return `Server menjawab ${status}.`;
}

// ------------------------------------------------------------ permintaan

function buildUrl(path, query) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const params = new URLSearchParams();
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return `${getApiBase()}${clean}${qs ? `?${qs}` : ''}`;
}

/**
 * Satu permintaan ke API. Mengembalikan seluruh amplop jawaban: { success, message, data, meta }.
 * `form` (FormData) dipakai untuk unggah foto; `body` untuk JSON.
 */
export async function apiRequest(
  path,
  { method = 'GET', body, form, query, auth = true } = {}
) {
  const token = auth ? getAuthToken() : '';
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: form || (body === undefined ? undefined : JSON.stringify(body)),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(0, 'Server tidak terjangkau. Periksa koneksi lalu coba lagi.');
  } finally {
    clearTimeout(timer);
  }

  const raw = await response.text();
  let payload = null;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    if (response.status === 401 && token) unauthorizedHandler?.();
    throw new ApiError(
      response.status,
      errorText(response.status, payload),
      payload?.errors || null
    );
  }

  // Jawaban yang bukan JSON (misalnya halaman dari proxy) berarti alamat server salah.
  if (payload === null && raw) {
    throw new ApiError(
      response.status,
      'Alamat server tidak menjawab seperti API Metro Store. Periksa pengaturan alamat server.'
    );
  }

  return payload || { success: true, data: null };
}

/** Seperti apiRequest tetapi mengembalikan hanya isi `data`. */
export async function apiData(path, options) {
  const payload = await apiRequest(path, options);
  return payload.data;
}

/**
 * Daftar bernomor halaman: mengikuti halaman berikutnya sampai habis (maksimal 10 halaman x 100 data).
 */
export async function apiList(path, query = {}) {
  const rows = [];
  for (let page = 1; page <= 10; page += 1) {
    const payload = await apiRequest(path, {
      query: { ...query, per_page: 100, page },
    });
    const data = Array.isArray(payload.data) ? payload.data : [];
    rows.push(...data);
    const last = Number(payload.meta?.last_page || 1);
    if (page >= last) break;
  }
  return rows;
}
