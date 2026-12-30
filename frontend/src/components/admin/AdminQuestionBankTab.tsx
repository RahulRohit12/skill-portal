import React, { useState, useEffect, useMemo } from 'react';
import {
  FileQuestion,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Code2,
  Upload,
  Zap,
  Copy,
  Download,
  ChevronRight,
  ArrowLeft,
  Sparkles,
  FileCheck2,
  Check,
} from 'lucide-react';
import api from '../../api/client';
import {
  AssignmentAdminItem,
  QuestionBankItem,
  QuestionCreateRequest,
  QuestionOptionItem,
  TestCaseItem,
} from '../../types';
import {
  AI_PROMPT_50_QUESTIONS,
  CODING_STARTER_TEMPLATES,
  CSV_TEMPLATE_50,
  QuestionDomainKey,
  SAMPLE_CODING_BULK_TEXT,
  SAMPLE_MCQ_BULK_TEXT,
  detectPrimaryDomainBadge,
  matchesQuestionDomain,
  parseBulkQuestions,
  suggestDomainFromTitle,
} from '../../utils/bulkQuestionParser';

export const AdminQuestionBankTab: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [assignments, setAssignments] = useState<AssignmentAdminItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [domainFilter, setDomainFilter] = useState<QuestionDomainKey>('ALL');
  const [search, setSearch] = useState('');

  // Multi-select for Bulk Attach / Bulk Delete
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showAttachModal, setShowAttachModal] = useState(false);
  const [attachAssignmentId, setAttachAssignmentId] = useState<number | ''>('');
  const [attachSectionTitle, setAttachSectionTitle] = useState('Section 1: Practice Questions');

  // Guided 3-Step Single Question Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [formType, setFormType] = useState<'MCQ_SINGLE' | 'MCQ_MULTI' | 'CODING'>('MCQ_SINGLE');
  const [form, setForm] = useState({
    title: '',
    description: '',
    explanation: '',
    difficulty: 'MEDIUM',
    marks: 10,
    negativeMarks: 0,
    tags: '',
    active: true,
  });
  const [singleTargetAssignmentId, setSingleTargetAssignmentId] = useState<number | ''>('');
  const [singleSectionTitle, setSingleSectionTitle] = useState('Practice Questions');

  const [options, setOptions] = useState<QuestionOptionItem[]>([
    { optionLabel: 'A', optionText: '', isCorrect: true },
    { optionLabel: 'B', optionText: '', isCorrect: false },
    { optionLabel: 'C', optionText: '', isCorrect: false },
    { optionLabel: 'D', optionText: '', isCorrect: false },
  ]);

  const [codingForm, setCodingForm] = useState({
    problemStatement: '',
    inputFormat: 'Two space-separated integers or standard input.',
    outputFormat: 'Print the expected result to stdout.',
    constraints: '1 <= N <= 10^5',
    starterCodeJava:
      'import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your code here\n    }\n}',
    starterCodePython: 'def solve():\n    # Write your code here\n    pass\n\nsolve()',
    starterCodeJs:
      "const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// Write your code here",
  });
  const [testCases, setTestCases] = useState<TestCaseItem[]>([
    { inputData: '5 7', expectedOutput: '12', hidden: false },
    { inputData: '10 20', expectedOutput: '30', hidden: true },
  ]);

  // Bulk 50+ Question Import Modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkTargetAssignmentId, setBulkTargetAssignmentId] = useState<number | ''>('');
  const [bulkSectionTitle, setBulkSectionTitle] = useState('Bulk Imported Questions');
  const [bulkTopicName, setBulkTopicName] = useState('Programming');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchQuestionsAndAssignments = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, any> = {};
      if (typeFilter !== 'ALL') params.type = typeFilter;
      if (difficultyFilter !== 'ALL') params.difficulty = difficultyFilter;
      if (search.trim()) params.search = search.trim();

      const [qRes, aRes] = await Promise.all([
        api.get('/admin/questions', { params, skipCache: true } as any),
        api.get('/admin/assignments', { skipCache: true } as any),
      ]);
      setQuestions(qRes.data?.data || []);
      setAssignments(aRes.data?.data || []);
    } catch (err: any) {
      console.error('Failed to load questions', err);
      setError(err.response?.data?.message || 'Failed to load question bank.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestionsAndAssignments();
  }, [typeFilter, difficultyFilter]);

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  const filteredQuestions = useMemo(
    () =>
      questions.filter((q) => {
        if (!matchesQuestionDomain(q, domainFilter)) return false;
        if (
          search.trim() &&
          !q.title.toLowerCase().includes(search.trim().toLowerCase()) &&
          !(q.tags || '').toLowerCase().includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [questions, domainFilter, search]
  );

  const codingCount = useMemo(
    () => filteredQuestions.filter((q) => q.questionType === 'CODING').length,
    [filteredQuestions]
  );
  const mcqCount = useMemo(
    () => filteredQuestions.filter((q) => q.questionType !== 'CODING').length,
    [filteredQuestions]
  );

  // Parsed preview for Bulk Importer
  const bulkParsed = useMemo(() => parseBulkQuestions(bulkText), [bulkText]);
  const [removedPreviewIndices, setRemovedPreviewIndices] = useState<Set<number>>(new Set());

  useEffect(() => {
    setRemovedPreviewIndices(new Set());
  }, [bulkText]);

  const activeBulkQuestions = useMemo(
    () => bulkParsed.questions.filter((_, idx) => !removedPreviewIndices.has(idx)),
    [bulkParsed.questions, removedPreviewIndices]
  );

  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredQuestions.map((q) => q.id));
    }
  };

  const handleToggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteQuestion = async (id: number, title: string) => {
    if (!window.confirm(`Delete question "${title}" from Question Bank?`)) return;
    try {
      await api.delete(`/admin/questions/${id}`);
      setSelectedIds((prev) => prev.filter((i) => i !== id));
      showNotification('Question deleted.');
      fetchQuestionsAndAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete question.');
    }
  };

  const handleBulkDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected questions?`)) return;
    setSubmitting(true);
    try {
      const res = await api.post('/admin/questions/bulk-delete', { ids: selectedIds });
      const deleted = res.data?.data?.deletedCount ?? selectedIds.length;
      setSelectedIds([]);
      showNotification(`Deleted ${deleted} questions.`);
      fetchQuestionsAndAssignments();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to bulk delete questions.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttachSelectedToAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attachAssignmentId || selectedIds.length === 0) return;
    setSubmitting(true);
    try {
      await api.post(`/admin/assignments/${attachAssignmentId}/questions`, {
        sectionTitle: attachSectionTitle.trim() || 'Practice Questions',
        topicName: 'Programming',
        questionIds: selectedIds,
      });
      setShowAttachModal(false);
      setSelectedIds([]);
      showNotification(`Attached ${selectedIds.length} questions to assignment successfully!`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to attach questions.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetSingleForm = () => {
    setForm({
      title: '',
      description: '',
      explanation: '',
      difficulty: 'MEDIUM',
      marks: formType === 'CODING' ? 10 : 5,
      negativeMarks: 0,
      tags: '',
      active: true,
    });
    setOptions([
      { optionLabel: 'A', optionText: '', isCorrect: true },
      { optionLabel: 'B', optionText: '', isCorrect: false },
      { optionLabel: 'C', optionText: '', isCorrect: false },
      { optionLabel: 'D', optionText: '', isCorrect: false },
    ]);
    setWizardStep(1);
    setFormError(null);
  };

  const applyCodingPreset = (presetId: string) => {
    const preset = CODING_STARTER_TEMPLATES.find((p) => p.id === presetId);
    if (!preset) return;
    setForm((prev) => ({
      ...prev,
      title: preset.title,
      description: preset.description,
      difficulty: preset.difficulty,
      marks: preset.marks,
      tags: 'Programming',
    }));
    setCodingForm({
      problemStatement: preset.description,
      inputFormat: preset.inputFormat,
      outputFormat: preset.outputFormat,
      constraints: preset.constraints,
      starterCodeJava: preset.starterCodeJava,
      starterCodePython: preset.starterCodePython,
      starterCodeJs: preset.starterCodeJs,
    });
    setTestCases(preset.testCases.map((tc) => ({ ...tc })));
  };

  const handleSaveSingleQuestion = async (addAnother: boolean) => {
    setFormError(null);
    if (!form.title.trim()) {
      setFormError('Question title is required.');
      return;
    }

    if (formType === 'MCQ_SINGLE' || formType === 'MCQ_MULTI') {
      const emptyOpt = options.find((o) => !o.optionText.trim());
      if (emptyOpt) {
        setFormError(`Option ${emptyOpt.optionLabel} text cannot be empty.`);
        return;
      }
      if (!options.some((o) => o.isCorrect)) {
        setFormError('Select at least one correct option.');
        return;
      }
    } else if (testCases.some((tc) => !tc.expectedOutput.trim())) {
      setFormError('Every coding test case must have an expected output.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: QuestionCreateRequest = {
        title: form.title.trim(),
        description: form.description.trim() || form.title.trim(),
        explanation: form.explanation.trim(),
        questionType: formType,
        difficulty: form.difficulty,
        marks: Number(form.marks) || 10,
        negativeMarks: Number(form.negativeMarks) || 0,
        tags: form.tags.trim() || (formType === 'CODING' ? 'Programming' : 'Quiz'),
        active: form.active,
        options: formType !== 'CODING' ? options : undefined,
        codingSpecs:
          formType === 'CODING'
            ? {
                problemStatement: codingForm.problemStatement || form.description || form.title,
                inputFormat: codingForm.inputFormat,
                outputFormat: codingForm.outputFormat,
                constraints: codingForm.constraints,
                starterCodeJava: codingForm.starterCodeJava,
                starterCodePython: codingForm.starterCodePython,
                starterCodeJs: codingForm.starterCodeJs,
                testCases,
              }
            : undefined,
      };

      const res = await api.post('/admin/questions', payload);
      const createdId = res.data?.data?.id as number | undefined;

      if (createdId && singleTargetAssignmentId) {
        await api.post(`/admin/assignments/${singleTargetAssignmentId}/questions`, {
          sectionTitle: singleSectionTitle.trim() || 'Practice Questions',
          topicName: 'Programming',
          questionIds: [createdId],
        });
      }

      showNotification(
        singleTargetAssignmentId
          ? `Question "${form.title.trim()}" added to Question Bank & Assignment!`
          : `Question "${form.title.trim()}" saved to Question Bank!`
      );
      fetchQuestionsAndAssignments();

      if (addAnother) {
        resetSingleForm();
      } else {
        setShowAddModal(false);
        resetSingleForm();
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBulkText(String(reader.result || ''));
    };
    reader.readAsText(file);
  };

  const handleDownloadCsvTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_50], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillex_50_questions_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyAiPrompt = () => {
    navigator.clipboard.writeText(AI_PROMPT_50_QUESTIONS);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const handleSubmitBulkImport = async () => {
    setFormError(null);
    if (activeBulkQuestions.length === 0) {
      setFormError('No valid questions detected yet. Paste questions, upload CSV/JSON, or load a sample.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admin/questions/bulk', {
        questions: activeBulkQuestions,
        assignmentId: bulkTargetAssignmentId ? Number(bulkTargetAssignmentId) : undefined,
        sectionTitle: bulkSectionTitle.trim() || 'Bulk Imported Questions',
        topicName: bulkTopicName.trim() || 'Programming',
      });
      const count = res.data?.data?.createdCount ?? activeBulkQuestions.length;
      setShowBulkModal(false);
      setBulkText('');
      showNotification(
        bulkTargetAssignmentId
          ? `Successfully imported ${count} questions and attached them to the selected assignment!`
          : `Successfully imported ${count} questions into Question Bank!`
      );
      fetchQuestionsAndAssignments();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to import bulk questions.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header & Quick Actions */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <Code2 className="w-5 h-5 text-[#00c2ff]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Programming & Question Bank
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-[#00c2ff] text-[10px] font-bold">
                {questions.length} Total • {codingCount} Coding • {mcqCount} MCQ
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add 1 question step-by-step OR bulk import <strong>50+ MCQ / Programming questions at once</strong> via paste, Excel/CSV, or file upload.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => fetchQuestionsAndAssignments()}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-[#242c3d] hover:bg-slate-100 dark:hover:bg-[#181f2c] text-slate-600 dark:text-slate-300"
              title="Refresh Questions"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setFormError(null);
                setShowBulkModal(true);
              }}
              className="px-4 py-2.5 bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4" />
              <span>Bulk Add 50 Questions</span>
            </button>
            <button
              onClick={() => {
                resetSingleForm();
                setShowAddModal(true);
              }}
              className="px-4 py-2.5 border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-[#00c2ff] rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add 1 Question (Guided)</span>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchQuestionsAndAssignments();
            }}
            className="relative"
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, tags..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#00c2ff]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </form>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value as QuestionDomainKey)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="ALL">All Tech Stacks ({questions.length})</option>
              <option value="JAVA">Java &amp; Spring</option>
              <option value="PYTHON">Python &amp; Django</option>
              <option value="HTML_CSS">HTML &amp; CSS Web Lab</option>
              <option value="SQL">SQL &amp; Database</option>
              <option value="WEB_JS">JavaScript &amp; React</option>
            </select>
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="ALL">All Types (MCQ + Programming)</option>
              <option value="CODING">Programming / Coding Problems</option>
              <option value="MCQ_SINGLE">Single Choice (MCQ)</option>
              <option value="MCQ_MULTI">Multi Choice (MSQ)</option>
            </select>
          </div>

          <div>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 outline-none"
            >
              <option value="ALL">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
        </div>
      </div>

      {/* Multi-Select Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-white">
            {selectedIds.length} question{selectedIds.length > 1 ? 's' : ''} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAttachAssignmentId(assignments[0]?.id || '');
                setShowAttachModal(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black flex items-center gap-1.5"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Assign Selected to Assignment</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleBulkDeleteSelected}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500/25 font-bold flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2.5 py-1.5 rounded-xl border border-slate-700 text-slate-300 font-semibold"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Question List */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading question bank...</div>
        ) : error ? (
          <div className="py-8 text-center text-rose-500 text-xs font-semibold">{error}</div>
        ) : filteredQuestions.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs space-y-3">
            <p>No questions found matching your filter.</p>
            <button
              onClick={() => setShowBulkModal(true)}
              className="px-4 py-2 rounded-xl bg-[#00c2ff] text-slate-950 font-black text-xs"
            >
              ⚡ Bulk Import 50 Questions Now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-[#1f2633] text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={selectedIds.length === filteredQuestions.length && filteredQuestions.length > 0}
                  onChange={handleToggleSelectAll}
                  className="w-4 h-4 rounded accent-[#00c2ff]"
                />
                <span>Select All ({filteredQuestions.length})</span>
              </label>
              <span className="text-[11px] text-slate-400">Showing up to 500 latest questions</span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#1f2633] text-xs">
              {filteredQuestions.map((q) => {
                const isSelected = selectedIds.includes(q.id);
                const domainBadge = detectPrimaryDomainBadge(q);
                return (
                  <div key={q.id} className="py-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectOne(q.id)}
                          className="w-4 h-4 mt-1 rounded accent-[#00c2ff] shrink-0"
                        />
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                q.questionType === 'CODING'
                                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                  : q.questionType === 'MCQ_MULTI'
                                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                  : 'bg-cyan-500/15 text-[#00c2ff] border border-cyan-500/30'
                              }`}
                            >
                              {q.questionType === 'CODING' ? 'PROGRAMMING' : q.questionType}
                            </span>
                            {domainBadge && (
                              <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                                {domainBadge}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                q.difficulty === 'EASY'
                                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                  : q.difficulty === 'MEDIUM'
                                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              }`}
                            >
                              {q.difficulty}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {q.marks} Marks
                            </span>
                          </div>

                          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                            {q.title}
                          </h3>
                          <p className="text-slate-500 dark:text-slate-400 line-clamp-2">
                            {q.description}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteQuestion(q.id, q.title)}
                        className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1a202e] shrink-0"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {q.options && q.options.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-7 pt-1">
                        {q.options.map((opt) => (
                          <div
                            key={opt.id || opt.optionLabel}
                            className={`p-2 rounded-xl text-[11px] border flex items-center gap-2 ${
                              opt.correct
                                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-bold'
                                : 'bg-slate-50 dark:bg-[#161b26] border-slate-100 dark:border-[#222a3a] text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-md bg-white dark:bg-[#1d2433] border border-slate-200 dark:border-[#2a3346] flex items-center justify-center font-bold text-[10px] shrink-0">
                              {opt.optionLabel}
                            </span>
                            <span className="truncate">{opt.optionText}</span>
                            {opt.correct && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 ml-auto shrink-0" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* BULK ADD 50+ QUESTIONS MODAL                              */}
      {/* ========================================================= */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-4xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1f2633] shrink-0">
              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#00c2ff]" />
                  <span>Bulk Import 50+ Questions in One Click</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Paste 50 numbered MCQs, 50 Programming blocks, Excel/CSV rows, JSON, OR upload a `.csv` / `.txt` file.
                </p>
              </div>
              <button
                onClick={() => setShowBulkModal(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
              {/* Quick Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 rounded-xl bg-[#00c2ff]/15 border border-[#00c2ff]/40 text-cyan-700 dark:text-[#00c2ff] font-bold cursor-pointer flex items-center gap-1.5 hover:bg-[#00c2ff]/25">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload CSV / TXT / JSON</span>
                  <input
                    type="file"
                    accept=".csv,.txt,.json,.tsv"
                    className="hidden"
                    onChange={(e) => handleBulkFileUpload(e.target.files?.[0])}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setBulkText(SAMPLE_MCQ_BULK_TEXT)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] font-bold hover:border-[#00c2ff]"
                >
                  Load MCQ Sample
                </button>

                <button
                  type="button"
                  onClick={() => setBulkText(SAMPLE_CODING_BULK_TEXT)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] font-bold hover:border-[#00c2ff]"
                >
                  Load Programming Sample
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsvTemplate}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] font-bold hover:border-[#00c2ff] flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV Template</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyAiPrompt}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 font-bold flex items-center gap-1"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? 'Copied AI Prompt!' : 'Copy 50-Question AI Prompt'}</span>
                </button>
              </div>

              {/* Paste Box */}
              <div>
                <textarea
                  rows={8}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={`Paste 50 questions here in ANY format:\n\n1) Numbered MCQs:\n1. What is JVM?\nA) Virtual Machine\nB) Compiler\nAnswer: A\n\n2) Programming Problems:\n### Q1: Reverse String\nDifficulty: EASY\nStatement: Print string in reverse.\nTestCase 1: hello => olleh`}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-[#0c0e12] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-slate-100 font-mono text-[11px] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              {/* Optional Assignment Attach */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Add directly to Assignment (Optional)
                  </label>
                  <select
                    value={bulkTargetAssignmentId}
                    onChange={(e) => {
                      const nextId = e.target.value ? Number(e.target.value) : '';
                      setBulkTargetAssignmentId(nextId);
                      if (nextId) {
                        const targetA = assignments.find((a) => a.id === nextId);
                        const inferredDom = suggestDomainFromTitle(targetA?.title);
                        if (inferredDom === 'HTML_CSS') setBulkTopicName('HTML & CSS');
                        else if (inferredDom === 'SQL') setBulkTopicName('SQL');
                        else if (inferredDom === 'PYTHON') setBulkTopicName('Python & Django');
                        else if (inferredDom === 'JAVA') setBulkTopicName('Java');
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none"
                  >
                    <option value="">Question Bank Only</option>
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title} ({a.totalQuestions} Qs)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Section Title (if attached)
                  </label>
                  <input
                    type="text"
                    disabled={!bulkTargetAssignmentId}
                    value={bulkSectionTitle}
                    onChange={(e) => setBulkSectionTitle(e.target.value)}
                    placeholder="e.g. Core Programming Set"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Topic / Group Label
                  </label>
                  <input
                    type="text"
                    disabled={!bulkTargetAssignmentId}
                    value={bulkTopicName}
                    onChange={(e) => setBulkTopicName(e.target.value)}
                    placeholder="e.g. Loops, Arrays, Programming"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Live Preview Table */}
              <div className="rounded-xl border border-slate-200 dark:border-[#242c3d] overflow-hidden">
                <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-[#161b26] flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#00c2ff]" />
                    <span>
                      Live Preview: {activeBulkQuestions.length} Questions Ready ({bulkParsed.detectedFormat})
                    </span>
                  </span>
                  {removedPreviewIndices.size > 0 && (
                    <button
                      type="button"
                      onClick={() => setRemovedPreviewIndices(new Set())}
                      className="text-[11px] font-bold text-[#00c2ff] hover:underline"
                    >
                      Restore removed
                    </button>
                  )}
                </div>

                {activeBulkQuestions.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    Paste your 50 questions above to preview before importing.
                  </div>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1f2633]">
                    {bulkParsed.questions.map((q, idx) => {
                      if (removedPreviewIndices.has(idx)) return null;
                      return (
                        <div
                          key={idx}
                          className="p-2.5 px-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#151a24]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[10px] text-slate-400 w-6 shrink-0">
                              #{idx + 1}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[9px] font-black shrink-0 ${
                                q.questionType === 'CODING'
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : 'bg-cyan-500/15 text-[#00c2ff]'
                              }`}
                            >
                              {q.questionType === 'CODING' ? 'CODING' : 'MCQ'}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white truncate">
                              {q.title}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0 hidden sm:inline">
                              {q.questionType === 'CODING'
                                ? `${q.codingSpecs?.testCases?.length || 0} test cases`
                                : `${q.options?.length || 0} options`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-[10px] text-slate-400">
                              {q.difficulty} · {q.marks}m
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setRemovedPreviewIndices((prev) => new Set([...prev, idx]))
                              }
                              className="p-1 text-slate-400 hover:text-rose-500"
                              title="Exclude from import"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633] shrink-0">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting || activeBulkQuestions.length === 0}
                onClick={handleSubmitBulkImport}
                className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black text-xs disabled:opacity-50"
              >
                {submitting
                  ? 'Importing...'
                  : `Import All ${activeBulkQuestions.length} Questions →`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* GUIDED 3-STEP SINGLE QUESTION WIZARD MODAL                 */}
      {/* ========================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-2xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1f2633] shrink-0">
              <div>
                <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00c2ff]" />
                  <span>Add Question — Step {wizardStep} of 3</span>
                </h3>
                <div className="flex items-center gap-1.5 text-[11px] mt-1 font-semibold">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className={`px-2 py-0.5 rounded-full ${
                      wizardStep === 1 ? 'bg-[#00c2ff] text-slate-950 font-black' : 'bg-slate-100 dark:bg-[#181f2c] text-slate-400'
                    }`}
                  >
                    1. Type & Question
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <button
                    type="button"
                    onClick={() => setWizardStep(2)}
                    className={`px-2 py-0.5 rounded-full ${
                      wizardStep === 2 ? 'bg-[#00c2ff] text-slate-950 font-black' : 'bg-slate-100 dark:bg-[#181f2c] text-slate-400'
                    }`}
                  >
                    2. {formType === 'CODING' ? 'Starter Code & Test Cases' : 'Options & Answer Key'}
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className={`px-2 py-0.5 rounded-full ${
                      wizardStep === 3 ? 'bg-[#00c2ff] text-slate-950 font-black' : 'bg-slate-100 dark:bg-[#181f2c] text-slate-400'
                    }`}
                  >
                    3. Save & Assign
                  </button>
                </div>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium shrink-0">
                {formError}
              </div>
            )}

            <div className="space-y-4 text-xs overflow-y-auto pr-1 flex-1">
              {wizardStep === 1 && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Choose Question Type *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'MCQ_SINGLE', label: 'Single Choice (MCQ)' },
                          { id: 'MCQ_MULTI', label: 'Multi Choice (MSQ)' },
                          { id: 'CODING', label: 'Programming / Coding' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setFormType(t.id)}
                          className={`p-2.5 rounded-xl border text-center font-bold transition-all ${
                            formType === t.id
                              ? 'bg-[#00c2ff] text-slate-950 border-[#00c2ff]'
                              : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {formType === 'CODING' && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] space-y-2">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        1-Click Programming Templates (Auto-fills code & test cases)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {CODING_STARTER_TEMPLATES.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => applyCodingPreset(preset.id)}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1d2433] border border-slate-200 dark:border-[#2b364a] font-bold hover:border-[#00c2ff]"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Question Title *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder={
                        formType === 'CODING'
                          ? 'e.g. Reverse a Singly Linked List'
                          : 'e.g. Which interface defines a Key-Value map in Java?'
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff] font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Description / Problem Statement *
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Clear instructions for students..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Difficulty</label>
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
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Marks</label>
                      <input
                        type="number"
                        min={1}
                        value={form.marks}
                        onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tags</label>
                      <input
                        type="text"
                        value={form.tags}
                        onChange={(e) => setForm({ ...form, tags: e.target.value })}
                        placeholder="e.g. Java, Arrays"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {wizardStep === 2 && (formType === 'MCQ_SINGLE' || formType === 'MCQ_MULTI') && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Options & Mark Correct Answer
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOptions([
                          ...options,
                          { optionLabel: String.fromCharCode(65 + options.length), optionText: '', isCorrect: false },
                        ])
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#181f2c] text-[#00c2ff] font-bold text-[11px]"
                    >
                      + Add Option
                    </button>
                  </div>

                  {options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#181f2c] flex items-center justify-center font-bold shrink-0">
                        {opt.optionLabel}
                      </span>
                      <input
                        type="text"
                        value={opt.optionText}
                        onChange={(e) => {
                          const updated = [...options];
                          updated[idx].optionText = e.target.value;
                          setOptions(updated);
                        }}
                        placeholder={`Option ${opt.optionLabel}...`}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setOptions(
                            options.map((o, i) =>
                              formType === 'MCQ_SINGLE'
                                ? { ...o, isCorrect: i === idx }
                                : i === idx
                                ? { ...o, isCorrect: !o.isCorrect }
                                : o
                            )
                          )
                        }
                        className={`px-2.5 py-2 rounded-xl border font-bold text-[10px] shrink-0 ${
                          opt.isCorrect
                            ? 'bg-emerald-500 text-slate-950 border-emerald-500'
                            : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] text-slate-400'
                        }`}
                      >
                        {opt.isCorrect ? '✓ Correct' : 'Set Correct'}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {wizardStep === 2 && formType === 'CODING' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold mb-1">Input Format</label>
                      <input
                        type="text"
                        value={codingForm.inputFormat}
                        onChange={(e) => setCodingForm({ ...codingForm, inputFormat: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Output Format</label>
                      <input
                        type="text"
                        value={codingForm.outputFormat}
                        onChange={(e) => setCodingForm({ ...codingForm, outputFormat: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none font-mono text-[11px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Starter Code (Java)</label>
                    <textarea
                      rows={4}
                      value={codingForm.starterCodeJava}
                      onChange={(e) => setCodingForm({ ...codingForm, starterCodeJava: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Test Cases ({testCases.length})</span>
                      <button
                        type="button"
                        onClick={() =>
                          setTestCases([...testCases, { inputData: '', expectedOutput: '', hidden: false }])
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#181f2c] text-[#00c2ff] font-bold text-[11px]"
                      >
                        + Add Test Case
                      </button>
                    </div>
                    {testCases.map((tc, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d]">
                        <textarea
                          rows={2}
                          value={tc.inputData}
                          onChange={(e) => {
                            const updated = [...testCases];
                            updated[idx].inputData = e.target.value;
                            setTestCases(updated);
                          }}
                          placeholder="Stdin Input..."
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] font-mono text-[11px]"
                        />
                        <div className="space-y-1">
                          <textarea
                            rows={2}
                            value={tc.expectedOutput}
                            onChange={(e) => {
                              const updated = [...testCases];
                              updated[idx].expectedOutput = e.target.value;
                              setTestCases(updated);
                            }}
                            placeholder="Expected Stdout..."
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] font-mono text-[11px]"
                          />
                          <div className="flex items-center justify-between text-[10px]">
                            <label className="flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={tc.hidden}
                                onChange={(e) => {
                                  const updated = [...testCases];
                                  updated[idx].hidden = e.target.checked;
                                  setTestCases(updated);
                                }}
                              />
                              <span>Hidden Test Case</span>
                            </label>
                            {testCases.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setTestCases(testCases.filter((_, i) => i !== idx))}
                                className="text-rose-400 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] space-y-2">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {form.title || 'Untitled Question'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Type: <strong>{formType}</strong> • Difficulty: <strong>{form.difficulty}</strong> • Marks:{' '}
                      <strong>{form.marks}</strong>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      Also attach directly to an Assignment? (Optional)
                    </label>
                    <select
                      value={singleTargetAssignmentId}
                      onChange={(e) =>
                        setSingleTargetAssignmentId(e.target.value ? Number(e.target.value) : '')
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                    >
                      <option value="">Save to Question Bank Only</option>
                      {assignments.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {singleTargetAssignmentId && (
                    <div>
                      <label className="block font-bold mb-1">Section Title</label>
                      <input
                        type="text"
                        value={singleSectionTitle}
                        onChange={(e) => setSingleSectionTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633] shrink-0 text-xs">
              {wizardStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setWizardStep((wizardStep - 1) as 1 | 2)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
              )}

              {wizardStep < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (wizardStep === 1 && !form.title.trim()) {
                      setFormError('Please enter a Question Title first.');
                      return;
                    }
                    setFormError(null);
                    setWizardStep((wizardStep + 1) as 2 | 3);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black flex items-center gap-1"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveSingleQuestion(true)}
                    className="px-3.5 py-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-600 dark:text-[#00c2ff] font-bold"
                  >
                    Save & Add Another →
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveSingleQuestion(false)}
                    className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black"
                  >
                    {submitting ? 'Saving...' : 'Save Question'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ASSIGN SELECTED QUESTIONS TO ASSIGNMENT MODAL              */}
      {/* ========================================================= */}
      {showAttachModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                Assign {selectedIds.length} Questions to Assignment
              </h3>
              <button onClick={() => setShowAttachModal(false)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAttachSelectedToAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Target Assignment *</label>
                <select
                  required
                  value={attachAssignmentId}
                  onChange={(e) => setAttachAssignmentId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                >
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} ({a.totalQuestions} Qs)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold mb-1">Section Title *</label>
                <input
                  type="text"
                  required
                  value={attachSectionTitle}
                  onChange={(e) => setAttachSectionTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setShowAttachModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black"
                >
                  {submitting ? 'Assigning...' : 'Attach Questions'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
