import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Briefcase,
  ChevronRight,
  Award,
  Code2,
  BookOpen,
  QrCode,
  ScrollText,
  Trophy,
  ArrowUpRight,
  Play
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

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [studentStats, setStudentStats] = useState({
    practiceDays: 14,
    currentStreak: 3,
    longestStreak: 4,
    correctSubmissions: 478,
    courseProgress: 1,
    assignmentProgress: 20,
    testProgress: 20,
    resumeTitle: 'Programming',
    resumeProgress: 88,
    eligibleDrives: 63,
    appliedDrives: 3,
    appliedPercent: 5,
    skills: 'Core Java',
  });

  const [, setHeatmapData] = useState<Record<string, number>>({});
  const [showQrModal, setShowQrModal] = useState(false);

  const [topStudents, setTopStudents] = useState<LeaderboardItem[]>([
    { rank: 1, name: 'Pasupathi M', points: 9871, initial: 'P' },
    { rank: 2, name: 'Fakkirappa S', points: 9807, initial: 'F' },
    { rank: 3, name: 'Darshan Patil', points: 9803, initial: 'D' },
    { rank: 4, name: 'Gunavathi', points: 9756, initial: 'G' },
    { rank: 5, name: 'Ankita', points: 9643, initial: 'A' },
    { rank: 6, name: 'Ashwini K', points: 9608, initial: 'A' },
    { rank: 7, name: 'Akshata Sanjeev', points: 9605, initial: 'A' },
    { rank: 8, name: 'R Gopika Sri', points: 9574, initial: 'R' },
    { rank: 9, name: 'Supraja', points: 9569, initial: 'S' },
    { rank: 10, name: 'Nagulapally', points: 9505, initial: 'N' },
  ]);

  useEffect(() => {
    api
      .get('/dashboard')
      .then((dRes) => {
        const top = dRes.data?.data?.leaderboard?.topStudents;
        if (Array.isArray(top) && top.length > 0) {
          const live: LeaderboardItem[] = top.map((item: any, idx: number) => ({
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

  if (loading && !studentStats) {
    return <LoadingSpinner fullPage message="Loading your workspace..." />;
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const skillsList = (studentStats.skills || 'Core Java')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-12">
      {/* 1. CALM EDITORIAL WORKSPACE HEADER (Single uncluttered bar) */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#1b202b]">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Batch 2026
            </span>
            <span className="text-slate-600">·</span>
            <span className="inline-flex items-center gap-1 text-amber-400 font-medium tabular-nums">
              <Flame className="w-3.5 h-3.5" />
              {studentStats.currentStreak}-day streak
            </span>
            <span className="text-slate-600">·</span>
            <span className="tabular-nums">{studentStats.correctSubmissions} solved</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight truncate">
            {greeting}, {user?.fullName || 'Student'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/courses"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Continue Learning</span>
          </Link>
          <Link
            to="/resume"
            className="px-3.5 py-2 rounded-xl bg-[#111318] hover:bg-[#181c26] border border-[#222836] text-slate-200 text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2"
          >
            <ScrollText className="w-4 h-4 text-emerald-400" />
            <span>ATS Resume</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#111318] hover:bg-[#181c26] border border-[#222836] text-slate-200 text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2"
          >
            <QrCode className="w-4 h-4 text-blue-400" />
            <span>QR Pass</span>
          </button>
        </div>
      </header>

      {/* 2. PRIMARY 2-COLUMN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (7 Cols): Unified Learning Overview + Streak Heatmap */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          {/* Unified Learning Progress Card (Clean hairline dividers, no card congestion) */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">Learning Overview</h2>
                <p className="text-xs text-slate-400 mt-0.5">Your coursework, coding labs, and mock tests</p>
              </div>
              <Link
                to="/assignments"
                className="text-xs font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 shrink-0"
              >
                <span>Open Lab</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Clean 3-Stat Row separated by subtle hairlines */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-[#1e222d]">
              <Link to="/courses" className="sm:pr-5 space-y-2 group block">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">Courses</span>
                  <span className="text-lg font-semibold text-white tabular-nums">{studentStats.courseProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1c212e] overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.max(4, studentStats.courseProgress)}%` }} />
                </div>
              </Link>

              <Link to="/assignments" className="sm:px-5 space-y-2 group block">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">Assignments</span>
                  <span className="text-lg font-semibold text-white tabular-nums">{studentStats.assignmentProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1c212e] overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.max(4, studentStats.assignmentProgress)}%` }} />
                </div>
              </Link>

              <Link to="/tests" className="sm:pl-5 space-y-2 group block">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">Mock Tests</span>
                  <span className="text-lg font-semibold text-white tabular-nums">{studentStats.testProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#1c212e] overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${Math.max(4, studentStats.testProgress)}%` }} />
                </div>
              </Link>
            </div>

            {/* Active Module Resume Footer */}
            <div className="pt-4 border-t border-[#1c202b] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-blue-400 shrink-0">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] text-slate-400 block">Up next in progress</span>
                  <span className="text-sm font-medium text-white truncate block">
                    {studentStats.resumeTitle} · <span className="text-blue-400 tabular-nums">{studentStats.resumeProgress}%</span>
                  </span>
                </div>
              </div>

              <Link
                to="/assignments"
                className="px-3.5 py-2 rounded-xl bg-[#161922] hover:bg-[#1c212e] border border-[#242a3a] text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors"
              >
                <Play className="w-3 h-3 fill-current text-blue-400" />
                <span>Resume</span>
              </Link>
            </div>
          </div>

          {/* Coding Practice Heatmap */}
          <PracticeStreak
            initialCurrentStreak={studentStats.currentStreak || 8}
            initialLongestStreak={studentStats.longestStreak || 8}
            initialTotalSubmissions={studentStats.correctSubmissions || 495}
          />
        </div>

        {/* RIGHT COLUMN (5 Cols): Redesigned Leaderboard Podium + Career Snapshot */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          {/* LEADERBOARD CARD (Modern Sleek 3-Pedestal Podium + Ranks 4-10) */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Cohort Leaderboard
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Top performers by verified submissions</p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#161922] border border-[#232836] text-[11px] font-medium text-slate-400">
                Top 10
              </span>
            </div>

            {/* Redesigned Architectural 3-Column Podium (2nd - 1st - 3rd) */}
            <div className="grid grid-cols-3 gap-2.5 items-end pt-2 pb-5 border-b border-[#1b202b]">
              {/* 2nd Place */}
              <div className="rounded-xl bg-[#161922] border border-[#242a3a] border-t-2 border-t-slate-300/75 p-3 text-center flex flex-col items-center justify-between min-h-[132px]">
                <span className="px-2 py-0.5 rounded-full bg-slate-400/15 text-slate-200 text-[10px] font-semibold">
                  #2
                </span>
                <div className="w-10 h-10 rounded-full bg-[#1f2534] border border-slate-400/50 flex items-center justify-center text-sm font-semibold text-slate-100 my-1.5">
                  {topStudents[1]?.initial}
                </div>
                <div className="w-full min-w-0">
                  <div className="text-xs font-medium text-slate-100 truncate">{topStudents[1]?.name}</div>
                  <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                    {topStudents[1]?.points.toLocaleString()} pts
                  </div>
                </div>
              </div>

              {/* 1st Place (Elevated Champion Card) */}
              <div className="rounded-xl bg-gradient-to-b from-amber-500/[0.09] via-[#161922] to-[#161922] border border-amber-500/30 border-t-2 border-t-amber-400 p-3 text-center flex flex-col items-center justify-between min-h-[156px]">
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-semibold inline-flex items-center gap-1">
                  <Trophy className="w-2.5 h-2.5" /> #1
                </span>
                <div className="w-12 h-12 rounded-full bg-amber-500/15 border-2 border-amber-400/80 flex items-center justify-center text-base font-semibold text-amber-200 my-1.5">
                  {topStudents[0]?.initial}
                </div>
                <div className="w-full min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-white truncate">{topStudents[0]?.name}</div>
                  <div className="text-[11px] font-medium text-amber-300 tabular-nums mt-0.5">
                    {topStudents[0]?.points.toLocaleString()} pts
                  </div>
                </div>
              </div>

              {/* 3rd Place */}
              <div className="rounded-xl bg-[#161922] border border-[#242a3a] border-t-2 border-t-orange-400/70 p-3 text-center flex flex-col items-center justify-between min-h-[124px]">
                <span className="px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-300 text-[10px] font-semibold">
                  #3
                </span>
                <div className="w-10 h-10 rounded-full bg-[#221c19] border border-orange-500/45 flex items-center justify-center text-sm font-semibold text-orange-200 my-1.5">
                  {topStudents[2]?.initial}
                </div>
                <div className="w-full min-w-0">
                  <div className="text-xs font-medium text-slate-100 truncate">{topStudents[2]?.name}</div>
                  <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                    {topStudents[2]?.points.toLocaleString()} pts
                  </div>
                </div>
              </div>
            </div>

            {/* Ranks 4 to 10 */}
            <div className="divide-y divide-[#1a1f2b] pt-2">
              {topStudents.slice(3).map((item) => (
                <div
                  key={item.rank}
                  className="py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-[#161922]/70 rounded-lg transition-colors text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 text-center font-medium text-slate-500 tabular-nums shrink-0">
                      {item.rank}
                    </span>
                    <div className="w-6 h-6 rounded-full bg-[#1b202d] text-slate-200 text-[10px] font-semibold flex items-center justify-center shrink-0">
                      {item.initial}
                    </div>
                    <span className="font-medium text-slate-200 truncate">{item.name}</span>
                  </div>
                  <span className="font-medium text-slate-300 tabular-nums shrink-0">
                    {item.points.toLocaleString()} <span className="text-[10px] text-slate-500">pts</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* COMPACT CAREER & PLACEMENTS CARD */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-white">Placements &amp; Skills</h3>
                <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                  {studentStats.eligibleDrives} eligible drives · {studentStats.appliedDrives} applied
                </p>
              </div>
              <Award className="w-4 h-4 text-blue-400 shrink-0" />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {skillsList.map((sk) => (
                <span
                  key={sk}
                  className="px-2.5 py-1 rounded-lg bg-[#161922] border border-[#232836] text-xs font-medium text-slate-200"
                >
                  {sk}
                </span>
              ))}
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400">
                Verified
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/jobs"
                className="px-3 py-2 rounded-xl bg-[#161922] hover:bg-[#1c212e] border border-[#232836] text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                <span>Drives</span>
              </Link>
              <Link
                to="/resume"
                className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <ScrollText className="w-3.5 h-3.5" />
                <span>ATS Resume</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH CLASSROOM ATTENDANCE MATRIX */}
      <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
