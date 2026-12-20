import { apiData, apiList, apiRequest } from './client';
import { needFromApi } from './mappers';

// Kebutuhan NEED (pasar terbalik: pemohon mencari barang atau jasa).

/**
 * Kebutuhan yang masih terbuka dari semua pengguna, ditambah daftar milik sendiri
 * (/me/need-requests) agar kebutuhan yang sudah Terpenuhi tetap terlihat oleh pemiliknya,
 * seperti aplikasi mobile. Kebutuhan yang ditutup pemiliknya tidak ditampilkan.
 */
export async function fetchNeeds(myId) {
  const [mine, all] = await Promise.all([
    apiList('/me/need-requests', { sort: 'newest' }),
    apiList('/need-requests', { sort: 'newest' }),
  ]);
  const byId = new Map();
  [...all, ...mine]
    .filter((row) => row.status !== 'closed')
    .forEach((row) => {
      const need = needFromApi(row, myId);
      byId.set(need.id, need);
    });
  return [...byId.values()].sort((a, b) => b.id - a.id);
}

/**
 * Buat kebutuhan. `values`: title, type ('Barang'|'Jasa'), category, budget, deadline (ISO UTC),
 * description, serviceType, duration, neededAt (ISO UTC) dan photo (File, opsional).
 */
export async function createNeed(values, myId) {
  const isService = values.type === 'Jasa';
  const form = new FormData();
  form.append('title', values.title);
  form.append('type', isService ? 'service' : 'goods');
  form.append('category', values.category);
  form.append('budget', String(values.budget));
  form.append('deadline', values.deadline);
  form.append('description', values.description);
  if (isService) {
    form.append('service_type', values.serviceType);
    if (values.duration) form.append('duration', values.duration);
    if (values.neededAt) form.append('needed_at', values.neededAt);
  }
  if (values.photo) form.append('photo', values.photo);

  const data = await apiData('/need-requests', { method: 'POST', form });
  return needFromApi(data, myId);
}

export async function deleteNeed(id) {
  await apiRequest(`/need-requests/${id}`, { method: 'DELETE' });
}
