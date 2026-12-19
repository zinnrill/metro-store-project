import { useEffect, useMemo, useState } from 'react';
import { formatRupiah } from '../data/mockData';

const DEFAULT_THREADS = [
  {
    id: 'thread-citra-printer',
    partnerName: 'Citra Lestari',
    partnerMajor: 'S1 Manajemen',
    roleBadge: 'Penjual',
    userRoleLabel: 'Penjual',
    contextBadge: 'NEED',
    itemTitle: 'Printer Bekas (Canon G2010)',
    budget: 800000,
    latestOffer: 800000,
    agreedPrice: 800000,
    messages: [
      {
        id: 'm-citra-1',
        sender: 'me',
        type: 'offer',
        amount: 800000,
        time: '14:41',
        status: 'accepted',
      },
      {
        id: 'm-citra-sys-1',
        sender: 'system',
        type: 'system',
        text: 'Harga disepakati Rp 800.000. Silakan atur lokasi dan jadwal COD.',
      },
    ],
  },
  {
    id: 'thread-dimas-vivobook',
    partnerName: 'Dimas A.',
    partnerMajor: 'S1 Informatika',
    roleBadge: 'Pembeli',
    userRoleLabel: 'Pembeli',
    contextBadge: 'MARKET',
    itemTitle: 'Laptop Asus Vivobook',
    budget: 4500000,
    latestOffer: 4500000,
    agreedPrice: null,
    messages: [
      {
        id: 'm-dimas-1',
        sender: 'me',
        type: 'offer',
        amount: 4500000,
        time: '13:15',
        status: 'pending',
      },
    ],
  },
];

function getNowTimeString() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function normalizeStatus(rawStatus) {
  if (!rawStatus) return 'pending';
  const s = String(rawStatus).toLowerCase();
  if (s === 'accepted' || s === 'diterima') return 'accepted';
  if (s === 'rejected' || s === 'ditolak') return 'rejected';
  return 'pending';
}

function normalizeBadgeText(rawValue, fallback = 'NEED') {
  if (typeof rawValue === 'string' || typeof rawValue === 'number') {
    const clean = String(rawValue).trim();
    if (clean) return clean.toUpperCase();
  }
  if (rawValue && typeof rawValue === 'object') {
    const nested = rawValue.code ?? rawValue.slug ?? rawValue.name ?? rawValue.label;
    if (typeof nested === 'string' || typeof nested === 'number') {
      const clean = String(nested).trim();
      if (clean) return clean.toUpperCase();
    }
  }
  return String(fallback).toUpperCase();
}

function normalizeLabelText(rawValue, fallback = 'Penjual') {
  if (typeof rawValue === 'string' || typeof rawValue === 'number') {
    const clean = String(rawValue).trim();
    if (clean) return clean;
  }
  if (rawValue && typeof rawValue === 'object') {
    const nested = rawValue.name ?? rawValue.label;
    if (typeof nested === 'string' || typeof nested === 'number') {
      const clean = String(nested).trim();
      if (clean) return clean;
    }
  }
  return fallback;
}

function computeAgreedPriceFromMessages(messages) {
  const offerMessages = (messages || []).filter((m) => m.type === 'offer');
  if (offerMessages.length === 0) return null;

  const latestOfferMsg = offerMessages[offerMessages.length - 1];
  const latestStatus = normalizeStatus(latestOfferMsg.status);

  if (latestStatus === 'accepted') {
    return Number(latestOfferMsg.amount || 0);
  }
  return null;
}

function normalizeThread(t, idx = 0) {
  const safeThread = t && typeof t === 'object' ? t : {};
  const partnerName = normalizeLabelText(
    safeThread.partnerName ??
      safeThread.peerName ??
      safeThread.requester ??
      safeThread.name,
    'Citra Lestari'
  );
  const roleBadge = normalizeLabelText(
    safeThread.roleBadge ?? safeThread.roleLabel,
    'Penjual'
  );
  const contextBadge = normalizeBadgeText(
    safeThread.contextBadge ?? safeThread.context,
    'NEED'
  );
  const itemTitle = normalizeLabelText(
    safeThread.itemTitle ?? safeThread.title,
    'Permintaan'
  );
  const budget = Number(safeThread.budget ?? safeThread.basePrice ?? 0);

  const rawMessages = Array.isArray(safeThread.messages)
    ? safeThread.messages
    : [];
  const messages = rawMessages.map((m, mIdx) => {
    const safeMsg = m && typeof m === 'object' ? m : {};
    const msgText = safeMsg.text ?? safeMsg.message ?? '';
    if (safeMsg.type === 'offer') {
      return {
        ...safeMsg,
        id: safeMsg.id || `offer-${idx}-${mIdx}`,
        sender: safeMsg.sender || 'me',
        type: 'offer',
        amount: Number(safeMsg.amount || 0),
        time: safeMsg.time || getNowTimeString(),
        status: normalizeStatus(safeMsg.status),
      };
    }
    if (safeMsg.type === 'system' || safeMsg.sender === 'system') {
      return {
        ...safeMsg,
        id: safeMsg.id || `sys-${idx}-${mIdx}`,
        sender: 'system',
        type: 'system',
        text: String(msgText),
      };
    }
    return {
      ...safeMsg,
      id: safeMsg.id || `msg-${idx}-${mIdx}`,
      sender: safeMsg.sender || 'me',
      type: 'text',
      text: String(msgText),
      time: safeMsg.time || getNowTimeString(),
    };
  });

  const lastOffer = [...messages]
    .reverse()
    .find((m) => m.type === 'offer' && Number(m.amount) > 0);
  const latestOffer = Number(
    safeThread.latestOffer ?? lastOffer?.amount ?? budget ?? 0
  );
  const agreedPrice =
    safeThread.agreedPrice !== undefined && safeThread.agreedPrice !== null
      ? Number(safeThread.agreedPrice)
      : computeAgreedPriceFromMessages(messages);

  return {
    ...safeThread,
    id: safeThread.id || `thread-${idx}`,
    partnerName,
    partnerMajor: normalizeLabelText(
      safeThread.partnerMajor,
      'Mahasiswa Unand'
    ),
    roleBadge,
    userRoleLabel: normalizeLabelText(safeThread.userRoleLabel, roleBadge),
    contextBadge,
    itemTitle,
    budget: Number.isFinite(budget) ? budget : 0,
    latestOffer: Number.isFinite(latestOffer) ? latestOffer : 0,
    agreedPrice:
      agreedPrice !== null && Number.isFinite(agreedPrice) ? agreedPrice : null,
    messages,
  };
}

export function ChatPage({
  threads: externalThreads,
  activeThreadId: externalActiveThreadId,
  onSelectThread,
  onUpdateThreads,
  onSendMessage,
  onSendOffer,
  onRespondOffer,
  onOpenCod,
  onOpenCodModal,
  incomingChatPayload,
  onClearIncomingPayload,
  onNavigate,
}) {
  const isControlledByParent = Array.isArray(externalThreads);

  const [internalThreads, setInternalThreads] = useState(DEFAULT_THREADS);
  const [internalSelectedId, setInternalSelectedId] = useState(
    () => DEFAULT_THREADS[0]?.id || 'thread-citra-printer'
  );
  const [messageInput, setMessageInput] = useState('');
  const [showTawarModal, setShowTawarModal] = useState(false);
  const [tawarInput, setTawarInput] = useState('');

  const threads = useMemo(() => {
    const source = isControlledByParent ? externalThreads : internalThreads;
    return (source || []).map((t, i) => normalizeThread(t, i));
  }, [isControlledByParent, externalThreads, internalThreads]);

  const selectedThreadId = externalActiveThreadId || internalSelectedId;

  const setSelectedThreadId = (id) => {
    setInternalSelectedId(id);
    onSelectThread?.(id);
  };

  const commitThreads = (updater) => {
    const nextRaw = typeof updater === 'function' ? updater(threads) : updater;
    const nextNormalized = Array.isArray(nextRaw)
      ? nextRaw.map((t, i) => normalizeThread(t, i))
      : threads;

    if (!isControlledByParent) {
      setInternalThreads(nextNormalized);
    }
    onUpdateThreads?.(nextNormalized);
  };

  useEffect(() => {
    if (!incomingChatPayload || isControlledByParent) return;

    const partnerName =
      incomingChatPayload.recipientName ||
      incomingChatPayload.partnerName ||
      incomingChatPayload.requester ||
      'Citra Lestari';
    const itemTitle =
      incomingChatPayload.title ||
      incomingChatPayload.itemTitle ||
      'Permintaan Need It';
    const budget = Number(
      incomingChatPayload.budget ?? incomingChatPayload.basePrice ?? 0
    );
    const offerPrice = Number(incomingChatPayload.offerPrice || 0);
    const isOffer =
      (incomingChatPayload.type === 'need-offer' || offerPrice > 0) &&
      offerPrice > 0;
    const nowTime = getNowTimeString();

    const existingIdx = threads.findIndex(
      (t) =>
        t.partnerName.toLowerCase() === partnerName.toLowerCase() &&
        t.itemTitle.toLowerCase() === itemTitle.toLowerCase()
    );

    if (existingIdx !== -1) {
      const target = threads[existingIdx];
      const nextMessages = [...target.messages];

      if (isOffer) {
        nextMessages.push({
          id: `offer-${Date.now()}`,
          sender: 'me',
          type: 'offer',
          amount: offerPrice,
          time: nowTime,
          status: 'pending',
        });
      }

      const updated = normalizeThread({
        ...target,
        latestOffer: isOffer ? offerPrice : target.latestOffer,
        messages: nextMessages,
      });

      const copy = [...threads];
      copy.splice(existingIdx, 1);
      commitThreads([updated, ...copy]);
      setSelectedThreadId(updated.id);
    } else {
      const newThreadId = `thread-${Date.now()}`;
      const initialMessages = isOffer
        ? [
            {
              id: `offer-${Date.now()}`,
              sender: 'me',
              type: 'offer',
              amount: offerPrice,
              time: nowTime,
              status: 'pending',
            },
          ]
        : [
            {
              id: `msg-${Date.now()}`,
              sender: 'me',
              type: 'text',
              text: `Halo ${partnerName}, saya ingin menanyakan detail untuk "${itemTitle}".`,
              time: nowTime,
            },
          ];

      const newThread = normalizeThread({
        id: newThreadId,
        partnerName,
        partnerMajor: incomingChatPayload.recipientMajor || 'Mahasiswa Unand',
        roleBadge: incomingChatPayload.roleBadge || 'Penjual',
        userRoleLabel: incomingChatPayload.roleBadge || 'Penjual',
        contextBadge: incomingChatPayload.contextBadge || 'NEED',
        itemTitle,
        budget,
        latestOffer: isOffer ? offerPrice : budget,
        messages: initialMessages,
      });

      commitThreads([newThread, ...threads]);
      setSelectedThreadId(newThreadId);
    }

    onClearIncomingPayload?.();
  }, [incomingChatPayload, isControlledByParent]);

  const activeThread = useMemo(() => {
    return (
      threads.find((t) => t.id === selectedThreadId) || threads[0] || null
    );
  }, [threads, selectedThreadId]);

  const handleSendText = (e) => {
    e.preventDefault();
    const text = messageInput.trim();
    if (!activeThread || !text) return;
    const nowTime = getNowTimeString();
    const targetId = activeThread.id;

    if (onSendMessage) {
      onSendMessage(targetId, text);
    } else {
      commitThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `txt-${Date.now()}-${Math.random()}`,
                    sender: 'me',
                    type: 'text',
                    text,
                    time: nowTime,
                  },
                ],
              }
            : t
        )
      );
    }
    setMessageInput('');
  };

  const handleSendNewOffer = (e) => {
    e.preventDefault();
    if (!activeThread) return;
    const amount = Number(String(tawarInput).replace(/\D/g, ''));
    if (!amount) return;
    const nowTime = getNowTimeString();
    const targetId = activeThread.id;

    if (onSendOffer) {
      onSendOffer(targetId, amount);
    } else {
      commitThreads((prev) =>
        prev.map((t) =>
          t.id === targetId
            ? {
                ...t,
                latestOffer: amount,
                agreedPrice: null,
                messages: [
                  ...t.messages,
                  {
                    id: `offer-${Date.now()}`,
                    sender: 'me',
                    type: 'offer',
                    amount,
                    time: nowTime,
                    status: 'pending',
                  },
                ],
              }
            : t
        )
      );
    }
    setTawarInput('');
    setShowTawarModal(false);
  };

  const handleOfferDecision = (messageId, decision) => {
    if (!activeThread) return;
    const targetId = activeThread.id;

    if (onRespondOffer) {
      onRespondOffer(
        targetId,
        messageId,
        decision === 'accepted' ? 'Diterima' : 'Ditolak'
      );
      return;
    }

    commitThreads((prev) =>
      prev.map((t) => {
        if (t.id !== targetId) return t;

        let decidedAmount = 0;
        const updatedMessages = t.messages.map((m) => {
          if (m.id !== messageId) return m;
          decidedAmount = Number(m.amount || 0);
          return { ...m, status: decision };
        });

        if (decision === 'accepted' && decidedAmount > 0) {
          updatedMessages.push({
            id: `sys-${Date.now()}`,
            sender: 'system',
            type: 'system',
            text: `Harga disepakati ${formatRupiah(
              decidedAmount
            )}. Silakan atur lokasi dan jadwal COD.`,
          });
        } else if (decision === 'rejected') {
          updatedMessages.push({
            id: `sys-${Date.now()}`,
            sender: 'system',
            type: 'system',
            text: 'Penawaran ditolak. Silakan ajukan nominal tawar baru.',
          });
        }

        const nextAgreedPrice = computeAgreedPriceFromMessages(updatedMessages);

        return {
          ...t,
          agreedPrice: nextAgreedPrice,
          messages: updatedMessages,
        };
      })
    );
  };

  const handleTriggerCodModal = () => {
    if (!activeThread || !activeThread.agreedPrice) return;
    if (onOpenCod) {
      onOpenCod(activeThread);
    } else {
      onOpenCodModal?.(activeThread);
    }
  };

  const isAgreed = Boolean(activeThread?.agreedPrice);

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col justify-between bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid min-h-[560px] grid-cols-1 gap-3.5 lg:grid-cols-12">
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#d6e4da] bg-white shadow-2xs md:grid-cols-12 lg:col-span-9">
            <aside className="border-b border-[#e5efe8] md:col-span-4 md:border-b-0 md:border-r">
              <div className="border-b border-[#e5efe8] px-4 py-3.5">
                <h1 className="text-base font-bold text-[#111827]">Chat</h1>
              </div>

              <div className="divide-y divide-[#eef3ef]">
                {threads.map((thread) => {
                  const isSelected = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => setSelectedThreadId(thread.id)}
                      className={`w-full px-4 py-3 text-left transition ${
                        isSelected ? 'bg-[#eef8f1]' : 'hover:bg-[#f7fbf8]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[#111827]">
                          {thread.partnerName}
                        </span>
                        <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold text-[#15803d]">
                          {thread.roleBadge}
                        </span>
                        <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#15803d]">
                          {thread.contextBadge}
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-1 text-[11px] font-medium text-[#374151]">
                        {thread.itemTitle}
                      </p>

                      {thread.latestOffer > 0 && (
                        <p className="mt-0.5 text-[11px] font-normal text-[#6b7280]">
                          Penawaran {formatRupiah(thread.latestOffer)}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="flex flex-col justify-between md:col-span-8">
              {activeThread ? (
                <>
                  <div className="border-b border-[#e5efe8] px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onNavigate?.('need-it')}
                        className="text-sm font-bold text-[#111827] hover:text-[#15803d]"
                        title="Kembali"
                      >
                        ←
                      </button>
                      <span className="text-sm font-bold text-[#111827]">
                        {activeThread.partnerName}
                      </span>
                      <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold text-[#15803d]">
                        {activeThread.roleBadge}
                      </span>
                      <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#15803d]">
                        {activeThread.contextBadge}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-normal text-[#4b5563]">
                      {activeThread.itemTitle}
                    </p>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {activeThread.messages.map((msg) => {
                      if (msg.type === 'system') {
                        return (
                          <div key={msg.id} className="flex justify-center">
                            <span className="rounded-full bg-[#eef8f1] px-3.5 py-1 text-[11px] font-medium text-[#374151]">
                              {msg.text}
                            </span>
                          </div>
                        );
                      }

                      if (msg.type === 'offer') {
                        return (
                          <div key={msg.id} className="flex justify-end">
                            <div className="w-60 rounded-xl border border-[#d6e4da] bg-white p-3">
                              <p className="text-[10px] font-medium text-[#4b5563]">
                                Penawaran dari kamu · {msg.time}
                              </p>
                              <p className="mt-0.5 text-sm font-bold text-[#15803d]">
                                {formatRupiah(msg.amount)}
                              </p>

                              <div className="mt-1.5 flex items-center justify-between gap-2">
                                {msg.status === 'accepted' && (
                                  <span className="rounded bg-[#eaf5ee] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                                    Diterima
                                  </span>
                                )}
                                {msg.status === 'rejected' && (
                                  <span className="rounded bg-[#fee2e2] px-2 py-0.5 text-[10px] font-bold text-[#dc2626]">
                                    Ditolak
                                  </span>
                                )}
                                {msg.status === 'pending' && (
                                  <>
                                    <span className="rounded bg-[#fef3c7] px-2 py-0.5 text-[10px] font-semibold text-[#b45309]">
                                      Menunggu
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOfferDecision(
                                            msg.id,
                                            'accepted'
                                          )
                                        }
                                        className="rounded bg-[#15803d] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#116330]"
                                      >
                                        Terima
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleOfferDecision(
                                            msg.id,
                                            'rejected'
                                          )
                                        }
                                        className="rounded border border-[#d1d5db] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#374151] hover:bg-[#f9fafb]"
                                      >
                                        Tolak
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      const isMe = msg.sender === 'me';

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            isMe ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`max-w-xs rounded-xl px-3.5 py-2 text-xs shadow-2xs ${
                              isMe
                                ? 'bg-[#15803d] text-white'
                                : 'border border-[#d6e4da] bg-[#eaf5ee] text-[#111827]'
                            }`}
                          >
                            <p className="leading-relaxed">
                              {msg.text || msg.message}
                            </p>
                            <p
                              className={`mt-1 text-right text-[10px] ${
                                isMe ? 'text-[#dcfce7]' : 'text-[#6b7280]'
                              }`}
                            >
                              {msg.time}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleSendText}
                    className="flex flex-wrap items-center gap-2 border-t border-[#e5efe8] p-3"
                  >
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Ketik pesan..."
                      className="h-9 min-w-[140px] flex-1 rounded-xl border border-[#d1d5db] bg-white px-3 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb]"
                    >
                      Kirim
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTawarInput('');
                        setShowTawarModal(true);
                      }}
                      className="h-9 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb]"
                    >
                      Tawar
                    </button>
                    <button
                      type="button"
                      disabled={!isAgreed}
                      onClick={handleTriggerCodModal}
                      title={
                        isAgreed
                          ? 'Atur lokasi dan jadwal COD'
                          : 'Penawaran terakhir belum disepakati'
                      }
                      className={`h-9 rounded-xl px-3.5 text-xs font-semibold transition ${
                        isAgreed
                          ? 'bg-[#15803d] text-white hover:bg-[#116330]'
                          : 'cursor-not-allowed bg-[#d1d5db] text-[#6b7280]'
                      }`}
                    >
                      Atur COD
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex h-full items-center justify-center p-6 text-xs text-[#6b7280]">
                  Pilih percakapan di sebelah kiri.
                </div>
              )}
            </section>
          </div>

          {activeThread && (
            <aside className="self-start rounded-2xl border border-[#d6e4da] bg-white p-4 shadow-2xs lg:col-span-3">
              <h2 className="text-sm font-bold text-[#111827]">
                {activeThread.itemTitle}
              </h2>
              {activeThread.budget > 0 && (
                <p className="mt-1 text-xs font-normal leading-relaxed text-[#4b5563]">
                  Anggaran acuan {formatRupiah(activeThread.budget)} (bukan
                  batas)
                </p>
              )}

              <div className="mt-3 space-y-1 text-xs text-[#374151]">
                <p>
                  Peran kamu:{' '}
                  <strong className="font-bold text-[#111827]">
                    {activeThread.userRoleLabel}
                  </strong>
                </p>
                <p>
                  Konteks:{' '}
                  <strong className="font-bold text-[#111827]">
                    {activeThread.contextBadge}
                  </strong>
                </p>
              </div>

              <div className="mt-3 pt-1">
                <p className="text-xs font-normal text-[#4b5563]">
                  Harga sepakat:
                </p>
                <p className="mt-0.5 text-base font-bold text-[#15803d]">
                  {activeThread.agreedPrice
                    ? formatRupiah(activeThread.agreedPrice)
                    : 'Belum disepakati'}
                </p>
              </div>
            </aside>
          )}
        </div>
      </div>

      {showTawarModal && activeThread && (
        <div
          onClick={() => setShowTawarModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-[#111827]">
              Beri Penawaran
            </h3>
            <p className="mt-1 text-xs text-[#4b5563]">
              {activeThread.itemTitle} · Anggaran acuan{' '}
              {formatRupiah(activeThread.budget)}.
            </p>
            <form onSubmit={handleSendNewOffer} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827]">
                  Harga penawaran (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={tawarInput}
                  onChange={(e) => setTawarInput(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border-2 border-[#15803d] px-3.5 text-sm font-medium text-[#111827] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowTawarModal(false)}
                  className="rounded-xl border border-[#d1d5db] bg-white px-4 py-2 text-xs font-semibold text-[#111827]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330]"
                >
                  Kirim Penawaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}