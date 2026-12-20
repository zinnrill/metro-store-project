// Penyimpanan kecil di browser untuk hal yang memang tetap di perangkat (favorit, notifikasi),
// sama seperti di aplikasi mobile. Kegagalan menyimpan tidak boleh mengganggu aplikasi.

export function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Penyimpanan penuh atau diblokir.
  }
}

export function removeKey(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Diabaikan.
  }
}
