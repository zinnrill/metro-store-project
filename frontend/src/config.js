// Alamat server backend (API).
//
// Urutan pemakaian:
//   1. public/config.json  ->  "apiBaseUrl"  (bisa diubah tanpa build ulang, paling mudah untuk hosting)
//   2. VITE_API_BASE_URL   (file .env.local saat `npm run dev` atau `npm run build`)
//   3. http://127.0.0.1:8000/api  (backend lokal: php artisan serve)

function normalize(value) {
  const text = String(value || '').trim().replace(/\/+$/, '');
  if (!text) return '';
  try {
    const url = new URL(text);
    // Alamat tanpa path (misalnya hanya https://xxxx.trycloudflare.com) dilengkapi /api.
    if (url.pathname === '/' || url.pathname === '') return `${url.origin}/api`;
  } catch {
    // Biarkan apa adanya; permintaan akan gagal dengan pesan yang jelas.
  }
  return text;
}

let apiBase =
  normalize(import.meta.env.VITE_API_BASE_URL) || 'http://127.0.0.1:8000/api';

export function getApiBase() {
  return apiBase;
}

/** Dipanggil sekali sebelum aplikasi tampil. Kegagalan membaca config.json tidak apa-apa. */
export async function loadRuntimeConfig() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}config.json`, {
      cache: 'no-store',
    });
    if (!response.ok) return;
    const config = await response.json();
    const fromFile = normalize(config?.apiBaseUrl);
    if (fromFile) apiBase = fromFile;
  } catch {
    // Pakai pengaturan bawaan.
  }
}
