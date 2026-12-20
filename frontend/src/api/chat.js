import { apiData, apiList, apiRequest } from './client';
import { codScheduleFromApi, conversationFromApi, messageFromApi } from './mappers';

// Percakapan, pesan, tawaran harga dan usulan COD.

export async function fetchConversations() {
  const rows = await apiList('/conversations');
  return rows.map(conversationFromApi);
}

/** Buka (atau lanjutkan) percakapan dari satu iklan atau satu kebutuhan. */
export async function openConversation({ listingId, needId }) {
  const body = listingId ? { listing_id: listingId } : { need_request_id: needId };
  const data = await apiData('/conversations', { method: 'POST', body });
  return conversationFromApi(data);
}

/** Pesan satu percakapan, dari yang terlama. `myId` menentukan mana pesan milik sendiri. */
export async function fetchMessages(conversationId, myId) {
  const rows = await apiList(`/conversations/${conversationId}/messages`);
  return rows.map((row) => messageFromApi(row, myId));
}

export async function markRead(conversationId) {
  await apiRequest(`/conversations/${conversationId}/read`, { method: 'POST' });
}

export async function sendText(conversationId, body) {
  await apiRequest(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: { body },
  });
}

/** Tawaran harga (rupiah, bilangan bulat) dengan catatan opsional. */
export async function sendOffer(conversationId, price, message) {
  await apiRequest(`/conversations/${conversationId}/offers`, {
    method: 'POST',
    body: message ? { price, message } : { price },
  });
}

// Terima atau tolak memakai nomor tawaran (offer.id), bukan nomor pesan.
export async function acceptOffer(offerId) {
  await apiRequest(`/offers/${offerId}/accept`, { method: 'POST' });
}

export async function rejectOffer(offerId) {
  await apiRequest(`/offers/${offerId}/reject`, { method: 'POST' });
}

/** Usulan tempat dan waktu COD. `scheduledAt` berupa waktu ISO UTC di masa depan. */
export async function proposeCod(conversationId, { place, scheduledAt, note }) {
  await apiRequest(`/conversations/${conversationId}/cod-proposals`, {
    method: 'POST',
    body: note ? { place, scheduled_at: scheduledAt, note } : { place, scheduled_at: scheduledAt },
  });
}

export async function approveCod(proposalId) {
  await apiRequest(`/cod-proposals/${proposalId}/approve`, { method: 'POST' });
}

export async function rejectCod(proposalId) {
  await apiRequest(`/cod-proposals/${proposalId}/reject`, { method: 'POST' });
}

/** Jadwal COD yang sudah disetujui untuk satu bulan ("2026-12"). */
export async function fetchCodSchedules(month) {
  const rows = await apiData('/me/cod-schedules', { query: { month } });
  return (Array.isArray(rows) ? rows : []).map(codScheduleFromApi);
}
