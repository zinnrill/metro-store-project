import { useState } from 'react';

export function Navbar({
  activePage,
  onNavigate,
  unreadCount = 6,
  currentProfile,
  onLogout,
}) {
  const [logoError, setLogoError] = useState(false);

  const navItems = [
    { id: 'home', label: 'Beranda' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'need-it', label: 'Need It' },
  ];

  const initials = (currentProfile?.name || 'AP')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#c8ddd0] bg-white font-sans">
      <div className="mx-auto max-w-6xl px-2.5 sm:px-6">
        {/* Baris Utama */}
        <div className="flex h-14 min-w-0 items-stretch justify-between gap-1.5 sm:gap-4">
          <div className="flex min-w-0 items-stretch gap-3 lg:gap-6">
            <button
              type="button"
              onClick={() => onNavigate?.('home')}
              className="flex shrink-0 items-center gap-1.5 text-left sm:gap-2"
            >
              {!logoError ? (
                <img
                  src="/images/metro-logo.png"
                  alt="Logo Metro Store"
                  onError={() => setLogoError(true)}
                  className="h-7 w-7 shrink-0 object-contain sm:h-9 sm:w-10"
                />
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ee] text-xs font-extrabold text-[#156b34] sm:h-8 sm:w-8 sm:text-sm">
                  M
                </span>
              )}

              <span className="whitespace-nowrap text-xs font-semibold tracking-tight text-[#111827] sm:text-base lg:text-lg">
                Metro Store
              </span>
            </button>

            {/* Navigasi Desktop & Tablet (>= 768px) */}
            <nav className="hidden items-stretch gap-3.5 text-xs font-medium md:flex lg:gap-5 lg:text-sm">
              {navItems.map((item) => {
                const isActive =
                  activePage === item.id ||
                  (item.id === 'need-it' && activePage === 'needit');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate?.(item.id)}
                    className={`-mb-[2px] flex shrink-0 items-center whitespace-nowrap border-b-2 px-0.5 transition-colors ${
                      isActive
                        ? 'border-[#156b34] font-semibold text-[#156b34]'
                        : 'border-transparent text-[#111827] hover:text-[#156b34]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Aksi Kanan */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Tombol + hijau di HP (< 640px), teks penuh di layar >= 640px */}
            <button
              type="button"
              onClick={() => onNavigate?.('post-market')}
              title="Pasang Iklan"
              aria-label="Pasang Iklan"
              className="flex h-7 w-7 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#156b34] text-sm font-bold text-white transition hover:bg-[#115529] sm:h-auto sm:w-auto sm:px-3.5 sm:py-1.5 sm:text-xs lg:text-sm"
            >
              <span className="sm:hidden">+</span>
              <span className="hidden sm:inline">+ Pasang Iklan</span>
            </button>

            {/* 1. Kalender COD */}
            <button
              type="button"
              onClick={() => onNavigate?.('calendar')}
              title="Kalender COD"
              aria-label="Kalender COD"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 text-[11px] transition sm:h-8 sm:w-8 sm:text-xs ${
                activePage === 'calendar'
                  ? 'border-[#156b34] bg-[#156b34] text-white'
                  : 'border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
              }`}
            >
              📅
            </button>

            {/* 2. Notifikasi */}
            <button
              type="button"
              onClick={() => onNavigate?.('notifications')}
              title="Notifikasi"
              aria-label="Notifikasi"
              className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 text-[11px] transition sm:h-8 sm:w-8 sm:text-xs ${
                activePage === 'notifications'
                  ? 'border-[#156b34] bg-[#156b34] text-white'
                  : 'border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
              }`}
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#dc2626] px-1 text-[9px] font-bold text-white sm:h-4 sm:min-w-4 sm:text-[10px]">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* 3. Chat */}
            <button
              type="button"
              onClick={() => onNavigate?.('chat')}
              title="Chat"
              aria-label="Chat"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 text-[11px] transition sm:h-8 sm:w-8 sm:text-xs ${
                activePage === 'chat'
                  ? 'border-[#156b34] bg-[#156b34] text-white'
                  : 'border-[#c2d6c8] bg-white text-[#111827] hover:bg-[#f4fbf6]'
              }`}
            >
              💬
            </button>

            {/* 4. Profil */}
            <button
              type="button"
              onClick={() => onNavigate?.('profile')}
              title="Profil"
              aria-label="Profil"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#c2d6c8] bg-[#c2410c] text-[10px] font-semibold text-white transition hover:opacity-95 sm:h-8 sm:w-8 sm:text-xs"
            >
              {initials || 'AP'}
            </button>

            {/* 5. Keluar */}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                title="Keluar ke Landing"
                className="whitespace-nowrap rounded-xl border-2 border-[#c2d6c8] bg-white px-2 py-1 text-[11px] font-medium text-[#374151] transition hover:bg-[#f4fbf6] sm:px-2.5 sm:text-xs"
              >
                Keluar
              </button>
            )}
          </div>
        </div>

        {/* Baris Navigasi HP (< 768px) agar Beranda, Marketplace, Need It selalu terlihat */}
        <nav className="-mb-[2px] flex items-center justify-around border-t border-[#e3efe7] text-xs font-medium md:hidden">
          {navItems.map((item) => {
            const isActive =
              activePage === item.id ||
              (item.id === 'need-it' && activePage === 'needit');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate?.(item.id)}
                className={`flex flex-1 items-center justify-center whitespace-nowrap border-b-2 py-2 transition-colors ${
                  isActive
                    ? 'border-[#156b34] font-semibold text-[#156b34]'
                    : 'border-transparent text-[#374151] hover:text-[#156b34]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}