import React from 'react';
import {
  Users,
  GraduationCap,
  FolderTree,
  FileCheck2,
  FileSpreadsheet,
  FileQuestion,
  Code2,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { AdminOverview } from '../../types';

interface AdminOverviewTabProps {
  overview: AdminOverview;
  onNavigateTab: (tab: string) => void;
  onRefresh: () => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  overview,
  onNavigateTab,
  onRefresh,
}) => {
  const recentSubmissions = overview.recentSubmissions || [];
  const upcomingTests = overview.upcomingTests || [];
  const upcomingAssignments = overview.upcomingAssignments || [];

  const cardSurface =
    'p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-1 transition-all';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Students */}
        <div
          onClick={() => onNavigateTab('students')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Students</span>
            <Users className="w-4 h-4 text-[#00c2ff] group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {overview.totalStudents ?? 0}
          </div>
          <span className="text-[11px] font-bold text-emerald-500">
            {overview.activeStudents ?? 0} Active Learners
          </span>
        </div>

        {/* Domains & Batches */}
        <div
          onClick={() => onNavigateTab('batches')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Domains & Batches</span>
            <GraduationCap className="w-4 h-4 text-[#00c2ff] group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {overview.totalBatches ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-cyan-600 dark:text-[#00c2ff]">
            {overview.averageAttendance ? `${overview.averageAttendance}% Avg Att.` : 'Active Batches'}
          </span>
        </div>

        {/* Domains / Courses */}
        <div
          onClick={() => onNavigateTab('courses')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Domains (Courses)</span>
            <FolderTree className="w-4 h-4 text-[#38bdf8] group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-[#38bdf8]">
            {overview.totalCourses ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Tracks Configured</span>
        </div>

        {/* Assignments */}
        <div
          onClick={() => onNavigateTab('assignments')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Assignments</span>
            <FileCheck2 className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {overview.totalAssignments ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            {overview.assignmentCompletionRate ? `${overview.assignmentCompletionRate}% Done` : 'Published Labs'}
          </span>
        </div>

        {/* Tests */}
        <div
          onClick={() => onNavigateTab('tests')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Assessments</span>
            <FileSpreadsheet className="w-4 h-4 text-amber-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400">
            {overview.totalTests ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {overview.averageTestScore ? `${overview.averageTestScore}% Avg Marks` : 'Server-Timed'}
          </span>
        </div>

        {/* Question Bank */}
        <div
          onClick={() => onNavigateTab('questions')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Question Bank</span>
            <FileQuestion className="w-4 h-4 text-sky-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-sky-400">
            {overview.totalQuestions ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">MCQ / Coding Pool</span>
        </div>

        {/* Submissions */}
        <div className={cardSurface}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Submissions</span>
            <Code2 className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {overview.totalSubmissions ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sandbox Runs</span>
        </div>

        {/* Attendance Sessions */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className={`${cardSurface} hover:border-cyan-500/50 cursor-pointer group`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">Attendance</span>
            <CalendarCheck className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {overview.totalAttendanceSessions ?? 0}
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Class Registers</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00c2ff]" />
            <span>Quick Actions</span>
          </h3>
          <button
            onClick={onRefresh}
            className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg"
            title="Refresh Platform Metrics"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          {[
            { tab: 'analytics', label: 'Progress & Graphs' },
            { tab: 'students', label: 'Add Student' },
            { tab: 'batches', label: 'Manage Domains & Batches' },
            { tab: 'assignments', label: 'New Assignment' },
            { tab: 'tests', label: 'Create Test' },
            { tab: 'questions', label: 'Add Question' },
            { tab: 'attendance', label: 'Take Attendance' },
            { tab: 'courses', label: 'Course Tree' },
            { tab: 'announcements', label: 'Send Notice' },
          ].map((item) => (
            <button
              key={item.tab}
              onClick={() => onNavigateTab(item.tab)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] font-bold text-slate-800 dark:text-slate-200 hover:border-[#00c2ff] hover:text-cyan-600 dark:hover:text-[#00c2ff] transition-all text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="truncate">{item.label}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Section: Live Sandbox Stream on Left, Upcoming Deadlines on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Left Column: Live Submissions Feed */}
        <div className="lg:col-span-2 p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[#00c2ff]" />
              <span>Recent Code Submissions</span>
            </h3>
            <span className="text-[11px] text-slate-400">Live judge logs</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#1f2633] text-xs">
            {recentSubmissions.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                No submissions logged today.
              </div>
            ) : (
              recentSubmissions.map((sub) => (
                <div key={sub.submissionId} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {sub.status === 'ACCEPTED' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {sub.studentName} — <span className="text-cyan-600 dark:text-[#38bdf8]">{sub.questionTitle}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono uppercase">
                        {sub.language} • {sub.runtimeMs} ms
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sub.status === 'ACCEPTED'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {sub.status}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Deadlines */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Upcoming Schedule</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Upcoming Tests
              </span>
              {upcomingTests.length === 0 ? (
                <div className="py-3 text-slate-400 text-[11px]">No test deadlines this week.</div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  {upcomingTests.map((t) => (
                    <div key={t.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200/70 dark:border-[#242c3d] space-y-0.5">
                      <div className="font-bold text-slate-900 dark:text-white">{t.title}</div>
                      <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono">Batch: {t.targetBatch}</div>
                      <div className="text-[10px] text-slate-400">Ends: {t.deadline}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-[#1f2633]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Assignment Deadlines
              </span>
              {upcomingAssignments.length === 0 ? (
                <div className="py-3 text-slate-400 text-[11px]">No assignment deadlines this week.</div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  {upcomingAssignments.map((a) => (
                    <div key={a.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200/70 dark:border-[#242c3d] space-y-0.5">
                      <div className="font-bold text-slate-900 dark:text-white">{a.title}</div>
                      <div className="text-[10px] text-cyan-600 dark:text-cyan-400 font-mono">Batch: {a.targetBatch}</div>
                      <div className="text-[10px] text-slate-400">Due: {a.deadline}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
