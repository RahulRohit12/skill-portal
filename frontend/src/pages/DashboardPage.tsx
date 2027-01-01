import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Briefcase,
  ChevronRight,
  Code2,
  BookOpen,
  QrCode,
  GraduationCap,
  ScrollText,
  CheckCircle2,
  RefreshCw,
  Star,
  ArrowRight,
  Trophy,
  X,
  Search,
  Mic
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { BrandMark } from '../components/common/BrandLogo';
import { StudentQrModal } from '../components/attendance/StudentQrModal';
import { DashboardAttendanceMatrix } from '../components/attendance/DashboardAttendanceMatrix';
import { PracticeStreak } from '../components/dashboard/PracticeStreak';

interface LeaderboardItem {
  rank: number;
  userId?: number;
  name: string;
  avatarUrl?: string;
  points: number;
  solvedCount?: number;
  batchName?: string;
  initial: string;
}

/**
 * Smoothly interpolates numeric KPI values over ~450ms on update without layout shift.
 */
function useAnimatedNumber(target: number, durationMs = 450): number {
  const [value, setValue] = useState(target);
  useEffect(() => {
    const startVal = value;
    const diff = target - startVal;
    if (diff === 0) return;
    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setValue(Math.round(startVal + diff * eased));
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);
  return value;
}

const LaurelWreathSvg: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 28 56"
    fill="none"
    className={`w-5 h-11 text-amber-400 shrink-0 ${side === 'right' ? '-scale-x-100' : ''}`}
  >
    <path
      d="M22 50C12 43 7 31 9 17C10 11 13 6 17 3"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <ellipse cx="14" cy="43" rx="3.4" ry="1.8" transform="rotate(-35 14 43)" fill="currentColor" />
    <ellipse cx="9" cy="35" rx="3.6" ry="1.8" transform="rotate(-22 9 35)" fill="currentColor" />
    <ellipse cx="7" cy="26" rx="3.6" ry="1.8" transform="rotate(-5 7 26)" fill="currentColor" />
    <ellipse cx="9" cy="17" rx="3.4" ry="1.8" transform="rotate(15 9 17)" fill="currentColor" />
    <ellipse cx="13" cy="9" rx="3" ry="1.6" transform="rotate(32 13 9)" fill="currentColor" />
  </svg>
);

const PodiumAvatar: React.FC<{
  item?: LeaderboardItem;
  rank: 1 | 2 | 3;
}> = ({ item, rank }) => {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [item?.avatarUrl]);

  const isGold = rank === 1;
  const isSilver = rank === 2;

  const ringColor = isGold
    ? 'text-amber-300 border-amber-400 bg-amber-500/15'
    : isSilver
    ? 'text-slate-200 border-slate-300 bg-slate-500/15'
    : 'text-orange-300 border-orange-400/85 bg-orange-500/15';

  const sizeCls = isGold ? 'w-14 h-14 text-lg' : 'w-11 h-11 text-sm';

  return (
    <div className="relative flex flex-col items-center">
      {isGold && (
        <svg className="w-5 h-5 text-amber-400 mb-1 animate-crown-float drop-shadow-[0_2px_6px_rgba(251,191,36,0.45)]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z" />
        </svg>
      )}
      <div className="relative flex items-center justify-center gap-0.5">
        {isGold && <LaurelWreathSvg side="left" />}
        <div className="relative flex items-center justify-center">
          {isGold && (
            <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-md pointer-events-none" />
          )}
          <div
            className={`${sizeCls} rounded-full border-2 flex items-center justify-center font-bold relative z-10 overflow-hidden transition-transform duration-300 group-hover:scale-105 ${ringColor}`}
          >
            {item?.avatarUrl && !imgErr ? (
              <img
                src={item.avatarUrl}
                alt={item.name}
                onError={() => setImgErr(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              item?.initial || '—'
            )}
          </div>
        </div>
        {isGold && <LaurelWreathSvg side="right" />}
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [studentStats, setStudentStats] = useState({
    practiceDays: 0,
    currentStreak: 0,
    longestStreak: 0,
    correctSubmissions: 0,
    courseProgress: 0,
    assignmentProgress: 0,
    testProgress: 0,
    resumeCourseTitle: 'Core Java Placement',
    resumeCourseProgress: 0,
    resumeTitle: 'Programming',
    resumeProgress: 0,
    eligibleDrives: 63,
    appliedDrives: 0,
    appliedPercent: 0,
    skills: 'Core Java',
  });

  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({});
  const [showQrModal, setShowQrModal] = useState(false);
  const [showAllLeaderboard, setShowAllLeaderboard] = useState(false);
  const [allStudentsList, setAllStudentsList] = useState<LeaderboardItem[]>([]);
  const [leaderSearch, setLeaderSearch] = useState('');
  const [spotlightStudent, setSpotlightStudent] = useState<LeaderboardItem | null>(null);

  // Real-time Leaderboard state (ONLY real DB students)
  const [topStudents, setTopStudents] = useState<LeaderboardItem[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [refreshingBoard, setRefreshingBoard] = useState(false);
  const [myRank, setMyRank] = useState<{ rank: number; points: number; solvedCount: number; totalStudents: number }>({
    rank: 0,
    points: 0,
    solvedCount: 0,
    totalStudents: 0,
  });

  const animatedStreak = useAnimatedNumber(studentStats.currentStreak);
  const animatedSolved = useAnimatedNumber(studentStats.correctSubmissions);
  const animatedDrives = useAnimatedNumber(studentStats.eligibleDrives);

  const mapLeaderboardItems = (list: any[]): LeaderboardItem[] =>
    list.map((item: any, idx: number) => ({
      rank: item.rank || idx + 1,
      userId: item.userId,
      name: item.name || 'Student',
      avatarUrl: item.avatarUrl || '',
      points: item.points != null ? item.points : 0,
      solvedCount: item.solvedCount != null ? item.solvedCount : 0,
      batchName: item.batchName || 'Batch 2026',
      initial: (item.name || 'S').trim().charAt(0).toUpperCase(),
    }));

  const fetchLiveLeaderboard = useCallback(async (manual = false, limit = 10) => {
    if (manual) setRefreshingBoard(true);
    try {
      const res = await api.get(`/dashboard/leaderboard?limit=${limit}`, { skipCache: true } as any);
      const lb = res.data?.data;
      if (lb) {
        const list = mapLeaderboardItems(Array.isArray(lb.topStudents) ? lb.topStudents : []);
        if (limit > 10) {
          setAllStudentsList(list);
        } else {
          setTopStudents(list);
        }
        setMyRank({
          rank: lb.currentUserRank || 0,
          points: lb.currentUserPoints != null ? lb.currentUserPoints : 0,
          solvedCount: lb.currentUserSolvedCount != null ? lb.currentUserSolvedCount : 0,
          totalStudents: lb.totalStudents || list.length,
        });
      }
    } catch (err) {
      console.warn('Real-time leaderboard fetch notice:', err);
    } finally {
      setLeaderboardLoading(false);
      if (manual) setRefreshingBoard(false);
    }
  }, []);

  useEffect(() => {
    setHeatmapData({});
    setStudentStats((prev) => ({
      ...prev,
      practiceDays: 0,
      currentStreak: 0,
      longestStreak: 0,
      correctSubmissions: 0,
    }));
  }, [user?.id]);

  const fetchPersonalDashboard = useCallback(async () => {
    try {
      const [overviewRes, personalRes] = await Promise.allSettled([
        api.get('/dashboard', { skipCache: true } as any),
        api.get('/student/dashboard', { skipCache: true } as any),
      ]);

      const mergedMap: Record<string, number> = {};
      let overviewHasCorrectCount = false;

      if (overviewRes.status === 'fulfilled' && overviewRes.value.data?.data) {
        const ov = overviewRes.value.data.data;
        const m = ov.metrics || {};
        const st = ov.streak || {};
        const rl = ov.resumeLearning || {};
        if (st.correctSubmissions != null) overviewHasCorrectCount = true;
        if (Array.isArray(ov.heatmap)) {
          ov.heatmap.forEach((item: { date: string; count: number }) => {
            if (item?.date && item.count > 0) mergedMap[item.date] = item.count;
          });
        }
        setStudentStats((prev) => ({
          ...prev,
          currentStreak: st.currentStreak ?? 0,
          longestStreak: st.longestStreak ?? 0,
          correctSubmissions: st.correctSubmissions ?? m.solvedQuestions ?? 0,
          courseProgress: Math.round(m.courseProgressPercentage ?? prev.courseProgress),
          assignmentProgress: Math.round(m.assignmentProgressPercentage ?? prev.assignmentProgress),
          testProgress: Math.round(m.testAveragePercentage ?? prev.testProgress),
          resumeCourseTitle: rl.courseTitle || prev.resumeCourseTitle,
          resumeCourseProgress: Math.round(rl.watchedPercentage ?? prev.resumeCourseProgress),
        }));
      }

      if (personalRes.status === 'fulfilled' && personalRes.value.data?.data) {
        const sData = personalRes.value.data.data;
        const stats = sData.statistics || {};
        if (Array.isArray(sData.activityHeatmap)) {
          sData.activityHeatmap.forEach((item: { date: string; count: number }) => {
            if (item?.date && item.count > 0) {
              mergedMap[item.date] = Math.max(mergedMap[item.date] || 0, item.count);
            }
          });
        }
        setStudentStats((prev) => ({
          ...prev,
          practiceDays: stats.practiceDays ?? Object.keys(mergedMap).length,
          currentStreak: stats.currentStreak ?? prev.currentStreak,
          longestStreak: stats.longestStreak ?? prev.longestStreak,
          correctSubmissions: overviewHasCorrectCount
            ? prev.correctSubmissions
            : (stats.problemsSolved ?? prev.correctSubmissions),
          courseProgress: Math.round(stats.courseProgressPercentage ?? stats.courseProgress ?? prev.courseProgress),
          assignmentProgress: Math.round(stats.overallPercentage ?? prev.assignmentProgress),
          testProgress: Math.round(stats.testAveragePercentage ?? prev.testProgress),
          resumeTitle: sData.resumeLearning?.topicTitle || prev.resumeTitle,
          resumeProgress: Math.round(sData.resumeLearning?.watchedPercentage ?? prev.resumeProgress),
        }));
      }

      setHeatmapData(mergedMap);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveLeaderboard(false, 10);
    fetchPersonalDashboard();

    const interval = setInterval(() => {
      fetchLiveLeaderboard(false, 10);
    }, 15000);

    const onRefresh = () => {
      fetchLiveLeaderboard(false, 10);
      fetchPersonalDashboard();
    };
    window.addEventListener('refresh-leaderboard', onRefresh);
    window.addEventListener('focus', onRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener('refresh-leaderboard', onRefresh);
      window.removeEventListener('focus', onRefresh);
    };
  }, [fetchLiveLeaderboard, fetchPersonalDashboard]);

  const handleOpenSeeAll = () => {
    setShowAllLeaderboard(true);
    fetchLiveLeaderboard(false, 100);
  };

  const renderDashBar = (percentage: number, fillClass = 'bg-sky-400') => {
    const totalSegments = 12;
    const filledSegments = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * totalSegments)) : 0;

    return (
      <div className="group/bar flex items-center gap-[3px]">
        {Array.from({ length: totalSegments }).map((_, idx) => (
          <div
            key={idx}
            style={{ transitionDelay: `${idx * 18}ms` }}
            className={`w-1.5 h-3.5 rounded-[2px] transition-all duration-300 group-hover/bar:scale-y-125 ${
              idx < filledSegments ? fillClass : 'bg-slate-200 dark:bg-[#25252b]'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading && !studentStats) {
    return <LoadingSpinner fullPage message="Loading your workspace..." />;
  }

  const displayName = user?.fullName || 'Student';
  const userInitial = displayName.trim().charAt(0).toUpperCase() || 'S';

  const filteredModalStudents = allStudentsList.filter(
    (s) =>
      s.name.toLowerCase().includes(leaderSearch.toLowerCase()) ||
      (s.batchName || '').toLowerCase().includes(leaderSearch.toLowerCase())
  );

  return (
    <div className="space-y-5 max-w-[1460px] mx-auto pb-12">
      {/* 1. INTERACTIVE ARCHITECTURAL HERO SECTION */}
      <section className="animate-fade-up relative rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] hover:border-zinc-300 dark:hover:border-[#323238] transition-colors p-5 sm:p-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:20px_20px] opacity-35 dark:opacity-30 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-400/50 dark:via-zinc-500/40 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg bg-[#18181c] border border-[#27272e]">
                <BrandMark size="xs" />
                <span className="text-xs font-bold tracking-tight inline-flex items-baseline gap-1">
                  <span className="text-white">Skillex</span>
                  <span className="text-sky-400 font-semibold">Learning</span>
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#16161a] border border-[#24242b] text-[11px] font-medium text-slate-300">
                Batch 2026 · Engineering Portal
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-semibold text-white tracking-tight truncate">
                Welcome back, {displayName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                Stay consistent with daily coding practice, track your course progress, and climb the live student leaderboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Link
                to="/courses"
                className="px-3.5 py-2 rounded-xl bg-zinc-900 dark:bg-white hover:opacity-90 active:scale-[0.98] text-white dark:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Courses</span>
              </Link>
              <Link
                to="/assignments"
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#212128] active:scale-[0.98] border border-[#26262d] hover:border-[#34343e] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150"
              >
                <Code2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Practice Lab</span>
              </Link>
              <Link
                to="/resume"
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#212128] active:scale-[0.98] border border-[#26262d] hover:border-[#34343e] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150"
              >
                <ScrollText className="w-3.5 h-3.5 text-emerald-400" />
                <span>ATS Resume</span>
              </Link>
              <Link
                to="/mock-interview"
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#212128] active:scale-[0.98] border border-[#26262d] hover:border-rose-500/40 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150"
              >
                <Mic className="w-3.5 h-3.5 text-rose-400" />
                <span>Mock Interview</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#212128] active:scale-[0.98] border border-[#26262d] hover:border-[#34343e] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150"
              >
                <QrCode className="w-3.5 h-3.5 text-slate-300" />
                <span>Attendance QR</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2.5 shrink-0">
            <a
              href="#streak-section"
              className="px-3.5 py-2.5 rounded-xl bg-[#16161a] hover:bg-[#1c1c22] border border-[#24242b] hover:border-amber-500/40 flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Streak</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {animatedStreak} Days
                </span>
              </div>
            </a>

            <Link
              to="/assignments"
              className="px-3.5 py-2.5 rounded-xl bg-[#16161a] hover:bg-[#1c1c22] border border-[#24242b] hover:border-sky-500/40 flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Solved</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {animatedSolved}
                </span>
              </div>
            </Link>

            <Link
              to="/jobs"
              className="px-3.5 py-2.5 rounded-xl bg-[#16161a] hover:bg-[#1c1c22] border border-[#24242b] hover:border-emerald-500/40 flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Drives</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {animatedDrives} Open
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. MAIN 2-COLUMN DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 Cols) */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* Card 1: My Learning */}
          <div
            className="animate-fade-up bg-[#111113] border border-[#1f1f24] hover:border-[#2c2c34] rounded-2xl p-5 space-y-5 transition-colors"
            style={{ animationDelay: '60ms' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-white">My Learning</h2>
              <span className="text-xs text-slate-500">Pick up where you left off</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-[#1d1d22]">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs text-slate-400">Courses</span>
                <div className="flex items-center gap-2.5">
                  {renderDashBar(studentStats.courseProgress, 'bg-sky-400')}
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {studentStats.courseProgress}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs text-slate-400">Assignments</span>
                <div className="flex items-center gap-2.5">
                  {renderDashBar(studentStats.assignmentProgress, 'bg-sky-400')}
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {studentStats.assignmentProgress}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-start gap-3">
                <span className="text-xs text-slate-400">Tests</span>
                <div className="flex items-center gap-2.5">
                  {renderDashBar(studentStats.testProgress, 'bg-violet-500')}
                  <span className="text-xs font-semibold text-white tabular-nums">
                    {studentStats.testProgress}%
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Link
                to="/courses"
                className="group rounded-xl bg-[#16161a] hover:bg-[#1a1a20] border border-[#23232a] hover:border-sky-500/35 p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                      COURSE
                    </span>
                    <h3 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors mt-2 truncate">
                      {studentStats.resumeCourseTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">by Skillex Learning Faculty</p>
                  </div>

                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" className="text-slate-200 dark:text-[#25252c]" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="3"
                        strokeDasharray="88"
                        strokeDashoffset={88 - (88 * studentStats.resumeCourseProgress) / 100}
                        strokeLinecap="round"
                        className="transition-[stroke-dashoffset] duration-700 ease-out"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-semibold text-slate-200 tabular-nums">
                      {studentStats.resumeCourseProgress}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <span className="text-xs font-medium text-sky-400 group-hover:text-sky-300 inline-flex items-center gap-1">
                    <span>Start</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>

              <Link
                to="/assignments"
                className="group rounded-xl bg-[#16161a] hover:bg-[#1a1a20] border border-[#23232a] hover:border-sky-500/35 p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                      ASSIGNMENT
                    </span>
                    <h3 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors mt-2 truncate">
                      {studentStats.resumeTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Coding track</p>
                  </div>

                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" className="text-slate-200 dark:text-[#25252c]" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="3"
                        strokeDasharray="88"
                        strokeDashoffset={88 - (88 * studentStats.resumeProgress) / 100}
                        strokeLinecap="round"
                        className="transition-[stroke-dashoffset] duration-700 ease-out"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-semibold text-white tabular-nums">
                      {studentStats.resumeProgress}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <span className="text-xs font-medium text-sky-400 group-hover:text-sky-300 inline-flex items-center gap-1">
                    <span>Resume</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* Card 2: Practice Streak Heatmap (100% Real-Time Per-Student Data) */}
          <div id="streak-section" className="animate-fade-up" style={{ animationDelay: '120ms' }}>
            <PracticeStreak
              userId={user?.id}
              heatmapData={heatmapData}
              initialCurrentStreak={studentStats.currentStreak}
              initialLongestStreak={studentStats.longestStreak}
              initialTotalSubmissions={studentStats.correctSubmissions}
            />
          </div>

          {/* Card Row 3: Placement Drives + Skills Acquired */}
          <div className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ animationDelay: '180ms' }}>
            <Link
              to="/jobs"
              className="group bg-[#111113] hover:bg-[#16161a] border border-[#1f1f24] hover:border-[#2e2e38] rounded-2xl p-5 space-y-4 transition-all duration-200 hover:-translate-y-0.5 block"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Placement Drives</h3>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#18181c] border border-[#26262e] flex items-center justify-center text-sky-400 shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-lg font-bold text-white tabular-nums block leading-tight">
                      {animatedDrives}
                    </span>
                    <span className="text-[11px] text-slate-400">Eligible drives</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-lg font-bold text-white tabular-nums block leading-tight">
                      {studentStats.appliedDrives}
                    </span>
                    <span className="text-[11px] text-slate-400">Applied</span>
                  </div>
                </div>
              </div>
            </Link>

            <Link
              to="/profile"
              className="group bg-[#111113] hover:bg-[#16161a] border border-[#1f1f24] hover:border-[#2e2e38] rounded-2xl p-5 space-y-4 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Skills Acquired</h3>
                <span className="text-[11px] text-slate-400 group-hover:text-sky-400 transition-colors">Edit Profile →</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-white truncate">{studentStats.skills}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/25 text-sky-400 text-[10px] font-semibold uppercase tracking-wider">
                    BEGINNER
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): REAL-TIME LIVE COHORT LEADERBOARD WITH STUDENT PORTRAITS */}
        <div
          className="animate-fade-up lg:col-span-5 bg-[#111113] border border-[#1f1f24] hover:border-[#2c2c34] rounded-2xl p-5 sm:p-6 min-w-0 transition-colors"
          style={{ animationDelay: '90ms' }}
        >
          <div className="flex items-center justify-between mb-4 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="text-base font-semibold text-white">Leaderboard</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {myRank.totalStudents > 0
                  ? `${myRank.totalStudents} students ranked in real time`
                  : 'Real-time student rankings'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => fetchLiveLeaderboard(true, 10)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a1a1f] transition-colors"
                title="Refresh Live Leaderboard"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshingBoard ? 'animate-spin text-sky-400' : ''}`} />
              </button>
              <button
                type="button"
                onClick={handleOpenSeeAll}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-0.5 px-2 py-1 rounded-lg hover:bg-sky-500/10 transition-colors"
              >
                <span>See All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {leaderboardLoading ? (
            <div className="py-16 text-center text-xs text-slate-400">Loading real-time student rankings...</div>
          ) : topStudents.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <p className="text-sm font-medium text-slate-200">No active students ranked yet</p>
              <p className="text-xs text-slate-500">Solve coding problems or assignments to appear on the live podium.</p>
            </div>
          ) : (
            <>
              {/* 3-Pillar Podium with Student Portraits + Gold Laurels (2 - 1 - 3) */}
              <div className="pt-3 pb-3 flex items-end justify-center gap-2 sm:gap-3">
                {/* 2nd Place */}
                {topStudents[1] && (
                  <button
                    type="button"
                    onClick={() => setSpotlightStudent(topStudents[1])}
                    className="group flex-1 max-w-[125px] flex flex-col items-center focus:outline-none"
                  >
                    <PodiumAvatar item={topStudents[1]} rank={2} />
                    <div className="mt-2 text-center w-full px-1">
                      <div className="text-xs font-medium text-slate-200 group-hover:text-white truncate transition-colors">
                        {topStudents[1].name}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                        {topStudents[1].points.toLocaleString()} <span className="text-[10px] text-slate-500">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-20 mt-2 rounded-t-lg bg-gradient-to-b from-slate-400 via-slate-500 to-slate-600 dark:from-[#54637a] dark:via-[#2b3342] dark:to-[#131418] border-t border-slate-300 dark:border-[#7a8ca8]/60 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5">
                      <span className="preserve-white text-2xl font-bold text-white/95">2</span>
                    </div>
                  </button>
                )}

                {/* 1st Place */}
                {topStudents[0] && (
                  <button
                    type="button"
                    onClick={() => setSpotlightStudent(topStudents[0])}
                    className="group flex-1 max-w-[138px] flex flex-col items-center focus:outline-none"
                  >
                    <PodiumAvatar item={topStudents[0]} rank={1} />
                    <div className="mt-2 text-center w-full px-1">
                      <div className="text-xs sm:text-sm font-semibold text-white truncate">
                        {topStudents[0].name}
                      </div>
                      <div className="text-[11px] text-amber-300/90 tabular-nums mt-0.5 font-medium">
                        {topStudents[0].points.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-28 mt-2 rounded-t-lg bg-gradient-to-b from-amber-400 via-amber-500 to-amber-700 dark:from-[#b8862d] dark:via-[#7c591d] dark:to-[#141315] border-t border-amber-300/80 dark:border-amber-300/70 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1">
                      <span className="preserve-white text-3xl font-bold text-white">1</span>
                    </div>
                  </button>
                )}

                {/* 3rd Place */}
                {topStudents[2] && (
                  <button
                    type="button"
                    onClick={() => setSpotlightStudent(topStudents[2])}
                    className="group flex-1 max-w-[125px] flex flex-col items-center focus:outline-none"
                  >
                    <PodiumAvatar item={topStudents[2]} rank={3} />
                    <div className="mt-2 text-center w-full px-1">
                      <div className="text-xs font-medium text-slate-200 group-hover:text-white truncate transition-colors">
                        {topStudents[2].name}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                        {topStudents[2].points.toLocaleString()} <span className="text-[10px] text-slate-500">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-16 mt-2 rounded-t-lg bg-gradient-to-b from-orange-400/90 via-amber-700/90 to-stone-700 dark:from-[#4f3a31] dark:via-[#2c211d] dark:to-[#131316] border-t border-orange-300/70 dark:border-[#8a6453]/60 flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-0.5">
                      <span className="preserve-white text-2xl font-bold text-white/95">3</span>
                    </div>
                  </button>
                )}
              </div>

              {/* Ranks 4 to 10 (Real Student Portraits + Interactive Hover Row) */}
              {topStudents.length > 3 && (
                <div className="divide-y divide-[#1b1b20] text-xs mt-1">
                  {topStudents.slice(3, 10).map((item) => {
                    const isSelf = item.userId != null && item.userId === user?.id;
                    return (
                      <button
                        type="button"
                        key={item.userId || item.rank}
                        onClick={() => setSpotlightStudent(item)}
                        className={`w-full text-left py-2.5 px-2.5 flex items-center justify-between gap-2 rounded-lg transition-all duration-150 ${
                          isSelf
                            ? 'bg-[#0e1928]/75 hover:bg-[#122236]'
                            : 'hover:bg-[#17171c] hover:translate-x-0.5'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-5 text-center font-medium text-slate-500 tabular-nums shrink-0">
                            {item.rank}
                          </span>
                          {item.avatarUrl ? (
                            <img
                              src={item.avatarUrl}
                              alt={item.name}
                              className="w-6 h-6 rounded-full object-cover shrink-0 border border-[#2d2d37]"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-[#1e1e24] text-slate-200 text-[10px] font-semibold flex items-center justify-center shrink-0">
                              {item.initial}
                            </div>
                          )}
                          <span className="font-medium text-slate-200 truncate">{item.name}</span>
                          {isSelf && (
                            <span className="px-1.5 py-0.2 rounded-full bg-sky-500/20 text-sky-400 text-[9px] font-semibold">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0 tabular-nums">
                          {item.solvedCount != null && item.solvedCount > 0 && (
                            <span className="text-[10px] text-slate-500 hidden sm:inline">
                              {item.solvedCount} solved
                            </span>
                          )}
                          <span className="font-semibold text-slate-200">
                            {item.points.toLocaleString()}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Current Student ("You") Highlighted Rank Card */}
              {user?.role === 'ROLE_STUDENT' && myRank.rank > 0 && (
                <div className="mt-3 p-2.5 px-3 rounded-xl bg-zinc-100 dark:bg-[#1c1c20] border border-zinc-300 dark:border-[#323238] flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums shrink-0">#{myRank.rank}</span>
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={displayName}
                        className="w-6 h-6 rounded-full object-cover shrink-0 border border-amber-400/60"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {userInitial}
                      </div>
                    )}
                    <span className="font-semibold text-zinc-900 dark:text-white truncate">{displayName}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-semibold border border-amber-500/30 shrink-0">
                      You
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 hidden sm:inline">
                      {myRank.solvedCount} solved
                    </span>
                    <span className="font-semibold text-amber-600 dark:text-amber-300">
                      {myRank.points.toLocaleString()} <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">pts</span>
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. FULL-WIDTH ATTENDANCE MATRIX */}
      <div className="animate-fade-up" style={{ animationDelay: '220ms' }}>
        <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />
      </div>

      {/* Student Spotlight Modal (when clicking any student on the Leaderboard) */}
      {spotlightStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSpotlightStudent(null)}
        >
          <div
            className="animate-fade-up w-full max-w-sm rounded-2xl bg-[#111113] border border-[#26262e] p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {spotlightStudent.avatarUrl ? (
                  <img
                    src={spotlightStudent.avatarUrl}
                    alt={spotlightStudent.name}
                    className="w-12 h-12 rounded-full object-cover border border-sky-400/50 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#1a1a21] border border-[#2d2d37] flex items-center justify-center text-base font-semibold text-white shrink-0">
                    {spotlightStudent.initial}
                  </div>
                )}
                <div className="min-w-0">
                  <h4 className="text-base font-semibold text-white truncate">{spotlightStudent.name}</h4>
                  <p className="text-xs text-slate-400 truncate">{spotlightStudent.batchName || 'Batch 2026'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSpotlightStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1b1b21]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-[#16161a] border border-[#24242b]">
                <span className="text-[10px] text-slate-400 block">Rank</span>
                <span className="text-base font-semibold text-amber-400 tabular-nums">#{spotlightStudent.rank}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#16161a] border border-[#24242b]">
                <span className="text-[10px] text-slate-400 block">Points</span>
                <span className="text-base font-semibold text-white tabular-nums">{spotlightStudent.points.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#16161a] border border-[#24242b]">
                <span className="text-[10px] text-slate-400 block">Solved</span>
                <span className="text-base font-semibold text-emerald-400 tabular-nums">{spotlightStudent.solvedCount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive "See All" Cohort Leaderboard Modal */}
      {showAllLeaderboard && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAllLeaderboard(false)}
        >
          <div
            className="animate-fade-up w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[#111113] border border-[#23232a] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-[#1f1f24] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Live Cohort Leaderboard
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                  {myRank.totalStudents} active students ranked by real solved points
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllLeaderboard(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a1a20]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:px-5 border-b border-[#1a1a20]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={leaderSearch}
                  onChange={(e) => setLeaderSearch(e.target.value)}
                  placeholder="Search student name or batch..."
                  className="w-full bg-[#16161a] border border-[#25252d] focus:border-blue-500 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 sm:px-5 divide-y divide-[#1a1a20]">
              {filteredModalStudents.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">No matching students found.</div>
              ) : (
                filteredModalStudents.map((s) => {
                  const isSelf = s.userId != null && s.userId === user?.id;
                  return (
                    <div
                      key={s.userId || s.rank}
                      className={`py-2.5 px-2.5 flex items-center justify-between gap-3 rounded-lg text-xs ${
                        isSelf ? 'bg-zinc-100 dark:bg-[#1f1f24]' : 'hover:bg-zinc-50 dark:hover:bg-[#19191d]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 text-center font-semibold tabular-nums shrink-0 ${
                            s.rank === 1
                              ? 'text-amber-400'
                              : s.rank === 2
                              ? 'text-slate-300'
                              : s.rank === 3
                              ? 'text-orange-400'
                              : 'text-slate-500'
                          }`}
                        >
                          #{s.rank}
                        </span>
                        {s.avatarUrl ? (
                          <img
                            src={s.avatarUrl}
                            alt={s.name}
                            className="w-7 h-7 rounded-full object-cover border border-[#2b2b34] shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#1d1d24] text-slate-200 text-[11px] font-semibold flex items-center justify-center shrink-0">
                            {s.initial}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-slate-100 truncate">{s.name}</span>
                            {isSelf && (
                              <span className="px-1.5 py-0.2 rounded-full bg-sky-500/20 text-sky-400 text-[9px] font-semibold">
                                You
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 truncate block">{s.batchName}</span>
                        </div>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <div className="font-semibold text-white">{s.points.toLocaleString()} pts</div>
                        <div className="text-[10px] text-slate-400">{s.solvedCount || 0} solved</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
