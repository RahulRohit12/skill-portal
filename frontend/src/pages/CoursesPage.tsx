import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Search,
  ChevronDown,
  Play,
  ExternalLink,
  Sparkles,
  Radio,
  User,
  Award,
  CheckCircle2,
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  Check,
  Video,
  Users,
  Hand,
  MessageSquare,
  Send,
  FileText,
  Volume2,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import api from '../api/client';
import { CourseDetail, CourseSummary, LiveClassItem } from '../types';
import { getEmbedVideoUrl } from '../utils/videoUtils';
import { useAuth } from '../context/AuthContext';
import { SkillexCertificateModal } from '../components/course/SkillexCertificateModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export interface LessonItem {
  id: number;
  title: string;
  duration: string;
  durationMinutes: number;
  videoUrl: string;
  instructor?: string;
  tag?: string;
}

export interface ModuleSection {
  id: number;
  title: string;
  lessons: LessonItem[];
}

export interface StudentCourseCard {
  id: number; // subjectId
  domainId: number;
  domainTitle: string;
  title: string;
  description: string;
  modules: number;
  videosCount: number;
  duration: string;
  thumbnail: string;
  sections: ModuleSection[];
}

function getCourseBannerTheme(title: string): {
  gradient: string;
  badgeText: string;
  subtitle: string;
} {
  const lower = title.toLowerCase();
  if (lower.includes('hibernate')) {
    return {
      gradient: 'from-amber-600 via-orange-600 to-amber-800',
      badgeText: 'HIBERNATE',
      subtitle: 'ORM & JPA Architecture',
    };
  }
  if (lower.includes('spring')) {
    return {
      gradient: 'from-emerald-600 via-green-600 to-teal-800',
      badgeText: 'SPRING',
      subtitle: 'Enterprise Microservices',
    };
  }
  if (lower.includes('advanced java')) {
    return {
      gradient: 'from-slate-700 via-slate-800 to-indigo-950',
      badgeText: 'ADVANCE JAVA',
      subtitle: 'JDBC, Servlets & MVC',
    };
  }
  if (lower.includes('live class') || lower.includes('recording')) {
    return {
      gradient: 'from-orange-500 via-amber-500 to-yellow-600',
      badgeText: 'LIVE RECORDINGS',
      subtitle: 'Daily Classroom Sessions',
    };
  }
  if (lower.includes('data structure') || lower.includes('dsa')) {
    return {
      gradient: 'from-sky-600 via-blue-700 to-slate-900',
      badgeText: 'DATA STRUCTURES',
      subtitle: 'Algorithms & Interview Prep',
    };
  }
  if (lower.includes('html') || lower.includes('css')) {
    return {
      gradient: 'from-cyan-600 via-sky-700 to-slate-900',
      badgeText: 'HTML & CSS',
      subtitle: 'Responsive Frontend UI',
    };
  }
  if (lower.includes('javascript')) {
    return {
      gradient: 'from-yellow-500 via-amber-600 to-slate-900',
      badgeText: 'JAVASCRIPT',
      subtitle: 'ES6+, DOM & Async',
    };
  }
  if (lower.includes('react')) {
    return {
      gradient: 'from-cyan-500 via-blue-600 to-indigo-900',
      badgeText: 'REACT',
      subtitle: 'Modern Frontend SPA',
    };
  }
  if (lower.includes('mysql') || lower.includes('sql')) {
    return {
      gradient: 'from-indigo-600 via-blue-700 to-slate-900',
      badgeText: 'MYSQL',
      subtitle: 'Database Engineering',
    };
  }
  if (lower.includes('python') || lower.includes('django') || lower.includes('pandas') || lower.includes('machine learning')) {
    return {
      gradient: 'from-amber-500 via-sky-700 to-slate-900',
      badgeText: title.toUpperCase(),
      subtitle: 'Python & Analytics Track',
    };
  }
  return {
    gradient: 'from-cyan-600 via-blue-700 to-slate-950',
    badgeText: 'CORE JAVA',
    subtitle: 'Full Stack Foundation',
  };
}

function formatTotalDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return 'Self-paced';
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs} Hr ${mins} mins`;
  if (hrs > 0) return `${hrs} Hr${hrs > 1 ? 's' : ''}`;
  return `${mins} mins`;
}

export const CoursesPage: React.FC = () => {
  const { user } = useAuth();
  const studentName = user?.fullName || 'Student';
  const isAdmin = user?.role === 'ROLE_ADMIN';

  const [loading, setLoading] = useState(true);
  const [domains, setDomains] = useState<CourseSummary[]>([]);
  const [coursesList, setCoursesList] = useState<StudentCourseCard[]>([]);
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('ALL');

  const [selectedCourse, setSelectedCourse] = useState<StudentCourseCard | null>(null);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({});
  const [lessonSearch, setLessonSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [certificateCourse, setCertificateCourse] = useState<string | null>(null);

  // Live Class State
  const [activeLiveClass, setActiveLiveClass] = useState<LiveClassItem | null>(null);
  const [isWatchingLive, setIsWatchingLive] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [liveAudioBoost, setLiveAudioBoost] = useState(false);
  const [liveTab, setLiveTab] = useState<'chat' | 'notes'>('chat');
  const [liveChatMessages, setLiveChatMessages] = useState<Array<{
    id: number;
    sender: string;
    text: string;
    time: string;
    isInstructor?: boolean;
    isUser?: boolean;
  }>>([
    {
      id: 1,
      sender: 'Faculty Host',
      text: 'Welcome to the live session! Feel free to raise your hand or post doubts here.',
      time: 'Live',
      isInstructor: true,
    },
  ]);
  const [newLiveMsg, setNewLiveMsg] = useState('');

  // Watched lessons persisted per user
  const storageKey = `skillex_watched_lessons_${user?.id || 'guest'}`;
  const [watchedLessons, setWatchedLessons] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setWatchedLessons(saved ? JSON.parse(saved) : {});
    } catch {
      setWatchedLessons({});
    }
  }, [storageKey]);

  const loadEnrolledCourses = useCallback(async () => {
    setLoading(true);
    try {
      const domainsRes = await api.get('/courses', { skipCache: true } as any);
      const allowedDomains: CourseSummary[] = domainsRes.data?.data || [];
      setDomains(allowedDomains);

      if (allowedDomains.length === 0) {
        setCoursesList([]);
        return;
      }

      const detailResponses = await Promise.all(
        allowedDomains.map((dom) =>
          api
            .get(`/courses/${dom.id}`, { skipCache: true } as any)
            .then((r) => ({ dom, detail: r.data?.data as CourseDetail | undefined }))
            .catch(() => ({ dom, detail: undefined }))
        )
      );

      const mappedCards: StudentCourseCard[] = [];

      detailResponses.forEach(({ dom, detail }) => {
        const subjects = detail?.subjects || [];
        subjects.forEach((sub) => {
          const mods = sub.modules || [];
          let totalVideos = 0;
          let totalMinutes = 0;

          const sections: ModuleSection[] = mods.map((m) => {
            const lessons: LessonItem[] = (m.topics || []).map((t) => {
              const durMin = t.durationMinutes || 30;
              totalMinutes += durMin;
              if (t.videoUrl || t.hasVideo) totalVideos++;
              return {
                id: t.id,
                title: t.title,
                duration: `${durMin} mins`,
                durationMinutes: durMin,
                videoUrl: t.videoUrl || '',
                instructor: 'SkillX Faculty',
                tag: sub.title,
              };
            });

            return {
              id: m.id,
              title: m.title,
              lessons,
            };
          });

          mappedCards.push({
            id: sub.id,
            domainId: dom.id,
            domainTitle: dom.title,
            title: sub.title,
            description: sub.description || `Complete ${sub.title} modules and recorded lectures.`,
            modules: sections.length,
            videosCount: totalVideos,
            duration: formatTotalDuration(totalMinutes),
            thumbnail: '',
            sections,
          });
        });
      });

      setCoursesList(mappedCards);
    } catch (err) {
      console.error('Failed to load enrolled courses', err);
      setCoursesList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnrolledCourses();
  }, [loadEnrolledCourses, user?.id]);

  const fetchLiveClass = useCallback(async () => {
    try {
      const res = await api.get('/live-classes/active', { skipCache: true } as any);
      setActiveLiveClass(res.data?.data || null);
    } catch {
      setActiveLiveClass(null);
    }
  }, []);

  useEffect(() => {
    fetchLiveClass();
    const interval = setInterval(fetchLiveClass, 15000);
    return () => clearInterval(interval);
  }, [fetchLiveClass]);

  const handleSendLiveMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLiveMsg.trim()) return;
    setLiveChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: studentName,
        text: newLiveMsg.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUser: true,
      },
    ]);
    setNewLiveMsg('');
  };

  const toggleWatchLesson = (lessonId: number) => {
    setWatchedLessons((prev) => {
      const updated = { ...prev, [lessonId]: !prev[lessonId] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const getCourseProgress = (course: StudentCourseCard): number => {
    const allLessons = course.sections.flatMap((s) => s.lessons);
    if (allLessons.length === 0) return 0;
    const watched = allLessons.filter((l) => watchedLessons[l.id]).length;
    return Math.round((watched / allLessons.length) * 100);
  };

  const handleOpenCourse = (course: StudentCourseCard) => {
    setSelectedCourse(course);
    setLessonSearch('');
    const firstWithVideo =
      course.sections.flatMap((s) => s.lessons).find((l) => !!l.videoUrl) ||
      course.sections[0]?.lessons[0] ||
      null;
    setActiveLesson(firstWithVideo);
    if (course.sections[0]) {
      setExpandedModules({ [course.sections[0].id]: true });
    }
  };

  const filteredCourses = useMemo(() => {
    return coursesList.filter((c) => {
      const matchesDomain =
        selectedDomainFilter === 'ALL' || String(c.domainId) === selectedDomainFilter;
      const matchesQuery =
        !searchQuery.trim() ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.domainTitle.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDomain && matchesQuery;
    });
  }, [coursesList, selectedDomainFilter, searchQuery]);

  const currentSections = useMemo(() => {
    if (!selectedCourse) return [];
    if (!lessonSearch.trim()) return selectedCourse.sections;
    const q = lessonSearch.toLowerCase();
    return selectedCourse.sections
      .map((sec) => ({
        ...sec,
        lessons: sec.lessons.filter((l) => l.title.toLowerCase().includes(q)),
      }))
      .filter((sec) => sec.lessons.length > 0);
  }, [selectedCourse, lessonSearch]);

  const currentCourseProgress = selectedCourse ? getCourseProgress(selectedCourse) : 0;

  if (loading) {
    return <LoadingSpinner fullPage message="Loading your domain courses..." />;
  }

  // ==================== RENDER VIEW: IN-APP LIVE STREAMING THEATER ====================
  if (isWatchingLive && activeLiveClass) {
    return (
      <div className="space-y-5 max-w-[1700px] mx-auto pb-16">
        <div className="bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setIsWatchingLive(false)}
              className="p-2.5 rounded-xl bg-[#141822] hover:bg-[#1e2434] text-slate-300 hover:text-white border border-[#222938] transition-all flex items-center gap-2 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Courses</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
              <span className="text-xs font-black tracking-wider uppercase text-rose-400 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded-full">
                Live Broadcast
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#141822] border border-slate-800 text-slate-300 font-semibold">
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span>Live Classroom</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Connected</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-black border-2 border-rose-500/40 rounded-2xl overflow-hidden shadow-2xl relative aspect-video">
              <iframe
                src={getEmbedVideoUrl(activeLiveClass.meetingLink)}
                title={activeLiveClass.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                    {activeLiveClass.title}
                  </h2>
                  <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold flex-wrap">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-sky-400" />
                      <span>{activeLiveClass.instructorName}</span>
                    </span>
                    {activeLiveClass.batchName && (
                      <span className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30 text-[10px] font-bold">
                        {activeLiveClass.batchName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => setHandRaised(!handRaised)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      handRaised
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                        : 'bg-[#141822] text-slate-300 border border-[#222938]'
                    }`}
                  >
                    <Hand className="w-4 h-4" />
                    <span>{handRaised ? 'Hand Raised ✓' : 'Raise Hand'}</span>
                  </button>

                  <button
                    onClick={() => setLiveAudioBoost(!liveAudioBoost)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      liveAudioBoost
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                        : 'bg-[#141822] text-slate-300 border border-[#222938]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{liveAudioBoost ? 'Boost On' : 'Audio Boost'}</span>
                  </button>

                  <a
                    href={activeLiveClass.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-[#141822] text-slate-300 hover:text-white border border-[#222938]"
                    title="Open externally"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
              {activeLiveClass.description && (
                <p className="text-xs text-slate-300 pt-2 border-t border-[#1a1f2c]">
                  {activeLiveClass.description}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0c0e12] border border-[#191c24] rounded-2xl flex flex-col shadow-2xl h-[480px] lg:h-[600px] overflow-hidden">
            <div className="p-3 border-b border-[#191c24] flex items-center gap-2 bg-[#0a0c10]">
              <button
                onClick={() => setLiveTab('chat')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                  liveTab === 'chat'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Live Chat ({liveChatMessages.length})</span>
              </button>
              <button
                onClick={() => setLiveTab('notes')}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                  liveTab === 'notes'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Notes</span>
              </button>
            </div>

            {liveTab === 'chat' ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 p-3.5 space-y-3 overflow-y-auto no-scrollbar">
                  {liveChatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-2.5 rounded-xl border text-xs ${
                        msg.isInstructor
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                          : msg.isUser
                          ? 'bg-blue-600/15 border-blue-500/40 text-blue-100 ml-3'
                          : 'bg-[#121622] border-[#1d2332] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold">{msg.sender}</span>
                        <span className="text-[10px] text-slate-500">{msg.time}</span>
                      </div>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendLiveMessage} className="p-3 border-t border-[#191c24] bg-[#0a0c10] flex items-center gap-2">
                  <input
                    type="text"
                    value={newLiveMsg}
                    onChange={(e) => setNewLiveMsg(e.target.value)}
                    placeholder="Type a question..."
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#121622] border border-[#1f2638] text-slate-100 outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!newLiveMsg.trim()}
                    className="p-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs text-slate-300">
                <div className="p-3.5 rounded-xl bg-[#121622] border border-[#1d2332]">
                  <h4 className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Session Summary
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    {activeLiveClass.description || 'Follow along with the live faculty session and practice the covered exercises.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== RENDER VIEW: COURSE CONTENT & VIDEO PLAYER ====================
  if (selectedCourse) {
    const isCompleted = currentCourseProgress >= 100 && selectedCourse.sections.some((s) => s.lessons.length > 0);
    return (
      <div className="space-y-4 sm:space-y-5 max-w-[1700px] mx-auto pb-16">
        <div className="bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setSelectedCourse(null)}
              className="p-2 px-3 rounded-xl bg-[#141822] hover:bg-[#1e2434] text-slate-300 hover:text-white border border-[#222938] flex items-center gap-1.5 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Courses</span>
            </button>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#00c2ff]">
                {selectedCourse.domainTitle}
              </span>
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                {selectedCourse.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="relative w-10 h-10 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15" fill="none" stroke="#1f2533" strokeWidth="3" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    stroke="#00c2ff"
                    strokeWidth="3"
                    strokeDasharray="94.2"
                    strokeDashoffset={94.2 - (94.2 * currentCourseProgress) / 100}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-[10px] font-black text-white">
                  {currentCourseProgress}%
                </span>
              </div>
              <div className="text-xs">
                <span className="font-bold text-white block">{selectedCourse.modules} modules</span>
                <span className="text-[11px] text-slate-400">{selectedCourse.duration}</span>
              </div>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search lessons..."
                value={lessonSearch}
                onChange={(e) => setLessonSearch(e.target.value)}
                className="w-full bg-[#141822] border border-[#222838] focus:border-[#00c2ff] text-slate-200 text-xs pl-8 pr-3 py-2 rounded-xl outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Video Player */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-black border border-[#191c24] rounded-2xl overflow-hidden shadow-2xl relative aspect-video">
              {activeLesson && activeLesson.videoUrl ? (
                <iframe
                  src={getEmbedVideoUrl(activeLesson.videoUrl)}
                  title={activeLesson.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center space-y-2">
                  <Play className="w-10 h-10 text-[#00c2ff]" />
                  <p className="text-xs font-semibold">
                    {activeLesson
                      ? `No video link attached to "${activeLesson.title}" yet.`
                      : 'Select a video lesson from the curriculum list to start watching.'}
                  </p>
                </div>
              )}
            </div>

            {activeLesson && (
              <div className="bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base sm:text-xl font-black text-white tracking-tight">
                    {activeLesson.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-400 border border-blue-500/30 text-[10px] font-bold">
                      {selectedCourse.title}
                    </span>
                    <span>•</span>
                    <span>{activeLesson.duration}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => toggleWatchLesson(activeLesson.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      watchedLessons[activeLesson.id]
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{watchedLessons[activeLesson.id] ? 'Watched ✓' : 'Mark as Watched'}</span>
                  </button>

                  {isCompleted && (
                    <button
                      onClick={() => setCertificateCourse(selectedCourse.title)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
                    >
                      <Award className="w-4 h-4" />
                      <span>Claim Certificate</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Modules & Videos Accordion */}
          <div className="lg:col-span-4 bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xl lg:max-h-[calc(100vh-140px)] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between pb-2 border-b border-[#191c24]">
              <span className="text-xs font-black text-white uppercase tracking-wider">
                Course Content ({currentSections.length} Modules)
              </span>
              <span className="text-[11px] text-slate-400">{currentCourseProgress}% Done</span>
            </div>

            {currentSections.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">No video lessons available yet.</p>
            ) : (
              currentSections.map((sec, sIdx) => {
                const isExpanded = expandedModules[sec.id] ?? sIdx === 0;
                return (
                  <div key={sec.id} className="border border-[#1e2434] rounded-xl overflow-hidden bg-[#10131b]">
                    <div
                      onClick={() => setExpandedModules((prev) => ({ ...prev, [sec.id]: !isExpanded }))}
                      className="p-3 flex items-center justify-between cursor-pointer hover:bg-[#151924]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center text-xs font-black shrink-0">
                          {sIdx + 1}
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{sec.title}</h4>
                          <span className="text-[10px] text-slate-400">{sec.lessons.length} videos</span>
                        </div>
                      </div>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>

                    {isExpanded && (
                      <div className="p-2 space-y-1.5 border-t border-[#191d29] bg-[#0e1118]">
                        {sec.lessons.length === 0 ? (
                          <p className="text-[11px] text-slate-500 px-2 py-2">No videos in this module yet.</p>
                        ) : (
                          sec.lessons.map((lesson) => {
                            const isCurrent = activeLesson?.id === lesson.id;
                            const isWatched = watchedLessons[lesson.id];
                            return (
                              <div
                                key={lesson.id}
                                onClick={() => setActiveLesson(lesson)}
                                className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-3 ${
                                  isCurrent
                                    ? 'bg-blue-600/20 border border-blue-500/50 text-white'
                                    : 'hover:bg-[#141824] text-slate-300 border border-transparent'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <Video className={`w-4 h-4 shrink-0 ${isCurrent ? 'text-[#00c2ff]' : 'text-slate-500'}`} />
                                  <div className="min-w-0">
                                    <span className={`text-xs block truncate ${isCurrent ? 'font-bold text-white' : 'font-medium'}`}>
                                      {lesson.title}
                                    </span>
                                    <span className="text-[10px] text-slate-500 block">{lesson.duration}</span>
                                  </div>
                                </div>
                                <div className="shrink-0">
                                  {isWatched ? (
                                    <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                                      <Check className="w-3 h-3" />
                                    </div>
                                  ) : isCurrent ? (
                                    <div className="w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500 flex items-center justify-center">
                                      <div className="w-2 h-2 rounded-full bg-[#00c2ff]" />
                                    </div>
                                  ) : (
                                    <div className="w-4 h-4 rounded-full border border-slate-700" />
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <SkillexCertificateModal
          isOpen={!!certificateCourse}
          onClose={() => setCertificateCourse(null)}
          courseTitle={certificateCourse || ''}
          studentName={studentName}
        />
      </div>
    );
  }

  // ==================== RENDER VIEW: DOMAIN-FILTERED COURSE LIBRARY ====================
  return (
    <div className="space-y-5 max-w-[1600px] mx-auto pb-16">
      {/* Live Class Banner */}
      {activeLiveClass && (
        <div className="rounded-2xl bg-gradient-to-r from-rose-950/40 via-[#131620] to-[#131620] border-2 border-rose-500/50 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-xl">
          <div className="space-y-2 z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-500/50 text-rose-300 text-xs font-black uppercase">
                Live Now
              </span>
              {activeLiveClass.batchName && (
                <span className="px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-bold">
                  {activeLiveClass.batchName}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-xl font-black text-white">{activeLiveClass.title}</h2>
            <p className="text-xs text-slate-300">Instructor: {activeLiveClass.instructorName}</p>
          </div>
          <div className="z-10 flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsWatchingLive(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-500 text-white font-black text-xs flex items-center gap-2 shadow-lg"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>Join Live Class</span>
            </button>
            <a
              href={activeLiveClass.meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl bg-[#141822] text-slate-300 border border-[#222938]"
              title="Open in new tab"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="bg-[#0c0e12] border border-[#191c24] rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#00c2ff]/15 border border-[#00c2ff]/30 text-[#00c2ff] text-[11px] font-bold flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>
                {isAdmin
                  ? 'All Domains (Admin View)'
                  : domains.length > 0
                  ? `Domain: ${domains.map((d) => d.title).join(', ')}`
                  : 'My Enrolled Courses'}
              </span>
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            My Learning Courses
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            {isAdmin
              ? 'Previewing all published domains and courses.'
              : 'Showing only courses and video classes assigned to your enrolled domain.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your courses..."
              className="w-full bg-[#141822] border border-[#222838] focus:border-[#00c2ff] text-slate-100 text-xs pl-9 pr-3 py-2.5 rounded-xl outline-none"
            />
          </div>

          <button
            onClick={loadEnrolledCourses}
            className="p-2.5 rounded-xl bg-[#141822] border border-[#222838] text-slate-300 hover:text-white"
            title="Refresh Courses"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {isAdmin && (
            <Link
              to="/admin?tab=courses"
              className="px-4 py-2.5 rounded-xl bg-[#00c2ff] hover:bg-[#38bdf8] text-slate-950 text-xs font-black flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Manage Courses</span>
            </Link>
          )}
        </div>
      </div>

      {/* Domain Filter Pills when user has multiple domains (e.g. Admin) */}
      {domains.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedDomainFilter('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
              selectedDomainFilter === 'ALL'
                ? 'bg-[#00c2ff] text-slate-950'
                : 'bg-[#12151c] text-slate-400 border border-[#1f2430]'
            }`}
          >
            All Domains ({coursesList.length})
          </button>
          {domains.map((dom) => (
            <button
              key={dom.id}
              onClick={() => setSelectedDomainFilter(String(dom.id))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                selectedDomainFilter === String(dom.id)
                  ? 'bg-[#00c2ff] text-slate-950'
                  : 'bg-[#12151c] text-slate-400 border border-[#1f2430]'
              }`}
            >
              {dom.title}
            </button>
          ))}
        </div>
      )}

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl bg-[#0c0e12] border border-[#191c24] text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[#00c2ff] mx-auto" />
          <h3 className="text-sm sm:text-base font-bold text-white">
            {domains.length === 0
              ? 'No Domain Assigned Yet'
              : 'No Courses Found in Your Domain'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {domains.length === 0
              ? 'Your student account is not assigned to a training domain/batch yet. Please contact your administrator.'
              : `No courses match your search or have been added under ${domains.map((d) => d.title).join(', ')} yet.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCourses.map((course) => {
            const progress = getCourseProgress(course);
            const hasProgress = progress > 0;
            const theme = getCourseBannerTheme(course.title);
            return (
              <div
                key={course.id}
                onClick={() => handleOpenCourse(course)}
                className="group bg-[#0c0e12] border border-[#191c24] hover:border-[#00c2ff]/50 rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between cursor-pointer hover:-translate-y-1 shadow-xl relative"
              >
                <div className={`relative aspect-video w-full bg-gradient-to-br ${theme.gradient} overflow-hidden p-4 flex flex-col justify-between`}>
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e12]/85 via-transparent to-black/25 pointer-events-none" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="px-2.5 py-0.5 rounded-md bg-black/55 backdrop-blur-sm border border-white/15 text-[10px] font-bold text-[#00c2ff] flex items-center gap-1">
                      <GraduationCap className="w-3 h-3" />
                      <span>{course.domainTitle}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-black/50 text-white/90 text-[10px] font-bold">
                      SKILLX ACADEMY
                    </span>
                  </div>

                  <div className="relative z-10 my-auto pt-2">
                    <div className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md leading-tight line-clamp-2">
                      {theme.badgeText}
                    </div>
                    <div className="text-[11px] font-semibold text-white/80 mt-0.5">
                      {theme.subtitle}
                    </div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-black text-white group-hover:text-[#00c2ff] transition-colors leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{course.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-400 font-medium pt-1">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{course.modules} modules</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Video className="w-3.5 h-3.5" />
                        <span>{course.videosCount} videos</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{course.duration}</span>
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#181c26] flex items-center justify-between gap-3">
                    <div className="flex-1 space-y-1.5">
                      <span className="font-semibold text-xs text-slate-400 block">
                        {hasProgress ? `${progress}% complete` : 'Ready to watch'}
                      </span>
                      {hasProgress && (
                        <div className="w-full h-1.5 bg-[#1b202c] rounded-full overflow-hidden">
                          <div className="h-full bg-[#00c2ff] rounded-full" style={{ width: `${progress}%` }} />
                        </div>
                      )}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-[#161a24] group-hover:bg-[#00c2ff] text-slate-300 group-hover:text-slate-950 border border-[#232938] flex items-center justify-center transition-all shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
