import { getApiBase } from '../config';
import {
  computeInitials,
  dateKey,
  formatDateLong,
  formatDateShort,
  formatTime,
} from '../lib/format';
import { itemImage } from '../lib/images';

// Mengubah jawaban API (lihat docs/api di folder backend) menjadi bentuk data yang dipakai layar.

const money = (value) => Math.round(Number(value ?? 0)) || 0;
const text = (value, fallback = '') =>
  typeof value === 'string' && value.trim() ? value : fallback;

/**
 * Alamat foto dibentuk backend dari APP_URL. Bila APP_URL berbeda dari alamat API yang dipakai web
 * (mis. masih http://localhost atau tunnel lama), alamat server diganti agar gambar tetap terbuka.
 */
export function fixUrl(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const target = new URL(url, getApiBase());
    return `${new URL(getApiBase()).origin}${target.pathname}${target.search}`;
  } catch {
    return url;
  }
}

/** Server hanya mengenal "Baru", "Bekas · Baik", "Bekas · Layak" (+ alias lama "Baik" dan "Layak"). */
export function conditionLabel(value) {
  if (value === 'Baik') return 'Bekas · Baik';
  if (value === 'Layak') return 'Bekas · Layak';
  return text(value) || '';
}

const categoryName = (category) =>
  category && typeof category === 'object'
    ? text(category.name, 'Lainnya')
    : text(category, 'Lainnya');

const isServiceType = (j) => {
  const type = j.type ?? (j.category && typeof j.category === 'object' ? j.category.type : '');
  return type === 'service' || type === 'jasa';
};

// ---------------------------------------------------------------- akun

export function userFromApi(j = {}) {
  const organizations = Array.isArray(j.organizations) ? j.organizations.map(String) : [];
  const experiences = Array.isArray(j.experiences) ? j.experiences.map(String) : [];
  return {
    id: Number(j.id) || null,
    name: text(j.name),
    initials: computeInitials(j.name),
    nim: text(j.nim),
    email: text(j.email),
    faculty: text(j.faculty, '-'),
    major: text(j.program, '-'),
    organizations,
    experiences,
    note: text(j.note),
    termsAcceptedAt: text(j.terms_accepted_at),
  };
}

// ------------------------------------------------------- iklan, kebutuhan

export function listingFromApi(j, myId) {
  const seller = j.seller || j.user || {};
  const isService = isServiceType(j);
  const item = {
    id: Number(j.id),
    title: text(j.title),
    price: money(j.price),
    type: isService ? 'Jasa' : 'Barang',
    category: categoryName(j.category),
    condition: isService ? 'Jasa' : conditionLabel(j.condition) || 'Bekas · Baik',
    seller: text(seller.name, '-'),
    sellerId: Number(seller.id) || null,
    major: text(seller.program, '-'),
    status: j.status === 'completed' || j.status === 'sold' ? 'TERJUAL' : 'TERSEDIA',
    postedAt: formatDateShort(j.created_at),
    description: text(j.description),
    serviceTerms: text(j.service_terms),
    photoUrl: fixUrl(j.photo_url),
  };
  item.image = itemImage(item);
  item.sold = item.status === 'TERJUAL';
  item.mine = myId != null && item.sellerId === myId;
  return item;
}

export function needFromApi(j, myId) {
  const requester = j.requester || j.user || {};
  const isService = isServiceType(j);
  const fulfilled = j.status === 'fulfilled' || j.status === 'completed';
  const need = {
    id: Number(j.id),
    title: text(j.title),
    type: isService ? 'Jasa' : 'Barang',
    category: categoryName(j.category),
    requester: text(requester.name, '-'),
    requesterId: Number(requester.id) || null,
    major: text(requester.program, '-'),
    budget: money(j.budget),
    deadline: formatDateLong(j.deadline),
    deadlineKey: dateKey(j.deadline),
    offersCount: Number(j.offer_count) || 0,
    urgent: j.urgent === true && !fulfilled,
    fulfilled,
    status: fulfilled ? 'Terpenuhi' : 'DICARI',
    description: text(j.description),
    serviceType: text(j.service_type),
    duration: text(j.duration),
    neededAt: j.needed_at ? formatDateLong(j.needed_at) : '',
    photoUrl: fixUrl(j.photo_url),
  };
  need.image = itemImage(need);
  need.mine = myId != null && need.requesterId === myId;
  return need;
}

// ------------------------------------------------- chat, tawaran, COD

const offerStatus = (value) =>
  ['accepted', 'rejected', 'countered'].includes(value) ? value : 'pending';

/**
 * Satu pesan dari server. Tipe: text, offer (penawaran), cod (usulan COD), system.
 * `myId` dipakai menentukan pesan milik sendiri; `sender` dari server adalah objek {id, name}.
 */
export function messageFromApi(j, myId) {
  const type = text(j.type, 'text');
  const base = {
    id: Number(j.id),
    type,
    time: formatTime(j.created_at),
    createdAt: text(j.created_at),
  };

  if (type === 'system') {
    return { ...base, sender: 'system', text: text(j.body) };
  }

  if (type === 'offer') {
    const offer = j.offer || {};
    return {
      ...base,
      sender: Number(j.sender?.id) === myId ? 'me' : 'peer',
      offerId: Number(offer.id) || null,
      amount: money(offer.price),
      note: text(offer.message),
      status: offerStatus(offer.status),
    };
  }

  if (type === 'cod') {
    const cod = j.cod || {};
    const proposerId = Number(cod.proposer_id ?? j.sender?.id);
    return {
      ...base,
      sender: proposerId === myId ? 'me' : 'peer',
      codId: Number(cod.id) || null,
      place: text(cod.place),
      dateLabel: formatDateLong(cod.scheduled_at),
      timeLabel: formatTime(cod.scheduled_at),
      note: text(cod.note),
      status: offerStatus(cod.status),
    };
  }

  return {
    ...base,
    type: 'text',
    sender: Number(j.sender?.id) === myId ? 'me' : 'peer',
    text: text(j.body),
  };
}

/** Penanda perubahan satu percakapan: bila berbeda, pesannya dimuat ulang. */
export function changeMark(j) {
  return `${j.updated_at}|${j.last_message?.id ?? ''}|${j.agreed_price ?? ''}|${j.closed}`;
}

export function conversationFromApi(j) {
  const context = j.context || {};
  const peer = j.peer || {};
  const isListing = context.type === 'listing';
  const peerIsSeller = peer.role === 'seller' || peer.role === 'provider';
  const last = j.last_message || null;
  const lastText =
    last?.type === 'offer'
      ? 'Penawaran harga'
      : last?.type === 'cod'
        ? 'Usulan COD'
        : text(last?.body);

  return {
    id: Number(j.id),
    context: isListing ? 'MARKET' : 'NEED',
    contextId: Number(context.id) || null,
    itemTitle: text(context.title, isListing ? 'Iklan' : 'Permintaan'),
    basePrice: money(context.price ?? context.budget),
    peerId: Number(peer.id) || null,
    peerName: text(peer.name, 'Mahasiswa Unand'),
    // Peran sendiri: lawan penjual atau pemberi jasa berarti saya pembeli.
    roleLabel: peerIsSeller ? 'Pembeli' : 'Penjual',
    agreedPrice: j.agreed_price == null ? null : money(j.agreed_price),
    closed: j.closed === true,
    unread: Number(j.unread_count) || 0,
    lastText,
    mark: changeMark(j),
    updatedAt: text(j.updated_at),
  };
}

export function codScheduleFromApi(j) {
  return {
    id: Number(j.id),
    conversationId: Number(j.conversation_id) || null,
    dateKey: dateKey(j.scheduled_at),
    time: formatTime(j.scheduled_at),
    location: text(j.place, 'Kampus Universitas Andalas'),
    note: text(j.note),
    itemTitle: text(j.context?.title, 'Jadwal COD'),
    partnerName: text(j.peer?.name, 'Mahasiswa Unand'),
  };
}
