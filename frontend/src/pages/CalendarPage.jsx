import { useEffect, useMemo, useState } from 'react';
import { MONTHS_LONG, formatDateKeyLong, todayKey } from '../lib/format';

const DAY_HEADERS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const two = (n) => String(n).padStart(2, '0');

function toDateKey(year, monthIndex, day) {
  return `${year}-${two(monthIndex + 1)}-${two(day)}`;
}

function toMonthKey(year, monthIndex) {
  return `${year}-${two(monthIndex + 1)}`;
}

function currentYearMonth() {
  const [year, month] = todayKey().split('-').map(Number);
  return { year, monthIndex: month - 1 };
}

export function CalendarPage({ schedulesByMonth = {}, onMonthChange, onNavigate }) {
  const [view, setView] = useState(currentYearMonth);
  const [selectedDateKey, setSelectedDateKey] = useState(null);

  const { year, monthIndex } = view;
  const monthKey = toMonthKey(year, monthIndex);

  // Jadwal COD diminta ke server untuk bulan yang sedang dilihat.
  useEffect(() => {
    onMonthChange?.(monthKey);
  }, [monthKey, onMonthChange]);

  const events = schedulesByMonth[monthKey];
  const loaded = Array.isArray(events);

  const eventsByDate = useMemo(() => {
    const map = {};
    (events || []).forEach((ev) => {
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push(ev);
    });
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    // Hari pertama bulan itu (0 = Minggu). Hitungan murni kalender, tidak bergantung zona waktu.
    const firstDayOfWeek = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const totalDaysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

    const cells = [];
    for (let i = 0; i < firstDayOfWeek; i += 1) {
      cells.push({ type: 'empty', key: `empty-${i}` });
    }
    for (let day = 1; day <= totalDaysInMonth; day += 1) {
      const dateKey = toDateKey(year, monthIndex, day);
      cells.push({ type: 'day', day, dateKey, events: eventsByDate[dateKey] || [] });
    }
    return cells;
  }, [year, monthIndex, eventsByDate]);

  const shiftMonth = (delta) => {
    setSelectedDateKey(null);
    setView((prev) => {
      const next = prev.monthIndex + delta;
      if (next < 0) return { year: prev.year - 1, monthIndex: 11 };
      if (next > 11) return { year: prev.year + 1, monthIndex: 0 };
      return { year: prev.year, monthIndex: next };
    });
  };

  const today = todayKey();
  const selectedEvents = selectedDateKey ? eventsByDate[selectedDateKey] || [] : [];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col justify-between bg-[#eef8f1] font-sans text-[#111827]">
      <div className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111827]">Kalender</h1>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d1d5db] bg-white text-xs font-bold text-[#374151] hover:bg-[#f9fafb]"
          >
            ‹
          </button>

          <h2 className="text-xs font-bold text-[#111827] sm:text-sm">
            {MONTHS_LONG[monthIndex]} {year}
          </h2>

          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#d1d5db] bg-white text-xs font-bold text-[#374151] hover:bg-[#f9fafb]"
          >
            ›
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-2 text-center">
          {DAY_HEADERS_ID.map((dayLabel) => (
            <div key={dayLabel} className="py-1 text-[11px] font-bold text-[#111827]">
              {dayLabel}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-2 sm:gap-2.5">
          {calendarCells.map((cell) => {
            if (cell.type === 'empty') {
              return <div key={cell.key} className="h-14 sm:h-16" />;
            }

            const hasEvents = cell.events.length > 0;
            const isSelected = selectedDateKey === cell.dateKey;
            const isToday = cell.dateKey === today;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() =>
                  setSelectedDateKey((prev) => (prev === cell.dateKey ? null : cell.dateKey))
                }
                className={`relative flex h-14 flex-col justify-between rounded-xl border p-2 text-left transition sm:h-16 ${
                  isSelected
                    ? 'border-[#15803d] bg-[#eaf5ee]'
                    : hasEvents
                      ? 'border-[#15803d] bg-white hover:bg-[#f4fbf6]'
                      : 'border-[#d8e2dc] bg-white hover:bg-[#f9fcfa]'
                }`}
              >
                <span
                  className={`text-[11px] font-bold ${
                    isToday ? 'text-[#15803d] underline' : 'text-[#111827]'
                  }`}
                >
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
          {loaded
            ? 'Jadwal muncul otomatis setelah COD disepakati di chat. Klik tanggal untuk melihat detail.'
            : 'Memuat jadwal dari server...'}
        </p>

        {selectedDateKey && (
          <div className="mt-4 rounded-2xl border border-[#d6e4da] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-[#111827]">
                Detail Jadwal COD · {formatDateKeyLong(selectedDateKey)}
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
                      <p className="font-bold text-[#111827]">{ev.itemTitle}</p>
                      <p className="mt-0.5 text-[11px] text-[#374151]">
                        Lokasi: <span className="font-semibold">{ev.location}</span>
                        {ev.time ? ` · Pukul ${ev.time} WIB` : ''} · dengan {ev.partnerName}
                      </p>
                      {ev.note && (
                        <p className="mt-0.5 text-[11px] text-[#4b5563]">Catatan: {ev.note}</p>
                      )}
                    </div>

                    {onNavigate && (
                      <button
                        type="button"
                        onClick={() => onNavigate('chat', ev.conversationId)}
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
    </div>
  );
}
