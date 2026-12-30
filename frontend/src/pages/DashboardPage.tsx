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
  ArrowRight
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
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
  initial: string;
}

const PodiumAvatar: React.FC<{
  item?: LeaderboardItem;
  rank: 1 | 2 | 3;
}> = ({ item, rank }) => {
  const [imgErr, setImgErr] = useState(false);
  const isGold = rank === 1;
  const isSilver = rank === 2;

  const ringColor = isGold
    ? 'text-amber-400 border-amber-400 bg-amber-500/15'
    : isSilver
    ? 'text-slate-300 border-slate-400 bg-slate-500/15'
    : 'text-orange-400 border-orange-500/80 bg-orange-500/15';

  const pillBg = isGold
    ? 'bg-amber-400 text-slate-950'
    : isSilver
    ? 'bg-slate-300 text-slate-950'
    : 'bg-orange-400 text-slate-950';

  const sizeCls = isGold ? 'w-14 h-14 text-lg' : 'w-11 h-11 text-sm';

  return (
    <div className="relative flex flex-col items-center">
      {isGold && (
        <svg className="w-5 h-5 text-amber-400 mb-1" viewBox="0 0 24 24" fill="currentColor">
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z" />
        </svg>
      )}
      <div className="relative flex items-center justify-center">
        {isGold && (
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-md pointer-events-none" />
        )}
        <div
          className={`${sizeCls} rounded-full border-2 flex items-center justify-center font-bold relative z-10 overflow-hidden ${ringColor}`}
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
        <span
          className={`absolute -bottom-1.5 z-20 px-1.5 py-[1px] rounded-full text-[9px] font-bold leading-tight ${pillBg}`}
        >
          {rank}
        </span>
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

  const [, setHeatmapData] = useState<Record<string, number>>({});
  const [showQrModal, setShowQrModal] = useState(false);

  // Real-time Leaderboard state (ONLY real DB students — zero dummy fallback names)
  const [topStudents, setTopStudents] = useState<LeaderboardItem[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [refreshingBoard, setRefreshingBoard] = useState(false);
  const [myRank, setMyRank] = useState<{ rank: number; points: number; solvedCount: number; totalStudents: number }>({
    rank: 0,
    points: 0,
    solvedCount: 0,
    totalStudents: 0,
  });

  const fetchLiveLeaderboard = useCallback(async (manual = false) => {
    if (manual) setRefreshingBoard(true);
    try {
      const res = await api.get('/dashboard/leaderboard', { skipCache: true } as any);
      const lb = res.data?.data;
      if (lb) {
        const list = Array.isArray(lb.topStudents) ? lb.topStudents : [];
        setTopStudents(
          list.map((item: any, idx: number) => ({
            rank: item.rank || idx + 1,
            userId: item.userId,
            name: item.name || 'Student',
            avatarUrl: item.avatarUrl || '',
            points: item.points != null ? item.points : 0,
            solvedCount: item.solvedCount != null ? item.solvedCount : 0,
            initial: (item.name || 'S').trim().charAt(0).toUpperCase(),
          }))
        );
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

  const fetchPersonalDashboard = useCallback(async () => {
    try {
      const [overviewRes, personalRes] = await Promise.allSettled([
        api.get('/dashboard', { skipCache: true } as any),
        api.get('/student/dashboard', { skipCache: true } as any),
      ]);

      if (overviewRes.status === 'fulfilled' && overviewRes.value.data?.data) {
        const ov = overviewRes.value.data.data;
        const m = ov.metrics || {};
        const st = ov.streak || {};
        const rl = ov.resumeLearning || {};
        setStudentStats((prev) => ({
          ...prev,
          currentStreak: st.currentStreak ?? prev.currentStreak,
          longestStreak: st.longestStreak ?? prev.longestStreak,
          correctSubmissions: st.correctSubmissions ?? m.solvedQuestions ?? prev.correctSubmissions,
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
        setStudentStats((prev) => ({
          ...prev,
          practiceDays: stats.practiceDays ?? prev.practiceDays,
          currentStreak: stats.currentStreak ?? prev.currentStreak,
          longestStreak: stats.longestStreak ?? prev.longestStreak,
          correctSubmissions: stats.problemsSolved ?? prev.correctSubmissions,
          courseProgress: Math.round(stats.courseProgressPercentage ?? stats.courseProgress ?? prev.courseProgress),
          assignmentProgress: Math.round(stats.overallPercentage ?? prev.assignmentProgress),
          testProgress: Math.round(stats.testAveragePercentage ?? prev.testProgress),
          resumeTitle: sData.resumeLearning?.topicTitle || prev.resumeTitle,
          resumeProgress: Math.round(sData.resumeLearning?.watchedPercentage ?? prev.resumeProgress),
        }));
        const map: Record<string, number> = {};
        if (Array.isArray(sData.activityHeatmap)) {
          sData.activityHeatmap.forEach((item: { date: string; count: number }) => {
            if (item && item.date) map[item.date] = item.count;
          });
        }
        setHeatmapData(map);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveLeaderboard(false);
    fetchPersonalDashboard();

    const interval = setInterval(() => {
      fetchLiveLeaderboard(false);
    }, 15000);

    const onRefresh = () => {
      fetchLiveLeaderboard(false);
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

  const renderDashBar = (percentage: number, fillClass = 'bg-sky-400') => {
    const totalSegments = 12;
    const filledSegments = percentage > 0 ? Math.max(1, Math.round((percentage / 100) * totalSegments)) : 0;

    return (
      <div className="flex items-center gap-[3px]">
        {Array.from({ length: totalSegments }).map((_, idx) => (
          <div
            key={idx}
            className={`w-1.5 h-3.5 rounded-[2px] transition-colors ${
              idx < filledSegments ? fillClass : 'bg-[#25252b]'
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

  return (
    <div className="space-y-5 max-w-[1460px] mx-auto pb-12">
      {/* 1. CLEAN ARCHITECTURAL HERO SECTION */}
      <section className="relative rounded-2xl bg-[#111113] border border-[#1f1f24] p-5 sm:p-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#26262c_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/40 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#18181c] border border-[#27272e]">
                <div className="w-5 h-5 rounded-md bg-blue-600 flex items-center justify-center text-white">
                  <GraduationCap className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold tracking-tight text-white">
                  SKILL<span className="text-sky-400">X</span> ACADEMY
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
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Courses</span>
              </Link>
              <Link
                to="/assignments"
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#202026] border border-[#26262d] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Practice Lab</span>
              </Link>
              <Link
                to="/resume"
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#202026] border border-[#26262d] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <ScrollText className="w-3.5 h-3.5 text-emerald-400" />
                <span>ATS Resume</span>
              </Link>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#18181c] hover:bg-[#202026] border border-[#26262d] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5 text-slate-300" />
                <span>Attendance QR</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Streak</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {studentStats.currentStreak} Days
                </span>
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-[#16161a] border border-[#24242b] flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Solved</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {studentStats.correctSubmissions}
                </span>
              </div>
            </div>

            <Link
              to="/jobs"
              className="px-3.5 py-2.5 rounded-xl bg-[#16161a] hover:bg-[#1d1d22] border border-[#24242b] flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Drives</span>
                <span className="text-xs sm:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                  {studentStats.eligibleDrives} Open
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
          <div className="bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 space-y-5">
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
              <div className="rounded-xl bg-[#16161a] border border-[#23232a] p-4 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                      COURSE
                    </span>
                    <h3 className="text-sm font-semibold text-white mt-2 truncate">
                      {studentStats.resumeCourseTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">by SkillX Faculty</p>
                  </div>

                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#25252c" strokeWidth="3" />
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
                      />
                    </svg>
                    <span className="absolute text-[10px] font-semibold text-slate-200 tabular-nums">
                      {studentStats.resumeCourseProgress}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    to="/courses"
                    className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Start</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="rounded-xl bg-[#16161a] border border-[#23232a] p-4 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                      ASSIGNMENT
                    </span>
                    <h3 className="text-sm font-semibold text-white mt-2 truncate">
                      {studentStats.resumeTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Coding track</p>
                  </div>

                  <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="14" fill="none" stroke="#25252c" strokeWidth="3" />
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
                      />
                    </svg>
                    <span className="absolute text-[10px] font-semibold text-white tabular-nums">
                      {studentStats.resumeProgress}%
                    </span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    to="/assignments"
                    className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Resume</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Practice Streak Heatmap */}
          <PracticeStreak
            initialCurrentStreak={studentStats.currentStreak}
            initialLongestStreak={studentStats.longestStreak}
            initialTotalSubmissions={studentStats.correctSubmissions}
          />

          {/* Card Row 3: Placement Drives + Skills Acquired */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link
              to="/jobs"
              className="bg-[#111113] hover:bg-[#151519] border border-[#1f1f24] rounded-2xl p-5 space-y-4 transition-colors block"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Placement Drives</h3>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#18181c] border border-[#26262e] flex items-center justify-center text-sky-400 shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-lg font-bold text-white tabular-nums block leading-tight">
                      {studentStats.eligibleDrives}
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

            <div className="bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Skills Acquired</h3>
                <span className="text-[11px] text-slate-400">1 skill</span>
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
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 Cols): REAL-TIME LIVE COHORT LEADERBOARD */}
        <div className="lg:col-span-5 bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between mb-4 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-white">Leaderboard</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                {myRank.totalStudents > 0
                  ? `${myRank.totalStudents} active students ranked by solved points`
                  : 'Real-time student rankings'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fetchLiveLeaderboard(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a1a1f] transition-colors"
              title="Refresh Live Leaderboard"
            >
              <RefreshCw className={`w-4 h-4 ${refreshingBoard ? 'animate-spin text-sky-400' : ''}`} />
            </button>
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
              {/* 3-Pillar Stepped Podium (Supports 1, 2, or 3+ Real Students cleanly) */}
              <div className="pt-4 pb-3 flex items-end justify-center gap-2 sm:gap-3">
                {/* 2nd Place */}
                {topStudents[1] && (
                  <div className="flex-1 max-w-[125px] flex flex-col items-center">
                    <PodiumAvatar item={topStudents[1]} rank={2} />
                    <div className="mt-2.5 text-center w-full px-1">
                      <div className="text-xs font-medium text-slate-200 truncate">{topStudents[1].name}</div>
                      <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                        {topStudents[1].points} <span className="text-[10px] text-slate-500">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-24 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#2f3137] via-[#1c1d21] to-[#111113] border-t border-[#4b4e57] flex items-center justify-center">
                      <span className="text-2xl font-bold text-slate-300">2</span>
                    </div>
                  </div>
                )}

                {/* 1st Place */}
                {topStudents[0] && (
                  <div className="flex-1 max-w-[135px] flex flex-col items-center">
                    <PodiumAvatar item={topStudents[0]} rank={1} />
                    <div className="mt-2.5 text-center w-full px-1">
                      <div className="text-xs sm:text-sm font-semibold text-white truncate">{topStudents[0].name}</div>
                      <div className="text-[11px] text-slate-300 tabular-nums mt-0.5">
                        {topStudents[0].points} <span className="text-[10px] text-slate-500">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-32 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#34363c] via-[#1f2024] to-[#111113] border-t border-[#555863] flex items-center justify-center">
                      <span className="text-3xl font-bold text-slate-200">1</span>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {topStudents[2] && (
                  <div className="flex-1 max-w-[125px] flex flex-col items-center">
                    <PodiumAvatar item={topStudents[2]} rank={3} />
                    <div className="mt-2.5 text-center w-full px-1">
                      <div className="text-xs font-medium text-slate-200 truncate">{topStudents[2].name}</div>
                      <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                        {topStudents[2].points} <span className="text-[10px] text-slate-500">pts</span>
                      </div>
                    </div>
                    <div className="w-full h-20 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#2b2d32] via-[#191a1e] to-[#111113] border-t border-[#42454d] flex items-center justify-center">
                      <span className="text-2xl font-bold text-slate-300">3</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Ranks 4 to 10 (Real Users Only) */}
              {topStudents.length > 3 && (
                <div className="divide-y divide-[#1b1b20] text-xs mt-1">
                  {topStudents.slice(3, 10).map((item) => {
                    const isSelf = item.userId != null && item.userId === user?.id;
                    return (
                      <div
                        key={item.userId || item.rank}
                        className={`py-2.5 px-2 flex items-center justify-between gap-2 rounded-lg transition-colors ${
                          isSelf ? 'bg-[#0e1928]/70' : 'hover:bg-[#17171b]'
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
                              className="w-6 h-6 rounded-full object-cover shrink-0 border border-[#2a2a33]"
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
                          <span className="font-medium text-slate-200">
                            {item.points} <span className="text-[10px] text-slate-500 font-normal">pts</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Current Student ("You") Highlighted Rank Card */}
              {user?.role === 'ROLE_STUDENT' && myRank.rank > 0 && (
                <div className="mt-3 p-2.5 px-3 rounded-xl bg-[#0e1928] border border-sky-500/40 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-semibold text-slate-300 tabular-nums shrink-0">#{myRank.rank}</span>
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={displayName}
                        className="w-6 h-6 rounded-full object-cover shrink-0 border border-sky-400/50"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 text-[10px] font-bold flex items-center justify-center shrink-0">
                        {userInitial}
                      </div>
                    )}
                    <span className="font-semibold text-white truncate">{displayName}</span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 text-[10px] font-semibold border border-sky-500/30 shrink-0">
                      You
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-[10px] text-sky-300/75 hidden sm:inline">
                      {myRank.solvedCount} solved
                    </span>
                    <span className="font-semibold text-sky-400">
                      {myRank.points} <span className="text-[10px] text-sky-300/70 font-normal">pts</span>
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 3. FULL-WIDTH ATTENDANCE MATRIX */}
      <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
