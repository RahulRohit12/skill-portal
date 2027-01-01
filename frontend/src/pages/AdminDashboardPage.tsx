import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  GraduationCap,
  FolderTree,
  FileCheck2,
  FileSpreadsheet,
  FileQuestion,
  CalendarCheck,
  FolderArchive,
  Megaphone,
  AlertCircle,
  RefreshCw,
  Radio,
  BarChart3
} from 'lucide-react';
import api from '../api/client';
import { AdminOverview, BatchItem, CourseItem } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { BrandMark } from '../components/common/BrandLogo';

// Tab Components
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminAnalyticsTab } from '../components/admin/AdminAnalyticsTab';
import { AdminLiveClassesTab } from '../components/admin/AdminLiveClassesTab';
import { AdminStudentsTab } from '../components/admin/AdminStudentsTab';
import { AdminBatchesTab } from '../components/admin/AdminBatchesTab';
import { AdminCoursesTab } from '../components/admin/AdminCoursesTab';
import { AdminAssignmentsTab } from '../components/admin/AdminAssignmentsTab';
import { AdminQuestionBankTab } from '../components/admin/AdminQuestionBankTab';
import { AdminTestsTab } from '../components/admin/AdminTestsTab';
import { AdminAttendanceTab } from '../components/admin/AdminAttendanceTab';
import { AdminMaterialsTab } from '../components/admin/AdminMaterialsTab';
import { AdminAnnouncementsTab } from '../components/admin/AdminAnnouncementsTab';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'live'
  | 'students'
  | 'batches'
  | 'courses'
  | 'assignments'
  | 'questions'
  | 'tests'
  | 'attendance'
  | 'materials'
  | 'announcements';

export const AdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as AdminTab) || 'overview';

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, batchesRes, coursesRes] = await Promise.all([
        api.get('/admin/overview', { skipCache: true } as any),
        api.get('/admin/batches', { skipCache: true } as any),
        api.get('/admin/courses', { skipCache: true } as any),
      ]);

      setOverview(overviewRes.data?.data || null);
      setBatches(batchesRes.data?.data || []);
      setCourses(coursesRes.data?.data || []);
    } catch (err: any) {
      console.error('Failed to load admin initial data', err);
      setError(
        err.response?.data?.message ||
          'Failed to load administrator portal. Please ensure you have valid administrator credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    Promise.all([
      api.get('/admin/batches', { skipCache: true } as any),
      api.get('/admin/courses', { skipCache: true } as any),
    ])
      .then(([batchesRes, coursesRes]) => {
        setBatches(batchesRes.data?.data || []);
        setCourses(coursesRes.data?.data || []);
      })
      .catch(() => {});
  }, [currentTab]);

  const handleTabChange = (tab: AdminTab) => {
    setSearchParams({ tab });
  };

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Progress & Graphs', icon: BarChart3 },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'batches', label: 'Domains & Batches', icon: GraduationCap },
    { id: 'live', label: 'Live Classes', icon: Radio },
    { id: 'courses', label: 'Courses', icon: FolderTree },
    { id: 'assignments', label: 'Assignments', icon: FileCheck2 },
    { id: 'questions', label: 'Programming & Qs', icon: FileQuestion },
    { id: 'tests', label: 'Tests', icon: FileSpreadsheet },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'materials', label: 'Materials', icon: FolderArchive },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
  ];

  if (loading) {
    return <LoadingSpinner fullPage message="Authenticating administrator credentials & loading platform console..." />;
  }

  if (error || !overview) {
    return (
      <div className="p-8 text-center rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">
          {error || 'Admin Console Unavailable'}
        </h3>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold border border-zinc-200 dark:border-[#2a2a30] mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
            <span>Admin Console</span>
          </div>
          <div className="flex items-center gap-2.5 mt-0.5">
            <BrandMark size="sm" />
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white flex flex-wrap items-center gap-1.5">
              <span>Skillex</span>
              <span className="text-sky-600 dark:text-sky-400 font-semibold">Learning</span>
              <span className="text-zinc-300 dark:text-zinc-700 font-light">/</span>
              <span className="text-zinc-500 dark:text-zinc-400 font-medium text-sm sm:text-lg">Administration</span>
            </h1>
          </div>
          <p className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
            Manage courses, students, domains, assessments, attendance, and analytics from one workspace.
          </p>
        </div>

        <button
          onClick={loadData}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-[#26262a] bg-zinc-100 dark:bg-[#1b1b1e] hover:bg-zinc-200 dark:hover:bg-[#232327] text-zinc-800 dark:text-zinc-200 text-xs font-medium transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Navigation Bar */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] overflow-x-auto text-xs no-scrollbar shadow-sm">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 sm:px-3.5 py-2 rounded-xl font-medium transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#1b1b1e]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white dark:text-zinc-950' : 'text-zinc-500 dark:text-zinc-400'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab View */}
      <div>
        {currentTab === 'overview' && (
          <AdminOverviewTab
            overview={overview}
            onNavigateTab={(t) => handleTabChange(t as AdminTab)}
            onRefresh={loadData}
          />
        )}

        {currentTab === 'analytics' && <AdminAnalyticsTab />}

        {currentTab === 'live' && (
          <AdminLiveClassesTab courses={courses} batches={batches} />
        )}

        {currentTab === 'students' && (
          <AdminStudentsTab batches={batches} courses={courses} />
        )}

        {currentTab === 'batches' && (
          <AdminBatchesTab courses={courses} onBatchesUpdated={loadData} />
        )}

        {currentTab === 'courses' && (
          <AdminCoursesTab onCoursesUpdated={loadData} />
        )}

        {currentTab === 'assignments' && (
          <AdminAssignmentsTab courses={courses} batches={batches} />
        )}

        {currentTab === 'questions' && (
          <AdminQuestionBankTab />
        )}

        {currentTab === 'tests' && (
          <AdminTestsTab courses={courses} batches={batches} />
        )}

        {currentTab === 'attendance' && (
          <AdminAttendanceTab batches={batches} />
        )}

        {currentTab === 'materials' && (
          <AdminMaterialsTab courses={courses} />
        )}

        {currentTab === 'announcements' && (
          <AdminAnnouncementsTab batches={batches} />
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
