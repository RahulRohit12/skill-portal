import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Code2, Database, Globe, FileCode2, Layers, Cpu, Server, Terminal } from 'lucide-react';
import api from '../api/client';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

interface AssignmentItem {
  id: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  modulesCount: number;
  questionsCount: number;
  marksObtained: number;
  totalMarks: number;
  progressPercentage: number;
  solvedCount: number;
  remainingCount: number;
  iconType: 'java' | 'python' | 'code' | 'sql' | 'html' | 'css' | 'spring' | 'dsa' | 'default';
  status: 'IN_PROGRESS' | 'COMPLETED' | 'NOT_STARTED';
}

const DEFAULT_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 1,
    title: 'Java Quiz',
    difficulty: 'Beginner',
    modulesCount: 5,
    questionsCount: 42,
    marksObtained: 0,
    totalMarks: 210,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 42,
    iconType: 'java',
    status: 'IN_PROGRESS',
  },
  {
    id: 2,
    title: 'Java Coding Scenarios',
    difficulty: 'Intermediate',
    modulesCount: 3,
    questionsCount: 18,
    marksObtained: 0,
    totalMarks: 240,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 18,
    iconType: 'java',
    status: 'IN_PROGRESS',
  },
  {
    id: 3,
    title: 'Programming',
    difficulty: 'Intermediate',
    modulesCount: 8,
    questionsCount: 120,
    marksObtained: 70,
    totalMarks: 1585,
    progressPercentage: 6,
    solvedCount: 7,
    remainingCount: 113,
    iconType: 'code',
    status: 'IN_PROGRESS',
  },
  {
    id: 4,
    title: 'SQL',
    difficulty: 'Intermediate',
    modulesCount: 4,
    questionsCount: 20,
    marksObtained: 0,
    totalMarks: 100,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 20,
    iconType: 'sql',
    status: 'IN_PROGRESS',
  },
  {
    id: 5,
    title: 'HTML',
    difficulty: 'Beginner',
    modulesCount: 3,
    questionsCount: 10,
    marksObtained: 0,
    totalMarks: 100,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 10,
    iconType: 'html',
    status: 'IN_PROGRESS',
  },
  {
    id: 6,
    title: 'CSS',
    difficulty: 'Beginner',
    modulesCount: 3,
    questionsCount: 10,
    marksObtained: 0,
    totalMarks: 100,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 10,
    iconType: 'css',
    status: 'IN_PROGRESS',
  },
  {
    id: 7,
    title: 'Spring Framework',
    difficulty: 'Intermediate',
    modulesCount: 3,
    questionsCount: 15,
    marksObtained: 0,
    totalMarks: 75,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 15,
    iconType: 'spring',
    status: 'IN_PROGRESS',
  },
  {
    id: 8,
    title: 'Data Structures & Algorithms',
    difficulty: 'Advanced',
    modulesCount: 3,
    questionsCount: 12,
    marksObtained: 0,
    totalMarks: 200,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 12,
    iconType: 'dsa',
    status: 'IN_PROGRESS',
  },
  {
    id: 9,
    title: 'JavaScript & Web APIs',
    difficulty: 'Intermediate',
    modulesCount: 3,
    questionsCount: 15,
    marksObtained: 0,
    totalMarks: 75,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 15,
    iconType: 'code',
    status: 'IN_PROGRESS',
  },
  {
    id: 10,
    title: 'Python & Django Lab',
    difficulty: 'Intermediate',
    modulesCount: 3,
    questionsCount: 16,
    marksObtained: 0,
    totalMarks: 190,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 16,
    iconType: 'python',
    status: 'IN_PROGRESS',
  },
  {
    id: 11,
    title: 'Data Science & AI Lab',
    difficulty: 'Intermediate',
    modulesCount: 3,
    questionsCount: 22,
    marksObtained: 0,
    totalMarks: 220,
    progressPercentage: 0,
    solvedCount: 0,
    remainingCount: 22,
    iconType: 'python',
    status: 'IN_PROGRESS',
  },
];

function getAssignmentDisplayPriority(title: string): number {
  const t = (title || '').trim().toLowerCase();
  if (t === 'programming') return 0;
  if (t === 'sql' || t === 'mysql' || /\bsql\b/.test(t)) return 1;
  if (t === 'html' || t === 'html & css' || t === 'html/css' || /\bhtml\b/.test(t)) return 2;
  if (t === 'css' || /\bcss\b/.test(t)) return 3;
  return 100;
}

function sortAssignmentsByPriority(items: AssignmentItem[]): AssignmentItem[] {
  return [...items].sort((a, b) => getAssignmentDisplayPriority(a.title) - getAssignmentDisplayPriority(b.title));
}

function isAssignmentAllowedForTrack(title: string, courseTitles: string[]): boolean {
  if (courseTitles.length === 0) return true;
  const normalizedCourses = courseTitles.map((c) => c.toLowerCase());
  const hasJava = normalizedCourses.some((c) => c.includes('java') && !c.includes('script'));
  const hasPython = normalizedCourses.some(
    (c) => c.includes('python') || c.includes('django') || c.includes('data science')
  );
  const lower = (title || '').toLowerCase();
  const isJavaExclusive =
    (lower.includes('java') && !lower.includes('script')) || lower.includes('spring');
  const isPythonExclusive =
    lower.includes('python') ||
    lower.includes('django') ||
    lower.includes('data science') ||
    lower.includes('machine learning') ||
    lower.includes('analytics');

  if (isJavaExclusive && !hasJava) return false;
  if (isPythonExclusive && !hasPython) return false;
  return true;
}

export const AssignmentsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdminOrInstructor = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_INSTRUCTOR';
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() =>
    sortAssignmentsByPriority(DEFAULT_ASSIGNMENTS)
  );
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'in_progress' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/assignments').catch(() => null),
      !isAdminOrInstructor ? api.get('/courses').catch(() => null) : Promise.resolve(null),
    ])
      .then(([res, coursesRes]) => {
        const courseTitles: string[] = Array.isArray(coursesRes?.data?.data)
          ? coursesRes.data.data.map((c: any) => String(c.title || ''))
          : [];

        const rawList = res?.data?.data;
        if (Array.isArray(rawList) && rawList.length > 0) {
          const mapped: AssignmentItem[] = rawList.map((item: any, idx: number) => {
            const diff: 'Beginner' | 'Intermediate' | 'Advanced' =
              item.difficulty === 'EASY'
                ? 'Beginner'
                : item.difficulty === 'HARD'
                ? 'Advanced'
                : 'Intermediate';

            const lowerTitle = (item.title || '').toLowerCase();
            let matchedIcon: AssignmentItem['iconType'] = 'code';
            if (lowerTitle.includes('java') && !lowerTitle.includes('script')) matchedIcon = 'java';
            else if (lowerTitle.includes('python') || lowerTitle.includes('django') || lowerTitle.includes('data science') || lowerTitle.includes('machine learning')) matchedIcon = 'python';
            else if (lowerTitle.includes('sql')) matchedIcon = 'sql';
            else if (lowerTitle.includes('html')) matchedIcon = 'html';
            else if (lowerTitle.includes('css')) matchedIcon = 'css';
            else if (lowerTitle.includes('spring')) matchedIcon = 'spring';

            const totalQ = item.totalQuestions || 20;
            const solvedQ = item.solvedQuestions || 0;
            const pct = item.percentage ? Math.round(item.percentage) : totalQ > 0 ? Math.round((solvedQ / totalQ) * 100) : 0;

            return {
              id: item.id || idx + 1,
              title: item.title,
              difficulty: diff,
              modulesCount: item.totalSections || 8,
              questionsCount: totalQ,
              marksObtained: item.marksObtained || 0,
              totalMarks: item.totalMarks || 100,
              progressPercentage: pct,
              solvedCount: solvedQ,
              remainingCount: Math.max(0, totalQ - solvedQ),
              iconType: matchedIcon,
              status: pct === 100 ? 'COMPLETED' : 'IN_PROGRESS',
            };
          });

          // Merge fallback list filtered strictly by student's domain/track
          const combined = [...mapped];
          DEFAULT_ASSIGNMENTS.forEach((def) => {
            if (!combined.some((c) => c.title.toLowerCase() === def.title.toLowerCase())) {
              combined.push(def);
            }
          });
          const visibleList = isAdminOrInstructor
            ? combined
            : combined.filter((a) => isAssignmentAllowedForTrack(a.title, courseTitles));
          setAssignments(sortAssignmentsByPriority(visibleList));
        } else if (!isAdminOrInstructor && courseTitles.length > 0) {
          setAssignments(
            sortAssignmentsByPriority(
              DEFAULT_ASSIGNMENTS.filter((a) => isAssignmentAllowedForTrack(a.title, courseTitles))
            )
          );
        } else if (!isAdminOrInstructor) {
          // Default fallback still keeps domain tracks isolated conservatively (hide Python-specific when Java default)
          setAssignments(sortAssignmentsByPriority(DEFAULT_ASSIGNMENTS.filter((a) => a.id !== 10)));
        }
      })
      .finally(() => setLoading(false));
  }, [isAdminOrInstructor]);

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.difficulty.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (activeTab === 'in_progress') return a.status === 'IN_PROGRESS';
    if (activeTab === 'completed') return a.status === 'COMPLETED';
    return true;
  });

  const allCount = assignments.length;
  const inProgressCount = assignments.filter((a) => a.status === 'IN_PROGRESS').length;
  const completedCount = assignments.filter((a) => a.status === 'COMPLETED').length;

  // Aggregate stats matching screenshot
  const totalSolved = assignments.reduce((acc, a) => acc + a.solvedCount, 0);
  const totalQuestions = assignments.reduce((acc, a) => acc + a.questionsCount, 0);
  const totalMarksEarned = assignments.reduce((acc, a) => acc + a.marksObtained, 0);
  const totalAvailableMarks = assignments.reduce((acc, a) => acc + a.totalMarks, 0);
  const overallPercentage = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 29;

  const renderSubjectIcon = (type: AssignmentItem['iconType'], title: string) => {
    switch (type) {
      case 'java':
        return (
          <div className="w-10 h-10 rounded-xl bg-[#141822] border border-[#232938] flex items-center justify-center text-rose-400 font-black text-sm">
            ☕
          </div>
        );
      case 'python':
        return (
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 font-black text-xs">
            Py
          </div>
        );
      case 'sql':
        return (
          <div className="w-10 h-10 rounded-xl bg-[#141822] border border-[#232938] flex items-center justify-center text-[#00c2ff]">
            <Database className="w-5 h-5" />
          </div>
        );
      case 'html':
        return (
          <div className="w-10 h-10 rounded-xl bg-[#e34f26]/20 border border-[#e34f26]/40 flex items-center justify-center text-[#e34f26] font-bold text-xs">
            5
          </div>
        );
      case 'css':
        return (
          <div className="w-10 h-10 rounded-xl bg-[#1572b6]/20 border border-[#1572b6]/40 flex items-center justify-center text-[#1572b6] font-bold text-xs">
            3
          </div>
        );
      case 'spring':
        return (
          <div className="w-10 h-10 rounded-xl bg-emerald-950/40 border border-emerald-800/40 flex items-center justify-center text-emerald-400 text-xs font-bold">
            🌱
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 rounded-xl bg-[#141822] border border-[#232938] flex items-center justify-center text-[#00c2ff]">
            <Code2 className="w-5 h-5" />
          </div>
        );
    }
  };

  if (loading) return <LoadingSpinner fullPage message="Loading assignments..." />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Title */}
      <h1 className="text-2xl font-bold tracking-tight text-white">Assignments</h1>

      {/* Top Overall Progress Summary Card */}
      <div className="bg-[#141416] border border-[#26262a] rounded-2xl p-4 sm:p-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-center">
          {/* Col 1: Overall Progress */}
          <div className="flex flex-col justify-between pr-2 sm:pr-4 sm:border-r border-[#26262a]">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-medium text-zinc-400">Overall progress</span>
              <span className="text-xl sm:text-2xl font-semibold text-blue-400 tabular-nums">{overallPercentage}%</span>
            </div>
            <div className="mt-1.5 text-xs sm:text-sm font-semibold text-white tabular-nums">
              {totalSolved} of {(totalQuestions / 1000).toFixed(2)}k solved
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">Across {assignments.length} assignments</div>
          </div>

          {/* Col 2: Assignments Done */}
          <div className="flex flex-col justify-between px-0 sm:px-4 lg:border-r border-[#26262a]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
              <span className="text-[11px] sm:text-xs font-medium text-zinc-400 truncate">Done</span>
            </div>
            <div className="mt-1.5 text-xl sm:text-2xl font-semibold text-white tabular-nums">
              {completedCount} / {assignments.length}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">Completed sets</div>
          </div>

          {/* Col 3: Questions Attempted */}
          <div className="flex flex-col justify-between pr-2 sm:px-4 sm:border-r border-[#26262a]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0"></span>
              <span className="text-[11px] sm:text-xs font-medium text-zinc-400 truncate">Solved</span>
            </div>
            <div className="mt-1.5 text-xl sm:text-2xl font-semibold text-white tabular-nums">{totalSolved}</div>
            <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">{overallPercentage}% of total</div>
          </div>

          {/* Col 4: Marks Earned */}
          <div className="flex flex-col justify-between pl-0 lg:pl-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
              <span className="text-[11px] sm:text-xs font-medium text-zinc-400 truncate">Marks earned</span>
            </div>
            <div className="mt-1.5 text-lg sm:text-2xl font-semibold text-white tabular-nums">
              {(totalMarksEarned / 1000).toFixed(2)}k / {(totalAvailableMarks / 1000).toFixed(2)}k
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
              {totalAvailableMarks > 0 ? Math.round((totalMarksEarned / totalAvailableMarks) * 100) : 33}% of marks
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Pills */}
        <div className="flex items-center gap-1.5 bg-[#141416] p-1 rounded-xl border border-[#26262a] max-w-full overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'all'
                ? 'bg-[#1f1f24] text-white shadow-sm border border-[#2e2e35]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>All</span>
            <span className="text-[10px] bg-[#26262c] px-1.5 py-0.2 rounded-full text-zinc-300 font-bold">
              {allCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('in_progress')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'in_progress'
                ? 'bg-[#1f1f24] text-white shadow-sm border border-[#2e2e35]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>In progress</span>
            <span className="text-[10px] bg-[#26262c] px-1.5 py-0.2 rounded-full text-zinc-300 font-bold">
              {inProgressCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'completed'
                ? 'bg-[#1f1f24] text-white shadow-sm border border-[#2e2e35]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>Completed</span>
            <span className="text-[10px] bg-[#26262c] px-1.5 py-0.2 rounded-full text-zinc-300 font-bold">
              {completedCount}
            </span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assignments"
            className="w-full bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Assignments Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAssignments.map((ass) => (
          <Link
            key={ass.id}
            to={`/assignments/${ass.id}`}
            className="bg-white dark:bg-[#111113] hover:bg-slate-50 dark:hover:bg-[#16161a] border border-slate-200 dark:border-[#1f1f24] hover:border-blue-500/40 transition-all duration-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between group"
          >
            <div>
              {/* Header: Icon + Title + Difficulty Badge */}
              <div className="flex items-start gap-3">
                {renderSubjectIcon(ass.iconType, ass.title)}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm sm:text-base text-white group-hover:text-blue-400 transition-colors truncate">
                    {ass.title}
                  </h3>
                  <div className="mt-1">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider inline-block ${
                        ass.difficulty === 'Beginner'
                          ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800/50'
                          : ass.difficulty === 'Intermediate'
                          ? 'bg-amber-950/70 text-amber-400 border border-amber-800/50'
                          : 'bg-rose-950/70 text-rose-400 border border-rose-800/50'
                      }`}
                    >
                      {ass.difficulty}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats: Modules | Questions | Marks */}
              <div className="grid grid-cols-3 gap-2 py-4 my-4 border-y border-[#1a1f2c] text-center">
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Modules</div>
                  <div className="text-base font-bold text-white mt-0.5">{ass.modulesCount}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Questions</div>
                  <div className="text-base font-bold text-white mt-0.5">{ass.questionsCount}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Marks</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {ass.marksObtained} <span className="text-slate-500 font-normal">/ {ass.totalMarks}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Bar & Solved Details */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium">Progress</span>
                <span className="font-bold text-zinc-900 dark:text-white">{ass.progressPercentage}%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-200 dark:bg-[#242428] rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 dark:bg-white rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, ass.progressPercentage))}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs mt-2 text-slate-400">
                <span>{ass.solvedCount} solved</span>
                <span className="text-slate-500">{ass.remainingCount} remaining</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

