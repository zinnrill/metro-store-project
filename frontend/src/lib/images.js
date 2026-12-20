import { asset } from './assets';

// Gambar cadangan untuk iklan atau kebutuhan yang belum punya foto di server
// (data contoh dari seeder backend memang tanpa foto). Foto dari server selalu dipakai lebih dulu.

const LOCAL = {
  bukuKalkulus: asset('images/buku%20kalkulus.jpeg'),
  casio: asset('images/casio.jpeg'),
  editor: asset('images/editor.jpeg'),
  headset: asset('images/headset%20gamin.jpeg'),
  fotografi: asset('images/jasa%20fotografi.jpeg'),
  kursi: asset('images/kursi%20belajar.jpeg'),
  laptop: asset('images/laptop%20asus.jpeg'),
  pengetikan: asset('images/pengetikan.jpeg'),
  poster: asset('images/poster.jpeg'),
  printer: asset('images/printer%20canon.jpeg'),
  kulkas: asset('images/kulkas.jpeg'),
};

const BY_TITLE = {
  'laptop asus vivobook': LOCAL.laptop,
  'laptop untuk kuliah': LOCAL.laptop,
  'kalkulator casio fx-991ex': LOCAL.casio,
  'kursi belajar': LOCAL.kursi,
  'kulkas mini': LOCAL.kulkas,
  'buku kalkulus edisi 9': LOCAL.bukuKalkulus,
  'headset gaming': LOCAL.headset,
  'jasa desain poster kegiatan': LOCAL.poster,
  'jasa pengetikan dan layout skripsi': LOCAL.pengetikan,
  'jasa fotografi kegiatan': LOCAL.fotografi,
  'editor video untuk vlog wisuda': LOCAL.editor,
  'printer bekas (canon g2010)': LOCAL.printer,
};

const BY_CATEGORY = {
  laptop: LOCAL.laptop,
  buku: LOCAL.bukuKalkulus,
  furnitur: LOCAL.kursi,
  elektronik: LOCAL.headset,
  fotografi: LOCAL.fotografi,
  pengetikan: LOCAL.pengetikan,
  desain: LOCAL.poster,
  'editing video': LOCAL.editor,
};

/** Foto dari server; bila tidak ada, gambar contoh yang cocok dengan judul atau kategori. */
export function itemImage(item) {
  if (item?.photoUrl) return item.photoUrl;
  const title = String(item?.title || '').trim().toLowerCase();
  if (BY_TITLE[title]) return BY_TITLE[title];
  const category = String(item?.category || '').trim().toLowerCase();
  return BY_CATEGORY[category] || '';
}
