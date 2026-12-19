import { MARKET_ITEMS } from './mockData';

const LOCAL_IMAGES = {
  bukuKalkulus: '/images/buku%20kalkulus.jpeg',
  casio: '/images/casio.jpeg',
  editor: '/images/editor.jpeg',
  headsetGamin: '/images/headset%20gamin.jpeg',
  jasaFotografi: '/images/jasa%20fotografi.jpeg',
  kursiBelajar: '/images/kursi%20belajar.jpeg',
  laptopAsus: '/images/laptop%20asus.jpeg',
  pengetikan: '/images/pengetikan.jpeg',
  poster: '/images/poster.jpeg',
  printerCanon: '/images/printer%20canon.jpeg',
  kulkas: '/images/kulkas.jpeg',
};

export const INITIAL_IMAGE_BY_ID = {
  'home-rec-1': LOCAL_IMAGES.laptopAsus,
  'home-rec-2': LOCAL_IMAGES.casio,
  'home-rec-3': LOCAL_IMAGES.kursiBelajar,
  'home-rec-4': LOCAL_IMAGES.kulkas, // ganti jika file kulkas sudah ada di public/images
  'home-rec-5': LOCAL_IMAGES.bukuKalkulus,
  'home-rec-6': LOCAL_IMAGES.headsetGamin,
};

export const INITIAL_IMAGE_BY_TITLE = {
  'laptop asus vivobook': LOCAL_IMAGES.laptopAsus,
  'laptop untuk kuliah': LOCAL_IMAGES.laptopAsus,
  'kalkulator casio fx-991ex': LOCAL_IMAGES.casio,
  'kursi belajar': LOCAL_IMAGES.kursiBelajar,
  'kulkas mini': LOCAL_IMAGES.kulkas, // ganti jika file kulkas sudah ada di public/images
  'buku kalkulus edisi 9': LOCAL_IMAGES.bukuKalkulus,
  'headset gaming': LOCAL_IMAGES.headsetGamin,
  'jasa desain poster kegiatan': LOCAL_IMAGES.poster,
  'jasa pengetikan dan layout skripsi': LOCAL_IMAGES.pengetikan,
  'jasa fotografi kegiatan': LOCAL_IMAGES.jasaFotografi,
  'editor video untuk vlog wisuda': LOCAL_IMAGES.editor,
  'printer bekas (canon g2010)': LOCAL_IMAGES.printercanon,
};

export const INITIAL_IMAGE_BY_CATEGORY = {
  laptop: LOCAL_IMAGES.laptopAsus,
  buku: LOCAL_IMAGES.bukuKalkulus,
  furnitur: LOCAL_IMAGES.kursiBelajar,
  elektronik: LOCAL_IMAGES.headsetGamin,
  editing: LOCAL_IMAGES.editor,
  jasa: LOCAL_IMAGES.pengetikan,
};

function isUserUploadedImage(src = '') {
  const s = String(src || '').trim();
  return (
    s.startsWith('data:image/') ||
    s.startsWith('blob:') ||
    /\/storage\//i.test(s)
  );
}

export function resolveInitialItemImage(item, fallbackUrl = '') {
  const titleKey = String(item?.title || '').trim().toLowerCase();
  const idKey = String(item?.id ?? '').trim();

  if (idKey && INITIAL_IMAGE_BY_ID[idKey]) {
    return INITIAL_IMAGE_BY_ID[idKey];
  }
  if (titleKey && INITIAL_IMAGE_BY_TITLE[titleKey]) {
    return INITIAL_IMAGE_BY_TITLE[titleKey];
  }

  if (isUserUploadedImage(item?.image)) {
    return item.image;
  }

  const matchedMock = MARKET_ITEMS.find(
    (m) => String(m?.title || '').trim().toLowerCase() === titleKey
  );
  if (matchedMock?.image) {
    return matchedMock.image;
  }

  const catKey = String(item?.category || '').trim().toLowerCase();
  if (catKey && INITIAL_IMAGE_BY_CATEGORY[catKey]) {
    return INITIAL_IMAGE_BY_CATEGORY[catKey];
  }

  return item?.image || fallbackUrl || '';
}