import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Clock,
  CheckCircle2,
  Share2,
  Briefcase,
  Star,
  ChevronRight,
  Sparkles,
  Award,
  AlertCircle,
  ExternalLink,
  Code2,
  BookOpen,
  QrCode,
  GraduationCap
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
  const [error, setError] = useState<string | null>(null);

  // Student metrics state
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

  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({});
  const [showQrModal, setShowQrModal] = useState(false);

  // Live Leaderboard data from backend database with fallback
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
    // 1. Fetch live leaderboard updated in real time from coding submissions
    api.get('/dashboard').then((dRes) => {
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
    }).catch((err) => {
      console.warn('Real-time leaderboard fetch notice:', err);
    });

    // 2. Fetch live personalized dashboard & statistics
    api.get('/student/dashboard').then((res) => {
      let map: Record<string, number> = {};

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
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  // Helper to render Segmented progress dash bars
  const renderDashBar = (percentage: number) => {
    const totalSegments = 16;
    const filledSegments = Math.round((percentage / 100) * totalSegments);

    return (
      <div className="flex items-center gap-0.5 sm:gap-1 flex-1 sm:flex-initial">
        {Array.from({ length: totalSegments }).map((_, idx) => (
          <div
            key={idx}
            className={`w-1 sm:w-1.5 h-3 sm:h-3.5 rounded-[2px] ${
              idx < filledSegments
                ? 'bg-blue-500'
                : 'bg-[#1e222d]'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading && !studentStats) {
    return <LoadingSpinner fullPage message="Loading your student learning dashboard..." />;
  }

  return (
    <div className="space-y-5 sm:space-y-6 max-w-[1440px] mx-auto pb-12">
      {/* 1. UNIFIED WORKSPACE HEADER & QUICK STATS */}
      <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left: Context Meta & Personalized Greeting */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Student Workspace
              </span>
              <span className="text-slate-600">/</span>
              <span className="uppercase tracking-wider text-slate-500">Batch 2026</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-semibold text-slate-100 tracking-tight truncate">
              Welcome back, {user?.fullName || 'Student'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Track your daily coding consistency, upcoming coursework, and placement readiness.
            </p>
          </div>

          {/* Right: Key Metric Tiles */}
          <div className="grid grid-cols-3 sm:flex sm:items-center gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#161922] border border-[#232836] flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 text-center sm:text-left">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Flame className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 font-medium block leading-tight">Streak</span>
                <span className="text-sm font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                  {studentStats.currentStreak} {studentStats.currentStreak === 1 ? 'Day' : 'Days'}
                </span>
              </div>
            </div>

            <div className="px-3.5 py-2.5 rounded-xl bg-[#161922] border border-[#232836] flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 text-center sm:text-left">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 font-medium block leading-tight">Solved</span>
                <span className="text-sm font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                  {studentStats.correctSubmissions}
                </span>
              </div>
            </div>

            <Link
              to="/courses"
              className="px-3.5 py-2.5 rounded-xl bg-[#161922] hover:bg-[#1c202c] border border-[#232836] hover:border-slate-700 flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-3 text-center sm:text-left transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-slate-400 font-medium block leading-tight">Learn</span>
                <span className="text-sm font-semibold text-slate-100 flex items-center justify-center sm:justify-start gap-0.5 whitespace-nowrap">
                  <span>Courses</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all hidden sm:inline" />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Integrated Classroom Attendance Quick Bar */}
        <div className="mt-5 pt-4 border-t border-[#1e222d] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#161922] border border-[#232836] flex items-center justify-center text-blue-400 shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-medium text-slate-200">
                  Classroom Attendance Pass
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-medium border border-emerald-500/20">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Scan your student QR pass during classroom check-in.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <Link
              to="/attendance"
              className="px-3 py-1.5 rounded-lg bg-[#161922] hover:bg-[#1c202c] text-slate-300 hover:text-white text-xs font-medium transition-colors border border-[#232836] text-center"
            >
              Attendance Log
            </Link>
            <button
              onClick={() => setShowQrModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Show QR Pass</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN DASHBOARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: My Learning, Practice Streak & Drives (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: My Learning */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-extrabold text-sm text-white">
                My Learning
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                Pick up where you left off
              </span>
            </div>

            {/* Segmented Dash Progress Bars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6 border-b border-[#1b202a]">
              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Courses</span>
                <div className="flex items-center gap-3">
                  {renderDashBar(studentStats.courseProgress)}
                  <span className="text-xs font-bold text-slate-200">{studentStats.courseProgress}%</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Assignments</span>
                <div className="flex items-center gap-3">
                  {renderDashBar(studentStats.assignmentProgress)}
                  <span className="text-xs font-bold text-slate-200">{studentStats.assignmentProgress}%</span>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 block mb-2 font-medium">Tests</span>
                <div className="flex items-center gap-3">
                  {renderDashBar(studentStats.testProgress)}
                  <span className="text-xs font-bold text-slate-200">{studentStats.testProgress}%</span>
                </div>
              </div>
            </div>

            {/* Resume In-Progress Box */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#151922] border border-[#1f2533] p-4 rounded-xl">
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-semibold uppercase text-blue-400 tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  ASSIGNMENT
                </span>
                <h4 className="text-sm font-bold text-white truncate">
                  {studentStats.resumeTitle}
                </h4>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                {/* Circular Progress Meter */}
                <div className="relative w-11 h-11 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#1e2330"
                      strokeWidth="3"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      strokeDasharray="94.2"
                      strokeDashoffset={94.2 - (94.2 * studentStats.resumeProgress) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-[10px] font-black text-white">
                    {studentStats.resumeProgress}%
                  </span>
                </div>

                <Link
                  to="/assignments"
                  className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                >
                  <span>Resume</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2: Practice Streak Heatmap (Matching Image 1) */}
          <PracticeStreak
            initialCurrentStreak={8}
            initialLongestStreak={8}
            initialTotalSubmissions={495}
          />

        </div>

        {/* RIGHT COLUMN: Leaderboard with 3D Podium & Rankings (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-base text-white">
                  Leaderboard
                </h3>
                <span className="text-xs text-slate-400">
                  Overall top performers
                </span>
              </div>
              <button
                className="p-1.5 text-slate-400 hover:text-white transition-colors"
                title="Share Leaderboard"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* 3D Podium for Top 3 */}
            <div className="pt-8 pb-4 flex items-end justify-center gap-3">
              {/* 2nd Place (Silver, Left) */}
              <div className="flex flex-col items-center flex-1 max-w-[110px]">
                {/* Silver Wreath Avatar */}
                <div className="relative mb-2 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-[#1e2430] border-2 border-slate-400 flex items-center justify-center text-slate-200 font-black text-sm shadow-md">
                    {topStudents[1].initial}
                  </div>
                  <span className="text-[10px] font-bold text-slate-200 mt-1.5 text-center truncate max-w-[90px]">
                    {topStudents[1].name}
                  </span>
                  <span className="text-[10px] font-black text-slate-400">
                    {topStudents[1].points} pts
                  </span>
                </div>

                {/* Podium Block 2 */}
                <div className="w-full h-24 rounded-t-xl bg-[#161922] border-t-2 border-slate-400/70 border-x border-[#232836] flex items-center justify-center">
                  <span className="text-2xl font-black text-slate-300">2</span>
                </div>
              </div>

              {/* 1st Place (Gold, Center, Highest) */}
              <div className="flex flex-col items-center flex-1 max-w-[120px] -mt-6">
                {/* Gold Crown + Gold Wreath Avatar */}
                <div className="relative mb-2 flex flex-col items-center">
                  <div className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 mb-0.5">
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-[#2a2415] border-2 border-amber-400 flex items-center justify-center text-amber-300 font-black text-base shadow-lg shadow-amber-500/20">
                    {topStudents[0].initial}
                  </div>
                  <span className="text-xs font-black text-white mt-1.5 text-center truncate max-w-[100px]">
                    {topStudents[0].name}
                  </span>
                  <span className="text-[10px] font-black text-amber-400">
                    {topStudents[0].points} pts
                  </span>
                </div>

                {/* Podium Block 1 */}
                <div className="w-full h-32 rounded-t-xl bg-[#161922] border-t-2 border-amber-400/80 border-x border-[#232836] flex items-center justify-center">
                  <span className="text-3xl font-black text-amber-400">1</span>
                </div>
              </div>

              {/* 3rd Place (Bronze, Right) */}
              <div className="flex flex-col items-center flex-1 max-w-[110px]">
                {/* Bronze Wreath Avatar */}
                <div className="relative mb-2 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-[#261d18] border-2 border-amber-700 flex items-center justify-center text-amber-600 font-black text-sm shadow-md">
                    {topStudents[2].initial}
                  </div>
                  <span className="text-[10px] font-bold text-slate-200 mt-1.5 text-center truncate max-w-[90px]">
                    {topStudents[2].name}
                  </span>
                  <span className="text-[10px] font-black text-slate-400">
                    {topStudents[2].points} pts
                  </span>
                </div>

                {/* Podium Block 3 */}
                <div className="w-full h-20 rounded-t-xl bg-[#161922] border-t-2 border-amber-600/60 border-x border-[#232836] flex items-center justify-center">
                  <span className="text-2xl font-black text-amber-700">3</span>
                </div>
              </div>
            </div>

            {/* Ranks 4 to 10 List */}
            <div className="divide-y divide-[#1b202a] text-xs pt-2">
              {topStudents.slice(3).map((item) => (
                <div
                  key={item.rank}
                  className="py-2.5 px-2 flex items-center justify-between hover:bg-[#151922] rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-4 font-bold text-slate-400 text-center text-xs">
                      {item.rank}
                    </span>
                    <div className="w-6 h-6 rounded-full bg-[#1e2430] text-slate-200 text-[10px] font-bold flex items-center justify-center">
                      {item.initial}
                    </div>
                    <span className="font-semibold text-slate-200">
                      {item.name}
                    </span>
                  </div>

                  <span className="font-mono font-bold text-slate-300">
                    {item.points} <span className="text-[10px] text-slate-400 font-normal">pts</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. FULL-WIDTH ATTENDANCE MATRIX (Spanning Edge-to-Edge across entire width) */}
      <div className="w-full">
        <DashboardAttendanceMatrix onOpenQrModal={() => setShowQrModal(true)} />
      </div>

      {/* 4. CAREER & SKILLS ROW (Balanced 2-Column Split) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Placement Drives Card */}
        <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm text-white">Placement Drives</h4>
            <Briefcase className="w-4 h-4 text-blue-400" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#181c26] border border-[#222837] flex items-center justify-center text-slate-300 text-lg">
                <Briefcase className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <span className="text-xl font-black text-white block leading-tight">
                  {studentStats.eligibleDrives}
                </span>
                <span className="text-xs text-slate-400">Eligible drives</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xl font-black text-white block leading-tight">
                  {studentStats.appliedDrives}
                </span>
                <span className="text-xs text-slate-400">Applied</span>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <div className="w-full bg-[#181c26] h-2 rounded-full overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full w-[5%]" />
            </div>
            <span className="text-xs text-slate-400 font-medium block mt-1.5">
              {studentStats.appliedPercent}% applied of eligible drives
            </span>
          </div>
        </div>

        {/* Skills Acquired Card */}
        <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm text-white">Skills Acquired</h4>
            <span className="text-xs text-slate-400 font-semibold">1 skill verified</span>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div>
              <h5 className="text-base font-bold text-white mb-1.5">
                {studentStats.skills}
              </h5>
              <div className="flex items-center gap-1.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>

            <span className="px-3 py-1 rounded-lg bg-[#161922] text-blue-400 text-xs font-semibold tracking-wider uppercase border border-[#232836]">
              BEGINNER
            </span>
          </div>
        </div>
      </div>

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};
