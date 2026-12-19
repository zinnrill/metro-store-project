import { apiRequest } from './client';

export function normalizeCodSchedule(raw = {}) {
  return {
    ...raw,
    id: raw.id,
    threadId: raw.conversation_id ?? raw.thread_id ?? raw.threadId ?? null,
    itemTitle: raw.item_title ?? raw.itemTitle ?? raw.title ?? 'COD',
    partnerName: raw.partner_name ?? raw.partnerName ?? 'Mahasiswa Unand',
    location: raw.location ?? raw.place ?? '-',
    date: raw.date ?? raw.scheduled_date ?? '',
    time: raw.time ?? raw.scheduled_time ?? '',
    note: raw.note ?? '',
    status: raw.status ?? 'pending',
  };
}

export async function fetchMyCodSchedules() {
  const data = await apiRequest('/me/cod-schedules');
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];
  return list.map(normalizeCodSchedule);
}

export async function createCodProposal(conversationId, payload) {
  const data = await apiRequest(`/conversations/${conversationId}/cod-proposals`, {
    method: 'POST',
    body: payload,
  });
  return normalizeCodSchedule(data?.proposal || data?.schedule || data?.data || data || {});
}

export async function approveCodProposal(proposalId) {
  const data = await apiRequest(`/cod-proposals/${proposalId}/approve`, {
    method: 'POST',
  });
  return normalizeCodSchedule(data?.proposal || data?.schedule || data?.data || data || {});
}

export async function rejectCodProposal(proposalId, note = '') {
  const data = await apiRequest(`/cod-proposals/${proposalId}/reject`, {
    method: 'POST',
    body: note ? { note } : undefined,
  });
  return normalizeCodSchedule(data?.proposal || data?.schedule || data?.data || data || {});
}