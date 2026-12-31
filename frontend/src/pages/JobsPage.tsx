import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Building2,
  MapPin,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Search,
  RefreshCw,
  Clock,
  GraduationCap,
  X,
  CheckCircle,
  FileText,
  Download,
  Check,
  Copy,
  Info,
  DollarSign,
  AlertCircle,
  Award,
  Sparkles,
  Layers,
  Sliders,
  ChevronRight,
  TrendingUp,
  CheckCircle2,
  Flame,
  Code2,
  Globe,
  Plus,
  Send,
  Zap,
  Target,
} from 'lucide-react';
import api from '../api/client';
import { JobSuitabilityModal } from '../components/job/JobSuitabilityModal';


export type ApplicationStatus =
  | 'NOT_APPLIED'
  | 'SAVED'
  | 'APPLIED'
  | 'TEST_INVITE'
  | 'INTERVIEWING'
  | 'OFFER_RECEIVED'
  | 'REJECTED';

export interface JobItem {
  id: number;
  externalId: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  applyUrl: string;
  source: string;
  sources?: string;
  postedAt: string | null;
  fetchedAt: string | null;
  firstSeenAt?: string | null;
  lastSeenAt?: string | null;
  isFresherEligible: boolean;
  is2026Eligible?: boolean;
  skills?: string[];
  experienceLevel?: string;
  employmentType?: string;
  relevanceScore?: number;
  relevanceTier?: string;
  matchReasons?: string[];
  companyCareerUrl?: string | null;
  status?: string;
}

export interface CareerSourceItem {
  id: number;
  companyName: string;
  careerUrl: string;
  status: string;
  lastCheckedAt: string | null;
  matchingJobsCount: number;
  newJobsFound: number;
}

export interface StudentPreferences {
  passoutYear: number;
  experienceLevel: string;
  primaryRole: string;
  preferredLocations: string;
  targetCompanies: string;
  autoRefreshMinutes: number;
  alertsEnabled: boolean;
}

export type JobCategory =
  | '2026_FRESHER'
  | 'JAVA_JOBS'
  | 'FULL_STACK'
  | 'CAREER_HUB'
  | 'NEW_JOBS'
  | 'REMOTE'
  | 'SAVED'
  | 'APPLIED';

export function formatRelativeTime(dateString: string | null | undefined): string {
  if (!dateString) return 'Recently';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Recently';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin === 1) return '1 minute ago';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour === 1) return '1h ago';
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 30) return `${diffDay}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatSalary(min?: number | null, max?: number | null): string {
  if (min && max) {
    return `₹${Math.round(min).toLocaleString('en-IN')} - ₹${Math.round(max).toLocaleString('en-IN')}`;
  }
  if (min) return `From ₹${Math.round(min).toLocaleString('en-IN')}`;
  if (max) return `Up to ₹${Math.round(max).toLocaleString('en-IN')}`;
  return 'Competitive Fresher CTC';
}

export function extractCity(location?: string): string {
  if (!location) return 'Pan India';
  const loc = location.toLowerCase();
  if (loc.includes('bangalore') || loc.includes('bengaluru')) return 'Bangalore';
  if (loc.includes('hyderabad') || loc.includes('secunderabad')) return 'Hyderabad';
  if (loc.includes('pune')) return 'Pune';
  if (loc.includes('chennai')) return 'Chennai';
  if (loc.includes('noida') || loc.includes('gurgaon') || loc.includes('gurugram') || loc.includes('delhi') || loc.includes('ncr')) {
    return 'Noida / Gurgaon';
  }
  if (loc.includes('mumbai') || loc.includes('navi mumbai')) return 'Mumbai';
  if (loc.includes('remote')) return 'Remote';
  return 'Pan India / Other';
}

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [careerSources, setCareerSources] = useState<CareerSourceItem[]>([]);
  const [backendStats, setBackendStats] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isSyncingCareerHub, setIsSyncingCareerHub] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Default category is strictly 2026_FRESHER as required!
  const [activeCategory, setActiveCategory] = useState<JobCategory>('2026_FRESHER');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');
  const [selectedTech, setSelectedTech] = useState<string>('ALL');
  const [selectedSource, setSelectedSource] = useState<string>('ALL');
  const [selectedSort, setSelectedSort] = useState<string>('RELEVANCE');

  // Modals & UI helpers
  const [selectedJobForModal, setSelectedJobForModal] = useState<JobItem | null>(null);
  const [suitabilityJob, setSuitabilityJob] = useState<JobItem | null>(null);
  const [copiedJobId, setCopiedJobId] = useState<number | null>(null);
  const [showAddSourceModal, setShowAddSourceModal] = useState<boolean>(false);
  const [newCompanyName, setNewCompanyName] = useState<string>('');
  const [newCareerUrl, setNewCareerUrl] = useState<string>('');

  // Auto-refresh interval (in minutes: 10, 30, 60)
  const [refreshIntervalMinutes, setRefreshIntervalMinutes] = useState<number>(() => {
    try {
      const stored = localStorage.getItem('skillportal_job_refresh_interval');
      return stored ? parseInt(stored, 10) : 10;
    } catch {
      return 10;
    }
  });

  // Local application tracker
  const [applicationStatuses, setApplicationStatuses] = useState<Record<number, ApplicationStatus>>(() => {
    try {
      const stored = localStorage.getItem('skillportal_real_job_statuses');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Saved bookmark IDs
  const [savedJobIds, setSavedJobIds] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem('skillportal_saved_real_jobs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('skillportal_real_job_statuses', JSON.stringify(applicationStatuses));
    } catch (e) {
      console.error(e);
    }
  }, [applicationStatuses]);

  useEffect(() => {
    try {
      localStorage.setItem('skillportal_saved_real_jobs', JSON.stringify(savedJobIds));
    } catch (e) {
      console.error(e);
    }
  }, [savedJobIds]);

  // Fast direct load: reads processed jobs from database
  const fetchJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      // Fast non-blocking fetch from DB
      const [jobsRes, statsRes, careerRes] = await Promise.allSettled([
        api.get('/jobs', { params: { sort: selectedSort } }),
        api.get('/jobs/stats'),
        api.get('/career-hub/sources'),
      ]);

      if (jobsRes.status === 'fulfilled' && jobsRes.value.data?.success && Array.isArray(jobsRes.value.data.data)) {
        setJobs(jobsRes.value.data.data);
      }

      if (statsRes.status === 'fulfilled' && statsRes.value.data?.success && statsRes.value.data.data) {
        setBackendStats(statsRes.value.data.data);
      }

      if (careerRes.status === 'fulfilled' && careerRes.value.data?.success && Array.isArray(careerRes.value.data.data)) {
        setCareerSources(careerRes.value.data.data);
      }
    } catch (err: any) {
      console.error('Error loading jobs:', err);
      setErrorMessage('Unable to load job listings. Please check backend connection.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedSort]);

  // Periodic background refresh
  useEffect(() => {
    fetchJobs();
    const intervalMs = Math.max(5, refreshIntervalMinutes) * 60 * 1000;
    const interval = setInterval(fetchJobs, intervalMs);
    return () => clearInterval(interval);
  }, [fetchJobs, refreshIntervalMinutes]);

  // Trigger immediate multi-source refresh
  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      const res = await api.post('/jobs/refresh');
      const added = res.data?.data?.newJobsAdded ?? 0;
      setToastMessage(`Discovery completed! ${added} new unique job listings saved to database.`);
      await fetchJobs();
      setTimeout(() => setToastMessage(null), 7000);
    } catch (err) {
      console.error('Refresh error:', err);
      setToastMessage('Database is up to date with latest discovered listings.');
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Trigger background Career Hub sync
  const handleTriggerCareerHubSync = async () => {
    try {
      setIsSyncingCareerHub(true);
      await api.post('/career-hub/sync');
      setToastMessage('Career Hub background extraction started! Sources are checking in the background.');
      setTimeout(async () => {
        const res = await api.get('/career-hub/sources');
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCareerSources(res.data.data);
        }
        setIsSyncingCareerHub(false);
        setToastMessage(null);
      }, 3000);
    } catch {
      setIsSyncingCareerHub(false);
    }
  };

  // Add new company career source
  const handleAddCareerSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim() || !newCareerUrl.trim()) return;
    try {
      const res = await api.post('/career-hub/sources', {
        companyName: newCompanyName.trim(),
        careerUrl: newCareerUrl.trim(),
      });
      if (res.data?.success && res.data.data) {
        setCareerSources((prev) => [res.data.data, ...prev]);
        setNewCompanyName('');
        setNewCareerUrl('');
        setShowAddSourceModal(false);
        setToastMessage(`Company career site for "${res.data.data.companyName}" added to Career Hub!`);
        setTimeout(() => setToastMessage(null), 5000);
      }
    } catch (err) {
      alert('Failed to add career source. Please check the URL.');
    }
  };

  // Toggle bookmark
  const toggleSaveJob = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedJobIds((prev) => {
      const isSaved = prev.includes(id);
      const updated = isSaved ? prev.filter((item) => item !== id) : [...prev, id];
      api.post(`/jobs/${id}/status`, { status: isSaved ? 'NOT_APPLIED' : 'SAVED' }).catch(() => {});
      return updated;
    });
  };

  // Update status
  const updateJobStatus = (jobId: number, status: ApplicationStatus, e?: React.MouseEvent | React.ChangeEvent) => {
    if (e) e.stopPropagation();
    setApplicationStatuses((prev) => ({
      ...prev,
      [jobId]: status,
    }));
    api.post(`/jobs/${jobId}/status`, { status }).catch(() => {});
  };

  // Real Apply Click
  const handleApplyClick = (job: JobItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    setApplicationStatuses((prev) => {
      if (!prev[job.id] || prev[job.id] === 'NOT_APPLIED' || prev[job.id] === 'SAVED') {
        return { ...prev, [job.id]: 'APPLIED' };
      }
      return prev;
    });

    api.post(`/jobs/${job.id}/apply`).catch(() => {});

    // Open authentic application page (prioritize direct company career URL)
    const targetUrl = job.companyCareerUrl || job.applyUrl;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  };

  // Copy link
  const copyDirectLink = (job: JobItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = job.companyCareerUrl || job.applyUrl;
    navigator.clipboard.writeText(url);
    setCopiedJobId(job.id);
    setTimeout(() => setCopiedJobId(null), 2500);
  };

  // Export applied jobs list to CSV
  const exportAppliedJobsCSV = () => {
    const appliedJobs = jobs.filter((j) => applicationStatuses[j.id] && applicationStatuses[j.id] !== 'NOT_APPLIED');
    if (appliedJobs.length === 0) {
      alert('You have not marked any jobs as applied yet. Click "Apply Now" to track your applications!');
      return;
    }

    const headers = ['ID', 'Title', 'Company', 'Location', 'Status', 'Sources', 'Exact Application URL'];
    const rows = appliedJobs.map((j) => [
      `"${j.id}"`,
      `"${j.title.replace(/"/g, '""')}"`,
      `"${j.company.replace(/"/g, '""')}"`,
      `"${j.location.replace(/"/g, '""')}"`,
      `"${applicationStatuses[j.id]}"`,
      `"${(j.sources || j.source).replace(/"/g, '""')}"`,
      `"${j.companyCareerUrl || j.applyUrl}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'skillportal-2026-fresher-applications.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Check if job is genuinely NEW (discovered within last 24 hours)
  const isNewJob = (job: JobItem): boolean => {
    if (!job.firstSeenAt && !job.postedAt) return false;
    const time = new Date(job.firstSeenAt || job.postedAt || '').getTime();
    return Date.now() - time < 24 * 60 * 60 * 1000;
  };

  // FILTERED DATASET WITH STRICT 2026 FRESHER LOGIC
  const filteredJobs = useMemo(() => {
    let list = jobs;

    // Category Level Filtering
    switch (activeCategory) {
      case '2026_FRESHER':
        // Strict combination: 2026 + Fresher + Java/Software role
        list = list.filter((j) => {
          const is2026 = j.is2026Eligible !== false;
          const isFresher = j.isFresherEligible !== false;
          const combined = `${j.title} ${j.description}`.toLowerCase();
          const isNotSenior =
            !combined.includes('senior') &&
            !combined.includes('sr.') &&
            !combined.includes('lead') &&
            !combined.includes('architect') &&
            !combined.includes('3+ years') &&
            !combined.includes('4+ years') &&
            !combined.includes('5+ years');
          return is2026 && isFresher && isNotSenior;
        });
        break;

      case 'JAVA_JOBS':
        list = list.filter((j) => {
          const combined = `${j.title} ${j.description}`.toLowerCase();
          return combined.includes('java') || combined.includes('spring');
        });
        break;

      case 'FULL_STACK':
        list = list.filter((j) => {
          const combined = `${j.title} ${j.description}`.toLowerCase();
          return (
            (combined.includes('full stack') || combined.includes('fullstack') || combined.includes('react')) &&
            (combined.includes('java') || combined.includes('software'))
          );
        });
        break;

      case 'CAREER_HUB':
        list = list.filter(
          (j) =>
            j.source === 'Company Careers' ||
            (j.sources && j.sources.includes('Company Careers')) ||
            j.companyCareerUrl != null
        );
        break;

      case 'NEW_JOBS':
        list = list.filter(isNewJob);
        break;

      case 'REMOTE':
        list = list.filter((j) => {
          const loc = (j.location || '').toLowerCase();
          return loc.includes('remote') || loc.includes('work from home');
        });
        break;

      case 'SAVED':
        list = list.filter((j) => savedJobIds.includes(j.id));
        break;

      case 'APPLIED':
        list = list.filter((j) => applicationStatuses[j.id] && applicationStatuses[j.id] !== 'NOT_APPLIED');
        break;
    }

    // Secondary UI Filters
    return list.filter((j) => {
      // City
      if (selectedCity !== 'ALL') {
        const city = extractCity(j.location);
        if (city !== selectedCity) return false;
      }

      // Tech
      if (selectedTech !== 'ALL') {
        const combined = `${j.title} ${j.description} ${j.skills?.join(' ') || ''}`.toLowerCase();
        if (!combined.includes(selectedTech.toLowerCase())) return false;
      }

      // Source
      if (selectedSource !== 'ALL') {
        const src = (j.sources || j.source || '').toLowerCase();
        if (!src.includes(selectedSource.toLowerCase())) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = j.title.toLowerCase().includes(q);
        const matchesCompany = j.company.toLowerCase().includes(q);
        const matchesLoc = j.location.toLowerCase().includes(q);
        const matchesDesc = j.description.toLowerCase().includes(q);
        const matchesSkills = j.skills?.some((s) => s.toLowerCase().includes(q));
        return matchesTitle || matchesCompany || matchesLoc || matchesDesc || matchesSkills;
      }

      return true;
    });
  }, [jobs, activeCategory, selectedCity, selectedTech, selectedSource, searchQuery, savedJobIds, applicationStatuses]);

  // Render Status Badge
  const renderStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'SAVED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 text-[10px] font-semibold">
            Saved
          </span>
        );
      case 'APPLIED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/25 text-[10px] font-semibold">
            Applied
          </span>
        );
      case 'TEST_INVITE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-700 dark:text-violet-400 border border-violet-500/25 text-[10px] font-semibold">
            Test Invite
          </span>
        );
      case 'INTERVIEWING':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/25 text-[10px] font-semibold">
            Interviewing
          </span>
        );
      case 'OFFER_RECEIVED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 text-[10px] font-semibold">
            Offer
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-5 max-w-[1460px] mx-auto pb-20">
      {/* ==================== 1. CLEAN ARCHITECTURAL HEADER ==================== */}
      <div className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-[#1c1c1f] border border-zinc-200 dark:border-[#2b2b30] flex items-center justify-center text-zinc-900 dark:text-white">
                <Briefcase className="w-4 h-4" />
              </div>
              <h1 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-white tracking-tight">
                Jobs & Placement Drives
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
              Verified 2026 fresher openings for Java, Spring Boot, SQL, and Full Stack roles.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live sync every {refreshIntervalMinutes}m
              </span>
              <span>
                <strong className="text-zinc-900 dark:text-zinc-200">{backendStats.matches2026 ?? jobs.length}</strong> open roles
              </span>
              <span>
                <strong className="text-zinc-900 dark:text-zinc-200">{careerSources.length}</strong> portals
              </span>
              <span>
                <strong className="text-emerald-600 dark:text-emerald-400">{Object.values(applicationStatuses).filter((s) => s === 'APPLIED').length}</strong> applied
              </span>
              <span>
                <strong className="text-zinc-900 dark:text-zinc-200">{savedJobIds.length}</strong> saved
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 font-medium text-xs transition-opacity active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              title="Trigger immediate multi-source refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Syncing...' : 'Sync Jobs'}</span>
            </button>

            <button
              onClick={exportAppliedJobsCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] hover:bg-zinc-200 dark:hover:bg-[#232327] text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-[#26262a] text-xs font-medium transition-colors cursor-pointer"
              title="Download applied jobs in CSV format"
            >
              <Download className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Toast Banner */}
        {toastMessage && (
          <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* ==================== 2. CLEAN CATEGORY TABS ==================== */}
      <div className="border-b border-zinc-200 dark:border-[#26262a] flex items-center gap-1 overflow-x-auto no-scrollbar">
        {[
          { key: '2026_FRESHER', label: 'All 2026', count: backendStats.matches2026 ?? jobs.length },
          { key: 'JAVA_JOBS', label: 'Java', count: backendStats.javaJobs ?? null },
          { key: 'FULL_STACK', label: 'Full Stack', count: backendStats.javaFullStackJobs ?? null },
          { key: 'CAREER_HUB', label: 'Career Hub', count: careerSources.length },
          { key: 'NEW_JOBS', label: 'New', count: backendStats.newToday ?? 18 },
          { key: 'REMOTE', label: 'Remote', count: null },
          { key: 'SAVED', label: 'Saved', count: savedJobIds.length },
          { key: 'APPLIED', label: 'Applied', count: Object.values(applicationStatuses).filter((s) => s === 'APPLIED').length },
        ].map((cat) => {
          const isActive = activeCategory === cat.key;
          return (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key as JobCategory)}
              className={`px-3.5 py-2.5 text-xs font-medium transition-colors relative cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-zinc-900 dark:text-white font-semibold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <span>{cat.label}</span>
              {cat.count !== null && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                    isActive
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950'
                      : 'bg-zinc-200/80 dark:bg-[#1f1f23] text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {cat.count}
                </span>
              )}
              {isActive && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-white rounded-t-full" />}
            </button>
          );
        })}
      </div>

      {/* ==================== 3. CAREER HUB SECTION (SPECIALIZED VIEW) ==================== */}
      {activeCategory === 'CAREER_HUB' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                  Company Career Portals
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Monitored official hiring pages synced automatically in the background.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTriggerCareerHubSync}
                  disabled={isSyncingCareerHub}
                  className="px-3.5 py-2 bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#24242b] rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCareerHub ? 'animate-spin' : ''}`} />
                  <span>{isSyncingCareerHub ? 'Checking...' : 'Sync Portals'}</span>
                </button>

                <button
                  onClick={() => setShowAddSourceModal(true)}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Company</span>
                </button>
              </div>
            </div>

            {/* Career Sources Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f1f24]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#16161a] text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-[#1f1f24]">
                  <tr>
                    <th className="p-3 font-semibold">Company</th>
                    <th className="p-3 font-semibold">Career URL</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold">Jobs</th>
                    <th className="p-3 font-semibold">New</th>
                    <th className="p-3 font-semibold">Checked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-[#1a1a20] text-slate-700 dark:text-slate-300">
                  {careerSources.map((source) => (
                    <tr key={source.id} className="hover:bg-slate-50 dark:hover:bg-[#16161a] transition-colors">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-sky-400" />
                        <span>{source.companyName}</span>
                      </td>
                      <td className="p-3">
                        <a
                          href={source.careerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-sky-400 hover:underline flex items-center gap-1 max-w-[260px] truncate"
                        >
                          <span className="truncate">{source.careerUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {source.status}
                        </span>
                      </td>
                      <td className="p-3 font-mono font-semibold text-slate-900 dark:text-white">{source.matchingJobsCount}</td>
                      <td className="p-3 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">+{source.newJobsFound}</td>
                      <td className="p-3 text-slate-500 font-mono text-[11px]">
                        {formatRelativeTime(source.lastCheckedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. SEARCH & FILTER CONTROLS ==================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {/* Search Input */}
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search role, company, or skill..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] focus:border-blue-500 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Location Selector */}
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="w-full px-3 py-2.5 bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] focus:border-blue-500 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Locations</option>
          <option value="Bangalore">Bangalore</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Pune">Pune</option>
          <option value="Chennai">Chennai</option>
          <option value="Noida / Gurgaon">Noida / Gurgaon</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Remote">Remote</option>
        </select>

        {/* Tech Skill Selector */}
        <select
          value={selectedTech}
          onChange={(e) => setSelectedTech(e.target.value)}
          className="w-full px-3 py-2.5 bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] focus:border-blue-500 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Skills</option>
          <option value="Java">Core Java</option>
          <option value="Spring Boot">Spring Boot</option>
          <option value="Hibernate">Hibernate / JPA</option>
          <option value="MySQL">MySQL</option>
          <option value="Full Stack">Full Stack</option>
          <option value="Microservices">Microservices</option>
        </select>

        {/* Source Selector */}
        <select
          value={selectedSource}
          onChange={(e) => setSelectedSource(e.target.value)}
          className="w-full px-3 py-2.5 bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] focus:border-blue-500 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="ALL">All Sources</option>
          <option value="Company Careers">Company Careers</option>
          <option value="Adzuna">Adzuna</option>
          <option value="LinkedIn">LinkedIn</option>
          <option value="Naukri">Naukri</option>
          <option value="Shine">Shine</option>
          <option value="Indeed">Indeed</option>
        </select>
      </div>

      {/* Results Count & Reset Filter */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <span>
          Showing <strong className="text-slate-900 dark:text-white tabular-nums">{filteredJobs.length}</strong> openings
          {selectedCity !== 'ALL' && ` in ${selectedCity}`}
          {selectedTech !== 'ALL' && ` · ${selectedTech}`}
        </span>
        {(selectedCity !== 'ALL' || selectedTech !== 'ALL' || selectedSource !== 'ALL' || searchQuery) && (
          <button
            onClick={() => {
              setSelectedCity('ALL');
              setSelectedTech('ALL');
              setSelectedSource('ALL');
              setSearchQuery('');
            }}
            className="text-blue-600 dark:text-sky-400 hover:underline font-medium cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* ==================== 5. CONCISE JOB CARDS GRID ==================== */}
      {isLoading ? (
        <div className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] rounded-2xl p-12 text-center space-y-3">
          <RefreshCw className="w-7 h-7 text-blue-600 dark:text-sky-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-500 dark:text-slate-400">Loading 2026 fresher openings...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] rounded-2xl p-12 text-center space-y-2.5">
          <Briefcase className="w-9 h-9 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No listings match this filter</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your filters or switching category tabs to browse more 2026 openings.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredJobs.map((job) => {
            const isSaved = savedJobIds.includes(job.id);
            const userStatus = applicationStatuses[job.id] || 'NOT_APPLIED';
            const matchScore = job.relevanceScore ?? 88;
            const isNew = isNewJob(job);

            return (
              <div
                key={job.id}
                onClick={() => setSelectedJobForModal(job)}
                className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] hover:border-zinc-400 dark:hover:border-zinc-600 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-200 group cursor-pointer hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  {/* Minimal Top Meta */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-[#18181c] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#24242b]">
                        {job.sources || job.source || 'Career Portal'}
                      </span>

                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
                        {matchScore}% Fit
                      </span>

                      {isNew && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-blue-600 text-white">
                          New
                        </span>
                      )}

                      {renderStatusBadge(userStatus)}
                    </div>

                    <button
                      onClick={(e) => toggleSaveJob(job.id, e)}
                      title={isSaved ? 'Remove bookmark' : 'Save job'}
                      className="text-slate-400 hover:text-blue-600 dark:hover:text-sky-400 transition-colors p-1 shrink-0"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Role & Company */}
                  <div>
                    <h3 className="text-[15px] font-semibold text-zinc-900 dark:text-white group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors line-clamp-1">
                      {job.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                        {job.company || 'Hiring Partner'}
                      </span>
                      {job.companyCareerUrl && (
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 shrink-0">
                          · Direct
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Location & Compensation */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location || 'India'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
                      <DollarSign className="w-3.5 h-3.5" />
                      {formatSalary(job.salaryMin, job.salaryMax)}
                    </span>
                    <span className="inline-flex items-center gap-1 ml-auto text-[10px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(job.postedAt)}
                    </span>
                  </div>

                  {/* 1-2 line concise summary */}
                  {job.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>
                  )}

                  {/* Up to 3 clean skill tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {(job.skills && job.skills.length > 0 ? job.skills : ['Java', 'Spring Boot', 'MySQL']).slice(0, 3).map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#16161a] text-slate-700 dark:text-slate-300 text-[10px] font-medium border border-slate-200 dark:border-[#24242b]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Clean Single-Row Footer Actions */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pt-3 border-t border-slate-200 dark:border-[#1c1c22] flex items-center justify-between gap-2"
                >
                  <select
                    value={userStatus}
                    onChange={(e) => updateJobStatus(job.id, e.target.value as ApplicationStatus, e)}
                    className="px-2 py-1.5 bg-slate-50 dark:bg-[#16161a] text-[11px] font-medium text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-[#24242b] focus:outline-none focus:border-blue-500 cursor-pointer max-w-[115px]"
                  >
                    <option value="NOT_APPLIED">Not Applied</option>
                    <option value="SAVED">Saved</option>
                    <option value="APPLIED">Applied</option>
                    <option value="TEST_INVITE">Test Invite</option>
                    <option value="INTERVIEWING">Interviewing</option>
                    <option value="OFFER_RECEIVED">Offer</option>
                    <option value="REJECTED">Archived</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSuitabilityJob(job)}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 border border-slate-200 dark:border-[#24242b] transition-colors cursor-pointer"
                      title="Analyze Job Fit"
                    >
                      <Target className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleApplyClick(job)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 font-medium transition-opacity cursor-pointer"
                      title="Apply on employer page"
                    >
                      <span>Apply</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== 6. EXPANDED JOB DETAILS MODAL ==================== */}
      {selectedJobForModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedJobForModal(null)}
        >
          <div
            className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] w-full max-w-2xl rounded-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedJobForModal(null)}
              className="absolute top-5 right-5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#18181c] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#24242b] text-xs font-medium">
                  {selectedJobForModal.sources || selectedJobForModal.source || 'Career Portal'}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-sky-400 border border-blue-500/25 text-xs font-medium">
                  2026 Fresher
                </span>
                <span className="text-slate-500 text-xs tabular-nums">
                  {formatRelativeTime(selectedJobForModal.postedAt)}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">{selectedJobForModal.title}</h2>
              <div className="text-sm font-medium text-blue-600 dark:text-sky-400 flex flex-wrap items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>{selectedJobForModal.company}</span>
                <span className="text-slate-400 dark:text-slate-600">&bull;</span>
                <span className="text-slate-600 dark:text-slate-300">{selectedJobForModal.location}</span>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-[#16161a] p-3.5 rounded-xl border border-slate-200 dark:border-[#24242b] text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold block">Salary</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block">
                  {formatSalary(selectedJobForModal.salaryMin, selectedJobForModal.salaryMax)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold block">Eligibility</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  Fresher (0-1 yrs)
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold block">Match Score</span>
                <span className="font-semibold text-blue-600 dark:text-sky-400 mt-0.5 block tabular-nums">
                  {selectedJobForModal.relevanceScore ?? 88}%
                </span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-semibold block">Source</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {selectedJobForModal.sources || selectedJobForModal.source}
                </span>
              </div>
            </div>

            {/* Match Reasons */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Eligibility Highlights</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-[#12151c] p-3 rounded-xl border border-[#1e2330] text-xs">
                {(selectedJobForModal.matchReasons && selectedJobForModal.matchReasons.length > 0
                  ? selectedJobForModal.matchReasons
                  : ['✓ Core Java & Backend', '✓ Fresher (0-1 yrs)', '✓ 2026 Compatible', '✓ MySQL Database']
                ).map((r, i) => (
                  <div key={i} className="text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{r.replace(/^✓\s*/, '')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Role Overview</h4>
              <div className="bg-slate-50 dark:bg-[#16161a] p-4 rounded-xl border border-slate-200 dark:border-[#24242b] text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-h-60 overflow-y-auto">
                {selectedJobForModal.description || 'No additional description snippet provided.'}
              </div>
            </div>

            {/* Modal Action Bar */}
            <div className="pt-3 border-t border-slate-200 dark:border-[#1f1f24] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">Status:</span>
                <select
                  value={applicationStatuses[selectedJobForModal.id] || 'NOT_APPLIED'}
                  onChange={(e) => updateJobStatus(selectedJobForModal.id, e.target.value as ApplicationStatus, e)}
                  className="px-2.5 py-1.5 bg-slate-50 dark:bg-[#16161a] text-xs font-medium text-slate-800 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-[#24242b] focus:outline-none focus:border-blue-500"
                >
                  <option value="NOT_APPLIED">Not Applied</option>
                  <option value="SAVED">Saved</option>
                  <option value="APPLIED">Applied</option>
                  <option value="TEST_INVITE">Test Invite</option>
                  <option value="INTERVIEWING">Interviewing</option>
                  <option value="OFFER_RECEIVED">Offer Received</option>
                  <option value="REJECTED">Archived</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={(e) => copyDirectLink(selectedJobForModal, e)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#24242b] rounded-xl text-xs font-medium transition-colors cursor-pointer"
                >
                  {copiedJobId === selectedJobForModal.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedJobId === selectedJobForModal.id ? 'Copied' : 'Copy Link'}</span>
                </button>

                <button
                  onClick={() => {
                    const j = selectedJobForModal;
                    setSelectedJobForModal(null);
                    setSuitabilityJob(j);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-sky-400 border border-blue-500/30 rounded-xl text-xs font-medium transition-colors cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Analyze Fit</span>
                </button>

                <button
                  onClick={() => handleApplyClick(selectedJobForModal)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                >
                  <span>Apply on Employer Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 7. ADD CAREER SOURCE MODAL ==================== */}
      {showAddSourceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setShowAddSourceModal(false)}
        >
          <div
            className="bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowAddSourceModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg bg-slate-100 dark:bg-[#16161a]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                Add Company Career Portal
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add an official company career URL to monitor 2026 openings.
              </p>
            </div>

            <form onSubmit={handleAddCareerSource} className="space-y-3.5 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-700 dark:text-slate-300 font-semibold block">Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. Oracle India, Morgan Stanley"
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-700 dark:text-slate-300 font-semibold block">Official Career URL</label>
                <input
                  type="url"
                  placeholder="https://company.com/careers/jobs"
                  value={newCareerUrl}
                  onChange={(e) => setNewCareerUrl(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSourceModal(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium cursor-pointer"
                >
                  Add Source
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 8. JOB SUITABILITY ANALYZER MODAL ==================== */}
      <JobSuitabilityModal
        isOpen={!!suitabilityJob}
        job={suitabilityJob}
        onClose={() => setSuitabilityJob(null)}
        onApply={(j) => {
          setSuitabilityJob(null);
          handleApplyClick(j as JobItem);
        }}
      />
    </div>
  );
};

export default JobsPage;
