import { apiRequest } from './client';

export function normalizeListing(raw = {}) {
  const images = Array.isArray(raw.images) ? raw.images : [];
  const firstImage =
    raw.image ||
    raw.thumbnail_url ||
    raw.image_url ||
    images[0]?.url ||
    images[0]?.path ||
    '';

  const rawType = String(raw.type || raw.listing_type || '').toLowerCase();
  const normalizedType =
    rawType === 'service' || rawType === 'jasa' ? 'jasa' : 'barang';

  return {
    ...raw,
    id: raw.id,
    title: raw.title || raw.name || 'Item Tanpa Judul',
    price: Number(raw.price ?? raw.budget ?? 0),
    type: normalizedType,
    category:
      typeof raw.category === 'string'
        ? raw.category
        : raw.category?.name || raw.category_name || 'Umum',
    condition:
      raw.condition ||
      raw.condition_label ||
      (normalizedType === 'jasa' ? 'Jasa' : 'Bekas'),
    seller:
      raw.seller?.name || raw.seller_name || raw.user?.name || 'Mahasiswa Unand',
    major:
      raw.seller?.program ||
      raw.seller?.major ||
      raw.program ||
      raw.major ||
      'UNAND',
    image: firstImage,
  };
}

export async function fetchListings(params = {}) {
  const entries = Object.entries(params).filter(
    ([, val]) =>
      val !== undefined && val !== null && String(val).trim() !== ''
  );
  const qs = new URLSearchParams(entries).toString();
  const data = await apiRequest(qs ? `/listings?${qs}` : '/listings');

  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];

  return list.map(normalizeListing);
}

export async function fetchListingDetail(id) {
  const data = await apiRequest(`/listings/${id}`);
  return normalizeListing(data?.listing || data || {});
}

export async function createListing(payload) {
  const data = await apiRequest('/listings', {
    method: 'POST',
    body: payload,
  });
  return normalizeListing(data?.listing || data || {});
}

export async function deleteListing(id) {
  return apiRequest(`/listings/${id}`, {
    method: 'DELETE',
  });
}