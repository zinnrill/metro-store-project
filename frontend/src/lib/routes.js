// Alamat halaman memakai "hash" (#/home), jadi web bisa dipasang di hosting statis mana pun
// tanpa aturan pengalihan khusus.

export const APP_PAGES = [
  'home',
  'marketplace',
  'product-detail',
  'chat',
  'need-it',
  'need-detail',
  'post-market',
  'post-need',
  'calendar',
  'notifications',
  'profile',
];

export const PAGE_TITLES = {
  home: 'Beranda',
  marketplace: 'Marketplace',
  'product-detail': 'Detail Produk',
  chat: 'Chat',
  'need-it': 'Need It',
  'need-detail': 'Detail Kebutuhan',
  'post-market': 'Pasang Iklan',
  'post-need': 'Buat Permintaan',
  calendar: 'Kalender COD',
  notifications: 'Notifikasi',
  profile: 'Profil',
};

/** Hash dari keadaan layar. Halaman detail dan chat menyertakan nomornya agar bisa dibuka ulang. */
export function buildHash({ screen, page, itemId, needId, threadId }) {
  if (screen === 'login') return '#/login';
  if (screen === 'register') return '#/register';
  if (screen !== 'app') return '#/';
  const safePage = APP_PAGES.includes(page) ? page : 'home';
  if (safePage === 'product-detail' && itemId) return `#/product-detail/${itemId}`;
  if (safePage === 'need-detail' && needId) return `#/need-detail/${needId}`;
  if (safePage === 'chat' && threadId) return `#/chat/${threadId}`;
  return `#/${safePage}`;
}

/** Keadaan layar dari hash. null bila hash tidak dikenal. */
export function parseHash(hash) {
  const clean = String(hash || '')
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .split('?')[0]
    .trim()
    .toLowerCase();
  const [head, idText] = clean.split('/');
  const id = Number(idText) > 0 ? Number(idText) : null;

  if (!head || head === 'landing') return { screen: 'landing', page: 'home', id: null };
  if (head === 'login') return { screen: 'login', page: 'home', id: null };
  if (head === 'register' || head === 'daftar') {
    return { screen: 'register', page: 'home', id: null };
  }
  if (APP_PAGES.includes(head)) return { screen: 'app', page: head, id };
  return null;
}
