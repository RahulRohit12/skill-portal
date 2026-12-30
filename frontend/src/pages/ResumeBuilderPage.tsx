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
  RotateCcw,
  FileText,
  LayoutTemplate
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export type ResumeTemplateId = 'latex-serif' | 'tech-sans' | 'executive-compact';
export type AtsFontId = 'auto' | 'liberation-serif' | 'times' | 'calibri' | 'arial';

const ATS_FONT_STACKS: Record<Exclude<AtsFontId, 'auto'>, { label: string; css: string }> = {
  'liberation-serif': {
    label: 'Liberation Serif (Tinos)',
    css: '"Liberation Serif", "Tinos", "Times New Roman", Times, serif',
  },
  times: {
    label: 'Times New Roman',
    css: '"Times New Roman", Times, "Tinos", serif',
  },
  calibri: {
    label: 'Calibri (Carlito)',
    css: 'Calibri, "Carlito", "Segoe UI", Arial, sans-serif',
  },
  arial: {
    label: 'Arial (Arimo)',
    css: '"Liberation Sans", "Arimo", Arial, Helvetica, sans-serif',
  },
};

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

const TEMPLATE_OPTIONS: {
  id: ResumeTemplateId;
  name: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    id: 'latex-serif',
    name: 'Classic LaTeX Serif',
    subtitle: 'Liberation Serif · Exact A4 0.4×0.6in',
    badge: '100% ATS · Default',
  },
  {
    id: 'tech-sans',
    name: 'Modern Tech Sans',
    subtitle: 'Clean SWE · Company-First Layout',
    badge: '100% ATS · Product',
  },
  {
    id: 'executive-compact',
    name: 'Compact Engineering',
    subtitle: 'High-Density 1-Page Grid',
    badge: '100% ATS · MNC',
  },
];

const cleanHandle = (url: string): string =>
  (url || '')
    .trim()
    .replace(/^https?:\/\/(www\.)?/i, '')
    .replace(/\/+$/, '');

const toHref = (val: string): string => {
  const s = (val || '').trim();
  if (!s) return '#';
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
};

const escTex = (s: string): string =>
  (s || '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/–|—/g, '--');

const uid = () => Math.random().toString(36).slice(2, 9);

const buildProfileStarterResume = (profile: any, authUser: any): ResumeData => {
  const fullName = profile?.fullName || authUser?.fullName || 'Student Name';
  const email = profile?.email || authUser?.email || 'student@example.com';
  const phone = profile?.phone || profile?.phoneNumber || '+91 98765 43210';
  const github = cleanHandle(profile?.githubUrl) || 'github.com/username';
  const linkedin = cleanHandle(profile?.linkedinUrl) || 'linkedin.com/in/username';
  const college = profile?.college || 'Engineering College';
  const rawSkills = (profile?.skills || 'Java, JDBC, Python, SQL, MySQL, HTML5, CSS3, JavaScript')
    .split(',')
    .map((s: string) => s.trim())
    .filter(Boolean);

  const summary =
    profile?.bio && profile.bio.trim().length > 35
      ? profile.bio.trim()
      : `Entry-level Software Developer with a B.E. in Computer Science & Engineering (2026). Experienced in building full stack, database-driven applications using ${rawSkills
          .slice(0, 4)
          .join(', ')}, with hands-on internship and project experience delivering reliable, scalable systems.`;

  return {
    fullName,
    location: 'Bengaluru, Karnataka, India',
    phone,
    email,
    linkedin,
    github,
    portfolio: cleanHandle(profile?.portfolioUrl || ''),
    summary,
    skills: [
      {
        id: uid(),
        category: 'Programming Languages',
        items: rawSkills.filter((s: string) => /java|python|sql|c\+\+|c#|js|javascript|typescript|\bc\b/i.test(s)).join(', ') || 'Java, Python, SQL, C',
      },
      { id: uid(), category: 'Frontend', items: 'HTML5, CSS3, JavaScript, React' },
      { id: uid(), category: 'Backend', items: 'Java, JDBC, Spring Boot, REST APIs' },
      { id: uid(), category: 'Databases', items: 'MySQL, MongoDB' },
      { id: uid(), category: 'Tools', items: 'Git, GitHub, VS Code, Vercel' },
      { id: uid(), category: 'Core Concepts', items: 'Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks' },
    ],
    experiences: [
      {
        id: uid(),
        company: 'TAP Academy',
        dateRange: 'Jun 2026 – Present',
        role: 'Full Stack Development Intern (Java)',
        bullets: [
          'Developed full stack applications using Java, JDBC, SQL, HTML, CSS, and JavaScript.',
          'Applied OOP principles (inheritance, polymorphism, abstraction, encapsulation) to design modular, reusable Java code.',
          'Implemented end-to-end workflows spanning the front end, Java business logic, and SQL database layers.',
        ],
      },
    ],
    projects: [
      {
        id: uid(),
        title: 'Skillex Portal – AI-Powered Learning Management System',
        date: '2026',
        techStack: 'Java, JDBC, Spring Boot, MySQL, HTML, CSS, JavaScript',
        bullets: [
          'Developed an AI-powered learning management system with separate Student and Admin portals and normalized MySQL storage.',
          'Built course hierarchies, recorded video lectures, timed mock tests, and an in-browser coding workspace with automated test cases.',
          'Added QR-based classroom attendance with an admin scanner, student progress streaks, jobs board, and email notifications.',
        ],
      },
      {
        id: uid(),
        title: 'FinCore – Core Banking System',
        date: '2026',
        techStack: 'Java, JDBC, MySQL',
        bullets: [
          'Developed a banking application modeling Savings, Current, and Fixed Deposit accounts using OOP principles.',
          'Implemented secure transactions with custom exception handling, rollback support, and mini-statement generation.',
        ],
      },
    ],
    educations: [
      {
        id: uid(),
        degree: 'B.E., Computer Science & Engineering',
        years: '2022 – 2026',
        institution: college,
        score: 'CGPA: 8.2/10',
      },
      {
        id: uid(),
        degree: 'Pre-University Course',
        years: '2020 – 2022',
        institution: 'Pre-University Science College',
        score: '88%',
      },
    ],
    certifications: [
      'Java Programming – Udemy',
      'Python for Beginners – GUVI',
      'SQL Fundamentals – IBM',
    ],
    languages: 'English, Hindi, Kannada',
  };
};

const REFERENCE_TEMPLATE_RESUME: ResumeData = {
  fullName: 'PRAJWAL DIGGAVI',
  location: 'Vijayapura, Karnataka, India',
  phone: '+91 96063 97090',
  email: 'diggaviprajwal49@gmail.com',
  linkedin: 'linkedin.com/in/prajwald49',
  github: 'github.com/prajwaldiggavi',
  portfolio: '',
  summary:
    'Entry-level Software Developer with a B.E. in Information Science & Engineering (2026). Experienced in building full stack, database-driven applications and AI-powered features using Java, JDBC, and SQL, with internship experience delivering production-ready features alongside cross-functional teams. Eager to contribute to a software team building reliable, scalable products.',
  skills: [
    { id: 's1', category: 'Programming Languages', items: 'Java, Python, SQL, C' },
    { id: 's2', category: 'Frontend', items: 'HTML5, CSS3, JavaScript' },
    { id: 's3', category: 'Backend', items: 'Java, JDBC' },
    { id: 's4', category: 'Databases', items: 'MySQL, MongoDB' },
    { id: 's5', category: 'Tools', items: 'Git, GitHub, VS Code, Vercel' },
    { id: 's6', category: 'Core Concepts', items: 'OOP, DBMS, Operating Systems, Computer Networks' },
  ],
  experiences: [
    {
      id: 'e1',
      company: 'Airowire Networks Pvt. Ltd.',
      dateRange: 'Jan 2026 – Jun 2026',
      role: 'AI & Full Stack Intern',
      bullets: [
        'Built Lost & Found Reunion, an item-matching platform with advanced search and filtering to connect lost and found listings.',
        'Developed Lumina Assessment Engine, an automated system for quiz generation, evaluation, and performance reporting.',
        'Delivered production-ready features in collaboration with cross-functional networking and software teams.',
      ],
    },
    {
      id: 'e2',
      company: 'TAP Academy',
      dateRange: 'Jun 2026 – Present',
      role: 'Full Stack Development Intern (Java)',
      bullets: [
        'Developed full stack applications using Java, JDBC, SQL, HTML, CSS, and JavaScript.',
        'Applied OOP principles (inheritance, polymorphism, abstraction, encapsulation) to design modular, reusable Java code.',
        'Implemented end-to-end workflows spanning the front end, Java business logic, and SQL database layers.',
        'Built FinCore, a Java banking system using OOP, JDBC, and MySQL.',
      ],
    },
  ],
  projects: [
    {
      id: 'p1',
      title: 'Skillex Portal – AI-Powered Learning Management System',
      date: '2026',
      techStack: 'Java, JDBC, MySQL, HTML, CSS, JavaScript',
      bullets: [
        'Developed an AI-powered learning management system with separate Student and Admin portals, using Java and JDBC for backend logic and MySQL for data storage.',
        'Designed a normalized MySQL schema (users, courses, modules, assignments, tests, attendance, notifications, jobs) and wrote SQL queries and JDBC data-access classes for reliable data handling.',
        'Built learning features including courses with topic hierarchy, recorded video lectures, bookmarks, cheatsheets, assignments with lab submissions, and live classes.',
        'Created assessment features including an MCQ question bank, timed mock tests, and an in-browser coding workspace with interactive problems and test cases.',
        'Added QR-based attendance with an admin scanner, a student dashboard with progress stats and streaks, email notifications, a jobs board, and an AI learning assistant for student doubts.',
      ],
    },
    {
      id: 'p2',
      title: 'FinCore – Core Banking System',
      date: '2026',
      techStack: 'Java, JDBC, MySQL',
      bullets: [
        'Developed a banking application modeling Savings, Current, and Fixed Deposit accounts using OOP principles.',
        'Implemented secure transactions with custom exception handling and rollback support.',
        'Designed a normalized MySQL schema and integrated it through JDBC.',
        'Built interest calculation and mini-statement modules.',
      ],
    },
  ],
  educations: [
    {
      id: 'ed1',
      degree: 'B.E., Information Science & Engineering',
      years: '2022 – 2026',
      institution: 'BLDE Engineering College, Vijayapura',
      score: 'CGPA: 8.1/10',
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

const ACTION_VERBS_REGEX =
  /\b(built|developed|designed|implemented|engineered|architected|integrated|optimized|improved|created|delivered|automated|managed|tested|led|launched|deployed|configured|applied|added)\b/i;

export const ResumeBuilderPage: React.FC = () => {
  const { user } = useAuth();
  const storageKey = useMemo(
    () => `skillx_ats_resume_v2_${(user?.email || 'student').toLowerCase()}`,
    [user?.email]
  );
  const tplStorageKey = useMemo(
    () => `skillx_ats_template_${(user?.email || 'student').toLowerCase()}`,
    [user?.email]
  );

  const [resume, setResume] = useState<ResumeData>(() => buildProfileStarterResume(null, user));
  const [templateId, setTemplateId] = useState<ResumeTemplateId>(() => {
    const saved = localStorage.getItem(`skillx_ats_template_${(user?.email || 'student').toLowerCase()}`);
    if (saved === 'latex-serif' || saved === 'tech-sans' || saved === 'executive-compact') return saved;
    return 'latex-serif';
  });
  const [fontChoice, setFontChoice] = useState<AtsFontId>('auto');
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

  useEffect(() => {
    localStorage.setItem(tplStorageKey, templateId);
  }, [templateId, tplStorageKey]);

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
    showToast('Loaded the LaTeX Reference A4 resume content.');
  };

  // Live ATS Completeness Analyzer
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

  // Export clean Word-compatible (.doc) matching current structure
  const handleDownloadWord = () => {
    const contactLine1 = [resume.location, resume.phone, resume.email].filter((v) => v.trim()).join(' | ');
    const contactLine2 = [resume.linkedin, resume.github, resume.portfolio].filter((v) => v.trim()).join(' | ');
    const fontFamily =
      templateId === 'latex-serif'
        ? '"Liberation Serif", Georgia, "Times New Roman", serif'
        : 'Calibri, Arial, sans-serif';

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="utf-8"><title>${resume.fullName} - Resume</title>
      <style>
        body { font-family: ${fontFamily}; color: #111; font-size: 10.5pt; line-height: 1.28; margin: 0.4in 0.6in; }
        h1 { text-align: center; font-size: 17pt; text-transform: uppercase; margin: 0 0 3pt 0; letter-spacing: 0.4pt; }
        .contact { text-align: center; font-size: 10pt; color: #111; margin: 0 0 2pt 0; }
        h2 { font-size: 10.5pt; text-transform: uppercase; border-bottom: 0.5pt solid #111; padding-bottom: 1.5pt; margin: 8pt 0 4pt 0; }
        table.row { width: 100%; border-collapse: collapse; margin-top: 4pt; }
        table.row td.left { font-weight: bold; }
        table.row td.right { text-align: right; white-space: nowrap; }
        .sub { font-style: italic; margin-bottom: 2pt; }
        ul { margin: 2pt 0 4pt 16pt; padding: 0; }
        li { margin-bottom: 1pt; }
      </style></head><body>
      <h1>${resume.fullName}</h1>
      ${contactLine1 ? `<p class="contact">${contactLine1}</p>` : ''}
      ${contactLine2 ? `<p class="contact">${contactLine2}</p>` : ''}
      ${resume.summary.trim() ? `<h2>PROFESSIONAL SUMMARY</h2><p style="margin:0;">${resume.summary}</p>` : ''}
      ${
        resume.skills.length
          ? `<h2>TECHNICAL SKILLS</h2><div style="margin:2pt 0;">${resume.skills
              .filter((s) => s.category || s.items)
              .map((s) => `<div><strong>${s.category}:</strong> ${s.items}</div>`)
              .join('')}</div>`
          : ''
      }
      ${
        resume.experiences.length
          ? `<h2>EXPERIENCE</h2>${resume.experiences
              .map(
                (ex) =>
                  `<table class="row"><tr><td class="left">${ex.role}</td><td class="right">${ex.dateRange}</td></tr></table>` +
                  `<div class="sub">${ex.company}</div>` +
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
                  `<table class="row"><tr><td class="left">${ed.degree}${ed.score ? ` | ${ed.score}` : ''}</td><td class="right">${ed.years}</td></tr></table><div class="sub">${ed.institution}</div>`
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

  // Export clean Overleaf/XeLaTeX .tex source matching the exact user LaTeX template
  const handleDownloadLatex = () => {
    const line1Parts = [escTex(resume.location), escTex(resume.phone)].filter(Boolean);
    if (resume.email.trim()) {
      line1Parts.push(`\\href{mailto:${resume.email.trim()}}{${escTex(resume.email.trim())}}`);
    }
    const line2Parts = [resume.linkedin, resume.github, resume.portfolio]
      .filter((u) => u.trim())
      .map((u) => `\\href{${toHref(u)}}{${escTex(cleanHandle(u))}}`);

    const tex = `\\documentclass[10.5pt,a4paper]{article}
\\usepackage{fontspec}
\\setmainfont{Liberation Serif}
\\usepackage[left=0.6in,right=0.6in,top=0.4in,bottom=0.4in]{geometry}
\\usepackage{enumitem}
\\usepackage[hidelinks,pdftitle={${escTex(resume.fullName)} - Resume},pdfauthor={${escTex(resume.fullName)}}]{hyperref}
\\usepackage{titlesec}

\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\raggedbottom
\\hyphenpenalty=10000
\\exhyphenpenalty=10000

\\titleformat{\\section}{\\bfseries\\normalsize\\MakeUppercase}{}{0em}{}[\\vspace{-6pt}\\rule{\\linewidth}{0.5pt}]
\\titlespacing*{\\section}{0pt}{5pt}{3pt}

\\setlist[itemize]{leftmargin=0.2in,itemsep=0pt,topsep=1pt,parsep=0pt}

\\newcommand{\\entry}[3]{\\textbf{#1} \\hfill #3\\\\ \\textit{#2}\\vspace{1pt}}

\\begin{document}

\\begin{center}
  {\\LARGE\\bfseries ${escTex((resume.fullName || 'YOUR NAME').toUpperCase())}}\\\\[3pt]
  ${line1Parts.join(' $|$ ')}${line2Parts.length ? '\\\\\n  ' + line2Parts.join(' $|$ ') : ''}
\\end{center}

${
  resume.summary.trim()
    ? `\\section{Professional Summary}\n${escTex(resume.summary)}\n`
    : ''
}
${
  resume.skills.some((s) => s.category.trim() || s.items.trim())
    ? `\\section{Technical Skills}
\\begin{itemize}[leftmargin=0pt,label={}]
${resume.skills
  .filter((s) => s.category.trim() || s.items.trim())
  .map((s) => `  \\item \\textbf{${escTex(s.category)}:} ${escTex(s.items)}`)
  .join('\n')}
\\end{itemize}\n`
    : ''
}
${
  resume.experiences.length
    ? `\\section{Experience}
${resume.experiences
  .map(
    (ex) => `\\entry{${escTex(ex.role)}}{${escTex(ex.company)}}{${escTex(ex.dateRange)}}
\\begin{itemize}
${ex.bullets
  .filter((b) => b.trim())
  .map((b) => `  \\item ${escTex(b)}`)
  .join('\n')}
\\end{itemize}`
  )
  .join('\n\n\\vspace{3pt}\n')}\n`
    : ''
}
${
  resume.projects.length
    ? `\\section{Projects}
${resume.projects
  .map(
    (pr) => `\\entry{${escTex(pr.title)}}{${escTex(pr.techStack)}}{${escTex(pr.date)}}
\\begin{itemize}
${pr.bullets
  .filter((b) => b.trim())
  .map((b) => `  \\item ${escTex(b)}`)
  .join('\n')}
\\end{itemize}`
  )
  .join('\n\n\\vspace{3pt}\n')}\n`
    : ''
}
${
  resume.educations.length
    ? `\\section{Education}
${resume.educations
  .map(
    (ed) =>
      `\\entry{${escTex(ed.degree)}${ed.score.trim() ? ` $|$ ${escTex(ed.score)}` : ''}}{${escTex(
        ed.institution
      )}}{${escTex(ed.years)}}`
  )
  .join('\n\\vspace{2pt}\n\n')}\n`
    : ''
}
${
  resume.certifications.some((c) => c.trim())
    ? `\\section{Certifications}\n${resume.certifications
        .filter((c) => c.trim())
        .map((c) => escTex(c))
        .join(' $|$ ')}\n`
    : ''
}
${resume.languages.trim() ? `\\section{Languages}\n${escTex(resume.languages)}\n` : ''}
\\end{document}
`;

    const blob = new Blob([tex], { type: 'application/x-tex' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resume.fullName || 'Resume').replace(/\s+/g, '_')}_ATS_Resume.tex`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded Overleaf/XeLaTeX (.tex) source file.');
  };

  const handleCopyPlainText = () => {
    const text = [
      resume.fullName.toUpperCase(),
      [resume.location, resume.phone, resume.email].filter(Boolean).join(' | '),
      [resume.linkedin, resume.github, resume.portfolio].filter(Boolean).join(' | '),
      '',
      'PROFESSIONAL SUMMARY',
      resume.summary,
      '',
      'TECHNICAL SKILLS',
      ...resume.skills.map((s) => `${s.category}: ${s.items}`),
      '',
      'EXPERIENCE',
      ...resume.experiences.flatMap((ex) => [
        `${ex.role} | ${ex.company} (${ex.dateRange})`,
        ...ex.bullets.map((b) => `• ${b}`),
      ]),
      '',
      'PROJECTS',
      ...resume.projects.flatMap((pr) => [
        `${pr.title} | ${pr.techStack} (${pr.date})`,
        ...pr.bullets.map((b) => `• ${b}`),
      ]),
      '',
      'EDUCATION',
      ...resume.educations.map((ed) => `${ed.degree}${ed.score ? ` | ${ed.score}` : ''} — ${ed.institution} (${ed.years})`),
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

  const resolvedFontCss = useMemo(() => {
    if (fontChoice !== 'auto') return ATS_FONT_STACKS[fontChoice].css;
    if (templateId === 'latex-serif') return ATS_FONT_STACKS['liberation-serif'].css;
    if (templateId === 'tech-sans') return ATS_FONT_STACKS.calibri.css;
    return ATS_FONT_STACKS.arial.css;
  }, [fontChoice, templateId]);

  const contactRow1 = [resume.location, resume.phone].filter((v) => v.trim());
  const contactRow2 = [resume.linkedin, resume.github, resume.portfolio].filter((v) => v.trim());

  // Render A4 Resume Sheet for all 3 100%-ATS templates
  const renderAtsSheet = () => {
    // 1. EXACT CLASSIC LATEX SERIF (matching shared Liberation Serif PDF verbatim)
    if (templateId === 'latex-serif') {
      return (
        <div
          id="ats-resume-sheet"
          style={{ fontFamily: resolvedFontCss }}
          className="mx-auto w-full max-w-[794px] min-h-[1123px] bg-white text-[#000000] px-[48px] py-[34px] rounded-lg shadow-2xl border border-slate-200"
        >
          {/* Centered LaTeX Title + Links */}
          <div className="text-center mb-2">
            <h1 className="text-[23px] font-bold uppercase tracking-[0.015em] text-black leading-tight mb-[3px]">
              {resume.fullName || 'YOUR NAME'}
            </h1>
            <p className="text-[13px] text-black leading-[1.3]">
              {contactRow1.join(' | ')}
              {contactRow1.length > 0 && resume.email.trim() ? ' | ' : ''}
              {resume.email.trim() && (
                <a href={`mailto:${resume.email.trim()}`} className="text-black no-underline hover:underline">
                  {resume.email.trim()}
                </a>
              )}
            </p>
            {contactRow2.length > 0 && (
              <p className="text-[13px] text-black leading-[1.3]">
                {contactRow2.map((link, i) => (
                  <React.Fragment key={link + i}>
                    {i > 0 && ' | '}
                    <a
                      href={toHref(link)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-black no-underline hover:underline"
                    >
                      {cleanHandle(link)}
                    </a>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>

          {/* PROFESSIONAL SUMMARY */}
          {resume.summary.trim() && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                PROFESSIONAL SUMMARY
              </h2>
              <p className="text-[13px] leading-[1.27] text-black">{resume.summary}</p>
            </section>
          )}

          {/* TECHNICAL SKILLS (leftmargin=0pt, label={}) */}
          {resume.skills.some((s) => s.category.trim() || s.items.trim()) && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                TECHNICAL SKILLS
              </h2>
              <div className="space-y-[1px] text-[13px] leading-[1.27] text-black">
                {resume.skills
                  .filter((s) => s.category.trim() || s.items.trim())
                  .map((s) => (
                    <div key={s.id}>
                      <span className="font-bold">{s.category}:</span> {s.items}
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* EXPERIENCE (\entry{Role}{Company}{Date}) */}
          {resume.experiences.length > 0 && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                EXPERIENCE
              </h2>
              <div className="space-y-[6px]">
                {resume.experiences.map((ex) => (
                  <div key={ex.id}>
                    <div className="flex items-baseline justify-between gap-4 leading-[1.25]">
                      <span className="text-[13px] font-bold text-black">{ex.role}</span>
                      <span className="text-[13px] text-black tabular-nums shrink-0">{ex.dateRange}</span>
                    </div>
                    {ex.company.trim() && (
                      <div className="text-[13px] italic text-black leading-[1.25] mb-[2px]">{ex.company}</div>
                    )}
                    {ex.bullets.some((b) => b.trim()) && (
                      <ul className="list-disc pl-[18px] space-y-[1px] text-[13px] leading-[1.27] text-black">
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

          {/* PROJECTS (\entry{Project}{Tech Stack}{Date}) */}
          {resume.projects.length > 0 && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                PROJECTS
              </h2>
              <div className="space-y-[6px]">
                {resume.projects.map((pr) => (
                  <div key={pr.id}>
                    <div className="flex items-baseline justify-between gap-4 leading-[1.25]">
                      <span className="text-[13px] font-bold text-black">{pr.title}</span>
                      <span className="text-[13px] text-black tabular-nums shrink-0">{pr.date}</span>
                    </div>
                    {pr.techStack.trim() && (
                      <div className="text-[13px] italic text-black leading-[1.25] mb-[2px]">{pr.techStack}</div>
                    )}
                    {pr.bullets.some((b) => b.trim()) && (
                      <ul className="list-disc pl-[18px] space-y-[1px] text-[13px] leading-[1.27] text-black">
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

          {/* EDUCATION (\entry{Degree | Score}{College}{Years}) */}
          {resume.educations.length > 0 && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                EDUCATION
              </h2>
              <div className="space-y-[4px]">
                {resume.educations.map((ed) => (
                  <div key={ed.id}>
                    <div className="flex items-baseline justify-between gap-4 leading-[1.25]">
                      <span className="text-[13px] font-bold text-black">
                        {ed.degree}
                        {ed.score.trim() ? ` | ${ed.score}` : ''}
                      </span>
                      <span className="text-[13px] text-black tabular-nums shrink-0">{ed.years}</span>
                    </div>
                    <div className="text-[13px] italic text-black leading-[1.25]">{ed.institution}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CERTIFICATIONS */}
          {resume.certifications.some((c) => c.trim()) && (
            <section className="mt-[7px] mb-[6px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                CERTIFICATIONS
              </h2>
              <p className="text-[13px] leading-[1.27] text-black">
                {resume.certifications.filter((c) => c.trim()).join(' | ')}
              </p>
            </section>
          )}

          {/* LANGUAGES */}
          {resume.languages.trim() && (
            <section className="mt-[7px]">
              <h2 className="text-[13.5px] font-bold uppercase text-black border-b border-black pb-[1px] mb-[4px]">
                LANGUAGES
              </h2>
              <p className="text-[13px] leading-[1.27] text-black">{resume.languages}</p>
            </section>
          )}
        </div>
      );
    }

    // 2. MODERN TECH SANS (Clean Silicon Valley / Product Engineering Standard)
    if (templateId === 'tech-sans') {
      return (
        <div
          id="ats-resume-sheet"
          style={{ fontFamily: resolvedFontCss }}
          className="mx-auto w-full max-w-[794px] min-h-[1123px] bg-white text-[#111827] px-10 py-8 rounded-lg shadow-2xl border border-slate-200"
        >
          <div className="text-center mb-3">
            <h1 className="text-[21px] font-bold uppercase tracking-[0.04em] text-[#0f172a] leading-tight">
              {resume.fullName || 'YOUR NAME'}
            </h1>
            <p className="text-[11px] text-[#334155] mt-1">
              {contactRow1.join(' | ')}
              {contactRow1.length > 0 && resume.email.trim() ? ' | ' : ''}
              {resume.email.trim() && (
                <a href={`mailto:${resume.email.trim()}`} className="text-[#334155] no-underline hover:underline">
                  {resume.email.trim()}
                </a>
              )}
            </p>
            {contactRow2.length > 0 && (
              <p className="text-[11px] text-[#334155]">
                {contactRow2.map((link, i) => (
                  <React.Fragment key={link + i}>
                    {i > 0 && ' | '}
                    <a href={toHref(link)} target="_blank" rel="noreferrer" className="text-[#334155] no-underline hover:underline">
                      {cleanHandle(link)}
                    </a>
                  </React.Fragment>
                ))}
              </p>
            )}
          </div>

          {resume.summary.trim() && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                SUMMARY
              </h2>
              <p className="text-[11px] leading-[1.38] text-[#1f2937]">{resume.summary}</p>
            </section>
          )}

          {resume.skills.some((s) => s.category.trim() || s.items.trim()) && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                TECHNICAL SKILLS
              </h2>
              <ul className="list-disc pl-4 space-y-[2px] text-[11px] leading-[1.34] text-[#1f2937]">
                {resume.skills
                  .filter((s) => s.category.trim() || s.items.trim())
                  .map((s) => (
                    <li key={s.id}>
                      <span className="font-bold text-[#0f172a]">{s.category}:</span> {s.items}
                    </li>
                  ))}
              </ul>
            </section>
          )}

          {resume.experiences.length > 0 && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                EXPERIENCE
              </h2>
              <div className="space-y-2">
                {resume.experiences.map((ex) => (
                  <div key={ex.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[11.3px] font-bold text-[#0f172a]">{ex.company}</span>
                      <span className="text-[11px] text-[#334155] tabular-nums shrink-0">{ex.dateRange}</span>
                    </div>
                    {ex.role.trim() && <div className="text-[11px] italic text-[#334155] mb-0.5">{ex.role}</div>}
                    {ex.bullets.some((b) => b.trim()) && (
                      <ul className="list-disc pl-4 space-y-[1.5px] text-[11px] leading-[1.34] text-[#1f2937]">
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

          {resume.projects.length > 0 && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                PROJECTS
              </h2>
              <div className="space-y-2">
                {resume.projects.map((pr) => (
                  <div key={pr.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[11.3px] font-bold text-[#0f172a]">{pr.title}</span>
                      <span className="text-[11px] text-[#334155] tabular-nums shrink-0">{pr.date}</span>
                    </div>
                    {pr.techStack.trim() && <div className="text-[11px] italic text-[#334155] mb-0.5">{pr.techStack}</div>}
                    {pr.bullets.some((b) => b.trim()) && (
                      <ul className="list-disc pl-4 space-y-[1.5px] text-[11px] leading-[1.34] text-[#1f2937]">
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

          {resume.educations.length > 0 && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                EDUCATION
              </h2>
              <div className="space-y-1.5">
                {resume.educations.map((ed) => (
                  <div key={ed.id}>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[11.3px] font-bold text-[#0f172a]">{ed.degree}</span>
                      <span className="text-[11px] text-[#334155] tabular-nums shrink-0">{ed.years}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-[11px] text-[#334155]">{ed.institution}</span>
                      <span className="text-[11px] font-medium text-[#0f172a] tabular-nums shrink-0">{ed.score}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.certifications.some((c) => c.trim()) && (
            <section className="mb-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                CERTIFICATIONS
              </h2>
              <p className="text-[11px] leading-[1.36] text-[#1f2937]">
                {resume.certifications.filter((c) => c.trim()).join(' | ')}
              </p>
            </section>
          )}

          {resume.languages.trim() && (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#0f172a] border-b border-[#334155] pb-[2px] mb-1.5">
                LANGUAGES
              </h2>
              <p className="text-[11px] leading-[1.36] text-[#1f2937]">{resume.languages}</p>
            </section>
          )}
        </div>
      );
    }

    // 3. COMPACT ENGINEERING (High-Density Left-Aligned MNC Standard — 100% Single-Column ATS)
    return (
      <div
        id="ats-resume-sheet"
        style={{ fontFamily: resolvedFontCss }}
        className="mx-auto w-full max-w-[794px] min-h-[1123px] bg-white text-[#111111] px-9 py-7 rounded-lg shadow-2xl border border-slate-200"
      >
        <div className="border-b-2 border-[#111111] pb-2 mb-2.5">
          <h1 className="text-[20px] font-bold uppercase tracking-[0.02em] text-[#111111] leading-tight">
            {resume.fullName || 'YOUR NAME'}
          </h1>
          <div className="text-[10.5px] text-[#222222] mt-1 flex flex-wrap gap-x-2">
            <span>{contactRow1.join(' · ')}</span>
            {resume.email.trim() && (
              <>
                <span>·</span>
                <a href={`mailto:${resume.email.trim()}`} className="text-[#111111] no-underline hover:underline">
                  {resume.email.trim()}
                </a>
              </>
            )}
            {contactRow2.map((link, i) => (
              <React.Fragment key={link + i}>
                <span>·</span>
                <a href={toHref(link)} target="_blank" rel="noreferrer" className="text-[#111111] no-underline hover:underline">
                  {cleanHandle(link)}
                </a>
              </React.Fragment>
            ))}
          </div>
        </div>

        {resume.summary.trim() && (
          <section className="mb-2">
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              PROFESSIONAL SUMMARY
            </h2>
            <p className="text-[10.5px] leading-[1.34] text-[#1a1a1a]">{resume.summary}</p>
          </section>
        )}

        {resume.skills.some((s) => s.category.trim() || s.items.trim()) && (
          <section className="mb-2">
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              TECHNICAL SKILLS
            </h2>
            <div className="grid grid-cols-1 gap-[2px] text-[10.5px] leading-[1.32]">
              {resume.skills
                .filter((s) => s.category.trim() || s.items.trim())
                .map((s) => (
                  <div key={s.id}>
                    <span className="font-bold text-[#111111]">{s.category}:</span> {s.items}
                  </div>
                ))}
            </div>
          </section>
        )}

        {resume.experiences.length > 0 && (
          <section className="mb-2">
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              EXPERIENCE
            </h2>
            <div className="space-y-1.5">
              {resume.experiences.map((ex) => (
                <div key={ex.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[10.8px] font-bold text-[#111111]">
                      {ex.role} — <span className="font-semibold italic">{ex.company}</span>
                    </span>
                    <span className="text-[10.5px] text-[#222222] tabular-nums shrink-0">{ex.dateRange}</span>
                  </div>
                  {ex.bullets.some((b) => b.trim()) && (
                    <ul className="list-disc pl-4 space-y-[1px] text-[10.5px] leading-[1.32] text-[#1a1a1a] mt-0.5">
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

        {resume.projects.length > 0 && (
          <section className="mb-2">
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              PROJECTS
            </h2>
            <div className="space-y-1.5">
              {resume.projects.map((pr) => (
                <div key={pr.id}>
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[10.8px] font-bold text-[#111111]">
                      {pr.title}
                      {pr.techStack.trim() && (
                        <span className="font-normal italic text-[#333333]"> ({pr.techStack})</span>
                      )}
                    </span>
                    <span className="text-[10.5px] text-[#222222] tabular-nums shrink-0">{pr.date}</span>
                  </div>
                  {pr.bullets.some((b) => b.trim()) && (
                    <ul className="list-disc pl-4 space-y-[1px] text-[10.5px] leading-[1.32] text-[#1a1a1a] mt-0.5">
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

        {resume.educations.length > 0 && (
          <section className="mb-2">
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              EDUCATION
            </h2>
            <div className="space-y-1">
              {resume.educations.map((ed) => (
                <div key={ed.id} className="flex items-baseline justify-between gap-4 text-[10.5px]">
                  <div>
                    <span className="font-bold text-[#111111]">{ed.degree}</span>
                    {ed.score.trim() && <span className="font-semibold"> · {ed.score}</span>}
                    <span className="text-[#333333]"> — {ed.institution}</span>
                  </div>
                  <span className="text-[#222222] tabular-nums shrink-0">{ed.years}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {(resume.certifications.some((c) => c.trim()) || resume.languages.trim()) && (
          <section>
            <h2 className="text-[10.5px] font-bold uppercase tracking-[0.06em] bg-[#f3f4f6] text-[#111111] px-1.5 py-[2px] mb-1">
              CERTIFICATIONS &amp; LANGUAGES
            </h2>
            <div className="space-y-[2px] text-[10.5px] leading-[1.32] text-[#1a1a1a]">
              {resume.certifications.some((c) => c.trim()) && (
                <div>
                  <span className="font-bold">Certifications:</span>{' '}
                  {resume.certifications.filter((c) => c.trim()).join(' | ')}
                </div>
              )}
              {resume.languages.trim() && (
                <div>
                  <span className="font-bold">Languages:</span> {resume.languages}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5 max-w-[1520px] mx-auto pb-12 print-reset-layout">
      {/* Top Action Header (hidden when printing) */}
      <div className="no-print bg-[#111318] border border-[#1e222d] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ScrollText className="w-4 h-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
              ATS Resume Generator
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-medium">
              A4 · 3 Verified ATS Templates
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Generate a crisp single-column A4 resume auto-filled with your SkillX details, custom projects &amp; skills, and export as PDF, Word, or LaTeX (.tex).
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
            <span>LaTeX Sample</span>
          </button>
          <button
            type="button"
            onClick={handleLoadStarter}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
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
            onClick={handleDownloadLatex}
            className="px-3 py-2 rounded-lg bg-[#161922] hover:bg-[#1c202c] border border-[#232836] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>LaTeX (.tex)</span>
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
            <span>Download A4 PDF</span>
          </button>
        </div>
      </div>

      {/* 3-Template Selector Bar */}
      <div className="no-print grid grid-cols-1 md:grid-cols-3 gap-3">
        {TEMPLATE_OPTIONS.map((tpl) => {
          const active = templateId === tpl.id;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplateId(tpl.id)}
              className={`text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                active
                  ? 'bg-[#151c2e] border-blue-500/70 text-white'
                  : 'bg-[#111318] border-[#1e222d] hover:border-[#2c3347] text-slate-300'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    active ? 'bg-blue-600 text-white' : 'bg-[#161922] text-slate-400 border border-[#232836]'
                  }`}
                >
                  <LayoutTemplate className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold truncate">{tpl.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{tpl.subtitle}</div>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0 ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-[#161922] text-slate-400 border border-[#232836]'
                }`}
              >
                {tpl.badge}
              </span>
            </button>
          );
        })}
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
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">Location (City, State, Country)</label>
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

              {activeTab === 'skills' && (
                <div className="space-y-3">
                  {resume.skills.map((skill, idx) => (
                    <div key={skill.id} className="p-3 rounded-xl bg-[#161922] border border-[#232836] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          placeholder="Category (e.g. Programming Languages)"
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
                          placeholder="Role Title (e.g. Full Stack Intern)"
                          value={ex.role}
                          onChange={(e) => {
                            const next = [...resume.experiences];
                            next[idx] = { ...ex, role: e.target.value };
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
                        placeholder="Company / Organization Name"
                        value={ex.company}
                        onChange={(e) => {
                          const next = [...resume.experiences];
                          next[idx] = { ...ex, company: e.target.value };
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
                        placeholder="Tech Stack (e.g. Java, JDBC, MySQL, HTML, CSS, JavaScript)"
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
                          { id: uid(), title: 'New Engineering Project', date: '2026', techStack: 'Java, JDBC, MySQL', bullets: [''] },
                        ],
                      })
                    }
                    className="w-full py-2 rounded-lg border border-dashed border-[#2b3245] hover:border-blue-500/60 text-xs font-medium text-blue-400 flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Project
                  </button>
                </div>
              )}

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
                          placeholder="Degree (e.g. B.E., Information Science)"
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
                          placeholder="CGPA: 8.1/10"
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

        {/* RIGHT COLUMN: LIVE A4 ATS PREVIEW */}
        <div className="xl:col-span-7 print-reset-layout">
          <div className="no-print flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
            <span className="text-xs font-medium text-slate-400">
              Live A4 Print Preview · {TEMPLATE_OPTIONS.find((t) => t.id === templateId)?.name}
            </span>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-400">ATS Font:</label>
              <select
                value={fontChoice}
                onChange={(e) => setFontChoice(e.target.value as AtsFontId)}
                className="px-2.5 py-1 rounded-lg bg-[#111318] border border-[#232836] text-[11px] font-medium text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="auto">Auto (Template Standard)</option>
                <option value="liberation-serif">Liberation Serif / Tinos (Exact PDF)</option>
                <option value="times">Times New Roman</option>
                <option value="calibri">Calibri / Carlito</option>
                <option value="arial">Arial / Arimo</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto pb-4 print-reset-layout">
            {renderAtsSheet()}
          </div>
        </div>
      </div>
    </div>
  );
};
