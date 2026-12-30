import React, { useState, useEffect, useMemo } from 'react';
import {
  FileCheck2,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Search,
  Zap,
  Upload,
  Sparkles,
  Download,
  Layers,
} from 'lucide-react';
import api from '../../api/client';
import {
  AssignmentAdminItem,
  AssignmentCreateRequest,
  CourseItem,
  BatchItem,
  QuestionBankItem,
} from '../../types';
import {
  CSV_TEMPLATE_50,
  QuestionDomainKey,
  SAMPLE_CODING_BULK_TEXT,
  SAMPLE_MCQ_BULK_TEXT,
  detectPrimaryDomainBadge,
  matchesQuestionDomain,
  parseBulkQuestions,
  suggestDomainFromTitle,
} from '../../utils/bulkQuestionParser';

interface AdminAssignmentsTabProps {
  courses: CourseItem[];
  batches: BatchItem[];
}

interface AssignmentSectionSummary {
  id: number;
  sectionNumber: number;
  topicName: string;
  title: string;
  questionCount: number;
}

export const AdminAssignmentsTab: React.FC<AdminAssignmentsTabProps> = ({ courses, batches }) => {
  const [assignments, setAssignments] = useState<AssignmentAdminItem[]>([]);
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Create Assignment Wizard Modal
  const [showWizard, setShowWizard] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const [form, setForm] = useState({
    title: '',
    description: '',
    courseId: courses.length > 0 ? courses[0].id : (undefined as number | undefined),
    batchId: undefined as number | undefined,
    difficulty: 'MEDIUM',
    totalMarks: 50,
    passingMarks: 20,
    maxAttempts: 3,
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    published: true,
  });

  const [sections, setSections] = useState<
    Array<{
      title: string;
      topicName: string;
      description: string;
      sectionNumber: number;
      questionIds: number[];
    }>
  >([
    {
      title: 'Section 1: Core Problems',
      topicName: 'Programming',
      description: 'Core practice problems',
      sectionNumber: 1,
      questionIds: [],
    },
  ]);

  // Step 2 question filter & inline 50-question bulk import inside wizard
  const [qSearch, setQSearch] = useState('');
  const [qTypeFilter, setQTypeFilter] = useState('ALL');
  const [qDomainFilter, setQDomainFilter] = useState<QuestionDomainKey>('ALL');
  const [inlineBulkTargetSecIdx, setInlineBulkTargetSecIdx] = useState<number | null>(null);
  const [inlineBulkText, setInlineBulkText] = useState('');

  // Manage Existing Assignment Questions Modal
  const [managingAssignment, setManagingAssignment] = useState<AssignmentAdminItem | null>(null);
  const [existingSections, setExistingSections] = useState<AssignmentSectionSummary[]>([]);
  const [sectionQuestions, setSectionQuestions] = useState<QuestionBankItem[]>([]);
  const [loadingSectionQs, setLoadingSectionQs] = useState(false);
  const [manageMode, setManageMode] = useState<'CURRENT' | 'PICK' | 'BULK'>('CURRENT');
  const [targetSectionId, setTargetSectionId] = useState<number | 'NEW'>('NEW');
  const [newSectionTitle, setNewSectionTitle] = useState('Practice Set');
  const [newSectionTopic, setNewSectionTopic] = useState('Programming');
  const [manageSelectedQIds, setManageSelectedQIds] = useState<number[]>([]);
  const [manageBulkText, setManageBulkText] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignRes, qRes] = await Promise.all([
        api.get('/admin/assignments', { skipCache: true } as any),
        api.get('/admin/questions', { skipCache: true } as any),
      ]);
      setAssignments(assignRes.data?.data || []);
      setQuestions(qRes.data?.data || []);
    } catch (err: any) {
      console.error('Failed to load assignments', err);
      setError(err.response?.data?.message || 'Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const domainBatches = useMemo(() => {
    if (!form.courseId) return batches;
    return batches.filter((b) => Number(b.courseId || 0) === Number(form.courseId));
  }, [batches, form.courseId]);

  const filteredPickerQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (qTypeFilter !== 'ALL' && q.questionType !== qTypeFilter) return false;
      if (!matchesQuestionDomain(q, qDomainFilter)) return false;
      if (
        qSearch.trim() &&
        !q.title.toLowerCase().includes(qSearch.trim().toLowerCase()) &&
        !(q.tags || '').toLowerCase().includes(qSearch.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [questions, qTypeFilter, qDomainFilter, qSearch]);

  const inlineBulkParsed = useMemo(() => parseBulkQuestions(inlineBulkText), [inlineBulkText]);
  const manageBulkParsed = useMemo(() => parseBulkQuestions(manageBulkText), [manageBulkText]);

  const handleDeleteAssignment = async (id: number, title: string) => {
    if (!window.confirm(`Delete assignment "${title}"?`)) return;
    try {
      await api.delete(`/admin/assignments/${id}`);
      showNotification('Assignment deleted successfully.');
      fetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete assignment.');
    }
  };

  const loadSectionQuestions = async (assignmentId: number, sectionId: number | 'NEW') => {
    if (sectionId === 'NEW') {
      setSectionQuestions([]);
      return;
    }
    setLoadingSectionQs(true);
    try {
      const res = await api.get(`/admin/assignments/${assignmentId}/sections/${sectionId}/questions`, {
        skipCache: true,
      } as any);
      setSectionQuestions(res.data?.data || []);
    } catch {
      setSectionQuestions([]);
    } finally {
      setLoadingSectionQs(false);
    }
  };

  const handleOpenManageModal = async (assignment: AssignmentAdminItem) => {
    setManagingAssignment(assignment);
    setManageMode('CURRENT');
    setManageSelectedQIds([]);
    setManageBulkText('');
    setFormError(null);
    setQSearch('');
    setQTypeFilter('ALL');
    setQDomainFilter(suggestDomainFromTitle(`${assignment.title} ${assignment.courseTitle || ''}`));
    try {
      const res = await api.get(`/admin/assignments/${assignment.id}/sections`, { skipCache: true } as any);
      const secs: AssignmentSectionSummary[] = res.data?.data || [];
      setExistingSections(secs);
      const firstSec = secs.length > 0 ? secs[0].id : 'NEW';
      setTargetSectionId(firstSec);
      await loadSectionQuestions(assignment.id, firstSec);
    } catch {
      setExistingSections([]);
      setTargetSectionId('NEW');
      setSectionQuestions([]);
    }
  };

  const handleRemoveQuestionFromSection = async (questionId: number, qTitle: string) => {
    if (!managingAssignment || targetSectionId === 'NEW') return;
    if (!window.confirm(`Remove "${qTitle}" from this assignment section?`)) return;
    setSubmitting(true);
    try {
      await api.delete(
        `/admin/assignments/${managingAssignment.id}/sections/${targetSectionId}/questions/${questionId}`
      );
      setSectionQuestions((prev) => prev.filter((q) => q.id !== questionId));
      showNotification(`Removed "${qTitle}" from section.`);
      fetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to remove question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearSectionQuestions = async () => {
    if (!managingAssignment || targetSectionId === 'NEW' || sectionQuestions.length === 0) return;
    if (!window.confirm(`Remove ALL ${sectionQuestions.length} questions from this section?`)) return;
    setSubmitting(true);
    try {
      const res = await api.delete(
        `/admin/assignments/${managingAssignment.id}/sections/${targetSectionId}/questions`
      );
      const removed = res.data?.data?.removedCount ?? sectionQuestions.length;
      setSectionQuestions([]);
      showNotification(`Cleared ${removed} questions from section.`);
      fetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to clear section.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSection = async () => {
    if (!managingAssignment || targetSectionId === 'NEW') return;
    if (!window.confirm('Delete this entire section from the assignment?')) return;
    setSubmitting(true);
    try {
      await api.delete(`/admin/assignments/${managingAssignment.id}/sections/${targetSectionId}`);
      const res = await api.get(`/admin/assignments/${managingAssignment.id}/sections`, { skipCache: true } as any);
      const secs: AssignmentSectionSummary[] = res.data?.data || [];
      setExistingSections(secs);
      const nextSec = secs.length > 0 ? secs[0].id : 'NEW';
      setTargetSectionId(nextSec);
      await loadSectionQuestions(managingAssignment.id, nextSec);
      showNotification('Section deleted from assignment.');
      fetchAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete section.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttachExistingQuestions = async () => {
    if (!managingAssignment) return;
    setFormError(null);
    if (manageSelectedQIds.length === 0) {
      setFormError('Select at least 1 question (or click Select All / Top 50).');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(`/admin/assignments/${managingAssignment.id}/questions`, {
        sectionId: targetSectionId === 'NEW' ? undefined : Number(targetSectionId),
        sectionTitle: targetSectionId === 'NEW' ? newSectionTitle.trim() || 'Practice Set' : undefined,
        topicName: newSectionTopic.trim() || 'Programming',
        questionIds: manageSelectedQIds,
      });
      showNotification(
        `Added ${manageSelectedQIds.length} questions to "${managingAssignment.title}"!`
      );
      setManagingAssignment(null);
      fetchAssignments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to attach questions.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkImportIntoExistingAssignment = async () => {
    if (!managingAssignment) return;
    setFormError(null);
    if (manageBulkParsed.questions.length === 0) {
      setFormError('Paste or upload valid questions first.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/admin/questions/bulk', {
        questions: manageBulkParsed.questions,
        assignmentId: managingAssignment.id,
        sectionId: targetSectionId === 'NEW' ? undefined : Number(targetSectionId),
        sectionTitle: targetSectionId === 'NEW' ? newSectionTitle.trim() || 'Bulk Practice Set' : undefined,
        topicName: newSectionTopic.trim() || 'Programming',
      });
      const count = res.data?.data?.createdCount ?? manageBulkParsed.questions.length;
      showNotification(`Imported & attached ${count} questions to "${managingAssignment.title}"!`);
      setManagingAssignment(null);
      fetchAssignments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Bulk import failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSection = () => {
    const num = sections.length + 1;
    setSections([
      ...sections,
      {
        title: `Section ${num}: Practice Problems`,
        topicName: 'Programming',
        description: 'Hands-on evaluation',
        sectionNumber: num,
        questionIds: [],
      },
    ]);
  };

  const handleRemoveSection = (idx: number) => {
    if (sections.length <= 1) return;
    setSections(sections.filter((_, i) => i !== idx));
  };

  const handleToggleQuestionInSection = (sectionIdx: number, questionId: number) => {
    const updated = [...sections];
    const currentQIds = updated[sectionIdx].questionIds;
    if (currentQIds.includes(questionId)) {
      updated[sectionIdx].questionIds = currentQIds.filter((id) => id !== questionId);
    } else {
      updated[sectionIdx].questionIds = [...currentQIds, questionId];
    }
    setSections(updated);
  };

  const handleSelectBatchInSection = (sectionIdx: number, limit?: number) => {
    const idsToAdd = (limit ? filteredPickerQuestions.slice(0, limit) : filteredPickerQuestions).map(
      (q) => q.id
    );
    const updated = [...sections];
    const merged = Array.from(new Set([...updated[sectionIdx].questionIds, ...idsToAdd]));
    updated[sectionIdx].questionIds = merged;
    setSections(updated);
  };

  const handleInlineBulkImportForSection = async (secIdx: number) => {
    setFormError(null);
    if (inlineBulkParsed.questions.length === 0) {
      setFormError('Paste valid questions (50 MCQ or Coding blocks) to import.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/admin/questions/bulk', {
        questions: inlineBulkParsed.questions,
      });
      const newIds: number[] = res.data?.data?.questionIds || [];
      const qRes = await api.get('/admin/questions', { skipCache: true } as any);
      setQuestions(qRes.data?.data || []);

      const updated = [...sections];
      updated[secIdx].questionIds = Array.from(new Set([...updated[secIdx].questionIds, ...newIds]));
      setSections(updated);
      setInlineBulkTargetSecIdx(null);
      setInlineBulkText('');
      showNotification(`Imported ${newIds.length} questions and added them to Section ${secIdx + 1}!`);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to bulk import questions.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.title.trim()) {
      setFormError('Assignment title is required.');
      return;
    }
    const hasQuestions = sections.some((s) => s.questionIds.length > 0);
    if (!hasQuestions) {
      setFormError('Select or bulk-import at least 1 question into a section.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: AssignmentCreateRequest = {
        title: form.title.trim(),
        description: form.description.trim(),
        courseId: form.courseId,
        batchId: form.batchId,
        difficulty: form.difficulty,
        totalMarks: Number(form.totalMarks),
        passingMarks: Number(form.passingMarks),
        maxAttempts: Number(form.maxAttempts),
        startDate: form.startDate,
        dueDate: form.dueDate,
        published: form.published,
        sections: sections.map((s, idx) => ({
          title: s.title.trim(),
          topicName: s.topicName.trim() || 'Programming',
          description: s.description.trim(),
          sectionNumber: idx + 1,
          questionIds: s.questionIds,
        })),
      };

      await api.post('/admin/assignments', payload);
      setShowWizard(false);
      setStep(1);
      setForm({
        title: '',
        description: '',
        courseId: courses.length > 0 ? courses[0].id : undefined,
        batchId: undefined,
        difficulty: 'MEDIUM',
        totalMarks: 50,
        passingMarks: 20,
        maxAttempts: 3,
        startDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        published: true,
      });
      setSections([
        {
          title: 'Section 1: Core Problems',
          topicName: 'Programming',
          description: 'Core practice problems',
          sectionNumber: 1,
          questionIds: [],
        },
      ]);
      showNotification('Assignment created & published successfully!');
      fetchAssignments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = (file: File | undefined, setter: (val: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setter(String(reader.result || ''));
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_50], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillex_50_questions_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header Controls */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#00c2ff]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Assignments & Programming Labs
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Create assignments with Domain targeting, multi-sections, and add 1 or 50+ questions anytime.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => fetchAssignments()}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-[#242c3d] hover:bg-slate-100 dark:hover:bg-[#181f2c] text-slate-600 dark:text-slate-300"
              title="Refresh Assignments"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setFormError(null);
                setStep(1);
                setShowWizard(true);
              }}
              className="px-4 py-2.5 bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Assignment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Assignments List */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading assignments...</div>
        ) : error ? (
          <div className="py-8 text-center text-rose-500 text-xs font-semibold">{error}</div>
        ) : assignments.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No assignments yet. Click &quot;Create Assignment&quot; to publish one.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#232b3b] space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-extrabold text-slate-900 dark:text-white truncate">
                        {a.title}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {a.courseTitle || 'All Domains'} • {a.batchName || 'All Batches'}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-[#00c2ff] text-[10px] font-bold shrink-0">
                      {a.totalQuestions} Qs
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-[#222a3a]">
                    <span className="text-[10px] text-slate-400">
                      {a.totalSections} Sections • {a.totalMarks} Marks
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenManageModal(a)}
                        className="px-2.5 py-1 rounded-lg bg-[#00c2ff] text-slate-950 font-black text-[10px] flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Questions
                      </button>
                      <button
                        onClick={() => handleDeleteAssignment(a.id, a.title)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-[#242c3d] text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-[#1f2633] text-slate-400 uppercase text-[10px] tracking-wider font-bold">
                    <th className="pb-3">Assignment Title</th>
                    <th className="pb-3">Domain & Batch</th>
                    <th className="pb-3">Difficulty</th>
                    <th className="pb-3">Marks</th>
                    <th className="pb-3">Sections & Questions</th>
                    <th className="pb-3">Due Date</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1f2633]">
                  {assignments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-[#161b26] transition-colors">
                      <td className="py-3.5 font-bold text-slate-900 dark:text-white">
                        <div>{a.title}</div>
                        <div className="text-[10px] font-normal text-slate-400 line-clamp-1">
                          {a.description}
                        </div>
                      </td>
                      <td className="py-3.5 text-slate-600 dark:text-slate-300">
                        <div className="font-semibold">{a.courseTitle || 'All Domains'}</div>
                        <div className="text-[10px] text-slate-400">{a.batchName || 'All Batches'}</div>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            a.difficulty === 'EASY'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : a.difficulty === 'MEDIUM'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {a.difficulty}
                        </span>
                      </td>
                      <td className="py-3.5 font-mono">
                        <div className="font-bold text-[#00c2ff]">{a.totalMarks} Marks</div>
                        <div className="text-[10px] text-slate-400">Pass: {a.passingMarks}</div>
                      </td>
                      <td className="py-3.5 text-slate-600 dark:text-slate-300 font-semibold">
                        <div>{a.totalSections} Sections</div>
                        <div className="text-[10px] text-slate-400">{a.totalQuestions} Questions</div>
                      </td>
                      <td className="py-3.5 text-[10px] text-slate-400">{a.dueDate || 'Open'}</td>
                      <td className="py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenManageModal(a)}
                            className="px-2.5 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-[#00c2ff] text-cyan-600 dark:text-[#00c2ff] hover:text-slate-950 border border-cyan-500/30 font-bold text-[11px] flex items-center gap-1 transition-all"
                            title="Add 1 or 50 Questions to this Assignment"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>+ Add Questions</span>
                          </button>
                          <button
                            onClick={() => handleDeleteAssignment(a.id, a.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1a202e]"
                            title="Delete Assignment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* ========================================================= */}
      {/* MANAGE / ADD 50 QUESTIONS TO EXISTING ASSIGNMENT MODAL     */}
      {/* ========================================================= */}
      {managingAssignment && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-4xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1f2633] shrink-0">
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#00c2ff]" />
                  <span>Add Questions to: {managingAssignment.title}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Pick from Question Bank OR bulk-paste/upload 50 questions directly into a section.
                </p>
              </div>
              <button
                onClick={() => setManagingAssignment(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium shrink-0 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Target Section Config */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-xs shrink-0">
              <div>
                <label className="block font-bold mb-1">Target Section</label>
                <select
                  value={targetSectionId === 'NEW' ? 'NEW' : String(targetSectionId)}
                  onChange={(e) => {
                    const nextVal = e.target.value === 'NEW' ? 'NEW' : Number(e.target.value);
                    setTargetSectionId(nextVal);
                    if (managingAssignment) loadSectionQuestions(managingAssignment.id, nextVal);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none"
                >
                  {existingSections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.title} ({sec.questionCount} Qs)
                    </option>
                  ))}
                  <option value="NEW">+ Create New Section</option>
                </select>
              </div>

              {targetSectionId === 'NEW' && (
                <>
                  <div>
                    <label className="block font-bold mb-1">New Section Name</label>
                    <input
                      type="text"
                      value={newSectionTitle}
                      onChange={(e) => setNewSectionTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Topic Group</label>
                    <input
                      type="text"
                      value={newSectionTopic}
                      onChange={(e) => setNewSectionTopic(e.target.value)}
                      placeholder="e.g. Arrays, Loops"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setManageMode('CURRENT')}
                className={`px-3.5 py-2 rounded-xl font-bold border ${
                  manageMode === 'CURRENT'
                    ? 'bg-[#00c2ff] text-slate-950 border-[#00c2ff]'
                    : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] text-slate-400'
                }`}
              >
                Current Questions ({sectionQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setManageMode('PICK')}
                className={`px-3.5 py-2 rounded-xl font-bold border ${
                  manageMode === 'PICK'
                    ? 'bg-[#00c2ff] text-slate-950 border-[#00c2ff]'
                    : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] text-slate-400'
                }`}
              >
                + Pick from Question Bank ({questions.length})
              </button>
              <button
                type="button"
                onClick={() => setManageMode('BULK')}
                className={`px-3.5 py-2 rounded-xl font-bold border flex items-center gap-1.5 ${
                  manageMode === 'BULK'
                    ? 'bg-[#00c2ff] text-slate-950 border-[#00c2ff]'
                    : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] text-slate-400'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>+ Bulk Import 50 Questions</span>
              </button>
            </div>

            {manageMode === 'CURRENT' ? (
              <div className="space-y-3 overflow-y-auto flex-1 text-xs pr-1">
                {targetSectionId !== 'NEW' && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-400">
                      {sectionQuestions.length} question{sectionQuestions.length === 1 ? '' : 's'} assigned to this section
                    </span>
                    <div className="flex items-center gap-2">
                      {sectionQuestions.length > 0 && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleClearSectionQuestions}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-400 font-bold flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Clear All in Section
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleDeleteSection}
                        className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 font-bold"
                      >
                        Delete Section
                      </button>
                    </div>
                  </div>
                )}

                {loadingSectionQs ? (
                  <div className="py-10 text-center text-slate-400">Loading section questions...</div>
                ) : targetSectionId === 'NEW' ? (
                  <div className="py-10 text-center text-slate-400">
                    No section exists yet or &quot;+ Create New Section&quot; is selected. Switch to Pick or Bulk Import above to add questions.
                  </div>
                ) : sectionQuestions.length === 0 ? (
                  <div className="py-10 text-center text-slate-400">
                    This section has 0 questions right now. Switch to Pick or Bulk Import to add questions.
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-[#242c3d] divide-y divide-slate-100 dark:divide-[#1f2633]">
                    {sectionQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="p-2.5 px-3 flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-[#161b26]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono text-[10px] text-slate-400 w-6 shrink-0">#{idx + 1}</span>
                          <span className="font-bold text-slate-900 dark:text-white truncate">{q.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-[#00c2ff] text-[9px] font-bold shrink-0">
                            {q.questionType === 'CODING' ? 'CODING' : 'MCQ'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-[10px] text-slate-400">{q.marks}m</span>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleRemoveQuestionFromSection(q.id, q.title)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                            title="Delete question from assignment"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : manageMode === 'PICK' ? (
              <div className="space-y-3 overflow-y-auto flex-1 text-xs pr-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={qSearch}
                      onChange={(e) => setQSearch(e.target.value)}
                      placeholder="Filter questions..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                  <select
                    value={qDomainFilter}
                    onChange={(e) => setQDomainFilter(e.target.value as QuestionDomainKey)}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                  >
                    <option value="ALL">All Tech Stacks</option>
                    <option value="JAVA">Java &amp; Spring</option>
                    <option value="PYTHON">Python &amp; Django</option>
                    <option value="HTML_CSS">HTML &amp; CSS Web Lab</option>
                    <option value="SQL">SQL &amp; Database</option>
                    <option value="WEB_JS">JavaScript &amp; React</option>
                  </select>
                  <select
                    value={qTypeFilter}
                    onChange={(e) => setQTypeFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                  >
                    <option value="ALL">All Types</option>
                    <option value="CODING">Programming / Coding</option>
                    <option value="MCQ_SINGLE">MCQ Single</option>
                    <option value="MCQ_MULTI">MCQ Multi</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setManageSelectedQIds(filteredPickerQuestions.slice(0, 50).map((q) => q.id))}
                    className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[#00c2ff] font-bold"
                  >
                    Select Top 50
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageSelectedQIds(filteredPickerQuestions.map((q) => q.id))}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    Select All ({filteredPickerQuestions.length})
                  </button>
                  {manageSelectedQIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setManageSelectedQIds([])}
                      className="px-2.5 py-2 rounded-xl text-rose-400 font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 dark:border-[#242c3d] divide-y divide-slate-100 dark:divide-[#1f2633]">
                  {filteredPickerQuestions.map((q) => {
                    const checked = manageSelectedQIds.includes(q.id);
                    const domBadge = detectPrimaryDomainBadge(q);
                    return (
                      <label
                        key={q.id}
                        className="p-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161b26]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setManageSelectedQIds((prev) =>
                                prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                              )
                            }
                            className="w-4 h-4 rounded accent-[#00c2ff]"
                          />
                          <span className="font-bold text-slate-900 dark:text-white truncate">{q.title}</span>
                          {domBadge && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[9px] font-bold shrink-0">
                              {domBadge}
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-[#00c2ff] text-[9px] font-bold shrink-0">
                            {q.questionType === 'CODING' ? 'CODING' : 'MCQ'}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">{q.marks}m</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto flex-1 text-xs pr-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3 py-1.5 rounded-xl bg-[#00c2ff]/15 border border-[#00c2ff]/40 text-[#00c2ff] font-bold cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload CSV / TXT / JSON</span>
                    <input
                      type="file"
                      accept=".csv,.txt,.json,.tsv"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e.target.files?.[0], setManageBulkText)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setManageBulkText(SAMPLE_CODING_BULK_TEXT)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    Load Coding Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => setManageBulkText(SAMPLE_MCQ_BULK_TEXT)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    Load MCQ Sample
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV Template
                  </button>
                </div>

                <textarea
                  rows={7}
                  value={manageBulkText}
                  onChange={(e) => setManageBulkText(e.target.value)}
                  placeholder="Paste 50 MCQs, 50 Programming blocks (### Q1: ...), Excel/CSV rows, or JSON..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0c0e12] border border-slate-200 dark:border-[#242c3d] font-mono text-[11px] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />

                <div className="text-[11px] font-bold text-[#00c2ff] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Detected {manageBulkParsed.questions.length} ready to import ({manageBulkParsed.detectedFormat})
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633] shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setManagingAssignment(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
              >
                Cancel
              </button>
              {manageMode === 'PICK' ? (
                <button
                  type="button"
                  disabled={submitting || manageSelectedQIds.length === 0}
                  onClick={handleAttachExistingQuestions}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting
                    ? 'Attaching...'
                    : `Add ${manageSelectedQIds.length} Selected Questions →`}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting || manageBulkParsed.questions.length === 0}
                  onClick={handleBulkImportIntoExistingAssignment}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting
                    ? 'Importing...'
                    : `Import & Attach ${manageBulkParsed.questions.length} Questions →`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* CREATE MULTI-SECTION ASSIGNMENT WIZARD MODAL               */}
      {/* ========================================================= */}
      {showWizard && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-4xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633] shrink-0">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-[#00c2ff]" />
                <div>
                  <h3 className="font-black text-sm text-slate-900 dark:text-white">
                    Create Assignment — Step {step} of 2
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {step === 1
                      ? 'Domain, Sub-Batch, Marks & Schedule'
                      : 'Select Existing Questions or Bulk-Import 50 Questions'}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowWizard(false)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium shrink-0">
                {formError}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4 text-xs overflow-y-auto pr-1">
                <div>
                  <label className="block font-bold mb-1">Assignment Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Core Java 50-Problem Practice Lab"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff] font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Domain *</label>
                    <select
                      value={form.courseId || ''}
                      onChange={(e) => {
                        const nextDom = e.target.value ? Number(e.target.value) : undefined;
                        setForm({ ...form, courseId: nextDom, batchId: undefined });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="">All Domains</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Sub-Batch</label>
                    <select
                      value={form.batchId || ''}
                      onChange={(e) =>
                        setForm({ ...form, batchId: e.target.value ? Number(e.target.value) : undefined })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="">All Batches in Domain</option>
                      {domainBatches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold mb-1">Description / Instructions</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Instructions for students..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Difficulty</label>
                    <select
                      value={form.difficulty}
                      onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Total Marks</label>
                    <input
                      type="number"
                      min={1}
                      value={form.totalMarks}
                      onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Passing Marks</label>
                    <input
                      type="number"
                      min={1}
                      value={form.passingMarks}
                      onChange={(e) => setForm({ ...form, passingMarks: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Max Attempts</label>
                    <input
                      type="number"
                      min={1}
                      value={form.maxAttempts}
                      onChange={(e) => setForm({ ...form, maxAttempts: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Due Date</label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                  <button
                    type="button"
                    onClick={() => setShowWizard(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!form.title.trim()) {
                        setFormError('Please enter assignment title.');
                        return;
                      }
                      const selCourse = courses.find((c) => c.id === form.courseId);
                      setQDomainFilter(suggestDomainFromTitle(`${form.title} ${selCourse?.title || ''}`));
                      setFormError(null);
                      setStep(2);
                    }}
                    className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black"
                  >
                    Next: Add Sections & Questions →
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <form
                onSubmit={handleCreateAssignment}
                className="space-y-4 text-xs overflow-y-auto pr-1 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Search / Filter bar shared across Question Pickers */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={qSearch}
                        onChange={(e) => setQSearch(e.target.value)}
                        placeholder="Search Question Bank..."
                        className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                      />
                    </div>
                    <select
                      value={qDomainFilter}
                      onChange={(e) => setQDomainFilter(e.target.value as QuestionDomainKey)}
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="ALL">All Tech Stacks</option>
                      <option value="JAVA">Java &amp; Spring</option>
                      <option value="PYTHON">Python &amp; Django</option>
                      <option value="HTML_CSS">HTML &amp; CSS Web Lab</option>
                      <option value="SQL">SQL &amp; Database</option>
                      <option value="WEB_JS">JavaScript &amp; React</option>
                    </select>
                    <select
                      value={qTypeFilter}
                      onChange={(e) => setQTypeFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="ALL">All Types ({questions.length})</option>
                      <option value="CODING">Programming / Coding</option>
                      <option value="MCQ_SINGLE">Single Choice MCQ</option>
                      <option value="MCQ_MULTI">Multi Choice MSQ</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleAddSection}
                      className="px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-[#00c2ff] font-bold"
                    >
                      + Add Section
                    </button>
                  </div>

                  {sections.map((sec, secIdx) => (
                    <div
                      key={secIdx}
                      className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                          <span className="w-6 h-6 rounded-lg bg-[#00c2ff] text-slate-950 flex items-center justify-center font-black text-xs shrink-0">
                            {secIdx + 1}
                          </span>
                          <input
                            type="text"
                            required
                            value={sec.title}
                            onChange={(e) => {
                              const updated = [...sections];
                              updated[secIdx].title = e.target.value;
                              setSections(updated);
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] font-bold outline-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectBatchInSection(secIdx, 50)}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-[#00c2ff] border border-cyan-500/30 font-bold text-[10px]"
                          >
                            Select Top 50
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectBatchInSection(secIdx)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#2a3346] font-bold text-[10px]"
                          >
                            Select All ({filteredPickerQuestions.length})
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setInlineBulkTargetSecIdx(
                                inlineBulkTargetSecIdx === secIdx ? null : secIdx
                              )
                            }
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold text-[10px] flex items-center gap-1"
                          >
                            <Zap className="w-3 h-3" /> Paste 50 New
                          </button>
                          {sections.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSection(secIdx)}
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Optional Inline Bulk Importer right inside Section */}
                      {inlineBulkTargetSecIdx === secIdx && (
                        <div className="p-3 rounded-xl bg-white dark:bg-[#11151d] border border-[#00c2ff]/40 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#00c2ff]">
                              Bulk Paste / Upload 50 Questions → Section {secIdx + 1}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setInlineBulkText(SAMPLE_CODING_BULK_TEXT)}
                                className="px-2 py-1 rounded border border-slate-200 dark:border-[#242c3d] text-[10px] font-bold"
                              >
                                Coding Sample
                              </button>
                              <button
                                type="button"
                                onClick={() => setInlineBulkText(SAMPLE_MCQ_BULK_TEXT)}
                                className="px-2 py-1 rounded border border-slate-200 dark:border-[#242c3d] text-[10px] font-bold"
                              >
                                MCQ Sample
                              </button>
                            </div>
                          </div>
                          <textarea
                            rows={5}
                            value={inlineBulkText}
                            onChange={(e) => setInlineBulkText(e.target.value)}
                            placeholder="Paste 50 MCQs or Coding problems here..."
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#0c0e12] border border-slate-200 dark:border-[#242c3d] font-mono text-[11px]"
                          />
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">
                              Parsed: <strong>{inlineBulkParsed.questions.length}</strong> ({inlineBulkParsed.detectedFormat})
                            </span>
                            <button
                              type="button"
                              disabled={submitting || inlineBulkParsed.questions.length === 0}
                              onClick={() => handleInlineBulkImportForSection(secIdx)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#00c2ff] text-slate-950 font-black text-[11px] disabled:opacity-50"
                            >
                              {submitting
                                ? 'Importing...'
                                : `Import & Add ${inlineBulkParsed.questions.length} Questions`}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                            Selected Questions: <strong>{sec.questionIds.length}</strong>
                          </span>
                          {sec.questionIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...sections];
                                updated[secIdx].questionIds = [];
                                setSections(updated);
                              }}
                              className="text-[10px] text-rose-400 font-bold"
                            >
                              Clear Selection
                            </button>
                          )}
                        </div>

                        <div className="max-h-44 overflow-y-auto p-1.5 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] divide-y divide-slate-100 dark:divide-[#1f2633]">
                          {filteredPickerQuestions.length === 0 ? (
                            <div className="p-4 text-center text-slate-400">
                              No questions match filter. Use &quot;Paste 50 New&quot; above to add questions instantly!
                            </div>
                          ) : (
                            filteredPickerQuestions.map((q) => {
                              const isChecked = sec.questionIds.includes(q.id);
                              const domBadge = detectPrimaryDomainBadge(q);
                              return (
                                <label
                                  key={q.id}
                                  className="py-2 px-2 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161b26] rounded-lg"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => handleToggleQuestionInSection(secIdx, q.id)}
                                      className="w-3.5 h-3.5 accent-[#00c2ff] rounded shrink-0"
                                    />
                                    <span className="font-bold text-slate-900 dark:text-white truncate">
                                      {q.title}
                                    </span>
                                    {domBadge && (
                                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[9px] font-bold shrink-0">
                                        {domBadge}
                                      </span>
                                    )}
                                    <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-[#00c2ff] text-[9px] font-bold shrink-0">
                                      {q.questionType === 'CODING' ? 'CODING' : 'MCQ'}
                                    </span>
                                  </div>
                                  <span className="font-mono text-[10px] text-slate-400 shrink-0">
                                    {q.marks}m
                                  </span>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                  >
                    {submitting ? 'Publishing...' : 'Publish Assignment →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
