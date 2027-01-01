import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Send,
  X,
  Key,
  Sparkles,
  ArrowRight,
  Compass,
  Check,
  Trash2,
  Loader2,
  Volume2,
  VolumeX,
  Square,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface QuickRouteAction {
  label: string;
  path: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: QuickRouteAction[];
  modelUsed?: string;
}

const CANDIDATE_MODELS = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-1.5-flash-latest',
  'gemini-2.0-flash-exp',
  'gemini-1.5-pro-latest',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-1.5-flash',
];

const PORTAL_ROUTES: Array<{ path: string; title: string; keywords: string[]; summary: string }> = [
  { path: '/', title: 'Dashboard', keywords: ['dashboard', 'home', 'leaderboard', 'streak', 'rank', 'points'], summary: 'Track daily coding streak, placement drives, attendance matrix, and live cohort leaderboard.' },
  { path: '/courses', title: 'Courses', keywords: ['course', 'video', 'lesson', 'playlist', 'java', 'mysql', 'react', 'dsa', 'watch'], summary: 'Watch structured video modules and mark lessons watched to earn certificates.' },
  { path: '/assignments', title: 'Assignments', keywords: ['assignment', 'practice', 'topic', 'array', 'string', 'sql', 'html', 'css', 'mcq'], summary: 'Solve topic-wise programming problems, SQL drills, MCQs, and HTML/CSS labs.' },
  { path: '/coding', title: 'Coding IDE & AI Mentor', keywords: ['ide', 'compiler', 'code', 'run', 'java', 'python', 'mentor', 'coding'], summary: 'Write and execute Java/Python code or HTML/CSS live labs with AI Code Mentor.' },
  { path: '/tests', title: 'Timed Tests', keywords: ['test', 'exam', 'quiz', 'assessment', 'mock'], summary: 'Take timed assessments and review performance reports.' },
  { path: '/jobs', title: 'Jobs & Placement Drives', keywords: ['job', 'drive', 'apply', 'placement', 'career', 'hiring', '2026', 'fresher'], summary: 'Browse verified 2026 fresher openings, check job fit scores, and apply.' },
  { path: '/mock-interview', title: 'AI Mock Interview', keywords: ['mock', 'interview', 'call', 'camera', 'hr', 'hiring manager'], summary: 'Practice live eye-to-eye video & voice mock interviews tailored to your resume.' },
  { path: '/resume', title: 'ATS Resume Builder', keywords: ['resume', 'cv', 'ats', 'latex', 'pdf', 'template'], summary: 'Build a 1-page A4 ATS-friendly resume with 3 templates and PDF/LaTeX export.' },
  { path: '/company-questions', title: 'Company Questions', keywords: ['company', 'interview', 'virtusa', 'ibm', 'zeta'], summary: 'Practice company-specific technical interview problem sets.' },
  { path: '/attendance', title: 'Attendance & QR', keywords: ['attendance', 'qr', 'present', 'absent', 'class'], summary: 'View subject-wise attendance logs and open your student QR code.' },
  { path: '/materials', title: 'Study Materials', keywords: ['material', 'notes', 'pdf', 'slide', 'download'], summary: 'Download official notes, architecture diagrams, and lecture slides.' },
  { path: '/bookmarks', title: 'Bookmarks', keywords: ['bookmark', 'saved', 'revision'], summary: 'Revisit saved questions and topic lessons.' },
  { path: '/profile', title: 'Profile', keywords: ['profile', 'photo', 'avatar', 'portrait', 'skill', 'password'], summary: 'Update profile details, portrait photo, and technical skills.' },
];

function detectRouteActions(text: string): QuickRouteAction[] {
  const lower = text.toLowerCase();
  const matched: QuickRouteAction[] = [];
  for (const r of PORTAL_ROUTES) {
    if (r.keywords.some((kw) => lower.includes(kw)) && matched.length < 3) {
      matched.push({ label: `Open ${r.title}`, path: r.path });
    }
  }
  return matched;
}

/** Custom SVG mascot matching the Skillex floating hover robot */
export const SkillexRobotMascot: React.FC<{
  waving?: boolean;
  speaking?: boolean;
  size?: 'sm' | 'lg';
}> = ({
  waving = false,
  speaking = false,
  size = 'lg',
}) => {
  const dim = size === 'sm' ? 'w-9 h-9' : 'w-[82px] h-[88px]';
  return (
    <svg
      viewBox="0 0 88 94"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dim} select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]`}
      aria-hidden="true"
    >
      {/* Top carry handle */}
      <path
        d="M32 13V9.5C32 6.46243 34.4624 4 37.5 4H50.5C53.5376 4 56 6.46243 56 9.5V13"
        stroke="#27272a"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Side ear / speaker pods */}
      <rect x="13" y="27" width="6" height="15" rx="3" fill="#27272a" />
      <rect x="69" y="27" width="6" height="15" rx="3" fill="#27272a" />
      <rect x="70.5" y="30.5" width="2.5" height="8" rx="1.25" fill="#71717a" />

      {/* Outer white rounded visor frame */}
      <rect
        x="17"
        y="12"
        width="54"
        height="45"
        rx="14"
        fill="#f8fafc"
        stroke="#d4d4d8"
        strokeWidth="1.5"
      />

      {/* Inner glossy matte-black face screen */}
      <rect x="22" y="17" width="44" height="35" rx="10" fill="#09090b" />

      {/* Left eye */}
      <g className="animate-robo-blink">
        <ellipse cx="35.5" cy="32.5" rx="4.6" ry="5" fill="#7dd3fc" />
        <circle cx="34.2" cy="31" r="1.5" fill="#e0f2fe" />
      </g>

      {/* Right eye */}
      <g className="animate-robo-blink">
        <ellipse cx="52.5" cy="32.5" rx="4.6" ry="5" fill="#7dd3fc" />
        <circle cx="51.2" cy="31" r="1.5" fill="#e0f2fe" />
      </g>

      {/* Mouth / status bar (animates when speaking) */}
      <rect
        x="38"
        y={speaking ? '40.5' : '42'}
        width="12"
        height={speaking ? '5' : '2.4'}
        rx={speaking ? '2.5' : '1.2'}
        fill="#38bdf8"
        className={speaking ? 'animate-pulse' : ''}
      />

      {/* Left waving arm */}
      <g
        style={{
          transformOrigin: '24px 61px',
          transform: waving ? 'rotate(-24deg)' : 'rotate(0deg)',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path d="M25 60L12 52" stroke="#e4e4e7" strokeWidth="5.2" strokeLinecap="round" />
        <circle cx="11" cy="51.5" r="4" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
      </g>

      {/* Right arm */}
      <g
        style={{
          transformOrigin: '64px 61px',
          transform: waving ? 'rotate(14deg)' : 'rotate(0deg)',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <path d="M63 60L75 67" stroke="#e4e4e7" strokeWidth="5.2" strokeLinecap="round" />
        <circle cx="76" cy="68" r="4" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
      </g>

      {/* Dark chassis body */}
      <rect x="25" y="56" width="38" height="14" rx="4.5" fill="#18181b" stroke="#3f3f46" strokeWidth="1.2" />
      <rect x="33" y="60.5" width="22" height="5" rx="2" fill="#0f172a" />
      <text
        x="44"
        y="64.3"
        textAnchor="middle"
        fill="#7dd3fc"
        fontSize="4.2"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        Skillex
      </text>

      {/* Twin thruster nozzles */}
      <path d="M31 70H41L39.5 76H32.5L31 70Z" fill="#27272a" />
      <path d="M47 70H57L55.5 76H48.5L47 70Z" fill="#27272a" />

      {/* Animated thruster flames */}
      <g className="animate-flame">
        <path d="M33 76H39L36 91L33 76Z" fill="url(#thruster-grad)" />
        <path d="M49 76H55L52 91L49 76Z" fill="url(#thruster-grad)" />
      </g>

      <defs>
        <linearGradient id="thruster-grad" x1="0" y1="76" x2="0" y2="91" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const SkillexAssistant: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [chatOpen, setChatOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [roboOffset, setRoboOffset] = useState<{ x: number; y: number }>(() => {
    try {
      const raw = localStorage.getItem('skillex_robo_pos');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          return { x: parsed.x, y: parsed.y };
        }
      }
    } catch {}
    return { x: 0, y: 0 };
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragTilt, setDragTilt] = useState(0);
  const dragStateRef = useRef<{
    active: boolean;
    didDrag: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    lastX: number;
  }>({ active: false, didDrag: false, startX: 0, startY: 0, origX: 0, origY: 0, lastX: 0 });
  const roboOffsetRef = useRef(roboOffset);
  useEffect(() => {
    roboOffsetRef.current = roboOffset;
  }, [roboOffset]);

  const clampOffset = (x: number, y: number) => {
    if (typeof window === 'undefined') return { x, y };
    const maxLeft = Math.max(0, window.innerWidth - 116);
    const maxUp = Math.max(0, window.innerHeight - 124);
    return {
      x: Math.min(8, Math.max(-maxLeft, x)),
      y: Math.min(8, Math.max(-maxUp, y)),
    };
  };

  useEffect(() => {
    const onResize = () => {
      setRoboOffset((prev) => clampOffset(prev.x, prev.y));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleRoboPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const cur = roboOffsetRef.current;
    dragStateRef.current = {
      active: true,
      didDrag: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      lastX: e.clientX,
    };

    const onMove = (ev: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      const dx = ev.clientX - ds.startX;
      const dy = ev.clientY - ds.startY;
      if (!ds.didDrag && Math.hypot(dx, dy) > 6) {
        ds.didDrag = true;
        setIsDragging(true);
        setHovered(false);
      }
      if (ds.didDrag) {
        const vx = ev.clientX - ds.lastX;
        ds.lastX = ev.clientX;
        setDragTilt(Math.max(-18, Math.min(18, vx * 1.35)));
        setRoboOffset(clampOffset(ds.origX + dx, ds.origY + dy));
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const ds = dragStateRef.current;
      ds.active = false;
      setIsDragging(false);
      setDragTilt(0);
      if (ds.didDrag) {
        try {
          localStorage.setItem('skillex_robo_pos', JSON.stringify(roboOffsetRef.current));
        } catch {}
        window.setTimeout(() => {
          dragStateRef.current.didDrag = false;
        }, 60);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('skillex_voice_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const lastHoverSpokeRef = useRef<number>(0);
  const hasIntroducedRef = useRef<boolean>(false);

  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('skillportal_gemini_api_key');
      if (stored) return stored;
    } catch {}
    return (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
  });

  const [activeModel, setActiveModel] = useState<string>(() => {
    try {
      return localStorage.getItem('skillportal_working_gemini_model') || 'gemini-2.0-flash';
    } catch {
      return 'gemini-2.0-flash';
    }
  });

  const [keyInput, setKeyInput] = useState('');
  const [keySavedMsg, setKeySavedMsg] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi${user?.fullName ? ` ${user.fullName.split(' ')[0]}` : ''}! I am Skillex. I can help you explore courses, practice coding, build your ATS resume, and guide you anywhere on the portal!`,
      actions: [
        { label: 'Courses', path: '/courses' },
        { label: 'Assignments', path: '/assignments' },
        { label: 'ATS Resume', path: '/resume' },
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const stopSpeaking = () => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    setIsSpeaking(false);
    setSpeakingMsgId(null);
  };

  const speakText = (rawText: string, msgId?: string) => {
    try {
      if (!('speechSynthesis' in window)) return;
      const clean = rawText
        .replace(/```[\s\S]*?```/g, ' code snippet ')
        .replace(/[*_`#>-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!clean) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && /natural|google|aria|jenny|zira/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utterance.voice = preferred;
      utterance.rate = 1.03;
      utterance.pitch = 1.08;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSpeakingMsgId(msgId || null);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setSpeakingMsgId(null);
    }
  };

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const toggleVoiceEnabled = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    try {
      localStorage.setItem('skillex_voice_enabled', String(next));
    } catch {}
    if (!next) {
      stopSpeaking();
    } else {
      speakText('Hi! I am Skillex. I can help you!');
    }
  };

  const handleRoboHover = () => {
    setHovered(true);
    if (!voiceEnabled || chatOpen) return;
    const now = Date.now();
    if (now - lastHoverSpokeRef.current > 10000) {
      lastHoverSpokeRef.current = now;
      speakText('Hi! I am Skillex. I can help you!', 'hover');
    }
  };

  const handleOpenChat = () => {
    setChatOpen(true);
    if (voiceEnabled && !hasIntroducedRef.current) {
      hasIntroducedRef.current = true;
      const firstName = user?.fullName ? ` ${user.fullName.split(' ')[0]}` : '';
      speakText(
        `Hi${firstName}! I am Skillex. I can help you explore courses, practice coding, build your resume, and guide you through the portal.`,
        'welcome'
      );
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatOpen]);

  // Keep Gemini API key synced if updated in AI Code Mentor & listen for Sidebar trigger
  useEffect(() => {
    const syncKey = () => {
      try {
        const stored = localStorage.getItem('skillportal_gemini_api_key') || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
        setApiKey(stored);
        const mod = localStorage.getItem('skillportal_working_gemini_model');
        if (mod) setActiveModel(mod);
      } catch {}
    };
    const onOpenTrigger = () => handleOpenChat();
    window.addEventListener('storage', syncKey);
    window.addEventListener('skillex-gemini-key-updated', syncKey);
    window.addEventListener('open-skillex-assistant', onOpenTrigger);
    return () => {
      window.removeEventListener('storage', syncKey);
      window.removeEventListener('skillex-gemini-key-updated', syncKey);
      window.removeEventListener('open-skillex-assistant', onOpenTrigger);
    };
  }, []);

  const callGemini = async (key: string, query: string): Promise<{ text: string; model: string }> => {
    const cleanKey = key.trim();
    const currentRouteInfo =
      PORTAL_ROUTES.find((r) => r.path === location.pathname)?.title || location.pathname;

    const systemPrompt = `You are Skillex, the friendly AI mascot and portal guide for Skillex Learning.
Student: ${user?.fullName || 'Student'} (${user?.role === 'ROLE_ADMIN' ? 'Admin' : 'Student'})
Current Page: ${currentRouteInfo} (${location.pathname})

Portal Map:
${PORTAL_ROUTES.map((r) => `- ${r.path} (${r.title}): ${r.summary}`).join('\n')}

Instructions:
- Answer clearly, accurately, and concisely (3-6 lines unless the student asks for detailed code).
- If they ask where to find something on the website, tell them the exact section name and what they can do there.
- If they ask technical questions (Java, Python, SQL, HTML/CSS, DSA, interviews, resumes), help directly with clear examples.`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nUser Question: ${query}` }],
        },
      ],
    };

    const modelsToTry = Array.from(new Set([activeModel, ...CANDIDATE_MODELS]));
    let lastError = '';

    for (const model of modelsToTry) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cleanKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        );
        const data = await res.json();
        if (res.ok && data?.candidates?.[0]?.content?.parts?.[0]?.text) {
          setActiveModel(model);
          try {
            localStorage.setItem('skillportal_working_gemini_model', model);
          } catch {}
          return { text: data.candidates[0].content.parts[0].text, model };
        }
        if (data?.error?.message) {
          lastError = data.error.message;
          if (
            data.error.message.includes('not found') ||
            data.error.message.includes('not supported') ||
            res.status === 404
          ) {
            continue;
          }
          throw new Error(data.error.message);
        }
      } catch (err: any) {
        if (err?.message && !err.message.includes('not found') && !err.message.includes('not supported')) {
          throw err;
        }
        lastError = err?.message || 'Model error';
      }
    }
    throw new Error(lastError || 'Could not reach Gemini models.');
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    setApiKey(trimmed);
    try {
      localStorage.setItem('skillportal_gemini_api_key', trimmed);
      window.dispatchEvent(new Event('skillex-gemini-key-updated'));
    } catch {}
    setKeySavedMsg('Gemini API key saved & synced with AI Mentor!');
    setTimeout(() => {
      setKeySavedMsg('');
      setShowKeyConfig(false);
    }, 1100);
  };

  const handleSendMessage = async (promptOverride?: string) => {
    const q = (promptOverride ?? chatInput).trim();
    if (!q || sending) return;

    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      role: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptOverride) setChatInput('');

    const actions = detectRouteActions(q);

    // Read latest key in case user set it in AI Code Mentor tab
    let effectiveKey = apiKey;
    try {
      effectiveKey = localStorage.getItem('skillportal_gemini_api_key') || apiKey;
    } catch {}

    if (!effectiveKey.trim()) {
      const matchedRoute = PORTAL_ROUTES.find((r) => r.keywords.some((kw) => q.toLowerCase().includes(kw)));
      const fallbackText = matchedRoute
        ? `You can find that under ${matchedRoute.title}: ${matchedRoute.summary} Add your Gemini API key via the key icon above so I can also give full AI answers!`
        : `Hi! I am Skillex, I can help you! Click the Key icon above to link your Gemini API key from AI Mentor, or use the quick links below to navigate.`;
      const replyId = `${Date.now()}-a`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          text: fallbackText,
          actions: actions.length > 0 ? actions : [{ label: 'Open Coding Lab', path: '/coding' }],
        },
      ]);
      if (voiceEnabled) speakText(fallbackText, replyId);
      return;
    }

    setSending(true);
    try {
      const reply = await callGemini(effectiveKey, q);
      const replyActions = actions.length > 0 ? actions : detectRouteActions(reply.text);
      const replyId = `${Date.now()}-a`;
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          role: 'assistant',
          text: reply.text,
          actions: replyActions,
          modelUsed: reply.model,
        },
      ]);
      if (voiceEnabled) speakText(reply.text, replyId);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: 'assistant',
          text: `Gemini connection note: ${err?.message || 'Unable to reach Gemini right now.'} Check your API key via the Key button above.`,
          actions,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const isCodingRoute = location.pathname.startsWith('/coding');

  return (
    <div
      className={`no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 ${
        isCodingRoute && !chatOpen ? 'hidden lg:block' : ''
      }`}
    >
      {!chatOpen ? (
        <div
          onPointerDown={handleRoboPointerDown}
          onDoubleClick={() => {
            setRoboOffset({ x: 0, y: 0 });
            try {
              localStorage.removeItem('skillex_robo_pos');
            } catch {}
          }}
          style={{
            transform: `translate3d(${roboOffset.x}px, ${roboOffset.y}px, 0) rotate(${dragTilt}deg) scale(${isDragging ? 1.1 : 1})`,
            transition: isDragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
            touchAction: 'none',
          }}
          className={`relative flex items-end justify-end select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          onMouseEnter={handleRoboHover}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Hover Speech Bubble ("Hi! I am Skillex, I can help you!") */}
          <div
            className={`absolute bottom-[94px] right-0 whitespace-nowrap pointer-events-none transition-all duration-200 origin-bottom-right ${
              (hovered || isSpeaking) && !isDragging
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-2 scale-95'
            }`}
          >
            <div className="px-3.5 py-2 rounded-2xl bg-white dark:bg-[#18181c] border border-zinc-200 dark:border-[#2e2e34] shadow-xl text-left">
              <div className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <span>Hi! I am Skillex</span>
                {isSpeaking ? (
                  <Volume2 className="w-3.5 h-3.5 text-sky-500 animate-pulse" />
                ) : (
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
              </div>
              <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                Click to talk · Drag me anywhere!
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (dragStateRef.current.didDrag) return;
              handleOpenChat();
            }}
            className={`focus:outline-none transition-transform active:scale-95 ${
              isDragging ? '' : 'animate-robo-hover hover:scale-105'
            } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            title="Hi! I am Skillex — Click to talk or drag me anywhere (double-click to reset)"
            aria-label="Open Skillex AI Assistant"
          >
            <SkillexRobotMascot waving={hovered || isDragging} speaking={isSpeaking || isDragging} />
          </button>
        </div>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-[400px] rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] shadow-2xl flex flex-col overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="px-4 py-3 bg-zinc-100 dark:bg-[#1b1b1e] border-b border-zinc-200 dark:border-[#26262a] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <SkillexRobotMascot size="sm" waving speaking={isSpeaking} />
              <div className="min-w-0">
                <h4 className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <span>Skillex AI Guide</span>
                  <Sparkles className="w-3 h-3 text-sky-500 shrink-0" />
                </h4>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium block truncate">
                  {isSpeaking
                    ? 'Speaking...'
                    : apiKey
                    ? `Gemini Connected (${activeModel})`
                    : 'Portal Guide · Add Gemini Key'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleVoiceEnabled}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  voiceEnabled
                    ? 'text-sky-600 dark:text-sky-400 hover:bg-zinc-200/70 dark:hover:bg-[#26262a]'
                    : 'text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-[#26262a]'
                }`}
                title={voiceEnabled ? 'Mute Skillex voice' : 'Enable Skillex voice'}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setKeyInput(apiKey);
                  setShowKeyConfig((v) => !v);
                }}
                className={`p-1.5 rounded-lg text-xs transition-colors ${
                  apiKey
                    ? 'text-emerald-600 dark:text-emerald-400 hover:bg-zinc-200/70 dark:hover:bg-[#26262a]'
                    : 'text-amber-600 dark:text-amber-400 hover:bg-zinc-200/70 dark:hover:bg-[#26262a]'
                }`}
                title="Configure Gemini API Key (shared with AI Mentor)"
              >
                <Key className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setChatOpen(false);
                }}
                className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-200/70 dark:hover:bg-[#26262a]"
                aria-label="Close Skillex"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Inline Gemini Key Setup Drawer */}
          {showKeyConfig && (
            <form
              onSubmit={handleSaveKey}
              className="p-3 bg-zinc-50 dark:bg-[#18181b] border-b border-zinc-200 dark:border-[#26262a] space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  Gemini API Key (shared with AI Mentor)
                </span>
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey('');
                      setKeyInput('');
                      try {
                        localStorage.removeItem('skillportal_gemini_api_key');
                      } catch {}
                    }}
                    className="text-[10px] text-rose-500 hover:underline flex items-center gap-0.5"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="AIza..."
                  className="flex-1 bg-white dark:bg-[#111113] border border-zinc-300 dark:border-[#2a2a30] rounded-lg px-2.5 py-1.5 text-xs text-zinc-900 dark:text-white outline-none focus:border-zinc-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-medium text-xs"
                >
                  Save
                </button>
              </div>
              {keySavedMsg && (
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> {keySavedMsg}
                </p>
              )}
            </form>
          )}

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 border-b border-zinc-200 dark:border-[#242428] flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-zinc-50/70 dark:bg-[#111113]">
            {[
              'Guide me on this page',
              'Where is ATS Resume?',
              'Java DSA study plan',
              'Check Jobs & Drives',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSendMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] hover:border-zinc-400 dark:hover:border-zinc-500 text-[10px] font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="p-3.5 h-80 overflow-y-auto space-y-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} gap-1.5`}>
                <div
                  className={`max-w-[86%] px-3.5 py-2.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-medium'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-[#28282d]'
                  }`}
                >
                  {m.text}
                  {m.role === 'assistant' && (
                    <div className="mt-1.5 pt-1 border-t border-zinc-200/70 dark:border-[#2a2a30] flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          speakingMsgId === m.id ? stopSpeaking() : speakText(m.text, m.id)
                        }
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                        title={speakingMsgId === m.id ? 'Stop speaking' : 'Listen'}
                      >
                        {speakingMsgId === m.id ? (
                          <>
                            <Square className="w-2.5 h-2.5 fill-current text-rose-500" />
                            <span className="text-rose-500">Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3" />
                            <span>Speak</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {m.actions && m.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 max-w-[90%]">
                    {m.actions.map((act) => (
                      <button
                        key={act.path}
                        type="button"
                        onClick={() => {
                          navigate(act.path);
                          setChatOpen(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-[#1c1c20] hover:bg-zinc-900 dark:hover:bg-white text-zinc-800 dark:text-zinc-200 hover:text-white dark:hover:text-zinc-950 border border-zinc-200 dark:border-[#2c2c32] text-[10px] font-medium transition-colors cursor-pointer"
                      >
                        <Compass className="w-3 h-3" />
                        <span>{act.label}</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 px-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Skillex is thinking...</span>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 border-t border-zinc-200 dark:border-[#26262a] flex gap-2 bg-zinc-50 dark:bg-[#141416]"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask Skillex anything..."
              className="flex-1 bg-white dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#28282d] focus:border-zinc-400 dark:focus:border-zinc-500 text-zinc-900 dark:text-zinc-100 text-xs px-3 py-2 rounded-xl outline-none"
            />
            <button
              type="submit"
              disabled={sending || !chatInput.trim()}
              className="px-3.5 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-40 rounded-xl font-medium transition-opacity cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
