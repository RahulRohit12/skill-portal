import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  PieChart,
  Users,
  GraduationCap,
  FileCheck2,
  Code2,
  CalendarCheck,
  Award,
  Search,
  RefreshCw,
  Download,
  TrendingUp,
  CheckCircle2,
  Layers,
  Globe,
  Video,
  ArrowUpDown,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/client';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface DomainAnalyticsItem {
  courseId: number;
  domainTitle: string;
  studentCount: number;
  activeStudents: number;
  batchesCount: number;
  avgPoints: number;
  avgAttendance: number;
  totalSolvedQuestions: number;
}

interface BatchAnalyticsItem {
  batchId: number;
  batchName: string;
  batchCode: string;
  domainTitle: string;
  studentCount: number;
  avgPoints: number;
  avgAttendance: number;
  solvedQuestions: number;
}

interface AssignmentAnalyticsItem {
  assignmentId: number;
  title: string;
  difficulty: string;
  totalQuestions: number;
  studentsStarted: number;
  studentsCompleted: number;
  totalSolvedSubmissions: number;
  completionRate: number;
}

interface StudentProgressItem {
  userId: number;
  studentId: number;
  name: string;
  email: string;
  studentIdNumber: string;
  courseId: number;
  domainTitle: string;
  batchId: number;
  batchName: string;
  status: string;
  points: number;
  solvedQuestions: number;
  programmingSolved: number;
  htmlCssSolved: number;
  assignmentsCompleted: number;
  videosCompleted: number;
  testsTaken: number;
  avgTestScore: number;
  attendancePercentage: number;
  overallProgressPct: number;
}

interface AdminAnalyticsResponse {
  totalStudents: number;
  activeStudents: number;
  totalDomains: number;
  totalBatches: number;
  totalAssignments: number;
  totalQuestions: number;
  totalSolvedSubmissions: number;
  overallCompletionRate: number;
  averageAttendance: number;
  averageTestScore: number;
  domainBreakdown: DomainAnalyticsItem[];
  batchBreakdown: BatchAnalyticsItem[];
  assignmentProgress: AssignmentAnalyticsItem[];
  studentProgress: StudentProgressItem[];
}

const CHART_PALETTE = [
  '#2563eb',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#0284c7',
  '#f97316',
  '#6366f1',
];

export const AdminAnalyticsTab: React.FC = () => {
  const [data, setData] = useState<AdminAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [barMode, setBarMode] = useState<'DOMAIN' | 'BATCH'>('DOMAIN');
  const [hoveredDomainIdx, setHoveredDomainIdx] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'progress' | 'points' | 'solved' | 'attendance' | 'name'>('progress');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/analytics', { skipCache: true } as any);
      setData(res.data?.data || null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to load analytics report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const domainOptions = useMemo(() => {
    if (!data) return [];
    const set = new Set<string>();
    data.domainBreakdown.forEach((d) => d.domainTitle && set.add(d.domainTitle));
    data.studentProgress.forEach((s) => s.domainTitle && set.add(s.domainTitle));
    return Array.from(set);
  }, [data]);

  const batchOptions = useMemo(() => {
    if (!data) return [];
    return data.batchBreakdown.filter(
      (b) => selectedDomain === 'ALL' || b.domainTitle === selectedDomain
    );
  }, [data, selectedDomain]);

  const filteredStudents = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.studentProgress
      .filter((s) => {
        if (selectedDomain !== 'ALL' && s.domainTitle !== selectedDomain) return false;
        if (selectedBatch !== 'ALL' && s.batchName !== selectedBatch) return false;
        if (q) {
          const hit =
            s.name.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q) ||
            (s.studentIdNumber || '').toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'progress') diff = a.overallProgressPct - b.overallProgressPct;
        else if (sortBy === 'points') diff = a.points - b.points;
        else if (sortBy === 'solved') diff = a.solvedQuestions - b.solvedQuestions;
        else if (sortBy === 'attendance') diff = a.attendancePercentage - b.attendancePercentage;
        else diff = a.name.localeCompare(b.name);
        return sortAsc ? diff : -diff;
      });
  }, [data, selectedDomain, selectedBatch, searchQuery, sortBy, sortAsc]);

  // SVG Donut Calculations for Domain Distribution
  const domainSegments = useMemo(() => {
    const items = data?.domainBreakdown || [];
    const total = items.reduce((acc, i) => acc + i.studentCount, 0);
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let cumulativePct = 0;

    return {
      total,
      radius,
      circumference,
      slices: items.map((item, idx) => {
        const pct = total > 0 ? (item.studentCount / total) * 100 : 0;
        const dashLength = (pct / 100) * circumference;
        const dashOffset = -((cumulativePct / 100) * circumference);
        cumulativePct += pct;
        return {
          ...item,
          pct: Math.round(pct * 10) / 10,
          color: CHART_PALETTE[idx % CHART_PALETTE.length],
          dashArray: `${dashLength} ${circumference}`,
          dashOffset,
        };
      }),
    };
  }, [data]);

  // Progress Tiers across filtered students
  const progressTiers = useMemo(() => {
    const total = filteredStudents.length || 1;
    const top = filteredStudents.filter((s) => s.overallProgressPct >= 75).length;
    const mid = filteredStudents.filter((s) => s.overallProgressPct >= 40 && s.overallProgressPct < 75).length;
    const low = filteredStudents.filter((s) => s.overallProgressPct > 0 && s.overallProgressPct < 40).length;
    const zero = filteredStudents.filter((s) => s.overallProgressPct === 0).length;

    const totalProg = filteredStudents.reduce((acc, s) => acc + s.programmingSolved, 0);
    const totalWeb = filteredStudents.reduce((acc, s) => acc + s.htmlCssSolved, 0);
    const totalVids = filteredStudents.reduce((acc, s) => acc + s.videosCompleted, 0);
    const totalTests = filteredStudents.reduce((acc, s) => acc + s.testsTaken, 0);

    return {
      totalCount: filteredStudents.length,
      tiers: [
        { label: 'Top Performers (75%+)', count: top, pct: Math.round((top / total) * 100), color: 'bg-emerald-500', text: 'text-emerald-400' },
        { label: 'On Track (40% – 74%)', count: mid, pct: Math.round((mid / total) * 100), color: 'bg-[#00c2ff]', text: 'text-[#00c2ff]' },
        { label: 'Getting Started (1% – 39%)', count: low, pct: Math.round((low / total) * 100), color: 'bg-amber-500', text: 'text-amber-400' },
        { label: 'Not Started (0%)', count: zero, pct: Math.round((zero / total) * 100), color: 'bg-slate-600', text: 'text-slate-400' },
      ],
      activitySplit: [
        { label: 'Programming Qs Solved', value: totalProg, icon: Code2, color: 'bg-[#00c2ff]' },
        { label: 'HTML / CSS Labs Solved', value: totalWeb, icon: Globe, color: 'bg-emerald-500' },
        { label: 'Course Videos Watched', value: totalVids, icon: Video, color: 'bg-amber-500' },
        { label: 'Tests Submitted', value: totalTests, icon: Award, color: 'bg-violet-500' },
      ],
    };
  }, [filteredStudents]);

  const handleSort = (key: typeof sortBy) => {
    if (sortBy === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(key);
      setSortAsc(key === 'name');
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Student ID',
      'Name',
      'Email',
      'Domain',
      'Batch',
      'Status',
      'Overall Progress %',
      'Programming Solved',
      'HTML/CSS Solved',
      'Total Solved Questions',
      'Assignments Active',
      'Videos Completed',
      'Tests Taken',
      'Avg Test Score %',
      'Attendance %',
      'Total Points',
    ];
    const rows = filteredStudents.map((s) => [
      s.studentIdNumber,
      `"${s.name.replace(/"/g, '""')}"`,
      s.email,
      `"${s.domainTitle}"`,
      `"${s.batchName}"`,
      s.status,
      s.overallProgressPct,
      s.programmingSolved,
      s.htmlCssSolved,
      s.solvedQuestions,
      s.assignmentsCompleted,
      s.videosCompleted,
      s.testsTaken,
      s.avgTestScore,
      s.attendancePercentage,
      s.points,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillex-progress-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <LoadingSpinner message="Aggregating domain, assignment, and student progress graphs..." />;
  }

  if (error || !data) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
        <p className="text-sm font-bold text-slate-800 dark:text-white">{error || 'No analytics data available'}</p>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 rounded-xl bg-[#00c2ff] text-slate-950 font-bold text-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  const maxBarStudents = Math.max(
    1,
    ...(barMode === 'DOMAIN'
      ? data.domainBreakdown.map((d) => d.studentCount)
      : data.batchBreakdown.map((b) => b.studentCount))
  );

  const maxActivityValue = Math.max(1, ...progressTiers.activitySplit.map((a) => a.value));

  return (
    <div className="space-y-6">
      {/* 1. Top KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Students</span>
            <Users className="w-4 h-4 text-[#00c2ff]" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{data.totalStudents}</div>
          <div className="text-[11px] font-bold text-emerald-500 mt-0.5">
            {data.activeStudents} Active ({data.totalStudents > 0 ? Math.round((data.activeStudents / data.totalStudents) * 100) : 0}%)
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Domains & Batches</span>
            <GraduationCap className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{data.totalDomains}</div>
          <div className="text-[11px] font-semibold text-cyan-600 dark:text-[#00c2ff] mt-0.5">
            Across {data.totalBatches} Batches
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Assignment Avg</span>
            <FileCheck2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {data.overallCompletionRate}%
          </div>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            {data.totalAssignments} Tracks Active
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Solved Tasks</span>
            <Code2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
            {data.totalSolvedSubmissions}
          </div>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            {data.totalQuestions} Total Questions
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Avg Attendance</span>
            <CalendarCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {data.averageAttendance}%
          </div>
          <div className="text-[11px] font-semibold text-emerald-500 mt-0.5">QR + Manual Avg</div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>Avg Test Score</span>
            <Award className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-black text-violet-600 dark:text-violet-400 mt-1">
            {data.averageTestScore}%
          </div>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">Evaluated Tests</div>
        </div>
      </div>

      {/* 2. Domain Distribution Donut + Domain/Batch Headcount Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Chart: Students across Domains */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-[#00c2ff]" />
                <span>Students by Domain</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                How many learners are enrolled in each domain track
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/10 text-[#00c2ff] border border-cyan-500/20">
              {domainSegments.slices.length} Domains
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 py-2">
            {/* Interactive SVG Donut */}
            <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={domainSegments.radius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-100 dark:text-[#1b2230]"
                  strokeWidth="20"
                />
                {domainSegments.slices.map((slice, idx) => (
                  <circle
                    key={slice.courseId}
                    cx="80"
                    cy="80"
                    r={domainSegments.radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={hoveredDomainIdx === idx ? '24' : '20'}
                    strokeDasharray={slice.dashArray}
                    strokeDashoffset={slice.dashOffset}
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredDomainIdx(idx)}
                    onMouseLeave={() => setHoveredDomainIdx(null)}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {hoveredDomainIdx !== null && domainSegments.slices[hoveredDomainIdx]
                    ? domainSegments.slices[hoveredDomainIdx].studentCount
                    : domainSegments.total}
                </span>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mt-1 truncate max-w-[100px]">
                  {hoveredDomainIdx !== null && domainSegments.slices[hoveredDomainIdx]
                    ? domainSegments.slices[hoveredDomainIdx].domainTitle
                    : 'Enrolled'}
                </span>
              </div>
            </div>

            {/* Domain Legend + Quick Numbers */}
            <div className="flex-1 w-full space-y-2 max-h-56 overflow-y-auto pr-1">
              {domainSegments.slices.map((slice, idx) => (
                <div
                  key={slice.courseId}
                  onMouseEnter={() => setHoveredDomainIdx(idx)}
                  onMouseLeave={() => setHoveredDomainIdx(null)}
                  onClick={() => {
                    setSelectedDomain(selectedDomain === slice.domainTitle ? 'ALL' : slice.domainTitle);
                    setSelectedBatch('ALL');
                  }}
                  className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 text-xs ${
                    selectedDomain === slice.domainTitle || hoveredDomainIdx === idx
                      ? 'bg-slate-50 dark:bg-[#171e2b] border-[#00c2ff]/50'
                      : 'bg-transparent border-slate-100 dark:border-[#1c2331]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">{slice.domainTitle}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-black text-slate-900 dark:text-white">{slice.studentCount}</span>
                    <span className="text-[10px] font-mono text-slate-400">({slice.pct}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Bar Chart: Domain & Batch Comparison */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                <span>{barMode === 'DOMAIN' ? 'Domain Enrollment & Solved Questions' : 'Batch Headcount & Engagement'}</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Compare student count, solved coding exercises, and average attendance
              </p>
            </div>

            <div className="flex items-center bg-slate-100 dark:bg-[#171d29] p-0.5 rounded-xl border border-slate-200 dark:border-[#242c3d] self-start">
              <button
                onClick={() => setBarMode('DOMAIN')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  barMode === 'DOMAIN'
                    ? 'bg-[#00c2ff] text-slate-950 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                By Domain
              </button>
              <button
                onClick={() => setBarMode('BATCH')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  barMode === 'BATCH'
                    ? 'bg-[#00c2ff] text-slate-950 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                By Sub-Batch
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {barMode === 'DOMAIN' ? (
              data.domainBreakdown.map((d, idx) => {
                const widthPct = Math.max(6, Math.round((d.studentCount / maxBarStudents) * 100));
                return (
                  <div key={d.courseId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-slate-800 dark:text-white truncate">{d.domainTitle}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-[#1a2232] text-slate-500 dark:text-slate-400 font-semibold shrink-0">
                          {d.batchesCount} {d.batchesCount === 1 ? 'Batch' : 'Batches'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] shrink-0">
                        <span className="font-black text-slate-900 dark:text-white">{d.studentCount} students</span>
                        <span className="text-emerald-500 font-bold">{d.totalSolvedQuestions} solved</span>
                        <span className="text-amber-500 font-semibold hidden sm:inline">{d.avgAttendance}% att.</span>
                      </div>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-[#181f2c] overflow-hidden flex items-center">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${d.studentCount > 0 ? widthPct : 0}%`,
                          backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : data.batchBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No batches configured yet.</p>
            ) : (
              data.batchBreakdown.map((b, idx) => {
                const widthPct = Math.max(6, Math.round((b.studentCount / maxBarStudents) * 100));
                return (
                  <div key={b.batchId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-slate-800 dark:text-white truncate">{b.batchName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-[#00c2ff] font-bold shrink-0">
                          {b.domainTitle}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] shrink-0">
                        <span className="font-black text-slate-900 dark:text-white">{b.studentCount} students</span>
                        <span className="text-emerald-500 font-bold">{b.solvedQuestions} solved</span>
                        <span className="text-amber-500 font-semibold hidden sm:inline">{b.avgAttendance}% att.</span>
                      </div>
                    </div>
                    <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-[#181f2c] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${b.studentCount > 0 ? widthPct : 0}%`,
                          backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 3. Assignment Completion Graph + Student Performance Tier Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Assignment Progress Graph */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#00c2ff]" />
                <span>Assignment Completion Across Tracks</span>
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                How many students started, solved tasks, and completed Programming, HTML, CSS, SQL, Java & DSA
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400">{data.assignmentProgress.length} Assignments</span>
          </div>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {data.assignmentProgress.map((assign) => {
              const startedPct =
                data.totalStudents > 0 ? Math.min(100, Math.round((assign.studentsStarted / data.totalStudents) * 100)) : 0;
              return (
                <div
                  key={assign.assignmentId}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1118] border border-slate-100 dark:border-[#1d2433] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                        {assign.title}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-[#1a2232] text-slate-600 dark:text-slate-300">
                        {assign.totalQuestions} Qs
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-semibold">
                      <span className="text-sky-600 dark:text-[#38bdf8]">
                        {assign.studentsStarted} Started
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {assign.studentsCompleted} Completed
                      </span>
                      <span className="text-amber-500 font-mono">
                        {assign.totalSolvedSubmissions} Solves
                      </span>
                      <span className="font-black text-slate-900 dark:text-white">{assign.completionRate}%</span>
                    </div>
                  </div>

                  {/* Dual Layered Progress Bar */}
                  <div className="relative h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#1b2230] overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 bg-sky-400/35 rounded-full transition-all duration-700"
                      style={{ width: `${startedPct}%` }}
                      title={`${startedPct}% students started`}
                    />
                    <div
                      className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#00c2ff] to-emerald-400 rounded-full transition-all duration-700"
                      style={{ width: `${assign.completionRate}%` }}
                      title={`${assign.completionRate}% assignment completion`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance Tiers & Activity Breakdown */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-5">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-500" />
              <span>Student Mastery Distribution</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Filtered cohort ({progressTiers.totalCount} students) grouped by overall completion score
            </p>
          </div>

          <div className="space-y-3">
            {progressTiers.tiers.map((tier) => (
              <div key={tier.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{tier.label}</span>
                  <span className={`font-black ${tier.text}`}>
                    {tier.count} ({tier.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#19202e] overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${tier.color}`} style={{ width: `${tier.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-[#1f2633] space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cohort Activity Totals
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {progressTiers.activitySplit.map((act) => {
                const Icon = act.icon;
                const barW = Math.round((act.value / maxActivityValue) * 100);
                return (
                  <div
                    key={act.label}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-[#0d1118] border border-slate-100 dark:border-[#1d2433] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-3.5 h-3.5 text-[#00c2ff]" />
                      <span className="text-base font-black text-slate-900 dark:text-white">{act.value}</span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                      {act.label}
                    </p>
                    <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-[#1b2230] overflow-hidden">
                      <div className={`h-full ${act.color}`} style={{ width: `${barW}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Filterable Student Progress & Completion Leaderboard Table */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00c2ff]" />
              <span>Detailed Student Progress Tracker</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Showing {filteredStudents.length} of {data.studentProgress.length} students across domains, coding, HTML/CSS labs, tests & attendance
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:flex-none min-w-[190px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, ID, email..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:border-[#00c2ff]"
              />
            </div>

            <select
              value={selectedDomain}
              onChange={(e) => {
                setSelectedDomain(e.target.value);
                setSelectedBatch('ALL');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-800 dark:text-slate-200 outline-none focus:border-[#00c2ff]"
            >
              <option value="ALL">All Domains ({domainOptions.length})</option>
              {domainOptions.map((dom) => (
                <option key={dom} value={dom}>
                  {dom}
                </option>
              ))}
            </select>

            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-800 dark:text-slate-200 outline-none focus:border-[#00c2ff]"
            >
              <option value="ALL">All Batches ({batchOptions.length})</option>
              {batchOptions.map((b) => (
                <option key={b.batchId} value={b.batchName}>
                  {b.batchName}
                </option>
              ))}
            </select>

            <button
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={fetchAnalytics}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-[#242c3d] text-slate-500 hover:text-white hover:bg-[#19202e] transition-colors"
              title="Refresh Progress Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1f2633] text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3 cursor-pointer hover:text-[#00c2ff]" onClick={() => handleSort('name')}>
                  <span className="inline-flex items-center gap-1">Student <ArrowUpDown className="w-3 h-3" /></span>
                </th>
                <th className="py-2.5 px-3">Domain & Batch</th>
                <th className="py-2.5 px-3 cursor-pointer hover:text-[#00c2ff]" onClick={() => handleSort('progress')}>
                  <span className="inline-flex items-center gap-1">Overall Progress <ArrowUpDown className="w-3 h-3" /></span>
                </th>
                <th className="py-2.5 px-3 cursor-pointer hover:text-[#00c2ff]" onClick={() => handleSort('solved')}>
                  <span className="inline-flex items-center gap-1">Programming <ArrowUpDown className="w-3 h-3" /></span>
                </th>
                <th className="py-2.5 px-3">HTML / CSS</th>
                <th className="py-2.5 px-3">Assignments</th>
                <th className="py-2.5 px-3">Videos</th>
                <th className="py-2.5 px-3">Tests Avg</th>
                <th className="py-2.5 px-3 cursor-pointer hover:text-[#00c2ff]" onClick={() => handleSort('attendance')}>
                  <span className="inline-flex items-center gap-1">Attendance <ArrowUpDown className="w-3 h-3" /></span>
                </th>
                <th className="py-2.5 pl-3 text-right cursor-pointer hover:text-[#00c2ff]" onClick={() => handleSort('points')}>
                  <span className="inline-flex items-center gap-1 justify-end">Points <ArrowUpDown className="w-3 h-3" /></span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#19202e]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    No students match the selected Domain/Batch filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => (
                  <tr key={st.userId} className="hover:bg-slate-50/70 dark:hover:bg-[#161c28] transition-colors">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-slate-900 dark:text-white">{st.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {st.studentIdNumber} · {st.email}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-cyan-600 dark:text-[#38bdf8]">{st.domainTitle}</div>
                      <div className="text-[10px] text-slate-400">{st.batchName}</div>
                    </td>
                    <td className="py-3 px-3 min-w-[140px]">
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span className="text-slate-900 dark:text-white">{st.overallProgressPct}%</span>
                        <span className="text-[10px] text-slate-400">{st.solvedQuestions} Qs</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#1f2633] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#00c2ff] to-emerald-400"
                          style={{ width: `${st.overallProgressPct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                      {st.programmingSolved}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {st.htmlCssSolved}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300">
                      {st.assignmentsCompleted} active
                    </td>
                    <td className="py-3 px-3 font-mono text-amber-600 dark:text-amber-400">
                      {st.videosCompleted}
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-violet-600 dark:text-violet-400">{st.avgTestScore}%</span>
                      <span className="text-[10px] text-slate-400 ml-1">({st.testsTaken})</span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`font-bold px-2 py-0.5 rounded-full text-[11px] ${
                          st.attendancePercentage >= 75
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : st.attendancePercentage >= 50
                            ? 'bg-amber-500/15 text-amber-500'
                            : 'bg-rose-500/15 text-rose-500'
                        }`}
                      >
                        {st.attendancePercentage}%
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right font-black text-slate-900 dark:text-white">
                      {st.points}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
