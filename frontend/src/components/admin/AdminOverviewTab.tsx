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
  BarChart3,
  Megaphone,
  FolderArchive,
  Radio,
  UserPlus,
  BookPlus,
  QrCode,
  ArrowRight,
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
}) => {
  const recentSubmissions = overview.recentSubmissions || [];
  const upcomingTests = overview.upcomingTests || [];
  const upcomingAssignments = overview.upcomingAssignments || [];

  const managementModules = [
    { tab: 'courses', label: 'Course Management', desc: 'Playlists & lessons', icon: FolderTree },
    { tab: 'live', label: 'Live Classes', desc: 'Schedule & host', icon: Radio },
    { tab: 'assignments', label: 'Assignments & Labs', desc: 'Java, Python, SQL, Web', icon: FileCheck2 },
    { tab: 'questions', label: 'Question Bank', desc: 'Coding & MCQ sets', icon: FileQuestion },
    { tab: 'students', label: 'Students', desc: 'Roster & onboarding', icon: Users },
    { tab: 'batches', label: 'Domains & Groups', desc: 'Cohorts & tracks', icon: GraduationCap },
    { tab: 'tests', label: 'Assessments', desc: 'Timed mock tests', icon: FileSpreadsheet },
    { tab: 'attendance', label: 'Attendance & QR', desc: 'Session registers', icon: CalendarCheck },
    { tab: 'materials', label: 'Study Materials', desc: 'PDFs & slides', icon: FolderArchive },
    { tab: 'announcements', label: 'Announcements', desc: 'Batch broadcasts', icon: Megaphone },
    { tab: 'analytics', label: 'Analytics & Graphs', desc: 'Students, domains & progress', icon: BarChart3 },
  ];

  const quickActions = [
    { tab: 'students', label: 'Add users', icon: UserPlus },
    { tab: 'courses', label: 'Add course', icon: BookPlus },
    { tab: 'batches', label: 'Add group', icon: GraduationCap },
    { tab: 'assignments', label: 'New assignment', icon: FileCheck2 },
    { tab: 'announcements', label: 'Add notification', icon: Megaphone },
    { tab: 'attendance', label: 'Take attendance', icon: QrCode },
  ];

  return (
    <div className="space-y-6">
      {/* Main Clean Console Grid: Workspace Modules on Left + Quick Actions on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Workspace Action Tiles (Skilljar-style Standard Admin Home) */}
        <div className="xl:col-span-8 p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-[#242428]">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">
                Administration Workspace
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Select a management module below. View all student &amp; domain totals inside Analytics.
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('analytics')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] hover:bg-zinc-200 dark:hover:bg-[#232327] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <BarChart3 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
              <span>Open Analytics</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {managementModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.tab}
                  type="button"
                  onClick={() => onNavigateTab(mod.tab)}
                  className="group p-4 rounded-xl bg-zinc-50 dark:bg-[#18181b] hover:bg-white dark:hover:bg-[#1f1f24] border border-zinc-200 dark:border-[#26262a] hover:border-blue-500/50 dark:hover:border-zinc-500 transition-all duration-150 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer hover:-translate-y-0.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#2a2a30] flex items-center justify-center text-blue-600 dark:text-sky-400 group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-zinc-900 dark:text-white leading-snug">
                      {mod.label}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {mod.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Card: Quick Actions (Clean 2-col Grid + View Analytics CTA) */}
        <div className="xl:col-span-4 p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
              Quick actions
            </h3>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Shortcuts</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => onNavigateTab(qa.tab)}
                  className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] hover:bg-zinc-100 dark:hover:bg-[#1f1f24] border border-zinc-200 dark:border-[#26262a] hover:border-zinc-300 dark:hover:border-zinc-600 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
                >
                  <Icon className="w-5 h-5 text-zinc-700 dark:text-zinc-200" />
                  <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                    {qa.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('analytics')}
            className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span>View all analytics</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Activity Row: Recent Code Submissions & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Submissions */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              <span>Recent Code Submissions</span>
            </h3>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Live judge logs</span>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-[#242428] text-xs">
            {recentSubmissions.length === 0 ? (
              <div className="py-8 text-center text-zinc-500 dark:text-zinc-400">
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
                      <p className="font-semibold text-zinc-900 dark:text-white truncate">
                        {sub.studentName} — <span className="text-blue-600 dark:text-sky-400">{sub.questionTitle}</span>
                      </p>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono uppercase">
                        {sub.language} • {sub.runtimeMs} ms
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        sub.status === 'ACCEPTED'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {sub.status}
                    </span>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-4">
          <h3 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Upcoming Schedule</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Upcoming Tests
              </span>
              {upcomingTests.length === 0 ? (
                <div className="py-3 text-zinc-500 dark:text-zinc-400 text-[11px]">No test deadlines this week.</div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  {upcomingTests.map((t) => (
                    <div key={t.id} className="p-2.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#26262a] space-y-0.5">
                      <div className="font-semibold text-zinc-900 dark:text-white">{t.title}</div>
                      <div className="text-[10px] text-blue-600 dark:text-sky-400 font-mono">Batch: {t.targetBatch}</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Ends: {t.deadline}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-zinc-200 dark:border-[#242428]">
              <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                Assignment Deadlines
              </span>
              {upcomingAssignments.length === 0 ? (
                <div className="py-3 text-zinc-500 dark:text-zinc-400 text-[11px]">No assignment deadlines this week.</div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  {upcomingAssignments.map((a) => (
                    <div key={a.id} className="p-2.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#26262a] space-y-0.5">
                      <div className="font-semibold text-zinc-900 dark:text-white">{a.title}</div>
                      <div className="text-[10px] text-blue-600 dark:text-sky-400 font-mono">Batch: {a.targetBatch}</div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400">Due: {a.deadline}</div>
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
