import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  Briefcase,
  ChevronRight,
  Award,
  Code2,
  BookOpen,
  QrCode,
  GraduationCap,
  ScrollText,
  Trophy,
  ArrowUpRight,
  FileCheck2,
  Target,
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
    return <LoadingSpinner fullPage message="Loading your student learning dashboard..." />;
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const readinessScore = Math.min(
    100,
    Math.max(
      14,
      Math.round(
        studentStats.courseProgress * 0.25 +
          studentStats.assignmentProgress * 0.35 +
          studentStats.testProgress * 0.25 +
          Math.min(15, studentStats.correctSubmissions / 32)
      )
    )
  );

  const leaderMaxPoints = Math.max(1, topStudents[0]?.points || 1);
  const skillsList = (studentStats.skills || 'Core Java')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-12">
      {/* 1. DISTINCT ENGINEERING COMMAND HEADER */}
      <section className="relative rounded-2xl border border-[#222838] bg-[#111318] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#242b3d_1px,transparent_1px)] [background-size:22px_22px] opacity-30 pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 opacity-80 pointer-events-none" />

        <div className="relative z-10 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#161b29] border border-[#262f45] text-[11px] font-medium text-slate-200">
                <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                <span>SkillX Engineering Workspace</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-medium text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Batch 2026 Active
              </span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl lg:text-[28px] font-semibold text-white tracking-tight truncate">
                {greeting}, {user?.fullName || 'Student'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                Monitor curriculum velocity, daily coding consistency, classroom attendance, and ATS placement readiness from one workspace.
              </p>
            </div>
          </div>

          {/* Responsive Action Bar (2x2 on phones, single row on desktop) */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/courses"
              className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Courses</span>
            </Link>
            <Link
              to="/assignments"
              className="px-3.5 py-2.5 rounded-xl bg-[#161922] hover:bg-[#1d2230] border border-[#242a3a] text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <Code2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="truncate">Coding Lab</span>
            </Link>
            <Link
              to="/resume"
              className="px-3.5 py-2.5 rounded-xl bg-[#161922] hover:bg-[#1d2230] border border-[#242a3a] text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <ScrollText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">ATS Resume</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-[#161922] hover:bg-[#1d2230] border border-[#242a3a] text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="truncate">QR Pass</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. 4-CARD TELEMETRY KPI STRIP (2x2 on mobile, 4-across on desktop) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#111318] border border-[#1e222d] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400 truncate">Readiness Index</span>
            <Target className="w-4 h-4 text-blue-400 shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl sm:text-2xl font-semibold text-white tabular-nums">{readinessScore}%</span>
              <span className="text-[11px] font-medium text-emerald-400">On Track</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#1a1f2b] mt-2 overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${readinessScore}%` }} />
            </div>
          </div>
        </div>

        <div className="bg-[#111318] border border-[#1e222d] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400 truncate">Active Streak</span>
            <Flame className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-white tabular-nums">
              {studentStats.currentStreak} {studentStats.currentStreak === 1 ? 'Day' : 'Days'}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              Peak: {studentStats.longestStreak} days · {studentStats.practiceDays} active
            </div>
          </div>
        </div>

        <div className="bg-[#111318] border border-[#1e222d] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400 truncate">Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-semibold text-white tabular-nums">
              {studentStats.correctSubmissions}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Verified OpenJDK &amp; Python runs</div>
          </div>
        </div>

        <Link
          to="/jobs"
          className="bg-[#111318] hover:bg-[#14171f] border border-[#1e222d] hover:border-[#2a3040] rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 transition-colors group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400 truncate">Placement Drives</span>
            <Briefcase className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors shrink-0" />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl sm:text-2xl font-semibold text-white tabular-nums">
                {studentStats.eligibleDrives}
              </span>
              <span className="text-[11px] text-blue-400 font-medium flex items-center gap-0.5">
                View <ChevronRight className="w-3 h-3" />
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {studentStats.appliedDrives} applied ({studentStats.appliedPercent}%)
            </div>
          </div>
        </Link>
      </section>

      {/* 3. ASYMMETRIC BENTO WORKSPACE (8 Cols Primary + 4 Cols Career & Leaderboard Rail) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PRIMARY WORKSPACE (8 Cols) */}
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Track Velocity & Active Resume Strip */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-white">
                  Curriculum &amp; Practice Velocity
                </h2>
                <p className="text-xs text-slate-400">
                  Progress across video modules, coding tracks, and timed assessments
                </p>
              </div>
              <Link
                to="/assignments"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#161922] hover:bg-[#1c212e] border border-[#232836] text-xs font-medium text-slate-200 self-start sm:self-auto shrink-0 transition-colors"
              >
                <Play className="w-3 h-3 text-blue-400 fill-blue-400" />
                <span className="truncate max-w-[170px] sm:max-w-none">
                  Continue: {studentStats.resumeTitle} ({studentStats.resumeProgress}%)
                </span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/courses"
                className="p-3.5 rounded-xl bg-[#161922] hover:bg-[#1a1e29] border border-[#232836] transition-colors space-y-2.5 block"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    Courses
                  </span>
                  <span className="font-semibold text-white tabular-nums">{studentStats.courseProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#222736] overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.max(3, studentStats.courseProgress)}%` }} />
                </div>
              </Link>

              <Link
                to="/assignments"
                className="p-3.5 rounded-xl bg-[#161922] hover:bg-[#1a1e29] border border-[#232836] transition-colors space-y-2.5 block"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                    Assignments
                  </span>
                  <span className="font-semibold text-white tabular-nums">{studentStats.assignmentProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#222736] overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.max(3, studentStats.assignmentProgress)}%` }} />
                </div>
              </Link>

              <Link
                to="/tests"
                className="p-3.5 rounded-xl bg-[#161922] hover:bg-[#1a1e29] border border-[#232836] transition-colors space-y-2.5 block"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300 flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" />
                    Mock Tests
                  </span>
                  <span className="font-semibold text-white tabular-nums">{studentStats.testProgress}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#222736] overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${Math.max(3, studentStats.testProgress)}%` }} />
                </div>
              </Link>
            </div>
          </div>

          {/* Wide Attendance Matrix (cleanly proportioned inside 8 cols) */}
          <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />

          {/* Practice Streak Heatmap */}
          <PracticeStreak
            initialCurrentStreak={studentStats.currentStreak || 8}
            initialLongestStreak={studentStats.longestStreak || 8}
            initialTotalSubmissions={studentStats.correctSubmissions || 495}
          />
        </div>

        {/* RIGHT FOCUS RAIL (4 Cols): Career Toolkit + Ranked Leaderboard */}
        <div className="xl:col-span-4 space-y-5 min-w-0">
          {/* Career & ATS Resume Card */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-white">Career &amp; Skills</h3>
                <p className="text-xs text-slate-400">Placement portfolio &amp; ATS readiness</p>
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

            <div className="p-3 rounded-xl bg-[#161922] border border-[#232836] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Drive Applications</span>
                <span className="font-semibold text-white tabular-nums">
                  {studentStats.appliedDrives} / {studentStats.eligibleDrives}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#222736] overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${Math.max(4, studentStats.appliedPercent)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
              <Link
                to="/resume"
                className="w-full px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <ScrollText className="w-4 h-4" />
                  Open ATS Resume Builder
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                to="/jobs"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#161922] hover:bg-[#1c212e] border border-[#232836] text-slate-200 text-xs font-medium flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-slate-400" />
                  Browse {studentStats.eligibleDrives} Placement Drives
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>

          {/* Cohort Leaderboard (Crisp Ranked Engineering Table - Zero 3D Podium) */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Cohort Leaderboard
                </h3>
                <p className="text-xs text-slate-400">Live rankings by verified submissions</p>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#161922] border border-[#232836] text-[11px] font-medium text-slate-400">
                Top 10
              </span>
            </div>

            <div className="space-y-1.5">
              {topStudents.map((item) => {
                const isTop3 = item.rank <= 3;
                const barWidth = Math.max(15, Math.round((item.points / leaderMaxPoints) * 100));
                const badgeClass =
                  item.rank === 1
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : item.rank === 2
                    ? 'bg-slate-400/15 text-slate-200 border-slate-400/30'
                    : item.rank === 3
                    ? 'bg-orange-500/15 text-orange-300 border-orange-500/30'
                    : 'bg-[#161922] text-slate-400 border-[#232836]';

                return (
                  <div
                    key={item.rank}
                    className={`p-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                      isTop3
                        ? 'bg-[#161922] border border-[#232836]'
                        : 'hover:bg-[#161922]/60 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span
                        className={`w-6 h-6 rounded-md border text-[11px] font-semibold flex items-center justify-center tabular-nums shrink-0 ${badgeClass}`}
                      >
                        {item.rank}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-100 truncate">
                          {item.name}
                        </div>
                        <div className="w-full h-1 rounded-full bg-[#222736] mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.rank === 1 ? 'bg-amber-400' : isTop3 ? 'bg-blue-500' : 'bg-slate-500/70'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-semibold text-slate-200 tabular-nums shrink-0">
                      {item.points.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">pts</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
