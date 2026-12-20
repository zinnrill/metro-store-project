import { apiData, apiList, apiRequest } from './client';
import { listingFromApi } from './mappers';

// Iklan MARKET (barang dan jasa).

/**
 * Semua iklan yang bisa dilihat: yang tersedia dan yang sudah terjual (status=all), ditambah
 * daftar milik sendiri (/me/listings) seperti aplikasi mobile. Hasil diurutkan terbaru lebih dulu.
 * Iklan milik sendiri diberi tanda `mine`.
 */
export async function fetchListings(myId) {
  const [mine, all] = await Promise.all([
    apiList('/me/listings', { sort: 'newest' }),
    apiList('/listings', { status: 'all', sort: 'newest' }),
  ]);
  const byId = new Map();
  [...all, ...mine].forEach((row) => {
    const item = listingFromApi(row, myId);
    byId.set(item.id, item);
  });
  return [...byId.values()].sort((a, b) => b.id - a.id);
}

/**
 * Buat iklan. `form` berisi: title, type ('Barang'|'Jasa'), category, price, description,
 * condition (barang), serviceTerms (jasa) dan photo (File; wajib untuk barang).
 */
export async function createListing(values, myId) {
  const isService = values.type === 'Jasa';
  const form = new FormData();
  form.append('title', values.title);
  form.append('type', isService ? 'service' : 'goods');
  form.append('category', values.category);
  form.append('price', String(values.price));
  form.append('description', values.description);
  if (!isService) form.append('condition', values.condition);
  if (isService && values.serviceTerms) form.append('service_terms', values.serviceTerms);
  if (values.photo) form.append('photo', values.photo);

  const data = await apiData('/listings', { method: 'POST', form });
  return listingFromApi(data, myId);
}

export async function deleteListing(id) {
  await apiRequest(`/listings/${id}`, { method: 'DELETE' });
}

export async function fetchListing(id, myId) {
  return listingFromApi(await apiData(`/listings/${id}`), myId);
}
