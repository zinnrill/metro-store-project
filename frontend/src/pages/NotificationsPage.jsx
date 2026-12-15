export function NotificationsPage({
  notifications = [],
  onMarkAllRead,
  onMarkOneRead,
}) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
          Notifikasi
        </h1>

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
            <div className="rounded-xl border border-[#78b88c] bg-white px-4 py-3 text-xs font-medium text-[#1f2937]">
              Belum ada notifikasi.
            </div>
          ) : (
            notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => onMarkOneRead?.(notif.id)}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-xs font-medium transition sm:text-[13px] ${
                  notif.read
                    ? 'border border-[#78b88c] bg-white text-[#1f2937] hover:bg-[#f9fcfa]'
                    : 'border-2 border-[#2e8b57] bg-[#dff3e6] font-semibold text-[#111827] hover:bg-[#d2eedc]'
                }`}
              >
                <span>{notif.message}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}