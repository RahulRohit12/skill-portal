import React, { useEffect, useMemo, useState } from 'react';
import {
  ScrollText,
  Printer,
  Download,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Sparkles,
  FileCode2,
  Briefcase,
  GraduationCap,
  Award,
  User,
  Wrench,
  RotateCcw
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export interface SkillGroup {
  id: string;
  category: string;
  items: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  dateRange: string;
  role: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  date: string;
  techStack: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  years: string;
  institution: string;
  score: string;
}

export interface ResumeData {
  fullName: string;
  location: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
  skills: SkillGroup[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  educations: EducationItem[];
  certifications: string[];
  languages: string;
}

type SectionTab = 'header' | 'skills' | 'experience' | 'projects' | 'education' | 'extras';

const cleanHandle = (url: string): string =>
  (url || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');

const uid = () => Math.random().toString(36).slice(2, 9);

const buildProfileStarterResume = (profile: any, authUser: any): ResumeData => {
  const fullName = profile?.fullName || authUser?.fullName || 'Student Name';
  const email = profile?.email || authUser?.email || 'student@example.com';
  const phone = profile?.phone || profile?.phoneNumber || '+91 98765 43210';
  const github = cleanHandle(profile?.githubUrl) || 'github.com/username';
  const linkedin = cleanHandle(profile?.linkedinUrl) || 'linkedin.com/in/username';
  const college = profile?.college || 'Engineering College';
  const rawSkills = (profile?.skills || 'Java, Spring Boot, MySQL, React, HTML5, CSS3, JavaScript')
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean);

  const summary =
    profile?.bio && profile.bio.trim().length > 35
      ? profile.bio.trim()
      : `Computer Science & Engineering student with hands-on experience in ${rawSkills
          .slice(0, 4)
          .join(', ')}. Experienced in building and testing full-stack web applications, designing relational schemas, and solving algorithmic coding challenges. Seeking a Software Engineer / Full Stack Developer role to build scalable, reliable systems.`;

  return {
    fullName,
    location: 'Bengaluru, Karnataka',
    phone,
    email,
    linkedin,
    github,
    portfolio: cleanHandle(profile?.portfolioUrl || ''),
    summary,
    skills: [
      { id: uid(), category: 'Languages', items: rawSkills.filter((s: string) => /java|python|sql|c\+\+|c#|js|javascript|typescript/i.test(s)).join(', ') || 'Java, Python, SQL' },
      { id: uid(), category: 'Backend', items: 'Spring Boot, Hibernate (JPA), REST APIs, Microservices' },
      { id: uid(), category: 'Databases', items: 'MySQL, MongoDB' },
      { id: uid(), category: 'Frontend', items: 'HTML5, CSS3, JavaScript, React' },
      { id: uid(), category: 'Tools & Practices', items: 'Git, GitHub, CI/CD fundamentals, Unit Testing, VS Code' },
      { id: uid(), category: 'Core Concepts', items: 'Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks' },
    ],
    experiences: [
      {
        id: uid(),
        company: 'Tech Solutions Pvt. Ltd.',
        dateRange: 'Jan 2026 – Jun 2026',
        role: 'Full Stack Software Intern',
        bullets: [
          'Developed responsive web applications backed by MySQL and Spring Boot REST APIs.',
          'Implemented role-based authentication and optimized database queries for faster API response times.',
          'Collaborated with engineering teams to debug, unit test, and deliver production-ready modules.',
        ],
      },
    ],
    projects: [
      {
        id: uid(),
        title: 'Enterprise Learning & Assessment Portal',
        date: '2026',
        techStack: 'Java, Spring Boot, MySQL, React, TypeScript',
        bullets: [
          'Designed and built a full-stack portal supporting course tracking, timed MCQ assessments, and QR attendance.',
          'Implemented automated code execution workflows and JWT-secured student/admin role access.',
          'Structured normalized MySQL schemas with Flyway migrations for reliable multi-user persistence.',
        ],
      },
      {
        id: uid(),
        title: 'Core Banking Transaction System',
        date: '2025',
        techStack: 'Java, Spring Boot, Hibernate, MySQL',
        bullets: [
          'Built account management workflows for Savings, Current, and Fixed Deposit accounts using OOP principles.',
          'Implemented transactional transfers with custom exception handling and automatic rollback safety.',
        ],
      },
    ],
    educations: [
      {
        id: uid(),
        degree: 'B.E. in Computer Science & Engineering',
        years: '2022 – 2026',
        institution: college,
        score: 'CGPA: 8.2 / 10',
      },
      {
        id: uid(),
        degree: 'Pre-University Course (PUC)',
        years: '2020 – 2022',
        institution: 'Pre-University Science College',
        score: '88%',
      },
    ],
    certifications: [
      'Java Programming – SkillX Academy',
      'SQL Fundamentals – IBM',
      'Git & REST APIs Workshop',
    ],
    languages: 'English, Hindi, Kannada',
  };
};

const REFERENCE_TEMPLATE_RESUME: ResumeData = {
  fullName: 'PRAJWAL DIGGAVI',
  location: 'Vijayapura, Karnataka',
  phone: '+91 96063 97090',
  email: 'diggaviprajwal49@gmail.com',
  linkedin: 'linkedin.com/in/prajwald49',
  github: 'github.com/prajwaldiggavi',
  portfolio: '',
  summary:
    'Java developer and Information Science & Engineering graduate with hands-on experience in Core Java, Spring Boot, Hibernate, REST APIs and SQL, gained through two internships. Experienced in building and unit testing backend services, integrating AI/LLM-based features into production, and collaborating with cross-functional teams. Seeking a Java Engineer role to build scalable, secure and reliable systems.',
  skills: [
    { id: 's1', category: 'Languages', items: 'Java, Python, SQL, C' },
    { id: 's2', category: 'Backend', items: 'Spring Boot, Hibernate (JPA), REST APIs, Microservices' },
    { id: 's3', category: 'Databases', items: 'MySQL, MongoDB' },
    { id: 's4', category: 'Frontend', items: 'HTML5, CSS3, JavaScript' },
    { id: 's5', category: 'Tools & Practices', items: 'Git, GitHub, CI/CD fundamentals, Unit Testing, VS Code, Vercel' },
    { id: 's6', category: 'AI / LLM', items: 'Prompt Engineering, AI-assisted feature development' },
    { id: 's7', category: 'Core Concepts', items: 'Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks' },
  ],
  experiences: [
    {
      id: 'e1',
      company: 'Airowire Networks Pvt. Ltd.',
      dateRange: 'Jan 2026 – Jun 2026',
      role: 'AI & Full Stack Intern',
      bullets: [
        'Built Lost & Found Reunion, a smart item-matching platform using advanced search and filtering techniques.',
        'Developed Lumina Assessment Engine, an automated quiz generation, evaluation and performance reporting system.',
        'Designed and integrated RESTful APIs for seamless frontend–backend communication.',
        'Delivered production-ready features while collaborating with cross-functional networking and software teams.',
      ],
    },
    {
      id: 'e2',
      company: 'Cognify Technology',
      dateRange: 'Summer 2024',
      role: 'Full Stack Developer Intern',
      bullets: [
        'Developed responsive web applications backed by MySQL and REST APIs.',
        'Improved application stability and performance through systematic debugging, testing and code optimization.',
        'Designed, documented and maintained REST APIs across multiple application modules.',
      ],
    },
  ],
  projects: [
    {
      id: 'p1',
      title: 'FinCore – Core Banking System',
      date: '2026',
      techStack: 'Java, Spring Boot, Hibernate, MySQL',
      bullets: [
        'Developed a Java banking system using Spring Boot and OOP concepts for Savings, Current and Fixed Deposit accounts.',
        'Implemented secure transactions with custom exception handling and rollback support.',
        'Designed a normalized MySQL database and used Hibernate (JPA) for reliable data persistence.',
        'Built interest calculation and mini-statement modules to improve banking operations.',
      ],
    },
    {
      id: 'p2',
      title: 'CodNest – AI-Powered Learning Management Platform',
      date: '2026',
      techStack: 'Full-stack web application',
      bullets: [
        'Designed a learning platform with Student, Instructor and Admin portals for course and user management.',
        'Built course enrollment, video lectures, quizzes, assignments, progress tracking and certificate generation.',
        'Implemented secure role-based authentication and an optimized database design for scalability and multi-user access.',
        'Developed dashboards, analytics and AI-powered learning assistance to improve student engagement.',
      ],
    },
  ],
  educations: [
    {
      id: 'ed1',
      degree: 'B.E. in Information Science & Engineering',
      years: '2022 – 2026',
      institution: 'BLDE Engineering College, Vijayapura',
      score: 'CGPA: 8.1 / 10',
    },
    {
      id: 'ed2',
      degree: 'Pre-University Course',
      years: '2020 – 2022',
      institution: 'Oxford PU College, Vijayapura',
      score: '89%',
    },
  ],
  certifications: [
    'Java Programming – Udemy',
    'Python for Beginners – GUVI',
    'SQL Fundamentals – IBM',
  ],
  languages: 'English, Hindi, Kannada',
};

const ACTION_VERBS_REGEX = /\b(built|developed|designed|implemented|engineered|architected|integrated|optimized|improved|created|delivered|automated|managed|tested|led|launched|deployed|configured)\b/i;

export const ResumeBuilderPage: React.FC = () => {
  const { user } = useAuth();
  const storageKey = useMemo(
    () => `skillx_ats_resume_v1_${(user?.email || 'student').toLowerCase()}`,
    [user?.email]
  );

  const [resume, setResume] = useState<ResumeData>(() => buildProfileStarterResume(null, user));
  const [profileData, setProfileData] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<SectionTab>('header');
  const [copiedPlain, setCopiedPlain] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    let parsedSaved: ResumeData | null = null;
    if (saved) {
      try {
        parsedSaved = JSON.parse(saved);
        if (parsedSaved) setResume(parsedSaved);
      } catch {
        parsedSaved = null;
      }
    }

    api
      .get('/profile')
      .then((res) => {
        const p = res.data?.data;
        setProfileData(p);
        if (!parsedSaved) {
          setResume(buildProfileStarterResume(p, user));
        }
      })
      .catch(() => {});
  }, [storageKey, user]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(resume));
  }, [resume, storageKey]);

  const showToast = (msg: string) => {
    setSyncNotice(msg);
    setTimeout(() => setSyncNotice(null), 2800);
  };

  const handleSyncFromProfile = () => {
    const p = profileData;
    setResume((prev) => ({
      ...prev,
      fullName: p?.fullName || user?.fullName || prev.fullName,
      email: p?.email || user?.email || prev.email,
      phone: p?.phone || p?.phoneNumber || prev.phone,
      github: cleanHandle(p?.githubUrl) || prev.github,
      linkedin: cleanHandle(p?.linkedinUrl) || prev.linkedin,
      portfolio: cleanHandle(p?.portfolioUrl) || prev.portfolio,
      educations:
        prev.educations.length > 0 && p?.college
          ? prev.educations.map((ed, idx) => (idx === 0 ? { ...ed, institution: p.college } : ed))
          : prev.educations,
    }));
    showToast('Synced your verified SkillX profile details.');
  };

  const handleLoadStarter = () => {
    setResume(buildProfileStarterResume(profileData, user));
    showToast('Reset to your personalized profile starter resume.');
  };

  const handleLoadReferenceExample = () => {
    setResume(REFERENCE_TEMPLATE_RESUME);
    showToast('Loaded the single-column ATS reference template.');
  };

  // ATS Completeness Analyzer
  const atsAnalysis = useMemo(() => {
    const allBullets = [
      ...resume.experiences.flatMap((e) => e.bullets),
      ...resume.projects.flatMap((p) => p.bullets),
    ].filter((b) => b.trim().length > 0);

    const strongVerbCount = allBullets.filter((b) => ACTION_VERBS_REGEX.test(b)).length;
    const summaryWords = resume.summary.trim().split(/\s+/).filter(Boolean).length;

    const checks = [
      {
        label: 'Contact header (Email, Phone, LinkedIn, GitHub)',
        passed: Boolean(resume.fullName && resume.email && resume.phone && resume.linkedin && resume.github),
        points: 20,
      },
      {
        label: 'Targeted Summary (25–110 words)',
        passed: summaryWords >= 25 && summaryWords <= 110,
        points: 15,
      },
      {
        label: 'Categorized Technical Skills (4+ groups)',
        passed: resume.skills.filter((s) => s.category.trim() && s.items.trim()).length >= 4,
        points: 20,
      },
      {
        label: 'Projects & Experience bullets with strong action verbs',
        passed: allBullets.length >= 4 && strongVerbCount >= Math.ceil(allBullets.length * 0.6),
        points: 25,
      },
      {
        label: 'Education with College, Years & CGPA/Score',
        passed: resume.educations.some((ed) => ed.degree.trim() && ed.institution.trim() && ed.score.trim()),
        points: 15,
      },
      {
        label: 'Certifications or Languages listed',
        passed: resume.certifications.filter(Boolean).length > 0 || resume.languages.trim().length > 0,
        points: 5,
      },
    ];

    const score = checks.reduce((acc, c) => acc + (c.passed ? c.points : 0), 0);
    return { score, checks, bulletCount: allBullets.length };
  }, [resume]);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadWord = () => {
    const contactLine1 = [resume.location, resume.phone, resume.email].filter((v) => v.trim()).join(' | ');
    const contactLine2 = [resume.linkedin, resume.github, resume.portfolio].filter((v) => v.trim()).join(' | ');

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="utf-8"><title>${resume.fullName} - Resume</title>
      <style>
        body { font-family: Calibri, Arial, sans-serif; color: #111; font-size: 10.5pt; line-height: 1.32; margin: 0.45in 0.55in; }
        h1 { text-align: center; font-size: 17pt; text-transform: uppercase; margin: 0 0 3pt 0; letter-spacing: 0.5pt; }
        .contact { text-align: center; font-size: 9.5pt; color: #222; margin: 0 0 2pt 0; }
        h2 { font-size: 10.5pt; text-transform: uppercase; border-bottom: 1pt solid #222; padding-bottom: 2pt; margin: 10pt 0 4pt 0; }
        table.row { width: 100%; border-collapse: collapse; margin-top: 4pt; }
        table.row td.left { font-weight: bold; }
        table.row td.right { text-align: right; white-space: nowrap; }
        .sub { font-style: italic; margin-bottom: 2pt; }
        ul { margin: 2pt 0 4pt 16pt; padding: 0; }
        li { margin-bottom: 1.5pt; }
      </style></head><body>
      <h1>${resume.fullName}</h1>
      ${contactLine1 ? `<p class="contact">${contactLine1}</p>` : ''}
      ${contactLine2 ? `<p class="contact">${contactLine2}</p>` : ''}
      ${resume.summary.trim() ? `<h2>SUMMARY</h2><p style="margin:0;">${resume.summary}</p>` : ''}
      ${
        resume.skills.length
          ? `<h2>TECHNICAL SKILLS</h2><ul>${resume.skills
              .filter((s) => s.category || s.items)
              .map((s) => `<li><strong>${s.category}:</strong> ${s.items}</li>`)
              .join('')}</ul>`
          : ''
      }
      ${
        resume.experiences.length
          ? `<h2>EXPERIENCE</h2>${resume.experiences
              .map(
                (ex) =>
                  `<table class="row"><tr><td class="left">${ex.company}</td><td class="right">${ex.dateRange}</td></tr></table>` +
                  `<div class="sub">${ex.role}</div>` +
                  `<ul>${ex.bullets.filter(Boolean).map((b) => `<li>${b}</li>`).join('')}</ul>`
              )
              .join('')}`
          : ''
      }
      ${
        resume.projects.length
          ? `<h2>PROJECTS</h2>${resume.projects
              .map(
                (pr) =>
                  `<table class="row"><tr><td class="left">${pr.title}</td><td class="right">${pr.date}</td></tr></table>` +
                  `<div class="sub">${pr.techStack}</div>` +
                  `<ul>${pr.bullets.filter(Boolean).map((b) => `<li>${b}</li>`).join('')}</ul>`
              )
              .join('')}`
          : ''
      }
      ${
        resume.educations.length
          ? `<h2>EDUCATION</h2>${resume.educations
              .map(
                (ed) =>
                  `<table class="row"><tr><td class="left">${ed.degree}</td><td class="right">${ed.years}</td></tr><tr><td>${ed.institution}</td><td class="right">${ed.score}</td></tr></table>`
              )
              .join('')}`
          : ''
      }
      ${
        resume.certifications.filter(Boolean).length
          ? `<h2>CERTIFICATIONS</h2><p style="margin:0;">${resume.certifications.filter(Boolean).join(' | ')}</p>`
          : ''
      }
      ${resume.languages.trim() ? `<h2>LANGUAGES</h2><p style="margin:0;">${resume.languages}</p>` : ''}
      </body></html>
    `;

    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resume.fullName || 'Resume').replace(/\s+/g, '_')}_ATS_Resume.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyPlainText = () => {
    const text = [
      resume.fullName.toUpperCase(),
      [resume.location, resume.phone, resume.email].filter(Boolean).join(' | '),
      [resume.linkedin, resume.github, resume.portfolio].filter(Boolean).join(' | '),
      '',
      'SUMMARY',
      resume.summary,
      '',
      'TECHNICAL SKILLS',
      ...resume.skills.map((s) => `• ${s.category}: ${s.items}`),
      '',
      'EXPERIENCE',
      ...resume.experiences.flatMap((ex) => [
        `${ex.company} (${ex.dateRange})`,
        ex.role,
        ...ex.bullets.map((b) => `• ${b}`),
      ]),
      '',
      'PROJECTS',
      ...resume.projects.flatMap((pr) => [
        `${pr.title} (${pr.date})`,
        pr.techStack,
        ...pr.bullets.map((b) => `• ${b}`),
      ]),
      '',
      'EDUCATION',
      ...resume.educations.flatMap((ed) => [
        `${ed.degree} (${ed.years})`,
        `${ed.institution} — ${ed.score}`,
      ]),
      '',
      'CERTIFICATIONS',
      resume.certifications.filter(Boolean).join(' | '),
      '',
      'LANGUAGES',
      resume.languages,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopiedPlain(true);
    setTimeout(() => setCopiedPlain(false), 2000);
  };

  const tabs: { id: SectionTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'header', label: 'Header & Summary', icon: User },
    { id: 'skills', label: 'Skills', icon: Wrench },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'projects', label: 'Projects', icon: FileCode2 },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'extras', label: 'Certs & Languages', icon: Award },
  ];

  const contactRow1 = [resume.location, resume.phone, resume.email].filter((v) => v.trim());
  const contactRow2 = [resume.linkedin, resume.github, resume.portfolio].filter((v) => v.trim());

  return (
    <div className="space-y-5 max-w-[1520px] mx-auto pb-12 print-reset-layout">
      {/* Top Action Header (hidden when printing) */}
      <div className="no-print bg-[#111318] border border-[#1e222d] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ScrollText className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              ATS Resume Generator
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-medium">
              Single-Column Standard
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Customize your profile, projects, and technical skills to generate a clean, recruiter-verified ATS PDF resume.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncFromProfile}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            <span>Sync Profile</span>
          </button>
          <button
            type="button"
            onClick={handleLoadReferenceExample}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Reference Sample</span>
          </button>
          <button
            type="button"
            onClick={handleLoadStarter}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
            title="Reset back to your profile starter template"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Starter</span>
          </button>
          <button
            type="button"
            onClick={handleCopyPlainText}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            {copiedPlain ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedPlain ? 'Copied' : 'Copy Text'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadWord}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-blue-400" />
            <span>Word (.doc)</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Download ATS PDF</span>
          </button>
        </div>
      </div>

      {syncNotice && (
        <div className="no-print px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
          {syncNotice}
        </div>
      )}

      {/* Split Workspace: Editor Left (5 cols) | Live A4 Preview Right (7 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Structured Resume Editor + ATS Readiness Score */}
        <div className="no-print xl:col-span-5 space-y-4">
          {/* Live ATS Readiness Card */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 block">
                  ATS Readiness Score
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-2xl font-semibold text-white tabular-nums">
                    {atsAnalysis.score}/100
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      atsAnalysis.score >= 85
                        ? 'text-emerald-400'
                        : atsAnalysis.score >= 60
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {atsAnalysis.score >= 85 ? 'Recruiter Ready' : atsAnalysis.score >= 60 ? 'Needs Minor Polish' : 'Incomplete'}
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {atsAnalysis.bulletCount} bullets
              </span>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[#1a1f2b] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  atsAnalysis.score >= 85 ? 'bg-emerald-500' : atsAnalysis.score >= 60 ? 'bg-amber-500' : 'bg-blue-500'
                }`}
                style={{ width: `${atsAnalysis.score}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
              {atsAnalysis.checks.map((c, idx) => (
                <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  {c.passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  )}
                  <span className="truncate" title={c.label}>
                    {c.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section Tabs */}
          <div className="bg-[#111318] border border-[#1e222d] rounded-2xl overflow-hidden">
            <div className="flex overflow-x-auto border-b border-[#1e222d] bg-[#0d1016] no-scrollbar">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3.5 py-3 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? 'border-blue-500 text-white bg-[#141824]'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* TAB 1: HEADER & SUMMARY */}
              {activeTab === 'header' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Full Name (Uppercase on Resume)</label>
                    <input
                      type="text"
                      value={resume.fullName}
                      onChange={(e) => setResume({ ...resume, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Location (City, State)</label>
                      <input
                        type="text"
                        value={resume.location}
                        onChange={(e) => setResume({ ...resume, location: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Phone</label>
                      <input
                        type="text"
                        value={resume.phone}
                        onChange={(e) => setResume({ ...resume, phone: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Email</label>
                      <input
                        type="email"
                        value={resume.email}
                        onChange={(e) => setResume({ ...resume, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Portfolio (Optional)</label>
                      <input
                        type="text"
                        placeholder="yourdomain.dev"
                        value={resume.portfolio}
                        onChange={(e) => setResume({ ...resume, portfolio: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">LinkedIn</label>
                      <input
                        type="text"
                        value={resume.linkedin}
                        onChange={(e) => setResume({ ...resume, linkedin: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">GitHub</label>
                      <input
                        type="text"
                        value={resume.github}
                        onChange={(e) => setResume({ ...resume, github: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Professional Summary (3–4 concise lines)</label>
                    <textarea
                      rows={4}
                      value={resume.summary}
                      onChange={(e) => setResume({ ...resume, summary: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] focus:border-blue-500 text-xs text-slate-100 outline-none leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: TECHNICAL SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-3">
                  {resume.skills.map((skill, idx) => (
                    <div key={skill.id} className="p-3 rounded-xl bg-[#161922] border border-[#232836] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          placeholder="Category (e.g. Languages)"
                          value={skill.category}
                          onChange={(e) => {
                            const next = [...resume.skills];
                            next[idx] = { ...skill, category: e.target.value };
                            setResume({ ...resume, skills: next });
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs font-semibold text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setResume({ ...resume, skills: resume.skills.filter((s) => s.id !== skill.id) })}
                          className="p-1.5 text-slate-500 hover:text-rose-400"
                          title="Remove category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Comma-separated items (e.g. Java, Python, SQL)"
                        value={skill.items}
                        onChange={(e) => {
                          const next = [...resume.skills];
                          next[idx] = { ...skill, items: e.target.value };
                          setResume({ ...resume, skills: next });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setResume({
                        ...resume,
                        skills: [...resume.skills, { id: uid(), category: 'Frameworks', items: '' }],
                      })
                    }
                    className="w-full py-2 rounded-lg border border-dashed border-[#2b3245] hover:border-blue-500/60 text-xs font-medium text-blue-400 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Skill Category
                  </button>
                </div>
              )}

              {/* TAB 3: EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-4">
                  {resume.experiences.map((ex, idx) => (
                    <div key={ex.id} className="p-3.5 rounded-xl bg-[#161922] border border-[#232836] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase text-blue-400">Experience #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setResume({ ...resume, experiences: resume.experiences.filter((x) => x.id !== ex.id) })}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Company Name"
                          value={ex.company}
                          onChange={(e) => {
                            const next = [...resume.experiences];
                            next[idx] = { ...ex, company: e.target.value };
                            setResume({ ...resume, experiences: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs font-medium text-white outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Jan 2026 – Jun 2026"
                          value={ex.dateRange}
                          onChange={(e) => {
                            const next = [...resume.experiences];
                            next[idx] = { ...ex, dateRange: e.target.value };
                            setResume({ ...resume, experiences: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Role Title (e.g. AI & Full Stack Intern)"
                        value={ex.role}
                        onChange={(e) => {
                          const next = [...resume.experiences];
                          next[idx] = { ...ex, role: e.target.value };
                          setResume({ ...resume, experiences: next });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                      />
                      <div className="space-y-1.5 pt-1">
                        {ex.bullets.map((b, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-1.5">
                            <textarea
                              rows={2}
                              value={b}
                              placeholder="Built / Designed / Implemented..."
                              onChange={(e) => {
                                const next = [...resume.experiences];
                                const nextBullets = [...ex.bullets];
                                nextBullets[bIdx] = e.target.value;
                                next[idx] = { ...ex, bullets: nextBullets };
                                setResume({ ...resume, experiences: next });
                              }}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...resume.experiences];
                                next[idx] = { ...ex, bullets: ex.bullets.filter((_, i) => i !== bIdx) };
                                setResume({ ...resume, experiences: next });
                              }}
                              className="p-1.5 text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...resume.experiences];
                            next[idx] = { ...ex, bullets: [...ex.bullets, ''] };
                            setResume({ ...resume, experiences: next });
                          }}
                          className="text-[11px] font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet Point
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setResume({
                        ...resume,
                        experiences: [
                          ...resume.experiences,
                          { id: uid(), company: '', dateRange: 'Summer 2025', role: 'Software Intern', bullets: [''] },
                        ],
                      })
                    }
                    className="w-full py-2 rounded-lg border border-dashed border-[#2b3245] hover:border-blue-500/60 text-xs font-medium text-blue-400 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Experience / Internship
                  </button>
                </div>
              )}

              {/* TAB 4: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  {resume.projects.map((pr, idx) => (
                    <div key={pr.id} className="p-3.5 rounded-xl bg-[#161922] border border-[#232836] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase text-emerald-400">Project #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setResume({ ...resume, projects: resume.projects.filter((x) => x.id !== pr.id) })}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Project Title"
                          value={pr.title}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = { ...pr, title: e.target.value };
                            setResume({ ...resume, projects: next });
                          }}
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs font-medium text-white outline-none"
                        />
                        <input
                          type="text"
                          placeholder="2026"
                          value={pr.date}
                          onChange={(e) => {
                            const next = [...resume.projects];
                            next[idx] = { ...pr, date: e.target.value };
                            setResume({ ...resume, projects: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Tech Stack (e.g. Java, Spring Boot, Hibernate, MySQL)"
                        value={pr.techStack}
                        onChange={(e) => {
                          const next = [...resume.projects];
                          next[idx] = { ...pr, techStack: e.target.value };
                          setResume({ ...resume, projects: next });
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                      />
                      <div className="space-y-1.5 pt-1">
                        {pr.bullets.map((b, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-1.5">
                            <textarea
                              rows={2}
                              value={b}
                              placeholder="Designed / Implemented / Built..."
                              onChange={(e) => {
                                const next = [...resume.projects];
                                const nextBullets = [...pr.bullets];
                                nextBullets[bIdx] = e.target.value;
                                next[idx] = { ...pr, bullets: nextBullets };
                                setResume({ ...resume, projects: next });
                              }}
                              className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...resume.projects];
                                next[idx] = { ...pr, bullets: pr.bullets.filter((_, i) => i !== bIdx) };
                                setResume({ ...resume, projects: next });
                              }}
                              className="p-1.5 text-slate-500 hover:text-rose-400"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...resume.projects];
                            next[idx] = { ...pr, bullets: [...pr.bullets, ''] };
                            setResume({ ...resume, projects: next });
                          }}
                          className="text-[11px] font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add Bullet Point
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setResume({
                        ...resume,
                        projects: [
                          ...resume.projects,
                          { id: uid(), title: 'New Engineering Project', date: '2026', techStack: 'Java, Spring Boot, MySQL', bullets: [''] },
                        ],
                      })
                    }
                    className="w-full py-2 rounded-lg border border-dashed border-[#2b3245] hover:border-blue-500/60 text-xs font-medium text-blue-400 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Project
                  </button>
                </div>
              )}

              {/* TAB 5: EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-3">
                  {resume.educations.map((ed, idx) => (
                    <div key={ed.id} className="p-3.5 rounded-xl bg-[#161922] border border-[#232836] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase text-blue-400">Education #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setResume({ ...resume, educations: resume.educations.filter((x) => x.id !== ed.id) })}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Degree (e.g. B.E. in ISE)"
                          value={ed.degree}
                          onChange={(e) => {
                            const next = [...resume.educations];
                            next[idx] = { ...ed, degree: e.target.value };
                            setResume({ ...resume, educations: next });
                          }}
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs font-medium text-white outline-none"
                        />
                        <input
                          type="text"
                          placeholder="2022 – 2026"
                          value={ed.years}
                          onChange={(e) => {
                            const next = [...resume.educations];
                            next[idx] = { ...ed, years: e.target.value };
                            setResume({ ...resume, educations: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="College / Institution"
                          value={ed.institution}
                          onChange={(e) => {
                            const next = [...resume.educations];
                            next[idx] = { ...ed, institution: e.target.value };
                            setResume({ ...resume, educations: next });
                          }}
                          className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                        />
                        <input
                          type="text"
                          placeholder="CGPA: 8.1 / 10"
                          value={ed.score}
                          onChange={(e) => {
                            const next = [...resume.educations];
                            next[idx] = { ...ed, score: e.target.value };
                            setResume({ ...resume, educations: next });
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0d1016] border border-[#232836] text-xs text-slate-200 outline-none"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setResume({
                        ...resume,
                        educations: [...resume.educations, { id: uid(), degree: '', years: '2020 – 2022', institution: '', score: '' }],
                      })
                    }
                    className="w-full py-2 rounded-lg border border-dashed border-[#2b3245] hover:border-blue-500/60 text-xs font-medium text-blue-400 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Education
                  </button>
                </div>
              )}

              {/* TAB 6: CERTIFICATIONS & LANGUAGES */}
              {activeTab === 'extras' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-medium text-slate-400">
                      Certifications (Displayed cleanly pipe-separated)
                    </label>
                    {resume.certifications.map((cert, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Java Programming – Udemy"
                          value={cert}
                          onChange={(e) => {
                            const next = [...resume.certifications];
                            next[idx] = e.target.value;
                            setResume({ ...resume, certifications: next });
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#161922] border border-[#232836] text-xs text-slate-100 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setResume({
                              ...resume,
                              certifications: resume.certifications.filter((_, i) => i !== idx),
                            })
                          }
                          className="p-1.5 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setResume({ ...resume, certifications: [...resume.certifications, ''] })}
                      className="text-[11px] font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add Certification
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">Languages</label>
                    <input
                      type="text"
                      placeholder="English, Hindi, Kannada"
                      value={resume.languages}
                      onChange={(e) => setResume({ ...resume, languages: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#161922] border border-[#232836] text-xs text-slate-100 outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: EXACT A4 SINGLE-COLUMN ATS RESUME PREVIEW */}
        <div className="xl:col-span-7 print-reset-layout">
          <div className="no-print flex items-center justify-between mb-2.5 px-1">
            <span className="text-xs font-medium text-slate-400">
              Live A4 Print Preview — 100% ATS-Parseable Vector Text
            </span>
            <span className="text-[11px] text-slate-500">
              Tip: Choose &ldquo;Save as PDF&rdquo; &amp; uncheck &ldquo;Headers and footers&rdquo; in Print Dialog
            </span>
          </div>

          <div className="overflow-x-auto pb-4 print-reset-layout">
            <div
              id="ats-resume-sheet"
              style={{ fontFamily: 'Calibri, "Segoe UI", Arial, Helvetica, sans-serif' }}
              className="mx-auto w-full max-w-[794px] min-h-[1123px] bg-white text-[#111111] px-9 py-8 sm:px-11 sm:py-9 rounded-lg shadow-2xl border border-slate-200"
            >
              {/* Centered Candidate Header */}
              <div className="text-center mb-2.5">
                <h1 className="text-[20px] font-bold uppercase tracking-[0.03em] text-[#111111] leading-tight">
                  {resume.fullName || 'YOUR NAME'}
                </h1>
                {contactRow1.length > 0 && (
                  <p className="text-[10.5px] text-[#1f2937] mt-0.5 leading-snug">
                    {contactRow1.join(' | ')}
                  </p>
                )}
                {contactRow2.length > 0 && (
                  <p className="text-[10.5px] text-[#1f2937] leading-snug">
                    {contactRow2.join(' | ')}
                  </p>
                )}
              </div>

              {/* SUMMARY */}
              {resume.summary.trim() && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    SUMMARY
                  </h2>
                  <p className="text-[10.5px] leading-[1.38] text-[#1a1a1a] text-left">
                    {resume.summary}
                  </p>
                </section>
              )}

              {/* TECHNICAL SKILLS */}
              {resume.skills.some((s) => s.category.trim() || s.items.trim()) && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    TECHNICAL SKILLS
                  </h2>
                  <ul className="list-disc pl-4 space-y-[2px] text-[10.5px] leading-[1.34] text-[#1a1a1a]">
                    {resume.skills
                      .filter((s) => s.category.trim() || s.items.trim())
                      .map((s) => (
                        <li key={s.id}>
                          <span className="font-bold text-[#111111]">{s.category}:</span> {s.items}
                        </li>
                      ))}
                  </ul>
                </section>
              )}

              {/* EXPERIENCE */}
              {resume.experiences.length > 0 && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    EXPERIENCE
                  </h2>
                  <div className="space-y-2">
                    {resume.experiences.map((ex) => (
                      <div key={ex.id}>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[10.8px] font-bold text-[#111111]">{ex.company}</span>
                          <span className="text-[10.5px] text-[#111111] tabular-nums shrink-0">{ex.dateRange}</span>
                        </div>
                        {ex.role.trim() && (
                          <div className="text-[10.5px] italic text-[#1f2937] mb-0.5">{ex.role}</div>
                        )}
                        {ex.bullets.some((b) => b.trim()) && (
                          <ul className="list-disc pl-4 space-y-[1.5px] text-[10.5px] leading-[1.34] text-[#1a1a1a]">
                            {ex.bullets
                              .filter((b) => b.trim())
                              .map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* PROJECTS */}
              {resume.projects.length > 0 && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    PROJECTS
                  </h2>
                  <div className="space-y-2">
                    {resume.projects.map((pr) => (
                      <div key={pr.id}>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[10.8px] font-bold text-[#111111]">{pr.title}</span>
                          <span className="text-[10.5px] text-[#111111] tabular-nums shrink-0">{pr.date}</span>
                        </div>
                        {pr.techStack.trim() && (
                          <div className="text-[10.5px] italic text-[#1f2937] mb-0.5">{pr.techStack}</div>
                        )}
                        {pr.bullets.some((b) => b.trim()) && (
                          <ul className="list-disc pl-4 space-y-[1.5px] text-[10.5px] leading-[1.34] text-[#1a1a1a]">
                            {pr.bullets
                              .filter((b) => b.trim())
                              .map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* EDUCATION */}
              {resume.educations.length > 0 && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    EDUCATION
                  </h2>
                  <div className="space-y-1.5">
                    {resume.educations.map((ed) => (
                      <div key={ed.id}>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[10.8px] font-bold text-[#111111]">{ed.degree}</span>
                          <span className="text-[10.5px] text-[#111111] tabular-nums shrink-0">{ed.years}</span>
                        </div>
                        <div className="flex items-baseline justify-between gap-4">
                          <span className="text-[10.5px] text-[#1f2937]">{ed.institution}</span>
                          <span className="text-[10.5px] text-[#111111] tabular-nums shrink-0">{ed.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* CERTIFICATIONS */}
              {resume.certifications.some((c) => c.trim()) && (
                <section className="mb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    CERTIFICATIONS
                  </h2>
                  <p className="text-[10.5px] leading-[1.36] text-[#1a1a1a]">
                    {resume.certifications.filter((c) => c.trim()).join(' | ')}
                  </p>
                </section>
              )}

              {/* LANGUAGES */}
              {resume.languages.trim() && (
                <section>
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.04em] text-[#111111] border-b border-[#222222] pb-[2px] mb-1.5">
                    LANGUAGES
                  </h2>
                  <p className="text-[10.5px] leading-[1.36] text-[#1a1a1a]">
                    {resume.languages}
                  </p>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
