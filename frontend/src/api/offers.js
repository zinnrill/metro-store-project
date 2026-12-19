import { apiRequest } from './client';

export function normalizeOffer(raw = {}) {
  return {
    ...raw,
    id: raw.id,
    conversationId: raw.conversation_id ?? raw.conversationId ?? null,
    listingId: raw.listing_id ?? raw.listingId ?? null,
    needRequestId: raw.need_request_id ?? raw.needRequestId ?? null,
    amount: Number(raw.amount ?? raw.offer_price ?? raw.price ?? 0),
    status: raw.status ?? null,
    note: raw.note ?? raw.rejection_note ?? '',
  };
}

export async function createConversationOffer(conversationId, payload) {
  const body = typeof payload === 'number' ? { amount: payload } : payload;
  const data = await apiRequest(`/conversations/${conversationId}/offers`, {
    method: 'POST',
    body,
  });
  return normalizeOffer(data?.offer || data?.data || data || {});
}

export async function acceptOffer(offerId) {
  const data = await apiRequest(`/offers/${offerId}/accept`, {
    method: 'POST',
  });
  return normalizeOffer(data?.offer || data?.data || data || {});
}

export async function rejectOffer(offerId, note = '') {
  const data = await apiRequest(`/offers/${offerId}/reject`, {
    method: 'POST',
    body: note ? { note } : undefined,
  });
  return normalizeOffer(data?.offer || data?.data || data || {});
}