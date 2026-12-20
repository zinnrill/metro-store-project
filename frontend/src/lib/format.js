// Format angka dan tanggal. Semua waktu ditampilkan dalam WIB (UTC+7), sama seperti
// aturan jadwal COD di backend (zona Asia/Jakarta). Indonesia tidak memakai waktu musim panas.

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export const MONTHS_LONG = [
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

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export const formatRupiah = (amount) =>
  `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;

/** Angka dari isian harga ("1.500.000" menjadi 1500000). 0 bila kosong. */
export function parsePrice(text) {
  return Number(String(text ?? '').replace(/\D/g, '')) || 0;
}

/** Bagian tanggal dan jam (WIB) dari waktu ISO. null bila tidak valid. */
function wibParts(iso) {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const d = new Date(ms + WIB_OFFSET_MS);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
  };
}

const two = (n) => String(n).padStart(2, '0');

/** "28 Nov 2026" */
export function formatDateShort(iso) {
  const p = wibParts(iso);
  return p ? `${p.day} ${MONTHS_SHORT[p.month]} ${p.year}` : '';
}

/** "28 November 2026" */
export function formatDateLong(iso) {
  const p = wibParts(iso);
  return p ? `${p.day} ${MONTHS_LONG[p.month]} ${p.year}` : '';
}

/** "14:38" */
export function formatTime(iso) {
  const p = wibParts(iso);
  return p ? `${two(p.hour)}:${two(p.minute)}` : '';
}

/** "2026-12-28" (kunci tanggal untuk kalender) */
export function dateKey(iso) {
  const p = wibParts(iso);
  return p ? `${p.year}-${two(p.month + 1)}-${two(p.day)}` : '';
}

/** Tanggal "2026-12-28" menjadi "28 Desember 2026". */
export function formatDateKeyLong(key) {
  const m = String(key || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(key || '');
  return `${Number(m[3])} ${MONTHS_LONG[Number(m[2]) - 1] || m[2]} ${m[1]}`;
}

/** Tanggal dan jam hari ini (WIB) dalam bentuk "2026-12-28" untuk batas isian tanggal. */
export function todayKey() {
  return dateKey(new Date().toISOString());
}

/** Format waktu backend: UTC dengan akhiran Z tanpa pecahan detik. */
export function toApiTime(date) {
  return new Date(date).toISOString().replace(/\.\d+Z$/, 'Z');
}

/** Tanggal "2026-12-28" dan jam "14:30" (WIB) menjadi waktu backend. null bila tidak valid. */
export function wibToApiTime(dateStr, timeStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '') || !/^\d{2}:\d{2}$/.test(timeStr || '')) {
    return null;
  }
  const ms = Date.parse(`${dateStr}T${timeStr}:00+07:00`);
  return Number.isNaN(ms) ? null : toApiTime(ms);
}

/** Tenggat kebutuhan: tanggal "2026-12-28" berlaku sampai akhir hari itu (23:59 WIB). */
export function dateToApiDeadline(dateStr) {
  return wibToApiTime(dateStr, '23:59');
}

/** Tanggal dibutuhkan: tanggal "2026-12-28" menjadi tengah hari (12:00 WIB) agar tanggalnya tidak bergeser di zona waktu lain. */
export function dateToApiNoon(dateStr) {
  return wibToApiTime(dateStr, '12:00');
}

export function computeInitials(name) {
  return (
    String(name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('') || 'MS'
  );
}
