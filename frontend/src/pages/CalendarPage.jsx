import { useMemo, useState } from 'react';

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const DAY_HEADERS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toDateKey(year, monthIndex, day) {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function formatDateKeyId(dateKey) {
  const match = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return dateKey;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTH_NAMES_ID[monthIdx] || match[2];
  return `${day} ${monthName} ${year}`;
}

function parseCodDateKey(rawDate, fallbackYear, fallbackMonthIndex) {
  const text = String(rawDate || '').trim();
  if (!text) return null;

  // Format YYYY-MM-DD (dari <input type="date" />)
  const isoMatch = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }

  // Format MM/DD/YYYY atau DD/MM/YYYY
  const slashMatch = text.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const y = Number(slashMatch[3]);
    const month = p1 > 12 ? p2 : p1;
    const day = p1 > 12 ? p1 : p2;
    return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  // Format teks Indonesia seperti "15 Desember 2026"
  const lower = text.toLowerCase();
  const monthIdx = MONTH_NAMES_ID.findIndex((m) =>
    lower.includes(m.toLowerCase())
  );
  if (monthIdx !== -1) {
    const dayMatch = lower.match(/\b(\d{1,2})\b/);
    const yearMatch = lower.match(/\b(20\d{2})\b/);
    if (dayMatch) {
      const d = Number(dayMatch[1]);
      const y = yearMatch ? Number(yearMatch[1]) : fallbackYear;
      return toDateKey(y, monthIdx, d);
    }
  }

  return null;
}

export function CalendarPage({
  codSchedules = [],
  threads = [],
  onNavigate,
}) {
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // 11 = Desember
  const [selectedDateKey, setSelectedDateKey] = useState(null);

  const normalizedEvents = useMemo(() => {
    const list = [];
    const seenKeys = new Set();

    // Sumber utama: codSchedules yang dikirim saat COD diatur/disepakati
    if (Array.isArray(codSchedules)) {
      codSchedules.forEach((item, idx) => {
        const dateKey = parseCodDateKey(
          item?.dateKey || item?.date,
          currentYear,
          currentMonth
        );
        if (!dateKey) return;

        const title = item?.itemTitle || item?.title || 'Jadwal COD';
        const partnerName = item?.partnerName || 'Mahasiswa Unand';
        const location = item?.location || 'Kampus Universitas Andalas';
        const time = item?.time || '';
        const note = item?.note || '';

        const dedupKey = `${dateKey}|${title}|${partnerName}|${location}|${time}`;
        if (seenKeys.has(dedupKey)) return;
        seenKeys.add(dedupKey);

        list.push({
          id: item?.id || `cod-${idx}-${dateKey}`,
          dateKey,
          title,
          partnerName,
          location,
          time,
          note,
        });
      });
    }

    // Fallback bila jadwal COD hanya tercatat di pesan sistem usulan COD pada threads
    if (list.length === 0 && Array.isArray(threads)) {
      threads.forEach((t, tIdx) => {
        const msgs = Array.isArray(t.messages) ? t.messages : [];
        msgs.forEach((m, mIdx) => {
          const msgText = String(m.text || m.message || '');
          const isCodScheduleMsg =
            m.type === 'system' &&
            /usulan cod|jadwal cod|ditambahkan ke kalender/i.test(msgText);

          if (!isCodScheduleMsg) return;

          const dateKey = parseCodDateKey(msgText, currentYear, currentMonth);
          if (!dateKey) return;

          const timeMatch = msgText.match(/\b(\d{1,2}:\d{2})\b/);
          const title = t.itemTitle || 'Jadwal COD';
          const partnerName = t.peerName || t.partnerName || 'Mahasiswa Unand';
          const dedupKey = `${dateKey}|${title}|${partnerName}|${msgText}`;

          if (seenKeys.has(dedupKey)) return;
          seenKeys.add(dedupKey);

          list.push({
            id: m.id || `cod-msg-${tIdx}-${mIdx}`,
            dateKey,
            title,
            partnerName,
            location: msgText,
            time: timeMatch?.[1] || '',
            note: '',
          });
        });
      });
    }

    return list;
  }, [codSchedules, threads, currentYear, currentMonth]);

  const eventsByDate = useMemo(() => {
    const map = {};
    normalizedEvents.forEach((ev) => {
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push(ev);
    });
    return map;
  }, [normalizedEvents]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
    const totalDaysInMonth = new Date(
      currentYear,
      currentMonth + 1,
      0
    ).getDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }
    for (let day = 1; day <= totalDaysInMonth; day += 1) {
      const dateKey = toDateKey(currentYear, currentMonth, day);
      cells.push({
        type: 'day',
        day,
        dateKey,
        events: eventsByDate[dateKey] || [],
      });
    }
    return cells;
  }, [currentYear, currentMonth, eventsByDate]);

  const handlePrevMonth = () => {
    setSelectedDateKey(null);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDateKey(null);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const selectedEvents = selectedDateKey
    ? eventsByDate[selectedDateKey] || []
    : [];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">
          Kalender
        </h1>

        {/* Navigasi Bulan: <   Desember 2026   > */}
        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d1d5db] bg-white text-xs font-bold text-[#374151] hover:bg-[#f9fafb]"
          >
            ‹
          </button>

          <h2 className="text-xs font-bold text-[#111827] sm:text-sm">
            {MONTH_NAMES_ID[currentMonth]} {currentYear}
          </h2>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d1d5db] bg-white text-xs font-bold text-[#374151] hover:bg-[#f9fafb]"
          >
            ›
          </button>
        </div>

        {/* Header Hari */}
        <div className="mt-3.5 grid grid-cols-7 gap-2 text-center">
          {DAY_HEADERS_ID.map((dayLabel) => (
            <div
              key={dayLabel}
              className="py-1 text-[11px] font-bold text-[#111827]"
            >
              {dayLabel}
            </div>
          ))}
        </div>

        {/* Grid Tanggal 1..31 */}
        <div className="mt-1 grid grid-cols-7 gap-2 sm:gap-2.5">
          {calendarCells.map((cell) => {
            if (cell.type === 'empty') {
              return <div key={cell.key} className="h-14 sm:h-16" />;
            }

            const hasEvents = cell.events.length > 0;
            const isSelected = selectedDateKey === cell.dateKey;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() =>
                  setSelectedDateKey((prev) =>
                    prev === cell.dateKey ? null : cell.dateKey
                  )
                }
                className={`relative flex h-14 flex-col justify-between rounded-xl border p-2 text-left transition sm:h-16 ${
                  isSelected
                    ? 'border-[#15803d] bg-[#eaf5ee]'
                    : hasEvents
                    ? 'border-[#15803d] bg-white hover:bg-[#f4fbf6]'
                    : 'border-[#d8e2dc] bg-white hover:bg-[#f9fcfa]'
                }`}
              >
                <span className="text-[11px] font-bold text-[#111827]">
                  {cell.day}
                </span>

                {hasEvents && (
                  <span className="truncate rounded-md bg-[#eaf5ee] px-1.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                    COD ({cell.events.length})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-[11px] font-medium text-[#374151]">
          Jadwal muncul otomatis setelah COD disepakati di chat. Klik tanggal
          untuk melihat detail.
        </p>

        {/* Detail Jadwal COD Saja (Tanpa Harga Disepakati) */}
        {selectedDateKey && (
          <div className="mt-4 rounded-2xl border border-[#d6e4da] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#111827]">
                Detail Jadwal COD · {formatDateKeyId(selectedDateKey)}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDateKey(null)}
                className="text-[11px] font-bold text-[#6b7280] hover:text-[#111827]"
              >
                Tutup
              </button>
            </div>

            {selectedEvents.length === 0 ? (
              <p className="mt-1.5 text-xs text-[#4b5563]">
                Belum ada jadwal COD pada tanggal ini.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e5efe8] bg-[#f4fbf6] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#111827]">{ev.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#374151]">
                        Lokasi: <span className="font-semibold">{ev.location}</span>
                        {ev.time ? ` · Pukul ${ev.time} WIB` : ''} · dengan{' '}
                        {ev.partnerName}
                      </p>
                      {ev.note && (
                        <p className="mt-0.5 text-[11px] text-[#4b5563]">
                          Catatan: {ev.note}
                        </p>
                      )}
                    </div>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate('chat')}
                        className="rounded-xl bg-[#15803d] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#116330]"
                      >
                        Buka Chat
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Simulasi */}
      <footer className="mt-10 border-t border-[#d8e6dd] bg-[#eef8f1] px-4 py-4 text-center text-xs font-normal text-[#6b7280]">
        Metro Store · Marketplace Mahasiswa Universitas Andalas · Prototype
        simulasi, tanpa pembayaran sungguhan
      </footer>
    </div>
  );
}