import React, { useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
  Send,
  CheckCircle2,
  AlertCircle,
  Bell,
  Link as LinkIcon,
  Users,
  GraduationCap,
  Globe,
  Radio,
  FileText,
  FileCheck2,
  Clock,
  Sparkles,
  ExternalLink,
  UserCheck,
  Search,
  Trash2,
  RefreshCw,
  MailOpen,
  Mail,
} from 'lucide-react';
import api from '../../api/client';
import {
  AdminNotificationItem,
  AnnouncementCreateRequest,
  BatchItem,
  StudentAdminItem,
} from '../../types';

interface AdminAnnouncementsTabProps {
  batches: BatchItem[];
}

type BroadcastTarget = 'BATCH' | 'GENERAL' | 'ALL' | 'STUDENT';

export const AdminAnnouncementsTab: React.FC<AdminAnnouncementsTabProps> = ({ batches }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('ANNOUNCEMENT');
  const [target, setTarget] = useState<BroadcastTarget>('ALL');
  const [targetBatchId, setTargetBatchId] = useState<string>(
    batches.length > 0 ? String(batches[0].id) : ''
  );
  const [targetUserId, setTargetUserId] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    msg: string;
    recipientCount: number;
    audienceLabel: string;
  } | null>(null);

  // Student Directory + Live Student Notification Panel state
  const [students, setStudents] = useState<StudentAdminItem[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [panelStudentUserId, setPanelStudentUserId] = useState<string>('ALL');
  const [notificationsLog, setNotificationsLog] = useState<AdminNotificationItem[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  const loadStudents = async () => {
    try {
      const res = await api.get('/admin/students', { skipCache: true } as any);
      const list: StudentAdminItem[] = res.data?.data || [];
      setStudents(list);
      if (list.length > 0 && !targetUserId) {
        setTargetUserId(String(list[0].userId));
      }
    } catch {
      // keep empty list silently
    }
  };

  const loadNotificationsPanel = async (selectedUserId: string) => {
    setLoadingNotifs(true);
    try {
      const params =
        selectedUserId !== 'ALL' && selectedUserId
          ? { userId: Number(selectedUserId) }
          : undefined;
      const res = await api.get('/admin/notifications', {
        params,
        skipCache: true,
      } as any);
      setNotificationsLog(res.data?.data || []);
    } catch {
      setNotificationsLog([]);
    } finally {
      setLoadingNotifs(false);
    }
  };

  useEffect(() => {
    loadStudents();
    loadNotificationsPanel('ALL');
  }, []);

  useEffect(() => {
    loadNotificationsPanel(panelStudentUserId);
  }, [panelStudentUserId]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.studentIdNumber || '').toLowerCase().includes(q) ||
        (s.batchName || '').toLowerCase().includes(q)
    );
  }, [students, studentSearch]);

  const selectedPanelStudent = useMemo(
    () => students.find((s) => String(s.userId) === panelStudentUserId) || null,
    [students, panelStudentUserId]
  );

  const panelStats = useMemo(() => {
    const total = notificationsLog.length;
    const unread = notificationsLog.filter((n) => !n.read).length;
    return { total, unread, read: total - unread };
  }, [notificationsLog]);

  const getAudienceLabel = (tgt: BroadcastTarget, bId?: string, uId?: string) => {
    if (tgt === 'STUDENT') {
      const st = students.find((s) => String(s.userId) === uId);
      return st ? `Student: ${st.name} (${st.studentIdNumber || st.email})` : 'Specific Student';
    }
    if (tgt === 'BATCH') {
      const b = batches.find((item) => String(item.id) === bId);
      return b ? `Particular Batch: ${b.name} (${b.code})` : 'Particular Batch';
    }
    if (tgt === 'GENERAL') {
      return 'General Students (All Domains & Batches)';
    }
    return 'All Platform Users (System-Wide)';
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !message.trim()) {
      setError('Notification headline and message content are required.');
      return;
    }

    if (target === 'BATCH' && !targetBatchId) {
      setError('Please select a target sub-batch for this broadcast.');
      return;
    }

    if (target === 'STUDENT' && !targetUserId) {
      setError('Please select a student recipient.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: AnnouncementCreateRequest = {
        title: title.trim(),
        message: message.trim(),
        type,
        target,
        targetBatchId: target === 'BATCH' && targetBatchId ? Number(targetBatchId) : undefined,
        targetUserId: target === 'STUDENT' && targetUserId ? Number(targetUserId) : undefined,
        linkUrl: linkUrl.trim() || undefined,
      };

      const res = await api.post('/admin/announcements', payload);
      const recipientCount = res.data?.data?.recipientCount ?? 0;
      const audienceLabel = getAudienceLabel(target, targetBatchId, targetUserId);

      setTitle('');
      setMessage('');
      setLinkUrl('');
      setSuccessInfo({
        msg: `Notification sent successfully to ${recipientCount} user(s).`,
        recipientCount,
        audienceLabel,
      });

      window.dispatchEvent(new Event('refresh-notifications'));
      await loadNotificationsPanel(panelStudentUserId);
      setTimeout(() => setSuccessInfo(null), 7000);
    } catch (err: any) {
      console.error('Failed to broadcast announcement', err);
      setError(err.response?.data?.message || 'Failed to dispatch notification.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNotification = async (id: number) => {
    try {
      await api.delete(`/admin/notifications/${id}`);
      setNotificationsLog((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // ignore error
    }
  };

  const handleQuickDirectToStudent = (userId: number) => {
    setTarget('STUDENT');
    setTargetUserId(String(userId));
    setPanelStudentUserId(String(userId));
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {successInfo && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <p className="text-emerald-800 dark:text-emerald-200 font-bold text-sm">{successInfo.msg}</p>
              <p className="text-emerald-700/80 dark:text-emerald-400/80 text-[11px] font-medium mt-0.5">
                Target: <span className="underline font-semibold">{successInfo.audienceLabel}</span> &bull; {successInfo.recipientCount} delivered
              </p>
            </div>
          </div>
          <button
            onClick={() => setSuccessInfo(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:underline text-xs font-semibold px-2 py-1 rounded-lg cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] flex items-center justify-center text-blue-500 dark:text-blue-400 shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white tracking-tight">
                Admin &amp; Student Notification Center
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-md bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#2a2a30]">
                Targeted Push
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
              Send instant notifications to an individual student, a specific batch, or all students, and inspect every student&apos;s live notification inbox below.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-5">
            <h3 className="font-semibold text-sm text-zinc-900 dark:text-white flex items-center gap-2 pb-3 border-b border-zinc-200 dark:border-[#26262a]">
              <Bell className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              <span>Compose Notification</span>
            </h3>

            {error && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleBroadcast} className="space-y-5 text-xs">
              {/* STEP 1: AUDIENCE TARGETING SELECTOR */}
              <div className="space-y-2">
                <label className="block font-semibold text-zinc-700 dark:text-zinc-200 text-xs uppercase tracking-wider">
                  1. Select Recipient Audience *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    {
                      id: 'ALL' as const,
                      label: 'All Users',
                      sub: 'System-wide notice',
                      icon: Globe,
                    },
                    {
                      id: 'GENERAL' as const,
                      label: 'All Students',
                      sub: 'Every enrolled learner',
                      icon: GraduationCap,
                    },
                    {
                      id: 'BATCH' as const,
                      label: 'Specific Batch',
                      sub: 'Selected batch only',
                      icon: Users,
                    },
                    {
                      id: 'STUDENT' as const,
                      label: 'Single Student',
                      sub: 'Direct 1-on-1 alert',
                      icon: UserCheck,
                    },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = target === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTarget(opt.id)}
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                          active
                            ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                            : 'bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                              active
                                ? 'bg-white/15 dark:bg-zinc-900/10'
                                : 'bg-zinc-200/70 dark:bg-[#242429]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <div>
                          <span className="font-semibold text-xs block">{opt.label}</span>
                          <span className="text-[10px] opacity-75 leading-tight block mt-0.5">
                            {opt.sub}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Sub-dropdown when "Particular Batch" is chosen */}
                {target === 'BATCH' && (
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] space-y-2 mt-3">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-zinc-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-500" />
                        <span>Select Domain / Sub-Batch:</span>
                      </label>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {batches.length} batch{batches.length === 1 ? '' : 'es'}
                      </span>
                    </div>
                    <select
                      value={targetBatchId}
                      onChange={(e) => setTargetBatchId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101012] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white font-medium outline-none focus:border-blue-500 text-xs"
                    >
                      {batches.length === 0 ? (
                        <option value="">No active batches configured</option>
                      ) : (
                        batches.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.code})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                )}

                {/* Student Picker when "Single Student" is chosen */}
                {target === 'STUDENT' && (
                  <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] space-y-2 mt-3">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-zinc-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Select Student Recipient:</span>
                      </label>
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
                        {students.length} registered student{students.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    <select
                      value={targetUserId}
                      onChange={(e) => {
                        setTargetUserId(e.target.value);
                        if (e.target.value) setPanelStudentUserId(e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101012] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white font-medium outline-none focus:border-blue-500 text-xs"
                    >
                      {students.length === 0 ? (
                        <option value="">No students found</option>
                      ) : (
                        students.map((st) => (
                          <option key={st.userId} value={st.userId}>
                            {st.name} ({st.studentIdNumber || st.email}) — {st.batchName || st.courseTitle || 'Student'}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                )}
              </div>

              {/* STEP 2: CATEGORY & TITLE */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-1">
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white font-medium outline-none focus:border-blue-500 text-xs"
                  >
                    <option value="ANNOUNCEMENT">Announcement</option>
                    <option value="ALERT">Urgent Alert</option>
                    <option value="UPDATE">Curriculum Update</option>
                    <option value="ASSIGNMENT">Assignment / Lab</option>
                    <option value="TEST">Test / Assessment</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                    Notification Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Mock Interview & Data Science Lab Unlocked"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white font-medium outline-none focus:border-blue-500 text-xs placeholder:text-zinc-500"
                  />
                </div>
              </div>

              {/* STEP 3: MESSAGE BODY */}
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Message Content *
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write instructions, deadlines, or personal feedback for students..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white font-normal outline-none focus:border-blue-500 text-xs placeholder:text-zinc-500 leading-relaxed"
                />
              </div>

              {/* STEP 4: ACTION LINK */}
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Action Link URL (Optional)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="e.g. /assignments/10 or /courses"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white outline-none focus:border-blue-500 font-mono text-[11px] placeholder:text-zinc-500"
                  />
                  <LinkIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                </div>
              </div>

              {/* SUBMIT BUTTON */}
              <div className="pt-3 border-t border-zinc-200 dark:border-[#26262a] flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                  <span>
                    Target:{' '}
                    <strong className="text-zinc-900 dark:text-white">
                      {getAudienceLabel(target, targetBatchId, targetUserId)}
                    </strong>
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 font-semibold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Notification'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Live Student Bell Preview */}
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-[#26262a]">
              <h3 className="font-semibold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Live Student Preview</span>
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-[#2a2a30]">
                Bell Card
              </span>
            </div>

            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex items-center justify-center shrink-0">
                    {type === 'ALERT' ? (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                    ) : type === 'ASSIGNMENT' ? (
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                    ) : type === 'TEST' ? (
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Megaphone className="w-3.5 h-3.5 text-blue-500" />
                    )}
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-zinc-700 dark:text-zinc-300">
                    {type}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-zinc-500">
                  <Clock className="w-3 h-3" />
                  <span>Just now</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-900 dark:text-white line-clamp-1">
                  {title.trim() || 'Notification Title Preview'}
                </h4>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-3 leading-relaxed">
                  {message.trim() ||
                    'Compose a message on the left to preview how it renders inside the student notification drawer.'}
                </p>
              </div>

              {linkUrl.trim() && (
                <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-blue-500">
                  <span>Open Resource</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DEDICATED STUDENT NOTIFICATION PANEL */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-[#26262a]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white">
                Student Notification Panel
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[10px] font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                {panelStats.total} total · {panelStats.unread} unread
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Select a student to inspect their live notification inbox, check read/unread status, remove notices, or send a direct alert.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedPanelStudent && (
              <button
                type="button"
                onClick={() => handleQuickDirectToStudent(selectedPanelStudent.userId)}
                className="px-3 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Message {selectedPanelStudent.name.split(' ')[0]}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => loadNotificationsPanel(panelStudentUserId)}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:bg-zinc-200 dark:hover:bg-[#242429]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingNotifs ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Student Selector List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student by name, ID, batch..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs text-zinc-900 dark:text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setPanelStudentUserId('ALL')}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between cursor-pointer ${
                  panelStudentUserId === 'ALL'
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white font-semibold'
                    : 'bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
                }`}
              >
                <span>All Students Feed</span>
                <span className="text-[10px] opacity-75">{students.length} students</span>
              </button>

              {filteredStudents.map((st) => {
                const active = String(st.userId) === panelStudentUserId;
                return (
                  <button
                    key={st.userId}
                    type="button"
                    onClick={() => setPanelStudentUserId(String(st.userId))}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                        : 'bg-zinc-50 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold truncate">{st.name}</span>
                      <span className="text-[10px] font-mono opacity-75 shrink-0">
                        {st.studentIdNumber || `#${st.userId}`}
                      </span>
                    </div>
                    <div className="text-[10px] opacity-75 truncate mt-0.5">
                      {st.courseTitle || st.batchName || st.email}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Student Inbox Table/Cards */}
          <div className="lg:col-span-8">
            {loadingNotifs ? (
              <div className="py-12 text-center text-xs text-zinc-500">
                Loading student notifications...
              </div>
            ) : notificationsLog.length === 0 ? (
              <div className="py-12 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-center space-y-2">
                <Bell className="w-7 h-7 text-zinc-400 mx-auto" />
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  No notifications found for this selection.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[390px] overflow-y-auto pr-1">
                {notificationsLog.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                          {n.studentName}
                        </span>
                        {n.studentIdNumber && (
                          <span className="text-[10px] font-mono text-zinc-500">
                            {n.studentIdNumber}
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-zinc-600 dark:text-zinc-300">
                          {n.type}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            n.read
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                          }`}
                        >
                          {n.read ? (
                            <>
                              <MailOpen className="w-2.5 h-2.5" /> Read
                            </>
                          ) : (
                            <>
                              <Mail className="w-2.5 h-2.5" /> Unread
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                        {n.title}
                      </p>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {new Date(n.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDeleteNotification(n.id)}
                        title="Delete notification"
                        className="p-2 rounded-lg text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
