import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  QrCode,
  RefreshCw,
} from 'lucide-react';
import api from '../../api/client';

interface DayItem {
  day: number;
  status: 'PRESENT' | 'ABSENT' | 'WEEK_OFF' | 'NONE';
  title?: string;
  source?: string;
  markedAt?: string;
  isToday?: boolean;
}

interface MonthRow {
  name: string;
  year: number;
  monthIndex: number; // 1-12
  days: Record<number, DayItem>;
}

interface LiveScanRecord {
  status: string;
  markedAt?: string;
  source?: string;
  title?: string;
  subjectTitle?: string;
}

const MONTH_SHORT_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'June',
  'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function getLocalTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getRollingMonths(endYear: number, endMonth: number, count = 4): Array<{ year: number; month: number; name: string }> {
  const list: Array<{ year: number; month: number; name: string }> = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const d = new Date(endYear, endMonth - 1 - offset, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    list.push({
      year: y,
      month: m,
      name: MONTH_SHORT_NAMES[m - 1],
    });
  }
  return list;
}

export const DashboardAttendanceMatrix: React.FC<{ onOpenQrModal?: () => void }> = ({ onOpenQrModal }) => {
  const now = new Date();
  const [windowEnd, setWindowEnd] = useState<{ year: number; month: number }>({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  });
  const [activeSubject, setActiveSubject] = useState<string>('overall');
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [hoveredCell, setHoveredCell] = useState<{
    x: number;
    y: number;
    date: string;
    month: string;
    year: number;
    day: number;
    item: DayItem;
    subjectName: string;
  } | null>(null);

  // Live real scan records keyed by YYYY-MM-DD
  const [liveScans, setLiveScans] = useState<Record<string, LiveScanRecord>>({});

  const visibleMonthSpecs = useMemo(
    () => getRollingMonths(windowEnd.year, windowEnd.month, 4),
    [windowEnd.year, windowEnd.month]
  );

  const fetchAttendanceData = useCallback(async () => {
    setRefreshing(true);
    try {
      const merged: Record<string, LiveScanRecord> = {};

      // 1. Fetch overall attendance history (always skip SWR cache so new QR scans show instantly)
      const [summaryRes, ...calendarResults] = await Promise.allSettled([
        api.get('/attendance', { skipCache: true } as any),
        ...visibleMonthSpecs.map((spec) =>
          api.get('/attendance/calendar', {
            params: { year: spec.year, month: spec.month },
            skipCache: true,
          } as any)
        ),
      ]);

      if (summaryRes.status === 'fulfilled' && Array.isArray(summaryRes.value.data?.data?.history)) {
        summaryRes.value.data.data.history.forEach((h: any) => {
          if (h.sessionDate) {
            merged[h.sessionDate] = {
              status: h.status,
              markedAt: h.markedAt || h.remarks,
              source: h.source || (h.remarks?.includes('QR') ? 'QR_SCAN' : 'MANUAL'),
              title: h.sessionTitle,
              subjectTitle: h.subjectTitle,
            };
          }
        });
      }

      calendarResults.forEach((res) => {
        if (res.status === 'fulfilled' && Array.isArray(res.value.data?.data?.days)) {
          res.value.data.data.days.forEach((d: any) => {
            if (d.date && d.status && d.status !== 'NO_SESSION') {
              const prev = merged[d.date];
              // Prefer PRESENT or QR_SCAN over ABSENT if multiple sessions exist on same day
              if (!prev || d.status === 'PRESENT' || d.source === 'QR_SCAN') {
                merged[d.date] = {
                  status: d.status,
                  markedAt: d.markedAt,
                  source: d.source || prev?.source || 'QR_SCAN',
                  title: d.sessionTitle || prev?.title,
                  subjectTitle: prev?.subjectTitle,
                };
              }
            }
          });
        }
      });

      setLiveScans((prev) => ({ ...prev, ...merged }));
    } catch {
      // ignore background refresh error
    } finally {
      setRefreshing(false);
    }
  }, [visibleMonthSpecs]);

  useEffect(() => {
    fetchAttendanceData();

    // Auto-refresh on tab return / every 20s so newly scanned QR ticks appear right away
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchAttendanceData();
      }
    };
    window.addEventListener('focus', fetchAttendanceData);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    const interval = setInterval(fetchAttendanceData, 20000);

    return () => {
      window.removeEventListener('focus', fetchAttendanceData);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      clearInterval(interval);
    };
  }, [fetchAttendanceData]);

  const todayKey = getLocalTodayKey();

  const subjectTabs = [
    { id: 'overall', name: 'All Classes' },
    { id: 'core-java', name: 'Core Java' },
    { id: 'programming', name: 'Programming' },
    { id: 'sql', name: 'SQL' },
    { id: 'advanced-java', name: 'Advanced Java' },
    { id: 'soft-skills', name: 'Soft Skills' },
    { id: 'html-css', name: 'HTML & CSS' },
    { id: 'python', name: 'Python' },
  ];

  const currentSubjectObj = subjectTabs.find((s) => s.id === activeSubject) || subjectTabs[0];

  const monthRows: MonthRow[] = useMemo(() => {
    return visibleMonthSpecs.map((spec) => {
      const daysInMonth = new Date(spec.year, spec.month, 0).getDate();
      const map: Record<number, DayItem> = {};

      for (let d = 1; d <= 31; d++) {
        if (d > daysInMonth) {
          map[d] = { day: d, status: 'NONE' };
          continue;
        }

        const dateKey = `${spec.year}-${String(spec.month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = dateKey === todayKey;
        const scan = liveScans[dateKey];

        if (scan) {
          const isGeneralOrMatch =
            activeSubject === 'overall' ||
            !scan.subjectTitle ||
            scan.subjectTitle === 'General Lecture' ||
            scan.subjectTitle.toLowerCase().includes(currentSubjectObj.name.toLowerCase());

          if (isGeneralOrMatch) {
            map[d] = {
              day: d,
              status: scan.status === 'PRESENT' ? 'PRESENT' : 'ABSENT',
              title: scan.title || `${currentSubjectObj.name} Session`,
              source: scan.source || 'QR_SCAN',
              markedAt: scan.markedAt,
              isToday,
            };
            continue;
          }
        }

        const dayOfWeek = new Date(spec.year, spec.month - 1, d).getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

        map[d] = {
          day: d,
          status: isWeekend ? 'WEEK_OFF' : 'NONE',
          isToday,
        };
      }

      return {
        name: spec.name,
        year: spec.year,
        monthIndex: spec.month,
        days: map,
      };
    });
  }, [visibleMonthSpecs, liveScans, activeSubject, currentSubjectObj.name, todayKey]);

  const dayNumbers = Array.from({ length: 31 }, (_, i) => i + 1);

  let realTotal = 0;
  let realPresent = 0;
  let realAbsent = 0;

  monthRows.forEach((m) => {
    Object.values(m.days).forEach((d) => {
      if (d.status === 'PRESENT') {
        realTotal++;
        realPresent++;
      } else if (d.status === 'ABSENT') {
        realTotal++;
        realAbsent++;
      }
    });
  });

  const percentage = realTotal > 0 ? Math.round((realPresent / realTotal) * 100) : 100;

  const getPercentageColor = (pct: number) => {
    if (pct < 60) return 'text-rose-400';
    if (pct < 75) return 'text-amber-400';
    return 'text-emerald-400';
  };

  const shiftMonths = (delta: number) => {
    const shifted = new Date(windowEnd.year, windowEnd.month - 1 + delta, 1);
    setWindowEnd({ year: shifted.getFullYear(), month: shifted.getMonth() + 1 });
  };

  const jumpToCurrentMonth = () => {
    const cur = new Date();
    setWindowEnd({ year: cur.getFullYear(), month: cur.getMonth() + 1 });
  };

  const rangeLabel = `${visibleMonthSpecs[0].name} – ${visibleMonthSpecs[visibleMonthSpecs.length - 1].name} ${visibleMonthSpecs[visibleMonthSpecs.length - 1].year}`;

  return (
    <div className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] rounded-2xl p-4 sm:p-6 space-y-4">
      {/* 1. Header Bar: Attendance & Month Range Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wider text-slate-300 uppercase select-none">
            ATTENDANCE
          </span>
          <span className="text-[10px] text-slate-500 sm:hidden">Swipe days ↔</span>
        </div>

        {/* Month Navigation + Live Sync + QR */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto w-full sm:w-auto">
          <div className="flex items-center justify-between sm:justify-start gap-1.5 px-2.5 py-1 rounded-xl bg-[#16161a] border border-[#25252c] text-xs text-slate-300 flex-1 sm:flex-initial">
            <button
              type="button"
              onClick={() => shiftMonths(-1)}
              className="p-1 hover:bg-[#1f2432] rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={jumpToCurrentMonth}
              className="px-2 py-0.5 font-medium text-slate-200 hover:text-blue-400 transition-colors whitespace-nowrap text-[11px] sm:text-xs tabular-nums"
              title="Jump to current month"
            >
              {rangeLabel}
            </button>
            <button
              type="button"
              onClick={() => shiftMonths(1)}
              className="p-1 hover:bg-[#1f2432] rounded-lg text-slate-400 hover:text-white transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={fetchAttendanceData}
            disabled={refreshing}
            className="p-2 rounded-xl bg-[#161922] hover:bg-[#1c202c] text-slate-300 hover:text-white transition-colors border border-[#232836]"
            title="Sync Latest Attendance"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-400' : ''}`} />
          </button>

          {onOpenQrModal && (
            <button
              onClick={onOpenQrModal}
              className="p-1.5 px-2.5 rounded-xl bg-[#161922] hover:bg-[#1c202c] text-slate-200 hover:text-white transition-colors border border-[#232836] flex items-center gap-1.5 text-xs font-medium shrink-0"
              title="View My Attendance QR Code"
            >
              <QrCode className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">My QR</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Subject Pill Tabs inside Sleek Pill Track */}
      <div className="inline-flex max-w-full items-center gap-1 p-1 rounded-full bg-zinc-100 dark:bg-[#0b0b0d] border border-zinc-200 dark:border-[#242428] overflow-x-auto no-scrollbar">
        {subjectTabs.map((sub) => {
          const isActive = activeSubject === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setActiveSubject(sub.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>

      {/* 3. Summary Stats Row & Legend */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1 pb-3 border-b border-[#1e222d]">
        <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${getPercentageColor(percentage)}`}>
              {percentage}%
            </span>
            <span className="text-xs sm:text-sm text-slate-400 font-medium">
              attended
            </span>
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block mx-1" />

          <div className="text-xs sm:text-sm text-slate-300 tabular-nums">
            <span className="font-semibold text-slate-100">
              {realPresent} of {realTotal} classes attended
            </span>
            <span className="text-slate-500 ml-1.5">
              · {realAbsent} missed
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 self-start md:self-auto select-none">
          <div className="flex items-center gap-1.5">
            <span className="text-emerald-400 font-black text-sm">✓</span>
            <span>Present</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-rose-500 font-black text-sm">✕</span>
            <span>Absent</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-bold text-sm">–</span>
            <span>Week off</span>
          </div>
        </div>
      </div>

      {/* 4. Horizontal Month-by-Month Matrix Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          {/* Day Numbers Header 1 to 31 */}
          <div className="flex items-center mb-2.5">
            <div className="w-12 sm:w-14 shrink-0" />
            <div className="flex-1 grid grid-cols-[repeat(31,minmax(0,1fr))] gap-1 text-center">
              {dayNumbers.map((d) => (
                <div
                  key={d}
                  className="text-[11px] font-medium text-slate-500 text-center select-none"
                >
                  {d}
                </div>
              ))}
            </div>
          </div>

          {/* Rolling Month Rows */}
          <div className="space-y-3">
            {monthRows.map((mRow) => (
              <div
                key={`${mRow.year}-${mRow.monthIndex}`}
                className="flex items-center group hover:bg-[#151926]/40 py-1 rounded-lg transition-colors"
              >
                <div className="w-12 sm:w-14 shrink-0 text-xs font-bold text-slate-300 select-none">
                  {mRow.name}
                </div>

                <div className="flex-1 grid grid-cols-[repeat(31,minmax(0,1fr))] gap-1 text-center">
                  {dayNumbers.map((d) => {
                    const cell = mRow.days[d];
                    const todayHighlight = cell?.isToday ? 'ring-1 ring-blue-500/50 rounded-md bg-blue-500/10' : '';

                    if (!cell || cell.status === 'NONE') {
                      return (
                        <div
                          key={d}
                          className={`h-6 w-full ${todayHighlight}`}
                          title={cell?.isToday ? `Today (${mRow.name} ${d})` : undefined}
                        />
                      );
                    }

                    if (cell.status === 'WEEK_OFF') {
                      return (
                        <div
                          key={d}
                          className={`h-6 flex items-center justify-center text-slate-600 font-bold text-xs select-none ${todayHighlight}`}
                          title={`${mRow.name} ${d}: Week off`}
                        >
                          –
                        </div>
                      );
                    }

                    if (cell.status === 'PRESENT') {
                      const isQr = cell.source === 'QR_SCAN';
                      return (
                        <div
                          key={d}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHoveredCell({
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                              date: `${mRow.year}-${String(mRow.monthIndex).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
                              month: mRow.name,
                              year: mRow.year,
                              day: d,
                              item: cell,
                              subjectName: currentSubjectObj.name,
                            });
                          }}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`h-6 flex items-center justify-center text-emerald-400 font-black text-xs cursor-pointer transition-transform hover:scale-125 relative ${todayHighlight}`}
                        >
                          ✓
                          {isQr && (
                            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                          )}
                        </div>
                      );
                    }

                    if (cell.status === 'ABSENT') {
                      return (
                        <div
                          key={d}
                          onMouseEnter={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setHoveredCell({
                              x: rect.left + rect.width / 2,
                              y: rect.top,
                              date: `${mRow.year}-${String(mRow.monthIndex).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
                              month: mRow.name,
                              year: mRow.year,
                              day: d,
                              item: cell,
                              subjectName: currentSubjectObj.name,
                            });
                          }}
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`h-6 flex items-center justify-center text-rose-500 font-black text-xs cursor-pointer transition-transform hover:scale-125 ${todayHighlight}`}
                        >
                          ✕
                        </div>
                      );
                    }

                    return <div key={d} className="h-6 w-full" />;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Interactive Tooltip */}
      {hoveredCell && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-full mb-2 bg-[#121622] border border-[#232b3f] shadow-2xl rounded-xl p-3 text-xs text-slate-200 min-w-[220px] space-y-1.5"
          style={{
            left: `${hoveredCell.x}px`,
            top: `${hoveredCell.y - 8}px`,
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#1d2436]">
            <span className="font-bold text-white">
              {hoveredCell.month} {hoveredCell.day}, {hoveredCell.year}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                hoveredCell.item.status === 'PRESENT'
                  ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/50'
                  : 'bg-rose-950/80 text-rose-400 border border-rose-800/50'
              }`}
            >
              {hoveredCell.item.status === 'PRESENT' ? 'PRESENT ✓' : 'ABSENT ✕'}
            </span>
          </div>

          <div className="text-[11px] text-slate-300">
            <span className="text-slate-400 font-semibold">{hoveredCell.subjectName}: </span>
            <span>{hoveredCell.item.title || 'Scheduled Classroom Session'}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-cyan-400 pt-0.5">
            <QrCode className="w-3 h-3" />
            <span>
              {hoveredCell.item.source === 'QR_SCAN'
                ? 'Verified by QR Attendance Scanner'
                : 'Regular Batch Lecture'}
            </span>
          </div>

          {hoveredCell.item.markedAt && (
            <div className="text-[9px] text-slate-500">
              Verified at: {hoveredCell.item.markedAt}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
