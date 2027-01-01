import React, { useEffect, useMemo, useState } from 'react';
import { Flame, Share2, X, CheckCircle2 } from 'lucide-react';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getUserStreakStorageKey(userId?: number | string | null): string {
  return `skillportal_user_activity_v2_${userId ?? 'anon'}`;
}

/**
 * Records a real, student-scoped submission event for today's local date so the
 * dashboard streak and heatmap update immediately in real time without leaking across accounts.
 */
export function recordStudentSubmissionForToday(userId?: number | string | null): void {
  if (!userId) return;
  try {
    localStorage.removeItem('skillportal_today_practiced');
    const key = getUserStreakStorageKey(userId);
    const today = getLocalDateKey();
    const raw = localStorage.getItem(key);
    const parsed: Record<string, number> = raw ? JSON.parse(raw) : {};
    parsed[today] = (Number(parsed[today]) || 0) + 1;
    localStorage.setItem(key, JSON.stringify(parsed));
    window.dispatchEvent(new Event('skillex-streak-updated'));
  } catch {}
}

interface PracticeStreakProps {
  userId?: number | string | null;
  heatmapData?: Record<string, number>;
  initialCurrentStreak?: number;
  initialLongestStreak?: number;
  initialTotalSubmissions?: number;
}

export const PracticeStreak: React.FC<PracticeStreakProps> = ({
  userId,
  heatmapData = {},
  initialCurrentStreak = 0,
  initialLongestStreak = 0,
  initialTotalSubmissions = 0,
}) => {
  const [showHowWeCount, setShowHowWeCount] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);
  const [localVersion, setLocalVersion] = useState(0);

  const todayStr = useMemo(() => getLocalDateKey(), []);
  const currentYearLabel = useMemo(() => String(new Date().getFullYear()), []);

  useEffect(() => {
    try {
      localStorage.removeItem('skillportal_today_practiced');
    } catch {}
    const onUpdate = () => setLocalVersion((v) => v + 1);
    window.addEventListener('skillex-streak-updated', onUpdate);
    return () => window.removeEventListener('skillex-streak-updated', onUpdate);
  }, [userId]);

  const localUserActivity = useMemo<Record<string, number>>(() => {
    if (!userId) return {};
    try {
      const raw = localStorage.getItem(getUserStreakStorageKey(userId));
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, [userId, localVersion]);

  // Merge authoritative backend per-student dates with today's optimistic local submission for THIS userId only
  const mergedActivity = useMemo<Record<string, number>>(() => {
    const merged: Record<string, number> = { ...heatmapData };
    const localToday = Number(localUserActivity[todayStr] || 0);
    if (localToday > 0) {
      merged[todayStr] = Math.max(Number(merged[todayStr] || 0), localToday);
    }
    return merged;
  }, [heatmapData, localUserActivity, todayStr]);

  const practicedToday = (mergedActivity[todayStr] || 0) > 0;

  const { currentStreak, longestStreak, totalSubmissions } = useMemo(() => {
    const activeDates = Object.keys(mergedActivity)
      .filter((k) => (mergedActivity[k] || 0) > 0)
      .sort();
    const activeSet = new Set(activeDates);

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = getLocalDateKey(yesterday);

    let computedCurrent = 0;
    if (activeSet.has(todayStr) || activeSet.has(yesterdayStr)) {
      const cursor = new Date(activeSet.has(todayStr) ? today : yesterday);
      while (activeSet.has(getLocalDateKey(cursor))) {
        computedCurrent++;
        cursor.setDate(cursor.getDate() - 1);
      }
    }

    let computedLongest = 0;
    let run = 0;
    for (let i = 0; i < activeDates.length; i++) {
      if (i === 0) {
        run = 1;
      } else {
        const prev = new Date(`${activeDates[i - 1]}T00:00:00`);
        prev.setDate(prev.getDate() + 1);
        run = getLocalDateKey(prev) === activeDates[i] ? run + 1 : 1;
      }
      computedLongest = Math.max(computedLongest, run);
    }

    const heatmapSum = activeDates.reduce((acc, k) => acc + (mergedActivity[k] || 0), 0);
    const effectiveCurrent = Math.max(initialCurrentStreak, computedCurrent);
    const effectiveLongest = Math.max(initialLongestStreak, computedLongest, effectiveCurrent);
    const effectiveTotal = Math.max(initialTotalSubmissions, heatmapSum);

    return {
      currentStreak: effectiveCurrent,
      longestStreak: effectiveLongest,
      totalSubmissions: effectiveTotal,
    };
  }, [mergedActivity, initialCurrentStreak, initialLongestStreak, initialTotalSubmissions, todayStr]);

  // Build exact 52-week real-time grid ending today (NO simulated/random green boxes)
  const { calendarData, monthLabels } = useMemo(() => {
    const weeks: Array<Array<{ date: string; count: number; isToday: boolean }>> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Align grid ending on today's column cleanly (Mon=0 .. Sun=6 or chronological 7-day columns)
    for (let w = 51; w >= 0; w--) {
      const days: Array<{ date: string; count: number; isToday: boolean }> = [];
      for (let d = 0; d < 7; d++) {
        const dayOffset = w * 7 + (6 - d);
        const cellDate = new Date(today);
        cellDate.setDate(today.getDate() - dayOffset);
        const dateKey = getLocalDateKey(cellDate);
        days.push({
          date: dateKey,
          count: Number(mergedActivity[dateKey] || 0),
          isToday: dateKey === todayStr,
        });
      }
      weeks.push(days);
    }

    const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const labels: Array<{ weekIdx: number; label: string }> = [];
    let lastMonth = -1;
    weeks.forEach((week, idx) => {
      const firstDay = new Date(`${week[0].date}T00:00:00`);
      const m = firstDay.getMonth();
      if (m !== lastMonth) {
        labels.push({ weekIdx: idx, label: shortMonths[m] });
        lastMonth = m;
      }
    });

    return { calendarData: weeks, monthLabels: labels };
  }, [mergedActivity, todayStr]);

  const handleShare = () => {
    const shareText = `🔥 I am on a ${currentStreak}-day practice streak with ${totalSubmissions} correct submissions on Skillex Learning!`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-slate-100 border border-slate-200 dark:bg-[#18181b] dark:border-[#232329]';
    if (count === 1) return 'bg-emerald-200 border border-emerald-300 dark:bg-[#14532d] dark:border-[#166534]';
    if (count === 2) return 'bg-emerald-400 border border-emerald-500 dark:bg-[#15803d] dark:border-[#22c55e]';
    if (count === 3) return 'bg-emerald-500 border border-emerald-600 dark:bg-[#22c55e] dark:border-[#4ade80]';
    return 'bg-emerald-600 border border-emerald-700 dark:bg-[#4ade80] dark:border-[#86efac]';
  };

  return (
    <div
      data-testid="practice-streak-card"
      className="bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 sm:p-6 space-y-5 relative"
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between">
        <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
          Practice Streak
        </h3>

        <div className="flex items-center gap-2">
          {copiedShare && (
            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
              Streak Copied!
            </span>
          )}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181c26] transition-colors"
            title="Share Practice Streak"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Row (Flame + Real-Time Student Stats + Year Pill) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-4 sm:gap-8 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div data-testid="streak-current" className="text-2xl sm:text-3xl font-black text-white leading-none">
                {currentStreak}
              </div>
              <div className="text-[11px] text-slate-400 font-medium mt-1">
                Current streak
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-[#1e2330] hidden sm:block" />

          <div>
            <div data-testid="streak-longest" className="text-2xl sm:text-3xl font-black text-white leading-none">
              {longestStreak}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-1">
              Longest streak
            </div>
          </div>

          <div className="h-8 w-px bg-[#1e2330] hidden sm:block" />

          <div>
            <div data-testid="streak-total" className="text-2xl sm:text-3xl font-black text-white leading-none">
              {totalSubmissions}
            </div>
            <div className="text-[11px] text-slate-400 font-medium mt-1">
              Total Correct submissions
            </div>
          </div>
        </div>

        <div className="self-end sm:self-center">
          <div className="px-3.5 py-1.5 rounded-full bg-[#141720] border border-[#232938] text-xs font-black text-slate-200">
            {currentYearLabel}
          </div>
        </div>
      </div>

      {/* 52-Week Activity Heatmap */}
      <div className="space-y-1.5 overflow-x-auto pb-2 no-scrollbar">
        <div className="relative h-4 pl-8 min-w-[700px] text-[10px] font-semibold text-slate-400">
          {monthLabels.map((item) => (
            <span
              key={`${item.weekIdx}-${item.label}`}
              className="absolute top-0"
              style={{ left: `calc(2rem + ${(item.weekIdx / 52) * 100}% * 0.96)` }}
            >
              {item.label}
            </span>
          ))}
        </div>

        <div className="flex items-start gap-2 min-w-[700px]">
          <div className="flex flex-col justify-between h-[106px] text-[10px] font-semibold text-slate-500 shrink-0 pt-0.5">
            <span>Mon</span>
            <span>Wed</span>
            <span>Fri</span>
          </div>

          <div
            data-testid="streak-heatmap-grid"
            className="grid grid-flow-col grid-rows-7 gap-[3.5px] flex-1"
            onMouseLeave={() => setHoveredDay(null)}
          >
            {calendarData.map((week, wIdx) =>
              week.map((day, dIdx) => (
                <div
                  key={`${wIdx}-${dIdx}`}
                  data-date={day.date}
                  data-count={day.count}
                  onMouseEnter={() => setHoveredDay({ date: day.date, count: day.count })}
                  title={`${day.date}: ${day.count} submission${day.count === 1 ? '' : 's'}${day.isToday ? ' (Today)' : ''}`}
                  className={`w-3 h-3 rounded-[3px] transition-all duration-150 cursor-pointer hover:scale-125 hover:z-10 ${getCellColor(day.count)} ${
                    day.isToday
                      ? 'ring-2 ring-amber-500 ring-offset-1 ring-offset-white dark:ring-offset-[#111318]'
                      : ''
                  }`}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#181c26] text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {hoveredDay ? (
            <span className="px-2 py-0.5 rounded-lg bg-[#18181c] border border-[#2a2a32] text-slate-200 text-[11px] font-medium tabular-nums">
              {hoveredDay.date}: <strong className="text-emerald-400">{hoveredDay.count}</strong> solved
            </span>
          ) : practicedToday ? (
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Practiced today ({mergedActivity[todayStr]} solved)</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-500 font-bold">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>No submission yet today</span>
            </span>
          )}

          <button
            onClick={() => setShowHowWeCount(true)}
            className="text-slate-400 hover:text-white underline text-[11px] font-medium ml-2 cursor-pointer"
          >
            How we count
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Less</span>
          <div className="w-2.5 h-2.5 rounded-[2px] bg-slate-100 border border-slate-200 dark:bg-[#181c24] dark:border-[#212634]" />
          <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-200 border border-emerald-300 dark:bg-[#14532d] dark:border-[#166534]" />
          <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-400 border border-emerald-500 dark:bg-[#15803d] dark:border-[#22c55e]" />
          <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500 border border-emerald-600 dark:bg-[#22c55e] dark:border-[#4ade80]" />
          <div className="w-2.5 h-2.5 rounded-[2px] bg-emerald-600 border border-emerald-700 dark:bg-[#4ade80] dark:border-[#86efac]" />
          <span>More</span>
        </div>
      </div>

      {showHowWeCount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowHowWeCount(false)}
        >
          <div
            className="bg-[#0e1118] border border-[#1f2430] w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowHowWeCount(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-[#141824]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-xl">
                🔥
              </div>
              <div>
                <h3 className="text-sm font-black text-white">How We Count Practice Streaks</h3>
                <p className="text-[11px] text-slate-400">Real-Time Per-Student Activity Rule</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed bg-[#161922] p-4 rounded-xl border border-[#232836]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Real Submissions Only:</strong> A calendar day turns green only when you actually submit an accepted coding solution, solved MCQ, or test on that exact date.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Individual Student Tracking:</strong> Each student account tracks its own independent streak, longest run, and daily submission count in real time.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Daily Window:</strong> Submissions are grouped by date (00:00–23:59) so consecutive daily practice grows your streak automatically.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowHowWeCount(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              Got it, keep practicing!
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PracticeStreak;
