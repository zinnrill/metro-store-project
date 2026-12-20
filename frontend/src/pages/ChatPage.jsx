import { useEffect, useMemo, useRef, useState } from 'react';
import { formatRupiah, parsePrice } from '../lib/format';

const STATUS_STYLES = {
  pending: { label: 'Menunggu persetujuan', className: 'bg-[#fef3c7] text-[#b45309]' },
  accepted: { label: 'Diterima', className: 'bg-[#eaf5ee] text-[#15803d]' },
  rejected: { label: 'Ditolak', className: 'bg-[#fee2e2] text-[#dc2626]' },
  countered: { label: 'Penawaran tandingan', className: 'bg-[#e0e7ff] text-[#3730a3]' },
};

function StatusTag({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${style.className}`}>
      {style.label}
    </span>
  );
}

export function ChatPage({
  threads = [],
  activeThreadId,
  onSelectThread,
  onSendText,
  onSendOffer,
  onAcceptPrice,
  onRejectOffer,
  onApproveCod,
  onRejectCod,
  onOpenCod,
}) {
  const [messageInput, setMessageInput] = useState('');
  const [showTawarModal, setShowTawarModal] = useState(false);
  const [tawarInput, setTawarInput] = useState('');
  const [tawarError, setTawarError] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0] || null,
    [threads, activeThreadId]
  );

  const messageCount = activeThread?.messages.length || 0;
  const activeId = activeThread?.id;

  // Gulir ke pesan terbaru saat percakapan dibuka atau ada pesan baru.
  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [activeId, messageCount]);

  const run = async (action) => {
    setBusy(true);
    try {
      return await action();
    } finally {
      setBusy(false);
    }
  };

  const handleSendText = async (e) => {
    e.preventDefault();
    const text = messageInput.trim();
    if (!activeThread || !text || activeThread.closed) return;
    setMessageInput('');
    const result = await run(() => onSendText?.(activeThread, text));
    // Bila gagal, teks dikembalikan agar tidak perlu diketik ulang.
    if (result && result.ok === false) setMessageInput(text);
  };

  const handleSendNewOffer = async (e) => {
    e.preventDefault();
    if (!activeThread) return;
    const amount = parsePrice(tawarInput);
    if (amount < 1) {
      setTawarError('Masukkan nominal penawaran yang valid.');
      return;
    }
    const result = await run(() => onSendOffer?.(activeThread, amount));
    if (result && result.ok === false) return;
    setTawarInput('');
    setShowTawarModal(false);
  };

  const isMarket = activeThread?.context === 'MARKET';
  const isAgreed = activeThread?.agreedPrice != null;
  const isClosed = Boolean(activeThread?.closed);

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col justify-between bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid min-h-[560px] grid-cols-1 gap-3.5 lg:grid-cols-12">
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#d6e4da] bg-white shadow-2xs md:grid-cols-12 lg:col-span-9">
            <aside className="border-b border-[#e5efe8] md:col-span-4 md:border-b-0 md:border-r">
              <div className="border-b border-[#e5efe8] px-4 py-3.5">
                <h1 className="text-base font-bold text-[#111827]">Chat</h1>
              </div>

              {threads.length === 0 && (
                <p className="px-4 py-5 text-xs text-[#6b7280]">Belum ada chat.</p>
              )}

              <div className="max-h-[560px] divide-y divide-[#eef3ef] overflow-y-auto">
                {threads.map((thread) => {
                  const isSelected = activeThread?.id === thread.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => onSelectThread?.(thread.id)}
                      className={`w-full px-4 py-3 text-left transition ${
                        isSelected ? 'bg-[#eef8f1]' : 'hover:bg-[#f7fbf8]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-[#111827]">
                          {thread.peerName}
                        </span>
                        <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#15803d]">
                          Kamu {thread.roleLabel}
                        </span>
                        <span className="rounded bg-[#f3f4f6] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#4b5563]">
                          {thread.context}
                        </span>
                        {thread.unread > 0 && (
                          <span className="rounded bg-[#15803d] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            {thread.unread} baru
                          </span>
                        )}
                      </div>

                      <p className="mt-1 line-clamp-1 text-[11px] font-medium text-[#374151]">
                        {thread.itemTitle}
                      </p>

                      {thread.agreedPrice != null ? (
                        <p className="mt-0.5 text-[11px] font-semibold text-[#15803d]">
                          Harga sepakat {formatRupiah(thread.agreedPrice)}
                        </p>
                      ) : (
                        thread.lastText && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] font-normal text-[#6b7280]">
                            {thread.lastText}
                          </p>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>

            <section className="flex min-h-[420px] flex-col justify-between md:col-span-8">
              {activeThread ? (
                <>
                  <div className="border-b border-[#e5efe8] px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-bold text-[#111827]">
                        {activeThread.peerName}
                      </span>
                      <span className="rounded bg-[#f3f4f6] px-1.5 py-0.5 text-[9px] font-bold text-[#4b5563]">
                        {activeThread.roleLabel === 'Pembeli' ? 'Penjual' : 'Pembeli'}
                      </span>
                      <span className="rounded bg-[#eaf5ee] px-1.5 py-0.5 text-[9px] font-bold text-[#15803d]">
                        {isClosed ? 'Selesai' : 'Aktif'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-normal text-[#4b5563]">
                      {activeThread.itemTitle}
                      {activeThread.basePrice > 0 && !isAgreed && !isClosed
                        ? ` · ${formatRupiah(activeThread.basePrice)}`
                        : ''}
                    </p>
                  </div>

                  <div
                    ref={scrollRef}
                    className="max-h-[420px] min-h-[260px] flex-1 space-y-3 overflow-y-auto p-4"
                  >
                    {activeThread.messages.map((msg) => {
                      if (msg.type === 'system') {
                        return (
                          <div key={msg.id} className="flex justify-center">
                            <span className="rounded-full bg-[#eef8f1] px-3.5 py-1 text-center text-[11px] font-medium text-[#374151]">
                              {msg.text}
                            </span>
                          </div>
                        );
                      }

                      const isMe = msg.sender === 'me';
                      const from = isMe ? 'kamu' : activeThread.peerName;

                      if (msg.type === 'offer') {
                        const incoming = !isMe && msg.status === 'pending' && !isClosed;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className="w-64 rounded-xl border border-[#d6e4da] bg-white p-3">
                              <p className="text-[10px] font-medium text-[#4b5563]">
                                Penawaran dari {from} · {msg.time}
                              </p>
                              <p className="mt-0.5 text-sm font-bold text-[#15803d]">
                                {formatRupiah(msg.amount)}
                              </p>
                              {msg.note && (
                                <p className="mt-0.5 text-[11px] text-[#4b5563]">{msg.note}</p>
                              )}
                              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                                <StatusTag status={msg.status} />
                                {incoming && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => run(() => onAcceptPrice?.(activeThread))}
                                      className="rounded bg-[#15803d] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#116330] disabled:opacity-60"
                                    >
                                      Terima
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => run(() => onRejectOffer?.(activeThread))}
                                      className="rounded border border-[#d1d5db] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#374151] hover:bg-[#f9fafb] disabled:opacity-60"
                                    >
                                      Tolak
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      if (msg.type === 'cod') {
                        const incoming = !isMe && msg.status === 'pending' && !isClosed;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className="w-72 rounded-xl border border-[#d6e4da] bg-white p-3">
                              <p className="text-[10px] font-medium text-[#4b5563]">
                                Usulan COD dari {from} · {msg.time}
                              </p>
                              <p className="mt-1 text-sm font-bold text-[#111827]">
                                📍 {msg.place}
                              </p>
                              <p className="mt-0.5 text-xs text-[#374151]">
                                {msg.dateLabel}, {msg.timeLabel} WIB
                              </p>
                              {msg.note && (
                                <p className="mt-0.5 text-[11px] text-[#4b5563]">{msg.note}</p>
                              )}
                              <div className="mt-2">
                                <StatusTag status={msg.status} />
                              </div>
                              {incoming && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => run(() => onApproveCod?.(activeThread, msg))}
                                    className="rounded bg-[#15803d] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#116330] disabled:opacity-60"
                                  >
                                    Setuju
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onOpenCod?.(activeThread)}
                                    className="rounded border border-[#d1d5db] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#374151] hover:bg-[#f9fafb]"
                                  >
                                    Ajukan alternatif
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => run(() => onRejectCod?.(activeThread, msg))}
                                    className="rounded border border-[#fecaca] bg-white px-2.5 py-1 text-[10px] font-semibold text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-60"
                                  >
                                    Tolak
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-xs rounded-xl px-3.5 py-2 text-xs shadow-2xs ${
                              isMe
                                ? 'bg-[#15803d] text-white'
                                : 'border border-[#d6e4da] bg-[#eaf5ee] text-[#111827]'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words leading-relaxed">
                              {msg.text}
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

                  <div className="space-y-2 border-t border-[#e5efe8] p-3">
                    {isClosed ? (
                      <p className="rounded-xl bg-[#f3f4f6] px-3 py-2 text-center text-[11px] font-medium text-[#4b5563]">
                        Transaksi selesai. Percakapan ini sudah ditutup.
                      </p>
                    ) : (
                      <>
                        {!isAgreed && (
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => run(() => onRejectOffer?.(activeThread))}
                              className="h-9 rounded-xl border border-[#fecaca] bg-white px-2 text-xs font-semibold text-[#dc2626] hover:bg-[#fef2f2] disabled:opacity-60"
                            >
                              Tolak Tawaran
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setTawarInput('');
                                setTawarError('');
                                setShowTawarModal(true);
                              }}
                              className="h-9 rounded-xl border border-[#d1d5db] bg-white px-2 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb]"
                            >
                              Tawar Lagi
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => run(() => onAcceptPrice?.(activeThread))}
                              className="h-9 rounded-xl bg-[#15803d] px-2 text-xs font-semibold text-white hover:bg-[#116330] disabled:opacity-60"
                            >
                              Harga Pas
                            </button>
                          </div>
                        )}

                        <form onSubmit={handleSendText} className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            maxLength={2000}
                            placeholder="Ketik pesan..."
                            className="h-9 min-w-[140px] flex-1 rounded-xl border border-[#d1d5db] bg-white px-3 text-xs text-[#111827] placeholder-[#9ca3af] focus:border-[#15803d] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={busy}
                            className="h-9 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb] disabled:opacity-60"
                          >
                            Kirim
                          </button>
                          {isAgreed && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setTawarInput('');
                                  setTawarError('');
                                  setShowTawarModal(true);
                                }}
                                className="h-9 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-xs font-semibold text-[#111827] hover:bg-[#f9fafb]"
                              >
                                Tawar
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenCod?.(activeThread)}
                                title="Atur lokasi dan jadwal COD"
                                className="h-9 rounded-xl bg-[#15803d] px-3.5 text-xs font-semibold text-white transition hover:bg-[#116330]"
                              >
                                Atur COD
                              </button>
                            </>
                          )}
                        </form>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex h-full min-h-[260px] items-center justify-center p-6 text-xs text-[#6b7280]">
                  {threads.length === 0
                    ? 'Belum ada percakapan. Mulai dari tombol Chat di iklan atau permintaan.'
                    : 'Pilih percakapan di sebelah kiri.'}
                </div>
              )}
            </section>
          </div>

          {activeThread && (
            <aside className="self-start rounded-2xl border border-[#d6e4da] bg-white p-4 shadow-2xs lg:col-span-3">
              <h2 className="text-sm font-bold text-[#111827]">{activeThread.itemTitle}</h2>
              {activeThread.basePrice > 0 && (
                <p className="mt-1 text-xs font-normal leading-relaxed text-[#4b5563]">
                  {isMarket
                    ? `Harga iklan ${formatRupiah(activeThread.basePrice)}`
                    : `Anggaran acuan ${formatRupiah(activeThread.basePrice)} (bukan batas)`}
                </p>
              )}

              <div className="mt-3 space-y-1 text-xs text-[#374151]">
                <p>
                  Peran kamu:{' '}
                  <strong className="font-bold text-[#111827]">{activeThread.roleLabel}</strong>
                </p>
                <p>
                  Konteks:{' '}
                  <strong className="font-bold text-[#111827]">{activeThread.context}</strong>
                </p>
                <p>
                  Status:{' '}
                  <strong className="font-bold text-[#111827]">
                    {isClosed ? 'Selesai' : 'Aktif'}
                  </strong>
                </p>
              </div>

              <div className="mt-3 pt-1">
                <p className="text-xs font-normal text-[#4b5563]">Harga sepakat:</p>
                <p className="mt-0.5 text-base font-bold text-[#15803d]">
                  {isAgreed ? formatRupiah(activeThread.agreedPrice) : 'Belum disepakati'}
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
            <h3 className="text-lg font-bold text-[#111827]">Ajukan penawaran</h3>
            <p className="mt-1 text-xs text-[#4b5563]">
              {activeThread.itemTitle}
              {activeThread.basePrice > 0
                ? ` · ${isMarket ? 'Harga iklan' : 'Anggaran acuan'} ${formatRupiah(activeThread.basePrice)}`
                : ''}
              .
            </p>
            <form onSubmit={handleSendNewOffer} className="mt-4 space-y-4">
              <div>
                <label htmlFor="chat-offer-input" className="block text-xs font-semibold text-[#111827]">
                  Harga penawaran (Rp)
                </label>
                <input
                  id="chat-offer-input"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={tawarInput}
                  onChange={(e) => {
                    setTawarInput(e.target.value.replace(/\D/g, ''));
                    setTawarError('');
                  }}
                  placeholder="Contoh: 350000"
                  className="mt-1.5 h-10 w-full rounded-xl border-2 border-[#15803d] px-3.5 text-sm font-medium text-[#111827] focus:outline-none"
                />
                {parsePrice(tawarInput) > 0 && (
                  <p className="mt-1 text-[11px] font-semibold text-[#15803d]">
                    {formatRupiah(parsePrice(tawarInput))}
                  </p>
                )}
                {tawarError && (
                  <p className="mt-1 text-[11px] font-semibold text-[#dc2626]">{tawarError}</p>
                )}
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
                  disabled={busy}
                  className="rounded-xl bg-[#15803d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#116330] disabled:opacity-60"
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
