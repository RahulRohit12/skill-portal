import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
  Calendar,
  AlertCircle,
  QrCode
} from 'lucide-react';
import api from '../api/client';
import { AttendanceData } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { AttendanceCalendar } from '../components/attendance/AttendanceCalendar';
import { StudentQrModal } from '../components/attendance/StudentQrModal';

export const AttendancePage: React.FC = () => {
  const [data, setData] = useState<AttendanceData | null>(() => {
    try {
      const cached = sessionStorage.getItem('sp_swr_/attendance::');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.data?.data) return parsed.data.data;
      }
    } catch {}
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    api.get('/attendance', { skipCache: true } as any)
      .then((res) => {
        if (res.data?.data) setData(res.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading && !data) return <LoadingSpinner fullPage message="Retrieving batch attendance registers..." />;
  if (!data) return <div className="p-8 text-center text-sm text-slate-400">Attendance records not available.</div>;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <CalendarCheck className="w-6 h-6 text-blue-600 dark:text-sky-400" />
            Attendance & Session History
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Monitor batch attendance, verified sessions, and your QR code.
          </p>
        </div>

        <button
          onClick={() => setShowQrModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors shrink-0 cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          <span>My Attendance QR</span>
        </button>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24]">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Overall Attendance</span>
          <div className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-sky-400 mt-1 tabular-nums">
            {data.overallPercentage}%
          </div>
          <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Placement Eligible</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24]">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Sessions</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {data.totalClasses}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Batch Lectures</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24]">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Present</span>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {data.presentClasses}
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Verified</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24]">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Absent</span>
          <div className="text-2xl sm:text-3xl font-bold text-slate-700 dark:text-slate-300 mt-1 tabular-nums">
            {data.absentClasses}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Missed</span>
        </div>
      </div>

      {/* Interactive Monthly Attendance Calendar */}
      <AttendanceCalendar />

      {/* Subject-Wise Attendance Breakdown */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] space-y-4">
        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
          Subject-Wise Verification
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {data.subjectWise.map((sub) => (
            <div
              key={sub.subjectId}
              className="p-4 rounded-xl bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] flex items-center justify-between"
            >
              <div>
                <h4 className="font-semibold text-xs text-slate-900 dark:text-white">
                  {sub.subjectTitle}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {sub.presentClasses} of {sub.totalClasses} classes attended
                </p>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-blue-600 dark:text-sky-400 tabular-nums">
                  {sub.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Session History Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] space-y-4">
        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
          Verified Classroom Attendance Log
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#1f1f24] text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold">Lecture Topic</th>
                <th className="pb-3 font-semibold">Subject</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-[#1c1c22]">
              {data.history.map((h) => (
                <tr key={h.sessionId} className="hover:bg-slate-50 dark:hover:bg-[#16161a] transition-colors">
                  <td className="py-3 font-medium text-slate-600 dark:text-slate-300">
                    {h.sessionDate}
                  </td>
                  <td className="py-3 font-semibold text-slate-900 dark:text-white">
                    {h.sessionTitle}
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">
                    {h.subjectTitle}
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        h.status === 'PRESENT'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25'
                      }`}
                    >
                      {h.status === 'PRESENT' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      {h.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">
                    {h.remarks || 'Standard Lecture'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />
    </div>
  );
};

