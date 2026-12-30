import React, { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Plus,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  AlertCircle,
  Calendar,
  X,
  RefreshCw,
  Eye,
  Layers,
  FolderPlus
} from 'lucide-react';
import api from '../../api/client';
import { BatchItem, CourseItem, StudentAdminItem, BatchCreateRequest } from '../../types';

interface AdminBatchesTabProps {
  courses: CourseItem[];
  onBatchesUpdated?: () => void;
}

const PRESET_DOMAINS = [
  'Java Full Stack',
  'Python Full Stack',
  'MERN Full Stack',
  'Data Science & AI',
];

const SUB_BATCH_CHIPS = ['Dec B1', 'Dec B2', 'Jan B1', 'Jan B2', 'Feb B1'];

function buildCodePrefix(domainTitle?: string): string {
  if (!domainTitle) return 'SKX';
  const words = domainTitle
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
}

export const AdminBatchesTab: React.FC<AdminBatchesTabProps> = ({ courses, onBatchesUpdated }) => {
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Domain Filter ('ALL' | 'UNASSIGNED' | String(courseId))
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('ALL');

  // Modals
  const [showCreateBatchModal, setShowCreateBatchModal] = useState(false);
  const [showCreateDomainModal, setShowCreateDomainModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<BatchItem | null>(null);
  const [viewingStudentsBatch, setViewingStudentsBatch] = useState<BatchItem | null>(null);
  const [batchStudents, setBatchStudents] = useState<StudentAdminItem[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Domain Form
  const [domainForm, setDomainForm] = useState({
    title: '',
    description: '',
  });

  // Sub-Batch Form
  const [form, setForm] = useState({
    name: '',
    code: '',
    description: '',
    courseId: courses.length > 0 ? courses[0].id : (undefined as number | undefined),
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
    active: true,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/batches');
      setBatches(res.data?.data || []);
    } catch (err: any) {
      console.error('Failed to load batches', err);
      setError(err.response?.data?.message || 'Failed to load domains and batches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const applySubBatchChip = (label: string) => {
    const selectedCourse = courses.find((c) => c.id === form.courseId);
    const prefix = buildCodePrefix(selectedCourse?.title);
    const suffix = label.toUpperCase().replace(/\s+/g, '-');
    setForm((prev) => ({
      ...prev,
      name: label,
      code: `${prefix}-${suffix}`,
    }));
  };

  const openAddBatchForDomain = (courseId?: number) => {
    setFormError(null);
    setForm({
      name: '',
      code: '',
      description: '',
      courseId: courseId ?? (courses.length > 0 ? courses[0].id : undefined),
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
      active: true,
    });
    setShowCreateBatchModal(true);
  };

  const handleCreateDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!domainForm.title.trim()) {
      setFormError('Domain name is required (e.g. Java Full Stack, Python Full Stack).');
      return;
    }

    const slug = domainForm.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setSubmitting(true);
    try {
      await api.post('/admin/courses', {
        title: domainForm.title.trim(),
        slug,
        description: domainForm.description.trim() || `${domainForm.title.trim()} training domain`,
        thumbnailUrl: '',
        orderIndex: courses.length + 1,
        published: true,
      });
      setShowCreateDomainModal(false);
      setDomainForm({ title: '', description: '' });
      showNotification(`Domain "${domainForm.title.trim()}" added! You can now add sub-batches like Dec B1, Dec B2, Jan B1.`);
      fetchBatches();
      if (onBatchesUpdated) onBatchesUpdated();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create domain.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim() || !form.code.trim()) {
      setFormError('Sub-Batch Name and Code are required (e.g. Dec B1).');
      return;
    }

    setSubmitting(true);
    try {
      const payload: BatchCreateRequest = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        courseId: form.courseId,
        startDate: form.startDate,
        endDate: form.endDate,
        active: form.active,
      };

      await api.post('/admin/batches', payload);
      setShowCreateBatchModal(false);
      showNotification(`Sub-batch "${payload.name}" created!`);
      fetchBatches();
      if (onBatchesUpdated) onBatchesUpdated();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create sub-batch.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch) return;
    setFormError(null);

    setSubmitting(true);
    try {
      const payload: BatchCreateRequest = {
        name: editingBatch.name.trim(),
        code: editingBatch.code.trim().toUpperCase(),
        description: editingBatch.description || '',
        courseId: editingBatch.courseId,
        startDate: editingBatch.startDate,
        endDate: editingBatch.endDate,
        active: editingBatch.active,
      };

      await api.put(`/admin/batches/${editingBatch.id}`, payload);
      setEditingBatch(null);
      showNotification('Batch updated successfully!');
      fetchBatches();
      if (onBatchesUpdated) onBatchesUpdated();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to update batch.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (batch: BatchItem) => {
    const newStatus = !batch.active;
    try {
      await api.patch(`/admin/batches/${batch.id}/status`, { isActive: newStatus });
      setBatches((prev) =>
        prev.map((b) => (b.id === batch.id ? { ...b, active: newStatus } : b))
      );
      showNotification(`Batch "${batch.name}" marked ${newStatus ? 'Active' : 'Inactive'}.`);
      if (onBatchesUpdated) onBatchesUpdated();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update batch status.');
    }
  };

  const handleDeleteBatch = async (batchId: number, batchName: string) => {
    if (!window.confirm(`Delete sub-batch "${batchName}"? Enrolled students will be unassigned.`)) {
      return;
    }
    try {
      await api.delete(`/admin/batches/${batchId}`);
      showNotification(`Sub-batch "${batchName}" deleted.`);
      fetchBatches();
      if (onBatchesUpdated) onBatchesUpdated();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete batch.');
    }
  };

  const handleViewBatchStudents = async (batch: BatchItem) => {
    setViewingStudentsBatch(batch);
    setLoadingStudents(true);
    try {
      const res = await api.get(`/admin/batches/${batch.id}/students`);
      setBatchStudents(res.data?.data || []);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to load batch students.');
    } finally {
      setLoadingStudents(false);
    }
  };

  // Group batches by Domain (courseId)
  const domainGroups = useMemo(() => {
    const groups: Array<{
      key: string;
      courseId?: number;
      title: string;
      description?: string;
      items: BatchItem[];
    }> = [];

    courses.forEach((course) => {
      const matching = batches.filter((b) => b.courseId === course.id);
      if (
        selectedDomainFilter === 'ALL' ||
        selectedDomainFilter === String(course.id)
      ) {
        groups.push({
          key: `domain-${course.id}`,
          courseId: course.id,
          title: course.title,
          description: course.description,
          items: matching,
        });
      }
    });

    const unassigned = batches.filter(
      (b) => !b.courseId || !courses.some((c) => c.id === b.courseId)
    );
    if (
      unassigned.length > 0 &&
      (selectedDomainFilter === 'ALL' || selectedDomainFilter === 'UNASSIGNED')
    ) {
      groups.push({
        key: 'domain-unassigned',
        title: 'General / Unassigned Domain',
        description: 'Batches not yet linked to a specific domain.',
        items: unassigned,
      });
    }

    return groups;
  }, [courses, batches, selectedDomainFilter]);

  return (
    <div className="space-y-5">
      {/* Toast Alert */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header + Domain Filter Strip */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#00c2ff]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Domains & Sub-Batches
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manage Domains (e.g. Java Full Stack, Python Full Stack) and Sub-Batches inside each domain (e.g. Dec B1, Dec B2, Jan B1).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={fetchBatches}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-[#242c3d] hover:bg-slate-100 dark:hover:bg-[#181f2c] text-slate-600 dark:text-slate-300 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setFormError(null);
                setShowCreateDomainModal(true);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add Domain</span>
            </button>
            <button
              onClick={() => openAddBatchForDomain()}
              className="px-4 py-2.5 bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Sub-Batch</span>
            </button>
          </div>
        </div>

        {/* Domain Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-2 border-t border-slate-100 dark:border-[#1f2633]">
          <button
            onClick={() => setSelectedDomainFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
              selectedDomainFilter === 'ALL'
                ? 'bg-[#00c2ff] text-slate-950'
                : 'bg-slate-100 dark:bg-[#171d29] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1f2736]'
            }`}
          >
            All Domains ({batches.length})
          </button>
          {courses.map((c) => {
            const count = batches.filter((b) => b.courseId === c.id).length;
            const active = selectedDomainFilter === String(c.id);
            return (
              <button
                key={c.id}
                onClick={() => setSelectedDomainFilter(String(c.id))}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#00c2ff] text-slate-950'
                    : 'bg-slate-100 dark:bg-[#171d29] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1f2736]'
                }`}
              >
                {c.title} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Domains & Sub-Batches Grouped Sections */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400 font-medium">
          Loading domains and sub-batches...
        </div>
      ) : error ? (
        <div className="py-8 text-center text-rose-500 text-xs font-semibold">{error}</div>
      ) : domainGroups.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] text-center space-y-3">
          <p className="text-xs text-slate-400">
            No domains yet. Create your first Domain (e.g. Java Full Stack or Python Full Stack), then add sub-batches like Dec B1, Dec B2, Jan B1.
          </p>
          <button
            onClick={() => setShowCreateDomainModal(true)}
            className="px-4 py-2 bg-[#00c2ff] text-slate-950 rounded-xl text-xs font-black"
          >
            + Add Domain
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {domainGroups.map((group) => (
            <div
              key={group.key}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4"
            >
              {/* Domain Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1f2633]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-[#00c2ff] text-[10px] font-black uppercase tracking-wider border border-cyan-500/25">
                      Domain
                    </span>
                    <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white truncate">
                      {group.title}
                    </h3>
                    <span className="text-[11px] font-bold text-slate-400">
                      • {group.items.length} {group.items.length === 1 ? 'Batch' : 'Batches'}
                    </span>
                  </div>
                  {group.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {group.description}
                    </p>
                  )}
                </div>

                {group.courseId && (
                  <button
                    onClick={() => openAddBatchForDomain(group.courseId)}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#171d29] hover:bg-cyan-500/15 border border-slate-200 dark:border-[#252f42] hover:border-cyan-500/40 text-slate-700 dark:text-cyan-300 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Batch to Domain</span>
                  </button>
                )}
              </div>

              {/* Sub-Batches Grid */}
              {group.items.length === 0 ? (
                <div className="py-6 text-center rounded-xl bg-slate-50 dark:bg-[#151a24] border border-dashed border-slate-200 dark:border-[#242c3d] text-xs text-slate-400">
                  No sub-batches in <strong>{group.title}</strong> yet (e.g. Dec B1, Dec B2, Jan B1).
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {group.items.map((batch) => (
                    <div
                      key={batch.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-[#151a24] border border-slate-200 dark:border-[#232b3b] space-y-3 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="px-2 py-0.5 rounded-md font-mono font-black text-[10px] bg-cyan-500/10 text-cyan-700 dark:text-[#38bdf8] border border-cyan-500/20 uppercase">
                              {batch.code}
                            </span>
                            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1.5 truncate">
                              {batch.name}
                            </h4>
                          </div>
                          <button
                            onClick={() => handleToggleStatus(batch)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide cursor-pointer shrink-0 transition-colors ${
                              batch.active
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                            title="Click to toggle status"
                          >
                            {batch.active ? 'Active' : 'Inactive'}
                          </button>
                        </div>

                        {batch.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                            {batch.description}
                          </p>
                        )}
                      </div>

                      {/* Batch Metrics */}
                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200/70 dark:border-[#1f2633] text-center">
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Students</span>
                          <span className="font-black text-xs text-slate-900 dark:text-white">
                            {batch.totalStudents}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Attendance</span>
                          <span className="font-black text-xs text-emerald-500">
                            {batch.averageAttendance}%
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-medium block">Avg Test</span>
                          <span className="font-black text-xs text-[#00c2ff]">
                            {batch.averageTestScore}%
                          </span>
                        </div>
                      </div>

                      {/* Dates & Actions */}
                      <div className="pt-2 border-t border-slate-200/70 dark:border-[#222a3a] flex items-center justify-between gap-2 text-xs">
                        <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1 truncate">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span className="truncate">{batch.startDate || 'Start'} → {batch.endDate || 'End'}</span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleViewBatchStudents(batch)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-[#252f42] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1c2434] transition-colors"
                            title="View Students"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setFormError(null);
                              setEditingBatch({ ...batch });
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-[#252f42] text-cyan-600 dark:text-[#38bdf8] hover:bg-cyan-500/10 transition-colors"
                            title="Edit Sub-Batch"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteBatch(batch.id, batch.name)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-[#252f42] text-rose-500 hover:bg-rose-500/10 transition-colors"
                            title="Delete Sub-Batch"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ========================================================= */}
      {/* CREATE DOMAIN MODAL */}
      {/* ========================================================= */}
      {showCreateDomainModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#00c2ff]" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Add Training Domain
                </h3>
              </div>
              <button
                onClick={() => setShowCreateDomainModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateDomain} className="space-y-3 text-xs">
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                  Quick Templates
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_DOMAINS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setDomainForm({ ...domainForm, title: preset })}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#181f2c] hover:bg-cyan-500/15 border border-slate-200 dark:border-[#263044] text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Domain Name *
                </label>
                <input
                  type="text"
                  required
                  value={domainForm.title}
                  onChange={(e) => setDomainForm({ ...domainForm, title: e.target.value })}
                  placeholder="e.g. Python Full Stack"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={domainForm.description}
                  onChange={(e) => setDomainForm({ ...domainForm, description: e.target.value })}
                  placeholder="Core technologies & career track overview..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setShowCreateDomainModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] text-slate-600 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black transition-all disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Create Domain'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CREATE SUB-BATCH MODAL */}
      {/* ========================================================= */}
      {showCreateBatchModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#00c2ff]" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Add Sub-Batch
                </h3>
              </div>
              <button
                onClick={() => setShowCreateBatchModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBatch} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Domain *
                </label>
                <select
                  value={form.courseId || ''}
                  onChange={(e) => setForm({ ...form, courseId: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                >
                  <option value="">General (No Domain)</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                  Quick Sub-Batch Presets
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SUB_BATCH_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => applySubBatchChip(chip)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#181f2c] hover:bg-cyan-500/15 border border-slate-200 dark:border-[#263044] text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sub-Batch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dec B1"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Batch Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="JFS-DEC-B1"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff] font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description / Timing (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Morning 9:00 AM batch, instructor notes..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeBatch"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="w-4 h-4 text-[#00c2ff] rounded"
                />
                <label htmlFor="activeBatch" className="font-semibold text-slate-700 dark:text-slate-300">
                  Batch is active for enrollment
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setShowCreateBatchModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] text-slate-600 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black transition-all shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Sub-Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* EDIT SUB-BATCH MODAL */}
      {/* ========================================================= */}
      {editingBatch && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#00c2ff]" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Edit Sub-Batch
                </h3>
              </div>
              <button
                onClick={() => setEditingBatch(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateBatch} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Domain
                </label>
                <select
                  value={editingBatch.courseId || ''}
                  onChange={(e) => setEditingBatch({ ...editingBatch, courseId: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                >
                  <option value="">General (No Domain)</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sub-Batch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBatch.name}
                    onChange={(e) => setEditingBatch({ ...editingBatch, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Batch Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingBatch.code}
                    onChange={(e) => setEditingBatch({ ...editingBatch, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff] font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingBatch.description || ''}
                  onChange={(e) => setEditingBatch({ ...editingBatch, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={editingBatch.startDate || ''}
                    onChange={(e) => setEditingBatch({ ...editingBatch, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={editingBatch.endDate || ''}
                    onChange={(e) => setEditingBatch({ ...editingBatch, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editActiveBatch"
                  checked={editingBatch.active}
                  onChange={(e) => setEditingBatch({ ...editingBatch, active: e.target.checked })}
                  className="w-4 h-4 text-[#00c2ff] rounded"
                />
                <label htmlFor="editActiveBatch" className="font-semibold text-slate-700 dark:text-slate-300">
                  Batch is currently active
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setEditingBatch(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] text-slate-600 dark:text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black transition-all shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW BATCH STUDENTS MODAL */}
      {/* ========================================================= */}
      {viewingStudentsBatch && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-2xl shadow-2xl p-5 sm:p-6 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633] shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#00c2ff]" />
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">
                    Students in {viewingStudentsBatch.name}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {viewingStudentsBatch.courseTitle ? `${viewingStudentsBatch.courseTitle} • ` : ''}Code: {viewingStudentsBatch.code}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingStudentsBatch(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {loadingStudents ? (
                <div className="py-8 text-center text-xs text-slate-400">Loading enrolled students...</div>
              ) : batchStudents.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">No students enrolled in this batch yet.</div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#1f2633] text-xs">
                  {batchStudents.map((s) => (
                    <div key={s.userId} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{s.name}</div>
                        <div className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 truncate">
                          {s.studentIdNumber} • {s.email}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {s.status}
                        </span>
                        <div className="text-[10px] font-black text-slate-400 mt-0.5">{s.points} pts</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
