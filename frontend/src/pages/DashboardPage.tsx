import React, { useEffect, useState } from 'react';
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
  Share2,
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
  name: string;
  points: number;
  initial: string;
}

const LaurelBadge: React.FC<{
  initial: string;
  rank: 1 | 2 | 3;
}> = ({ initial, rank }) => {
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
        <svg
          className="w-5 h-5 text-amber-400 mb-1"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z" />
        </svg>
      )}
      <div className="relative flex items-center justify-center">
        {isGold && (
          <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-md pointer-events-none" />
        )}
        <div
          className={`${sizeCls} rounded-full border-2 flex items-center justify-center font-bold relative z-10 ${ringColor}`}
        >
          {initial}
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
    practiceDays: 14,
    currentStreak: 3,
    longestStreak: 8,
    correctSubmissions: 568,
    courseProgress: 1,
    assignmentProgress: 25,
    testProgress: 8,
    resumeCourseTitle: 'Core Java Placement',
    resumeCourseProgress: 0,
    resumeTitle: 'Programming',
    resumeProgress: 90,
    eligibleDrives: 115,
    appliedDrives: 12,
    appliedPercent: 10,
    skills: 'Core Java',
  });

  const [, setHeatmapData] = useState<Record<string, number>>({});
  const [showQrModal, setShowQrModal] = useState(false);
  const [copiedLeaderboard, setCopiedLeaderboard] = useState(false);

  const [topStudents, setTopStudents] = useState<LeaderboardItem[]>([
    { rank: 1, name: 'Pasupathi M', points: 10003, initial: 'P' },
    { rank: 2, name: 'Raushan', points: 9809, initial: 'R' },
    { rank: 3, name: 'Fakkirappa S', points: 9807, initial: 'F' },
    { rank: 4, name: 'Darshan Patil', points: 9803, initial: 'D' },
    { rank: 5, name: 'Gunavathi', points: 9756, initial: 'G' },
    { rank: 6, name: 'Krishnaveni', points: 9665, initial: 'K' },
    { rank: 7, name: 'R Gopika Sri', points: 9658, initial: 'R' },
    { rank: 8, name: 'Ankita', points: 9643, initial: 'A' },
    { rank: 9, name: 'Ashwini K', points: 9608, initial: 'A' },
  ]);

  const [myRank, setMyRank] = useState<{ rank: number; points: number }>({
    rank: 42,
    points: 2926,
  });

  useEffect(() => {
    api
      .get('/dashboard')
      .then((dRes) => {
        const top = dRes.data?.data?.leaderboard?.topStudents;
        const userRankData = dRes.data?.data?.leaderboard?.currentUser;
        if (userRankData) {
          setMyRank({
            rank: userRankData.rank || 42,
            points: userRankData.points != null ? userRankData.points : 2926,
          });
        }
        if (Array.isArray(top) && top.length > 0) {
          const live: LeaderboardItem[] = top.slice(0, 9).map((item: any, idx: number) => ({
            rank: item.rank || idx + 1,
            name: item.name || 'Student',
            points: item.points != null ? item.points : 0,
            initial: (item.name || 'S').trim().charAt(0).toUpperCase(),
          }));
          if (live.length >= 3) {
            setTopStudents(live);
          } else {
            setTopStudents((prev) => {
              const merged = [...live];
              for (let i = live.length; i < prev.length; i++) {
                merged.push({ ...prev[i], rank: i + 1 });
              }
              return merged;
            });
          }
        }
      })
      .catch((err) => console.warn('Real-time leaderboard fetch notice:', err));

    api
      .get('/student/dashboard')
      .then((res) => {
        const map: Record<string, number> = {};
        if (res.data?.data) {
          const sData = res.data.data;
          const stats = sData.statistics || {};
          setStudentStats((prev) => ({
            ...prev,
            practiceDays: stats.practiceDays || prev.practiceDays,
            currentStreak: stats.currentStreak || prev.currentStreak,
            longestStreak: stats.longestStreak || prev.longestStreak,
            correctSubmissions: stats.problemsSolved || prev.correctSubmissions,
            courseProgress: Math.round(stats.courseProgressPercentage || stats.courseProgress || prev.courseProgress),
            assignmentProgress: Math.round(stats.overallPercentage || prev.assignmentProgress),
            testProgress: Math.round(stats.testAveragePercentage || prev.testProgress),
            resumeTitle: sData.resumeLearning?.topicTitle || prev.resumeTitle,
            resumeProgress: Math.round(sData.resumeLearning?.watchedPercentage || prev.resumeProgress),
          }));
          if (stats.totalPoints != null) {
            setMyRank((prev) => ({ ...prev, points: stats.totalPoints }));
          }
          if (Array.isArray(sData.activityHeatmap)) {
            sData.activityHeatmap.forEach((item: { date: string; count: number }) => {
              if (item && item.date) map[item.date] = item.count;
            });
          }
        }
        setHeatmapData(map);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Crisp segmented dash bar (matching reference clean look)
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
      {/* 1. CLEAN ARCHITECTURAL HERO SECTION (Strong identity, zero neon bloat) */}
      <section className="relative rounded-2xl bg-[#111113] border border-[#1f1f24] p-5 sm:p-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#26262c_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-sky-500/40 to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Brand Showcase + Personalized Welcome */}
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
                Stay consistent with daily coding practice, track your course progress, and build your ATS-ready resume.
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

          {/* Right: Compact Clean Stat Badges */}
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

      {/* 2. MAIN 2-COLUMN DASHBOARD GRID (Matching Clean Reference Balance) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (7 Cols): My Learning -> Practice Streak -> Placement Drives & Skills */}
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {/* Card 1: My Learning (Segmented Bars + Side-by-Side Course & Assignment Resume Cards) */}
          <div className="bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-white">My Learning</h2>
              <span className="text-xs text-slate-500">Pick up where you left off</span>
            </div>

            {/* 3 Segmented Progress Rows */}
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

            {/* Side-by-Side Course & Assignment Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Course Resume Box */}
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

                  {/* Circular Meter */}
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

              {/* Assignment Resume Box */}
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

                  {/* Circular Meter */}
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
            initialCurrentStreak={studentStats.currentStreak || 8}
            initialLongestStreak={studentStats.longestStreak || 8}
            initialTotalSubmissions={studentStats.correctSubmissions || 568}
          />

          {/* Card Row 3: Placement Drives + Skills Acquired (Side-by-Side) */}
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

        {/* RIGHT COLUMN (5 Cols): Crisp Reference-Standard Leaderboard Podium + Ranks + "You" Pinned Row */}
        <div className="lg:col-span-5 bg-[#111113] border border-[#1f1f24] rounded-2xl p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">Leaderboard</h2>
              <p className="text-xs text-slate-400 mt-0.5">Overall top performers</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`Ranked #${myRank.rank} with ${myRank.points} pts on SkillX Academy!`);
                setCopiedLeaderboard(true);
                setTimeout(() => setCopiedLeaderboard(false), 2000);
              }}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#1a1a1f] transition-colors text-xs flex items-center gap-1"
              title="Share Leaderboard"
            >
              {copiedLeaderboard ? <span className="text-[10px] text-emerald-400">Copied</span> : <Share2 className="w-4 h-4" />}
            </button>
          </div>

          {/* 3-Pillar Steel Pedestal Podium (Matching Screenshot #1 Cleanly) */}
          <div className="pt-4 pb-3 flex items-end justify-center gap-2 sm:gap-3">
            {/* 2nd Place */}
            <div className="flex-1 max-w-[125px] flex flex-col items-center">
              <LaurelBadge initial={topStudents[1]?.initial || 'R'} rank={2} />
              <div className="mt-2.5 text-center w-full px-1">
                <div className="text-xs font-medium text-slate-200 truncate">{topStudents[1]?.name}</div>
                <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                  {topStudents[1]?.points} <span className="text-[10px] text-slate-500">pts</span>
                </div>
              </div>
              <div className="w-full h-24 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#2f3137] via-[#1c1d21] to-[#111113] border-t border-[#4b4e57] flex items-center justify-center">
                <span className="text-2xl font-bold text-slate-300">2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex-1 max-w-[135px] flex flex-col items-center">
              <LaurelBadge initial={topStudents[0]?.initial || 'P'} rank={1} />
              <div className="mt-2.5 text-center w-full px-1">
                <div className="text-xs sm:text-sm font-semibold text-white truncate">{topStudents[0]?.name}</div>
                <div className="text-[11px] text-slate-300 tabular-nums mt-0.5">
                  {topStudents[0]?.points} <span className="text-[10px] text-slate-500">pts</span>
                </div>
              </div>
              <div className="w-full h-32 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#34363c] via-[#1f2024] to-[#111113] border-t border-[#555863] flex items-center justify-center">
                <span className="text-3xl font-bold text-slate-200">1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex-1 max-w-[125px] flex flex-col items-center">
              <LaurelBadge initial={topStudents[2]?.initial || 'F'} rank={3} />
              <div className="mt-2.5 text-center w-full px-1">
                <div className="text-xs font-medium text-slate-200 truncate">{topStudents[2]?.name}</div>
                <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                  {topStudents[2]?.points} <span className="text-[10px] text-slate-500">pts</span>
                </div>
              </div>
              <div className="w-full h-20 mt-2.5 rounded-t-lg bg-gradient-to-b from-[#2b2d32] via-[#191a1e] to-[#111113] border-t border-[#42454d] flex items-center justify-center">
                <span className="text-2xl font-bold text-slate-300">3</span>
              </div>
            </div>
          </div>

          {/* Ranks 4 to 9 Clean Rows */}
          <div className="divide-y divide-[#1b1b20] text-xs mt-1">
            {topStudents.slice(3, 9).map((item) => (
              <div
                key={item.rank}
                className="py-2.5 px-2 flex items-center justify-between gap-2 hover:bg-[#17171b] rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-5 text-center font-medium text-slate-500 tabular-nums shrink-0">
                    {item.rank}
                  </span>
                  <div className="w-6 h-6 rounded-full bg-[#1e1e24] text-slate-200 text-[10px] font-semibold flex items-center justify-center shrink-0">
                    {item.initial}
                  </div>
                  <span className="font-medium text-slate-200 truncate">{item.name}</span>
                </div>
                <span className="font-medium text-slate-200 tabular-nums shrink-0">
                  {item.points} <span className="text-[10px] text-slate-500 font-normal">pts</span>
                </span>
              </div>
            ))}
          </div>

          {/* Current Logged-in Student ("You") Highlighted Rank Card (Matching Screenshot #2) */}
          <div className="mt-3 p-2.5 px-3 rounded-xl bg-[#0e1928] border border-sky-500/40 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-semibold text-slate-300 tabular-nums shrink-0">{myRank.rank}</span>
              <div className="w-6 h-6 rounded-full bg-sky-500 text-slate-950 text-[10px] font-bold flex items-center justify-center shrink-0">
                {userInitial}
              </div>
              <span className="font-semibold text-white truncate">{displayName.split(' ')[0]}</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 text-[10px] font-semibold border border-sky-500/30 shrink-0">
                You
              </span>
            </div>
            <span className="font-semibold text-sky-400 tabular-nums shrink-0">
              {myRank.points} <span className="text-[10px] text-sky-300/70 font-normal">pts</span>
            </span>
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH ATTENDANCE MATRIX */}
      <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
