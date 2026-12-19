import { apiRequest } from './client';

const NEEDS_ENDPOINT = '/need-requests';

function getNeedFallbackImage(title = '', category = '') {
  const hay = `${title} ${category}`.toLowerCase();
  if (hay.includes('laptop')) return '/images/laptop asus.jpeg';
  if (hay.includes('editor') || hay.includes('video') || hay.includes('editing')) {
    return '/images/editor.jpeg';
  }
  if (hay.includes('printer')) return '/images/printer canon.jpeg';
  return '/images/printer canon.jpeg';
}

export function normalizeNeed(raw = {}) {
  const images = Array.isArray(raw.images) ? raw.images : [];
  const apiImage =
    raw.image ||
    raw.thumbnail_url ||
    raw.image_url ||
    images[0]?.url ||
    images[0]?.path ||
    '';

  const title = raw.title || raw.name || 'Permintaan Tanpa Judul';
  const category =
    typeof raw.category === 'string'
      ? raw.category
      : raw.category?.name || raw.category_name || 'Umum';

  const rawType = String(raw.type || raw.request_type || 'Barang').toLowerCase();
  const normalizedType =
    rawType.includes('jasa') || rawType.includes('service') ? 'Jasa' : 'Barang';

  return {
    ...raw,
    id: raw.id,
    type: normalizedType,
    title,
    category,
    requester:
      raw.requester?.name ||
      raw.requester_name ||
      raw.user?.name ||
      'Mahasiswa Unand',
    major:
      raw.requester?.program ||
      raw.requester?.major ||
      raw.program ||
      raw.major ||
      'UNAND',
    budget: Number(raw.budget ?? raw.price ?? 0),
    deadline: raw.deadline || raw.due_date || '-',
    offersCount: Number(raw.offers_count ?? raw.offersCount ?? 0),
    urgent: Boolean(raw.urgent ?? raw.is_urgent ?? false),
    description: raw.description || '',
    image: apiImage || getNeedFallbackImage(title, category),
  };
}

export async function fetchNeeds(params = {}) {
  const entries = Object.entries(params).filter(
    ([, val]) =>
      val !== undefined && val !== null && String(val).trim() !== ''
  );
  const qs = new URLSearchParams(entries).toString();
  const data = await apiRequest(qs ? `${NEEDS_ENDPOINT}?${qs}` : NEEDS_ENDPOINT);

  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];

  return list.map(normalizeNeed);
}

export async function fetchMyNeeds() {
  const data = await apiRequest('/me/need-requests');
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];
  return list.map(normalizeNeed);
}

export async function fetchNeedDetail(id) {
  const data = await apiRequest(`${NEEDS_ENDPOINT}/${id}`);
  return normalizeNeed(data?.need || data?.data || data || {});
}

export async function createNeed(payload) {
  const data = await apiRequest(NEEDS_ENDPOINT, {
    method: 'POST',
    body: payload,
  });
  return normalizeNeed(data?.need || data?.data || data || {});
}

export async function updateNeed(id, payload) {
  const data = await apiRequest(`${NEEDS_ENDPOINT}/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return normalizeNeed(data?.need || data?.data || data || {});
}

export async function deleteNeed(id) {
  return apiRequest(`${NEEDS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
}