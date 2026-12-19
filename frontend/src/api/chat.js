import { apiRequest } from './client';

export function normalizeChatMessage(raw = {}) {
  const type = raw.type || (raw.amount !== undefined ? 'offer' : 'text');
  const sender =
    raw.sender ||
    (type === 'system'
      ? 'system'
      : raw.is_mine || raw.mine
        ? 'me'
        : 'peer');
  const text = raw.text ?? raw.message ?? raw.body ?? '';

  return {
    ...raw,
    id: raw.id ?? `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender,
    type,
    text,
    message: text,
    amount: raw.amount !== undefined ? Number(raw.amount) : undefined,
    status: raw.status ?? null,
    note: raw.note ?? '',
    time: raw.time ?? raw.created_at_time ?? '',
  };
}

export function normalizeConversation(raw = {}) {
  const peerName =
    raw.peerName ||
    raw.partnerName ||
    raw.peer?.name ||
    raw.other_user?.name ||
    raw.name ||
    'Pengguna Unand';
  const context = raw.context || raw.context_type || raw.contextBadge || 'MARKET';
  const roleLabel =
    raw.roleLabel ||
    raw.role_label ||
    (context === 'NEED' ? 'Penjual' : 'Pembeli');
  const itemTitle =
    raw.itemTitle ||
    raw.item_title ||
    raw.listing?.title ||
    raw.need_request?.title ||
    raw.title ||
    'Percakapan';
  const basePrice = Number(
    raw.basePrice ?? raw.base_price ?? raw.budget ?? raw.price ?? 0
  );
  const agreedPrice =
    raw.agreedPrice === null || raw.agreedPrice === undefined
      ? raw.agreed_price === null || raw.agreed_price === undefined
        ? null
        : Number(raw.agreed_price)
      : Number(raw.agreedPrice);

  const rawMessages = Array.isArray(raw.messages) ? raw.messages : [];

  return {
    ...raw,
    id: raw.id,
    peerName,
    partnerName: peerName,
    name: peerName,
    roleLabel,
    roleBadge: roleLabel,
    context,
    contextBadge: context,
    itemTitle,
    title: itemTitle,
    basePrice,
    budget: basePrice,
    agreedPrice,
    unreadCount: Number(raw.unread_count ?? raw.unreadCount ?? 0),
    messages: rawMessages.map(normalizeChatMessage),
  };
}

export async function fetchConversations() {
  const data = await apiRequest('/conversations');
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];
  return list.map(normalizeConversation);
}

export async function createConversation(payload) {
  const data = await apiRequest('/conversations', {
    method: 'POST',
    body: payload,
  });
  return normalizeConversation(data?.conversation || data?.data || data || {});
}

export async function fetchConversationMessages(conversationId) {
  const data = await apiRequest(`/conversations/${conversationId}/messages`);
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data)
        ? data.data
        : [];
  return list.map(normalizeChatMessage);
}

export async function sendConversationMessage(conversationId, payload) {
  const body = typeof payload === 'string' ? { message: payload } : payload;
  const data = await apiRequest(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body,
  });
  return normalizeChatMessage(data?.message || data?.data || data || {});
}

export async function markConversationRead(conversationId) {
  return apiRequest(`/conversations/${conversationId}/read`, {
    method: 'POST',
  });
}