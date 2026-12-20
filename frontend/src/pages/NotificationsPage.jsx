// Notifikasi dibuat di peramban dari aktivitas chat dan COD (sama seperti aplikasi mobile).

function ago(timestamp) {
  const minutes = Math.floor((Date.now() - Number(timestamp || 0)) / 60000);
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Kemarin';
  return `${days} hari lalu`;
}

function iconFor(title) {
  if (title.includes('COD')) return '📅';
  if (title.includes('Chat')) return '💬';
  if (title.includes('Harga')) return '🤝';
  if (title.includes('Penawaran')) return '🏷️';
  return '✔️';
}

export function NotificationsPage({ notifications = [], onMarkAllRead, onMarkOneRead }) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">Notifikasi</h1>

        <div className="mt-3.5">
          <button
            type="button"
            onClick={onMarkAllRead}
            className="rounded-lg border border-[#78b88c] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition hover:bg-[#eaf6ee]"
          >
            Tandai semua dibaca
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="rounded-xl border border-[#78b88c] bg-white px-4 py-3 text-center text-xs font-medium text-[#1f2937]">
              Belum ada notifikasi. Aktivitas chat dan COD akan muncul di sini.
            </div>
          ) : (
            notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => onMarkOneRead?.(notif.id)}
                className={`flex w-full items-start gap-3 rounded-xl px-4 py-3 text-left transition ${
                  notif.read
                    ? 'border border-[#78b88c] bg-white text-[#1f2937] hover:bg-[#f9fcfa]'
                    : 'border-2 border-[#2e8b57] bg-[#dff3e6] text-[#111827] hover:bg-[#d2eedc]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${
                    notif.read ? 'bg-[#f3f4f6]' : 'bg-white'
                  }`}
                >
                  {iconFor(notif.title)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold">{notif.title}</span>
                  <span className="mt-0.5 block text-[11px] font-normal text-[#4b5563]">
                    {notif.message}
                  </span>
                  <span
                    className={`mt-0.5 block text-[11px] ${
                      notif.read ? 'text-[#6b7280]' : 'font-bold text-[#15803d]'
                    }`}
                  >
                    {ago(notif.createdAt)}
                  </span>
                </span>
                {!notif.read && (
                  <span
                    aria-label="Belum dibaca"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#15803d]"
                  />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
