import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderTree,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Layers,
  ChevronRight,
  ChevronDown,
  Video,
  ExternalLink,
  Play,
  ArrowLeft,
  Sparkles,
  BookOpen,
  FolderPlus,
  Image as ImageIcon,
  Upload,
  Edit3,
} from 'lucide-react';
import api from '../../api/client';
import {
  getEmbedVideoUrl,
  isYouTubeUrl,
  getYouTubeVideoId,
} from '../../utils/videoUtils';
import {
  COURSE_COVER_PRESETS,
  compressCoverImageFile,
  getDefaultCourseCover,
  resolveCourseCoverUrl,
} from '../../utils/courseCovers';
import {
  CourseItem,
  CourseDetail,
} from '../../types';

interface AdminCoursesTabProps {
  onCoursesUpdated?: () => void;
}

const DOMAIN_PRESETS = [
  'Java Full Stack',
  'Python Full Stack',
  'Data Science & AI',
  'MERN Full Stack',
];

function getCoursePresetsForDomain(domainTitle: string): string[] {
  const lower = domainTitle.toLowerCase();
  if (lower.includes('python')) {
    return ['Core Python', 'MySQL', 'Django', 'Flask & FastAPI', 'React Frontend'];
  }
  if (lower.includes('data')) {
    return ['Python for Data Science', 'SQL & Databases', 'NumPy & Pandas', 'Machine Learning', 'Power BI'];
  }
  if (lower.includes('mern')) {
    return ['JavaScript & TypeScript', 'MongoDB', 'Express & Node.js', 'React.js', 'REST APIs'];
  }
  return ['Core Java', 'MySQL', 'Spring Boot', 'Hibernate / JPA', 'React & Frontend'];
}

export const AdminCoursesTab: React.FC<AdminCoursesTabProps> = ({ onCoursesUpdated }) => {
  const [domains, setDomains] = useState<CourseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Selected Domain (stored as top-level `courses` row)
  const [selectedDomainId, setSelectedDomainId] = useState<number | null>(null);
  const [domainDetail, setDomainDetail] = useState<CourseDetail | null>(null);
  const [loadingTree, setLoadingTree] = useState(false);

  // Guided Flow Modal: Step 1 (Domain) -> Step 2 (Course inside Domain) -> Step 3 (Module & Add Video)
  const [showFlowModal, setShowFlowModal] = useState(false);
  const [flowStep, setFlowStep] = useState<1 | 2 | 3>(1);
  const [flowDomainId, setFlowDomainId] = useState<number | null>(null);
  const [flowDomainDetail, setFlowDomainDetail] = useState<CourseDetail | null>(null);
  const [flowCourseId, setFlowCourseId] = useState<number | null>(null); // `subject.id`
  const [flowModuleId, setFlowModuleId] = useState<number | 'NEW'>('NEW');

  // Inline create inside Flow Steps
  const [newDomainName, setNewDomainName] = useState('');
  const [newDomainDesc, setNewDomainDesc] = useState('');
  const [showInlineNewDomain, setShowInlineNewDomain] = useState(false);

  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseCover, setNewCourseCover] = useState('');
  const [showInlineNewCourse, setShowInlineNewCourse] = useState(false);

  const [editingCourse, setEditingCourse] = useState<{
    id: number;
    domainId: number;
    title: string;
    description: string;
    thumbnailUrl: string;
  } | null>(null);

  const [newModuleTitle, setNewModuleTitle] = useState('Module 1: Core Lectures');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDurationMin, setVideoDurationMin] = useState(30);
  const [videoNotes, setVideoNotes] = useState('');

  // Standalone quick modals
  const [showAddDomainModal, setShowAddDomainModal] = useState(false);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [standaloneModuleCourseId, setStandaloneModuleCourseId] = useState<number>(0);
  const [standaloneModuleTitle, setStandaloneModuleTitle] = useState('');

  // Recorded video preview / quick attach
  const [playingVideo, setPlayingVideo] = useState<{ title: string; videoUrl: string } | null>(null);
  const [quickTopicVideo, setQuickTopicVideo] = useState<{ topicId: number; title: string } | null>(null);
  const [quickVideoUrl, setQuickVideoUrl] = useState('');
  const [quickDuration, setQuickDuration] = useState(30);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Expanded tree items
  const [expandedCourses, setExpandedCourses] = useState<Record<number, boolean>>({});
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({});

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const fetchDomains = async (preferredId?: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/courses', { skipCache: true } as any);
      const list: CourseItem[] = res.data?.data || [];
      setDomains(list);
      if (preferredId) {
        setSelectedDomainId(preferredId);
      } else if (list.length > 0 && (!selectedDomainId || !list.some((d) => d.id === selectedDomainId))) {
        setSelectedDomainId(list[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load domains', err);
      setError(err.response?.data?.message || 'Failed to load domains and courses.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDomainHierarchy = async (domainId: number): Promise<CourseDetail | null> => {
    try {
      const res = await api.get(`/courses/${domainId}`, { skipCache: true } as any);
      return res.data?.data || null;
    } catch (err) {
      console.error('Failed to fetch domain hierarchy', err);
      return null;
    }
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  useEffect(() => {
    if (!selectedDomainId) {
      setDomainDetail(null);
      return;
    }
    setLoadingTree(true);
    fetchDomainHierarchy(selectedDomainId)
      .then((d) => setDomainDetail(d))
      .finally(() => setLoadingTree(false));
  }, [selectedDomainId]);

  // Sync flowDomainDetail whenever flowDomainId changes inside Wizard
  useEffect(() => {
    if (!flowDomainId || !showFlowModal) {
      setFlowDomainDetail(null);
      return;
    }
    fetchDomainHierarchy(flowDomainId).then((detail) => {
      setFlowDomainDetail(detail);
      if (detail?.subjects && detail.subjects.length > 0) {
        if (!flowCourseId || !detail.subjects.some((s) => s.id === flowCourseId)) {
          setFlowCourseId(detail.subjects[0].id);
        }
      } else {
        setFlowCourseId(null);
      }
    });
  }, [flowDomainId, showFlowModal]);

  const selectedFlowDomain = useMemo(
    () => domains.find((d) => d.id === flowDomainId) || null,
    [domains, flowDomainId]
  );

  const selectedFlowCourse = useMemo(
    () => flowDomainDetail?.subjects?.find((s) => s.id === flowCourseId) || null,
    [flowDomainDetail, flowCourseId]
  );

  // Sync flowModuleId when flowCourse changes
  useEffect(() => {
    const mods = selectedFlowCourse?.modules || [];
    if (mods.length > 0) {
      setFlowModuleId(mods[0].id);
    } else {
      setFlowModuleId('NEW');
      setNewModuleTitle(selectedFlowCourse ? `${selectedFlowCourse.title} — Module 1` : 'Module 1: Core Lectures');
    }
  }, [selectedFlowCourse?.id]);

  // Open the 3-step Guided Wizard at any step
  const openCourseVideoWizard = (
    startStep: 1 | 2 | 3 = 1,
    presetDomainId?: number,
    presetCourseId?: number
  ) => {
    setFormError(null);
    setShowInlineNewDomain(false);
    setShowInlineNewCourse(false);
    setNewDomainName('');
    setNewDomainDesc('');
    setNewCourseName('');
    setNewCourseDesc('');
    setNewCourseCover('');
    setVideoTitle('');
    setVideoUrl('');
    setVideoDurationMin(30);
    setVideoNotes('');

    const targetDomainId = presetDomainId ?? selectedDomainId ?? domains[0]?.id ?? null;
    setFlowDomainId(targetDomainId);
    setFlowCourseId(presetCourseId ?? null);
    setFlowStep(startStep);
    setShowFlowModal(true);
  };

  // Create Domain (Step 1 or standalone)
  const handleCreateDomain = async (titleInput: string, descInput: string, advanceWizard: boolean) => {
    setFormError(null);
    if (!titleInput.trim()) {
      setFormError('Domain name is required (e.g. Python Full Stack, Java Full Stack).');
      return;
    }

    const slug = titleInput.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setSubmitting(true);
    try {
      const res = await api.post('/admin/courses', {
        title: titleInput.trim(),
        slug,
        description: descInput.trim() || `${titleInput.trim()} domain courses and recorded sessions`,
        thumbnailUrl: '',
        orderIndex: domains.length + 1,
        published: true,
      });
      const newId = res.data?.data?.id as number | undefined;
      await fetchDomains(newId);
      if (onCoursesUpdated) onCoursesUpdated();

      if (advanceWizard && newId) {
        setFlowDomainId(newId);
        setShowInlineNewDomain(false);
        setNewDomainName('');
        setNewDomainDesc('');
        setFlowStep(2);
        showNotification(`Domain "${titleInput.trim()}" created! Now add or pick a course inside it.`);
      } else {
        setShowAddDomainModal(false);
        setNewDomainName('');
        setNewDomainDesc('');
        showNotification(`Domain "${titleInput.trim()}" created!`);
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create domain.');
    } finally {
      setSubmitting(false);
    }
  };

  // Create Course (`subject`) inside selected Domain (Step 2)
  const handleCreateCourseInDomain = async (courseNameInput: string, descInput: string, coverInput?: string) => {
    setFormError(null);
    if (!flowDomainId) {
      setFormError('Please select a Domain first.');
      return;
    }
    if (!courseNameInput.trim()) {
      setFormError('Course name is required (e.g. Java, MySQL, Spring Boot, Hibernate).');
      return;
    }

    const resolvedCover = (coverInput || '').trim() || getDefaultCourseCover(courseNameInput.trim());

    setSubmitting(true);
    try {
      const res = await api.post('/admin/subjects', {
        courseId: flowDomainId,
        title: courseNameInput.trim(),
        description: descInput.trim() || `${courseNameInput.trim()} lessons & recorded classes`,
        thumbnailUrl: resolvedCover,
        orderIndex: (flowDomainDetail?.subjects?.length || 0) + 1,
        published: true,
      });
      const createdSubjectId = res.data?.data?.id as number | undefined;
      const updatedDetail = await fetchDomainHierarchy(flowDomainId);
      setFlowDomainDetail(updatedDetail);
      if (selectedDomainId === flowDomainId) {
        setDomainDetail(updatedDetail);
      }
      await fetchDomains(flowDomainId);
      if (onCoursesUpdated) onCoursesUpdated();

      if (createdSubjectId) {
        setFlowCourseId(createdSubjectId);
      }
      setShowInlineNewCourse(false);
      setNewCourseName('');
      setNewCourseDesc('');
      setNewCourseCover('');
      setFlowStep(3);
      showNotification(`Course "${courseNameInput.trim()}" added under ${selectedFlowDomain?.title || 'Domain'}! Now add videos.`);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveCourseEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    if (!editingCourse.title.trim()) {
      setFormError('Course name is required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.put(`/admin/subjects/${editingCourse.id}`, {
        courseId: editingCourse.domainId,
        title: editingCourse.title.trim(),
        description: editingCourse.description.trim(),
        thumbnailUrl:
          editingCourse.thumbnailUrl.trim() || getDefaultCourseCover(editingCourse.title.trim()),
      });
      const updatedDetail = await fetchDomainHierarchy(editingCourse.domainId);
      setDomainDetail(updatedDetail);
      if (onCoursesUpdated) onCoursesUpdated();
      setEditingCourse(null);
      showNotification(`Course "${editingCourse.title.trim()}" cover and details updated!`);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to update course.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCoverUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const compressed = await compressCoverImageFile(file);
      onDone(compressed);
    } catch (err: any) {
      setFormError(err?.message || 'Could not process image file.');
    }
  };

  // Save Video Lesson (Step 3)
  const handleSaveVideoInWizard = async (keepAddingAnother: boolean) => {
    setFormError(null);
    if (!flowDomainId || !flowCourseId) {
      setFormError('Please select both a Domain and a Course.');
      return;
    }
    if (!videoTitle.trim()) {
      setFormError('Video / Lesson Title is required.');
      return;
    }
    if (!videoUrl.trim()) {
      setFormError('Please paste a Video / YouTube link.');
      return;
    }

    setSubmitting(true);
    try {
      let targetModId: number;
      if (flowModuleId === 'NEW') {
        const modTitle = newModuleTitle.trim() || `${selectedFlowCourse?.title || 'Course'} — Module 1`;
        const modRes = await api.post('/admin/modules', {
          subjectId: flowCourseId,
          title: modTitle,
          description: '',
          orderIndex: (selectedFlowCourse?.modules?.length || 0) + 1,
          published: true,
        });
        targetModId = modRes.data?.data?.id;
      } else {
        targetModId = Number(flowModuleId);
      }

      const existingTopicsCount =
        selectedFlowCourse?.modules?.find((m) => m.id === targetModId)?.topics?.length || 0;

      await api.post('/admin/topics', {
        moduleId: targetModId,
        title: videoTitle.trim(),
        description: videoNotes.trim(),
        orderIndex: existingTopicsCount + 1,
        published: true,
        videoUrl: videoUrl.trim(),
        durationMinutes: Number(videoDurationMin) || 30,
      });

      const updatedDetail = await fetchDomainHierarchy(flowDomainId);
      setFlowDomainDetail(updatedDetail);
      setSelectedDomainId(flowDomainId);
      setDomainDetail(updatedDetail);
      setFlowModuleId(targetModId);
      if (onCoursesUpdated) onCoursesUpdated();

      showNotification(`Video "${videoTitle.trim()}" added to ${selectedFlowCourse?.title}!`);

      if (keepAddingAnother) {
        setVideoTitle('');
        setVideoUrl('');
        setVideoNotes('');
      } else {
        setShowFlowModal(false);
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to add course video.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDomain = async (domainId: number, title: string) => {
    if (!window.confirm(`Archive domain "${title}" and its courses?`)) return;
    try {
      await api.delete(`/admin/courses/${domainId}`);
      showNotification(`Domain "${title}" archived.`);
      await fetchDomains();
      if (onCoursesUpdated) onCoursesUpdated();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to archive domain.');
    }
  };

  const handleCreateStandaloneModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!standaloneModuleCourseId || !standaloneModuleTitle.trim()) {
      setFormError('Course and Module title are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/admin/modules', {
        subjectId: standaloneModuleCourseId,
        title: standaloneModuleTitle.trim(),
        description: '',
        orderIndex: 1,
        published: true,
      });
      setShowAddModuleModal(false);
      setStandaloneModuleTitle('');
      if (selectedDomainId) {
        setDomainDetail(await fetchDomainHierarchy(selectedDomainId));
      }
      showNotification('Module added!');
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create module.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickAttachVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTopicVideo || !quickVideoUrl.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/admin/videos', {
        topicId: quickTopicVideo.topicId,
        title: `Recorded Session: ${quickTopicVideo.title}`,
        videoUrl: quickVideoUrl.trim(),
        durationSeconds: Number(quickDuration) * 60,
        published: true,
      });
      showNotification(`Video attached to "${quickTopicVideo.title}"!`);
      setQuickTopicVideo(null);
      setQuickVideoUrl('');
      if (selectedDomainId) {
        setDomainDetail(await fetchDomainHierarchy(selectedDomainId));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to attach video.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toast Alert */}
      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Header Controls */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-[#00c2ff]" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Domains, Courses & Videos
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Clean 3-step flow: <strong className="text-slate-700 dark:text-slate-200">Domain</strong> (Java Full Stack / Python Full Stack / Data Science) → <strong className="text-slate-700 dark:text-slate-200">Course</strong> (Java, MySQL, Spring, Hibernate) → <strong className="text-slate-700 dark:text-slate-200">Videos</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => fetchDomains()}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-[#242c3d] hover:bg-slate-100 dark:hover:bg-[#181f2c] text-slate-600 dark:text-slate-300 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setFormError(null);
                setNewDomainName('');
                setNewDomainDesc('');
                setShowAddDomainModal(true);
              }}
              className="px-3.5 py-2.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add Domain</span>
            </button>
            <button
              onClick={() => openCourseVideoWizard(1)}
              className="px-4 py-2.5 bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Course / Video</span>
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Domains on Left, Courses & Videos on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Domains Catalog */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
              Domains ({domains.length})
            </h3>
            <button
              onClick={() => {
                setFormError(null);
                setShowAddDomainModal(true);
              }}
              className="text-[11px] font-bold text-cyan-600 dark:text-[#00c2ff] hover:underline flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> New Domain
            </button>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading domains...</div>
          ) : domains.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] text-center text-xs text-slate-400 space-y-2">
              <p>No domains yet (e.g. Java Full Stack, Python Full Stack).</p>
              <button
                onClick={() => setShowAddDomainModal(true)}
                className="px-3.5 py-2 bg-[#00c2ff] text-slate-950 rounded-xl font-black text-xs"
              >
                + Add First Domain
              </button>
            </div>
          ) : (
            domains.map((dom) => {
              const isSelected = dom.id === selectedDomainId;
              return (
                <div
                  key={dom.id}
                  onClick={() => setSelectedDomainId(dom.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-50/70 dark:bg-[#142030] border-[#00c2ff] shadow-sm'
                      : 'bg-white dark:bg-[#11151d] border-slate-200 dark:border-[#1f2633] hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-[#00c2ff] text-[10px] font-black uppercase">
                        Domain
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1 truncate">
                        {dom.title}
                      </h4>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDomain(dom.id, dom.title);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-500 rounded shrink-0"
                      title="Archive Domain"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {dom.description && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {dom.description}
                    </p>
                  )}

                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-[#1f2633] flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                    <span>{dom.totalSubjects} Courses</span>
                    <span>{dom.totalStudents} Students</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCourseVideoWizard(2, dom.id);
                      }}
                      className="text-cyan-600 dark:text-[#38bdf8] font-bold hover:underline"
                    >
                      + Add Course
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Courses & Videos inside Selected Domain */}
        <div className="lg:col-span-2 p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#1f2633] shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1f2633]">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#00c2ff]" />
                <span>
                  {domainDetail ? `${domainDetail.title} — Courses & Videos` : 'Courses & Videos'}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Pick a course like Java, MySQL, or Spring Boot to manage modules & recorded videos.
              </p>
            </div>

            {selectedDomainId && (
              <button
                onClick={() => openCourseVideoWizard(2, selectedDomainId)}
                className="self-start sm:self-auto px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#161b26] hover:bg-cyan-500/15 border border-slate-200 dark:border-[#242c3d] hover:border-cyan-500/40 text-slate-700 dark:text-cyan-300 text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Course / Video Here</span>
              </button>
            )}
          </div>

          {loadingTree ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading courses & videos...</div>
          ) : !domainDetail || !domainDetail.subjects || domainDetail.subjects.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 space-y-3">
              <p>No courses added inside <strong>{domainDetail?.title || 'this domain'}</strong> yet (e.g. Java, MySQL, Spring Boot).</p>
              {selectedDomainId && (
                <button
                  onClick={() => openCourseVideoWizard(2, selectedDomainId)}
                  className="px-4 py-2 bg-[#00c2ff] text-slate-950 rounded-xl text-xs font-black"
                >
                  + Add First Course & Video
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              {domainDetail.subjects.map((course, cIdx) => {
                const isCourseExpanded = expandedCourses[course.id] !== false;
                return (
                  <div key={course.id} className="rounded-2xl border border-slate-200 dark:border-[#232b3b] overflow-hidden">
                    {/* Course Header */}
                    <div
                      onClick={() =>
                        setExpandedCourses((prev) => ({ ...prev, [course.id]: !isCourseExpanded }))
                      }
                      className="p-3 sm:p-3.5 bg-slate-50 dark:bg-[#161b26] flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer hover:bg-slate-100 dark:hover:bg-[#1b2230]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isCourseExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <img
                          src={resolveCourseCoverUrl(course.title, course.thumbnailUrl)}
                          alt={course.title}
                          className="w-12 h-7 rounded-md object-cover border border-slate-200 dark:border-[#2a3346] shrink-0"
                        />
                        <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-[#00c2ff] font-mono text-[10px] font-black shrink-0">
                          Course {cIdx + 1}
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white truncate">
                          {course.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0 flex-wrap">
                        <span className="text-[10px] text-slate-400 font-semibold">
                          {course.modules?.length || 0} Modules
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormError(null);
                            setEditingCourse({
                              id: course.id,
                              domainId: domainDetail.id,
                              title: course.title,
                              description: course.description || '',
                              thumbnailUrl: course.thumbnailUrl || '',
                            });
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-[#263044] text-slate-600 dark:text-slate-300 hover:border-cyan-500/40 text-[10px] font-bold flex items-center gap-1"
                          title="Edit Course & Cover Image"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Cover</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormError(null);
                            setStandaloneModuleCourseId(course.id);
                            setStandaloneModuleTitle('');
                            setShowAddModuleModal(true);
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-[#263044] text-slate-600 dark:text-slate-300 hover:border-cyan-500/40 text-[10px] font-bold"
                        >
                          + Module
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openCourseVideoWizard(3, domainDetail.id, course.id);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 text-[10px] font-black flex items-center gap-1"
                        >
                          <Video className="w-3 h-3" />
                          <span>+ Add Video</span>
                        </button>
                      </div>
                    </div>

                    {/* Modules & Video Lessons */}
                    {isCourseExpanded && (
                      <div className="p-3 sm:pl-5 space-y-2.5 bg-white dark:bg-[#11151d]">
                        {!course.modules || course.modules.length === 0 ? (
                          <div className="py-3 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                            <span>No modules or videos in {course.title} yet.</span>
                            <button
                              onClick={() => openCourseVideoWizard(3, domainDetail.id, course.id)}
                              className="text-cyan-600 dark:text-[#00c2ff] font-bold hover:underline"
                            >
                              + Add First Video
                            </button>
                          </div>
                        ) : (
                          course.modules.map((mod, mIdx) => {
                            const isModExpanded = expandedModules[mod.id] !== false;
                            return (
                              <div key={mod.id} className="rounded-xl border border-slate-100 dark:border-[#1f2633] overflow-hidden">
                                <div
                                  onClick={() =>
                                    setExpandedModules((prev) => ({ ...prev, [mod.id]: !isModExpanded }))
                                  }
                                  className="p-2.5 bg-slate-50/70 dark:bg-[#151a24] flex items-center justify-between cursor-pointer hover:bg-slate-100/70 dark:hover:bg-[#19202d]"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    {isModExpanded ? (
                                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    ) : (
                                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    )}
                                    <span className="font-mono text-[10px] text-[#38bdf8] font-bold shrink-0">
                                      M{mIdx + 1}
                                    </span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                                      {mod.title}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-semibold shrink-0">
                                    {mod.topics?.length || 0} Videos
                                  </span>
                                </div>

                                {/* Video Lessons under module */}
                                {isModExpanded && (
                                  <div className="p-2.5 sm:pl-5 space-y-1.5 bg-slate-50/30 dark:bg-[#0e1219]">
                                    {!mod.topics || mod.topics.length === 0 ? (
                                      <div className="text-[10px] text-slate-400 italic">No videos in this module yet.</div>
                                    ) : (
                                      mod.topics.map((top, tIdx) => (
                                        <div
                                          key={top.id}
                                          className="p-2.5 rounded-xl bg-white dark:bg-[#151a24] border border-slate-100 dark:border-[#222a3a] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <span className="font-mono text-[10px] text-emerald-500 font-bold shrink-0">
                                              #{tIdx + 1}
                                            </span>
                                            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                              {top.title}
                                            </span>
                                            {top.hasVideo && (
                                              <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-500 text-[10px] font-bold flex items-center gap-1 shrink-0">
                                                <Play className="w-2.5 h-2.5 fill-current" /> Video
                                              </span>
                                            )}
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                            {top.hasVideo && top.videoUrl ? (
                                              <button
                                                onClick={() => setPlayingVideo({ title: top.title, videoUrl: top.videoUrl! })}
                                                className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-[#38bdf8] border border-cyan-500/20 font-bold text-[10px] flex items-center gap-1 hover:bg-cyan-500/20"
                                              >
                                                <Play className="w-3 h-3 fill-current" />
                                                <span>Play Video</span>
                                              </button>
                                            ) : (
                                              <button
                                                onClick={() => {
                                                  setQuickTopicVideo({ topicId: top.id, title: top.title });
                                                  setQuickVideoUrl('');
                                                  setQuickDuration(30);
                                                }}
                                                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#263044] text-slate-500 hover:text-[#00c2ff] text-[10px] font-bold flex items-center gap-1"
                                              >
                                                <Plus className="w-3 h-3" />
                                                <span>Add Video Link</span>
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* GUIDED 3-STEP FLOW: DOMAIN -> COURSE -> ADD VIDEO          */}
      {/* ========================================================= */}
      {showFlowModal && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-2xl shadow-2xl p-4 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Header + Breadcrumb */}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00c2ff]" />
                  <span>Add Course & Video</span>
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] mt-1 font-semibold">
                  <button
                    type="button"
                    onClick={() => setFlowStep(1)}
                    className={`px-2 py-0.5 rounded-full ${
                      flowStep === 1
                        ? 'bg-[#00c2ff] text-slate-950 font-black'
                        : 'bg-slate-100 dark:bg-[#181f2c] text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    1. Domain {selectedFlowDomain ? `(${selectedFlowDomain.title})` : ''}
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <button
                    type="button"
                    disabled={!flowDomainId}
                    onClick={() => flowDomainId && setFlowStep(2)}
                    className={`px-2 py-0.5 rounded-full disabled:opacity-40 ${
                      flowStep === 2
                        ? 'bg-[#00c2ff] text-slate-950 font-black'
                        : 'bg-slate-100 dark:bg-[#181f2c] text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    2. Course {selectedFlowCourse ? `(${selectedFlowCourse.title})` : ''}
                  </button>
                  <ChevronRight className="w-3 h-3 text-slate-500" />
                  <button
                    type="button"
                    disabled={!flowCourseId}
                    onClick={() => flowCourseId && setFlowStep(3)}
                    className={`px-2 py-0.5 rounded-full disabled:opacity-40 ${
                      flowStep === 3
                        ? 'bg-[#00c2ff] text-slate-950 font-black'
                        : 'bg-slate-100 dark:bg-[#181f2c] text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    3. Add Videos
                  </button>
                </div>
              </div>
              <button
                onClick={() => setShowFlowModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg"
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

            {/* STEP 1: CHOOSE OR CREATE DOMAIN */}
            {flowStep === 1 && (
              <div className="space-y-4 text-xs">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    Step 1: Select Domain (or create a new one)
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Example: Java Full Stack, Python Full Stack, Data Science & AI
                  </p>
                </div>

                {domains.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {domains.map((dom) => {
                      const active = flowDomainId === dom.id;
                      return (
                        <button
                          key={dom.id}
                          type="button"
                          onClick={() => {
                            setFlowDomainId(dom.id);
                            setFormError(null);
                            setFlowStep(2);
                          }}
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-cyan-500/10 border-[#00c2ff] text-slate-900 dark:text-white'
                              : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] hover:border-[#00c2ff]/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                              {dom.title}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {dom.totalSubjects} Courses
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#00c2ff] shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {!showInlineNewDomain && domains.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowInlineNewDomain(true)}
                    className="w-full py-2.5 rounded-xl border border-dashed border-cyan-500/50 text-cyan-600 dark:text-[#00c2ff] font-bold hover:bg-cyan-500/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Create New Domain (e.g. Python Full Stack, Data Science)</span>
                  </button>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] space-y-3">
                    <div className="font-bold text-slate-800 dark:text-white">Create New Domain</div>
                    <div className="flex flex-wrap gap-1.5">
                      {DOMAIN_PRESETS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewDomainName(p)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1d2433] border border-slate-200 dark:border-[#2b364a] text-slate-700 dark:text-slate-200 font-semibold hover:border-[#00c2ff]"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={newDomainName}
                      onChange={(e) => setNewDomainName(e.target.value)}
                      placeholder="Enter Domain Name (e.g. Python Full Stack)"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#00c2ff]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      {domains.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowInlineNewDomain(false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#242c3d] font-bold"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleCreateDomain(newDomainName, newDomainDesc, true)}
                        className="px-4 py-1.5 rounded-lg bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black"
                      >
                        {submitting ? 'Creating...' : 'Create Domain & Continue →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: CHOOSE OR CREATE COURSE INSIDE SELECTED DOMAIN */}
            {flowStep === 2 && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      Step 2: Select Course inside <span className="text-[#00c2ff]">{selectedFlowDomain?.title}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Pick a course (e.g. Java, MySQL, Spring Boot, Hibernate) or add a new course to this domain.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlowStep(1)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#242c3d] text-slate-500 hover:text-white font-bold flex items-center gap-1 shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Change Domain
                  </button>
                </div>

                {flowDomainDetail?.subjects && flowDomainDetail.subjects.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {flowDomainDetail.subjects.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setFlowCourseId(sub.id);
                          setFormError(null);
                          setFlowStep(3);
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                          flowCourseId === sub.id
                            ? 'bg-cyan-500/10 border-[#00c2ff]'
                            : 'bg-slate-50 dark:bg-[#161b26] border-slate-200 dark:border-[#242c3d] hover:border-[#00c2ff]/60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                            <BookOpen className="w-3.5 h-3.5 text-[#00c2ff] shrink-0" />
                            <span className="truncate">{sub.title}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {sub.modules?.length || 0} Modules • {sub.totalTopics || 0} Videos
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#00c2ff] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}

                {!showInlineNewCourse && (flowDomainDetail?.subjects?.length || 0) > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowInlineNewCourse(true)}
                    className="w-full py-2.5 rounded-xl border border-dashed border-cyan-500/50 text-cyan-600 dark:text-[#00c2ff] font-bold hover:bg-cyan-500/5 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add New Course in {selectedFlowDomain?.title}</span>
                  </button>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] space-y-3">
                    <div className="font-bold text-slate-800 dark:text-white">
                      Add Course to {selectedFlowDomain?.title}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {getCoursePresetsForDomain(selectedFlowDomain?.title || '').map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setNewCourseName(preset)}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#1d2433] border border-slate-200 dark:border-[#2b364a] text-slate-700 dark:text-slate-200 font-semibold hover:border-[#00c2ff]"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      placeholder="Enter Course Name (e.g. Core Java, MySQL, Spring Boot)"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#00c2ff]"
                    />

                    {/* Course Cover Image Selector */}
                    <div className="p-3 rounded-xl bg-white dark:bg-[#11151d] border border-slate-200 dark:border-[#242c3d] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-[#00c2ff]" />
                          <span>Course Cover Image</span>
                        </label>
                        <label className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-600 dark:text-[#00c2ff] font-bold cursor-pointer flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleCoverUpload(e.target.files?.[0], (url) => setNewCourseCover(url))
                            }
                          />
                        </label>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 items-start">
                        <img
                          src={resolveCourseCoverUrl(newCourseName || 'Course', newCourseCover)}
                          alt="Course cover preview"
                          className="w-full sm:w-36 aspect-video rounded-lg object-cover border border-slate-200 dark:border-[#263044] shrink-0"
                        />
                        <div className="flex-1 w-full space-y-2">
                          <input
                            type="url"
                            value={newCourseCover}
                            onChange={(e) => setNewCourseCover(e.target.value)}
                            placeholder="Paste cover image URL or choose below (auto-matched by default)"
                            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-[11px] outline-none"
                          />
                          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                            {COURSE_COVER_PRESETS.slice(0, 8).map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => setNewCourseCover(preset.url)}
                                className={`shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                                  newCourseCover === preset.url
                                    ? 'border-[#00c2ff]'
                                    : 'border-transparent opacity-80 hover:opacity-100'
                                }`}
                                title={preset.label}
                              >
                                <img src={preset.url} alt={preset.label} className="w-12 h-7 object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      {(flowDomainDetail?.subjects?.length || 0) > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowInlineNewCourse(false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#242c3d] font-bold"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleCreateCourseInDomain(newCourseName, newCourseDesc, newCourseCover)}
                        className="px-4 py-1.5 rounded-lg bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black"
                      >
                        {submitting ? 'Creating...' : 'Create Course & Add Videos →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: ADD VIDEO LESSON TO SELECTED DOMAIN + COURSE */}
            {flowStep === 3 && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      Step 3: Add Video to <span className="text-[#00c2ff]">{selectedFlowDomain?.title} › {selectedFlowCourse?.title}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlowStep(2)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#242c3d] text-slate-500 hover:text-white font-bold flex items-center gap-1 shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Change Course
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Section / Module
                    </label>
                    <select
                      value={flowModuleId === 'NEW' ? 'NEW' : String(flowModuleId)}
                      onChange={(e) =>
                        setFlowModuleId(e.target.value === 'NEW' ? 'NEW' : Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#00c2ff]"
                    >
                      {selectedFlowCourse?.modules?.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} ({m.topics?.length || 0} videos)
                        </option>
                      ))}
                      <option value="NEW">+ Create New Module</option>
                    </select>
                  </div>

                  {flowModuleId === 'NEW' ? (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        New Module Name *
                      </label>
                      <input
                        type="text"
                        value={newModuleTitle}
                        onChange={(e) => setNewModuleTitle(e.target.value)}
                        placeholder="e.g. Module 1: Fundamentals"
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#00c2ff]"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Duration (Minutes)
                      </label>
                      <input
                        type="number"
                        value={videoDurationMin}
                        onChange={(e) => setVideoDurationMin(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none font-mono"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Video / Class Title *
                  </label>
                  <input
                    type="text"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder={`e.g. ${selectedFlowCourse?.title || 'Java'} Day 01 — Introduction & Setup`}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#00c2ff]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Video className="w-3.5 h-3.5 text-[#00c2ff]" />
                      <span>Video URL (YouTube / Recorded Link) *</span>
                    </label>
                    {videoUrl && isYouTubeUrl(videoUrl) && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 font-bold text-[10px] flex items-center gap-1">
                        <Play className="w-2.5 h-2.5 fill-current" /> YouTube Detected
                      </span>
                    )}
                  </div>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none font-mono"
                  />
                </div>

                {videoUrl && isYouTubeUrl(videoUrl) && getYouTubeVideoId(videoUrl) && (
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d]">
                    <div className="rounded-lg overflow-hidden aspect-video bg-black max-h-48 mx-auto">
                      <iframe
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(videoUrl)}`}
                        title="Video Preview"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={videoNotes}
                    onChange={(e) => setVideoNotes(e.target.value)}
                    placeholder="Key points covered in this video..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                  <button
                    type="button"
                    onClick={() => setShowFlowModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveVideoInWizard(true)}
                    className="px-4 py-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-bold disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : 'Save & Add Another Video'}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSaveVideoInWizard(false)}
                    className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : 'Save & Finish'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STANDALONE ADD DOMAIN MODAL                               */}
      {/* ========================================================= */}
      {showAddDomainModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Add Domain</h3>
              <button onClick={() => setShowAddDomainModal(false)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {formError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {DOMAIN_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewDomainName(p)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#181f2c] border border-slate-200 dark:border-[#263044] font-semibold"
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Domain Name *</label>
                <input
                  type="text"
                  value={newDomainName}
                  onChange={(e) => setNewDomainName(e.target.value)}
                  placeholder="e.g. Python Full Stack"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={newDomainDesc}
                  onChange={(e) => setNewDomainDesc(e.target.value)}
                  placeholder="Domain overview..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setShowAddDomainModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleCreateDomain(newDomainName, newDomainDesc, false)}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Create Domain'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* EDIT COURSE & COVER IMAGE MODAL                           */}
      {/* ========================================================= */}
      {editingCourse && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-lg shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#00c2ff]" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Edit Course & Cover Page
                </h3>
              </div>
              <button onClick={() => setEditingCourse(null)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveCourseEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Course Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-700 dark:text-slate-300">Cover Page Image</label>
                  <label className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-600 dark:text-[#00c2ff] font-bold cursor-pointer flex items-center gap-1">
                    <Upload className="w-3 h-3" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleCoverUpload(e.target.files?.[0], (url) =>
                          setEditingCourse((prev) => (prev ? { ...prev, thumbnailUrl: url } : null))
                        )
                      }
                    />
                  </label>
                </div>

                <img
                  src={resolveCourseCoverUrl(editingCourse.title, editingCourse.thumbnailUrl)}
                  alt={editingCourse.title}
                  className="w-full aspect-video rounded-xl object-cover border border-slate-200 dark:border-[#242c3d]"
                />

                <input
                  type="text"
                  value={editingCourse.thumbnailUrl}
                  onChange={(e) => setEditingCourse({ ...editingCourse, thumbnailUrl: e.target.value })}
                  placeholder="Paste image URL or select preset below"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none text-[11px]"
                />

                <div className="grid grid-cols-7 gap-1.5">
                  {COURSE_COVER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setEditingCourse({ ...editingCourse, thumbnailUrl: preset.url })}
                      className={`rounded-lg overflow-hidden border-2 transition-all ${
                        editingCourse.thumbnailUrl === preset.url
                          ? 'border-[#00c2ff]'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      title={preset.label}
                    >
                      <img src={preset.url} alt={preset.label} className="w-full aspect-video object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Course & Cover'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ADD MODULE MODAL                                          */}
      {/* ========================================================= */}
      {showAddModuleModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">Add Module</h3>
              <button onClick={() => setShowAddModuleModal(false)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateStandaloneModule} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Module Title *</label>
                <input
                  type="text"
                  required
                  value={standaloneModuleTitle}
                  onChange={(e) => setStandaloneModuleTitle(e.target.value)}
                  placeholder="e.g. Module 2: Collections & Streams"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none focus:ring-2 focus:ring-[#00c2ff]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setShowAddModuleModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* QUICK ATTACH YOUTUBE VIDEO TO EXISTING TOPIC MODAL         */}
      {/* ========================================================= */}
      {quickTopicVideo && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-md shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2">
                <Video className="w-5 h-5 text-[#00c2ff]" />
                <h3 className="font-black text-sm text-slate-900 dark:text-white">
                  Add Video Link
                </h3>
              </div>
              <button onClick={() => setQuickTopicVideo(null)} className="p-1 text-slate-400 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Lesson: <strong className="text-slate-900 dark:text-white">{quickTopicVideo.title}</strong>
            </p>

            <form onSubmit={handleQuickAttachVideo} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  YouTube / Video URL *
                </label>
                <input
                  type="url"
                  required
                  value={quickVideoUrl}
                  onChange={(e) => setQuickVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none font-mono"
                />
              </div>

              {quickVideoUrl && isYouTubeUrl(quickVideoUrl) && getYouTubeVideoId(quickVideoUrl) && (
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d]">
                  <div className="rounded-lg overflow-hidden aspect-video bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${getYouTubeVideoId(quickVideoUrl)}`}
                      title="Preview"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  value={quickDuration}
                  onChange={(e) => setQuickDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#161b26] border border-slate-200 dark:border-[#242c3d] outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-[#1f2633]">
                <button
                  type="button"
                  onClick={() => setQuickTopicVideo(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#242c3d] font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 font-black disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Attach Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PLAY VIDEO PREVIEW MODAL                                  */}
      {/* ========================================================= */}
      {playingVideo && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#11151d] rounded-2xl border border-slate-200 dark:border-[#232b3b] w-full max-w-3xl shadow-2xl overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-[#1f2633]">
              <div className="flex items-center gap-2 min-w-0">
                <Play className="w-4 h-4 text-rose-500 fill-current shrink-0" />
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                  {playingVideo.title}
                </h3>
              </div>
              <button onClick={() => setPlayingVideo(null)} className="p-1 text-slate-400 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video bg-black w-full">
              <iframe
                src={getEmbedVideoUrl(playingVideo.videoUrl)}
                title={playingVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="p-4 flex items-center justify-between text-xs">
              <span className="font-bold text-rose-500 flex items-center gap-1">
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Recorded Video</span>
              </span>
              <a
                href={playingVideo.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:underline text-slate-400 flex items-center gap-1"
              >
                Open in YouTube <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
