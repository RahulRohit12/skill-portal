import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  FileText,
  Sparkles,
  Plus,
  X,
  ArrowLeft,
  ArrowRight,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  PhoneOff,
  RotateCcw,
  Captions,
  CheckCircle2,
  AlertCircle,
  Send,
  Key,
  Clock,
  Award,
  MessageSquare,
  UserCheck,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { extractTextFromFile } from '../services/pdfParserService';
import { SkillXCapLoader } from '../components/common/LoadingSpinner';
import { LiveInterviewerViewport } from '../components/interview/LiveInterviewerViewport';

type Stage = 'upload' | 'confirm' | 'lobby' | 'call' | 'report';
type ExperienceLevel = 'New to the field' | 'Experienced' | 'Senior' | 'Lead';
type FocusType = 'Resume & Projects' | 'Technical (Java / Full Stack)' | 'Behavioral & HR';

interface InterviewerPersona {
  id: 'maya' | 'aarav';
  name: string;
  role: string;
  imageUrl: string;
  voiceHint: RegExp;
  pitch: number;
}

interface QaTurn {
  question: string;
  answer: string;
  reaction: string;
  score: number;
  strength: string;
  fix: string;
}

const INTERVIEWERS: InterviewerPersona[] = [
  {
    id: 'maya',
    name: 'Maya Sharma',
    role: 'Engineering Hiring Manager',
    imageUrl: '/images/interviewers/maya-interviewer.jpg',
    voiceHint: /female|aria|jenny|zira|samantha|victoria|google uk english female/i,
    pitch: 1.08,
  },
  {
    id: 'aarav',
    name: 'Aarav Mehta',
    role: 'Senior Tech Lead',
    imageUrl: '/images/interviewers/aarav-interviewer.jpg',
    voiceHint: /male|guy|david|daniel|alex|google uk english male/i,
    pitch: 0.96,
  },
];

const KNOWN_SKILLS = [
  'Java',
  'Spring Boot',
  'SQL',
  'MySQL',
  'Hibernate',
  'JDBC',
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'HTML5',
  'CSS3',
  'Tailwind CSS',
  'Node.js',
  'DSA',
  'Git',
  'Docker',
  'REST API',
  'Microservices',
  'MongoDB',
];

const CANDIDATE_MODELS = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-1.5-flash-latest',
  'gemini-1.5-flash',
];

function parseResumeLocally(rawText: string, fallbackName: string) {
  const lower = rawText.toLowerCase();
  const detectedSkills = KNOWN_SKILLS.filter((s) => {
    const escaped = s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lower);
  });

  const skills = detectedSkills.length > 0 ? detectedSkills.slice(0, 8) : ['Java', 'SQL', 'HTML5', 'CSS3'];

  const roles: string[] = [];
  if (lower.includes('full stack') || (skills.includes('Java') && (skills.includes('React') || skills.includes('HTML5')))) {
    roles.push('Java Full Stack Trainee');
  }
  if (lower.includes('ai') || lower.includes('machine learning') || skills.includes('Python')) {
    roles.push('AI & Software Intern');
  }
  if (lower.includes('backend') || skills.includes('Spring Boot') || skills.includes('JDBC')) {
    roles.push('Backend Developer (Fresher)');
  }
  if (roles.length === 0) {
    roles.push('Software Development Trainee');
  }

  let level: ExperienceLevel = 'New to the field';
  if (/\b([3-5])\s*\+?\s*years?\b/i.test(rawText)) level = 'Experienced';
  if (/\b([6-9]|1[0-9])\s*\+?\s*years?\b/i.test(rawText)) level = 'Senior';

  // Extract up to 2 concise project/experience highlights
  const lines = rawText
    .split(/[\r\n]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 18 && l.length < 180);
  const projectSnippets = lines
    .filter((l) => /built|developed|implemented|designed|project|intern|application|system|portal|api/i.test(l))
    .slice(0, 3);

  return {
    candidateName: fallbackName,
    roles: roles.slice(0, 3),
    level,
    skills,
    projectHighlights:
      projectSnippets.length > 0
        ? projectSnippets
        : [`Hands-on projects using ${skills.slice(0, 3).join(', ')}`],
  };
}

export const MockInterviewPage: React.FC = () => {
  const { user } = useAuth();
  const candidateFirst = user?.fullName?.split(' ')[0] || 'Candidate';

  // Wizard stage
  const [stage, setStage] = useState<Stage>('upload');
  const [readingResume, setReadingResume] = useState(false);
  const [resumeFileName, setResumeFileName] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Extracted Profile
  const [roles, setRoles] = useState<string[]>(['Full Stack Development Trainee']);
  const [newRole, setNewRole] = useState('');
  const [addingRole, setAddingRole] = useState(false);
  const [level, setLevel] = useState<ExperienceLevel>('New to the field');
  const [skills, setSkills] = useState<string[]>(['Java', 'SQL', 'HTML5', 'JavaScript']);
  const [newSkill, setNewSkill] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);
  const [projectHighlights, setProjectHighlights] = useState<string[]>([]);

  // Lobby Setup
  const [durationMins, setDurationMins] = useState<number>(5);
  const [selectedPersonaId, setSelectedPersonaId] = useState<'maya' | 'aarav'>('maya');
  const [focusType, setFocusType] = useState<FocusType>('Resume & Projects');
  const [mediaEnabled, setMediaEnabled] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [camMuted, setCamMuted] = useState(false);
  const [micMuted, setMicMuted] = useState(false);

  // Gemini key (shared with AI Mentor & Skillex, plus optional server key)
  const [apiKey, setApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('skillportal_gemini_api_key') || (import.meta as any).env?.VITE_GEMINI_API_KEY || '';
    } catch {
      return '';
    }
  });
  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');

  // Live Call State
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [autoSendVoice, setAutoSendVoice] = useState(true);
  const [autoSendCountdown, setAutoSendCountdown] = useState<number | null>(null);
  const [interviewerSpeaking, setInterviewerSpeaking] = useState(false);
  const [wordPulseCount, setWordPulseCount] = useState(0);
  const [nodTrigger, setNodTrigger] = useState(0);
  const [interviewerReaction, setInterviewerReaction] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [questionIndex, setQuestionIndex] = useState(1);
  const [isListening, setIsListening] = useState(false);
  const [answerDraft, setAnswerDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [turns, setTurns] = useState<QaTurn[]>([]);

  const totalQuestions = durationMins <= 5 ? 3 : durationMins <= 10 ? 5 : 7;
  const persona = useMemo(
    () => INTERVIEWERS.find((p) => p.id === selectedPersonaId) || INTERVIEWERS[0],
    [selectedPersonaId]
  );

  // Media & turn-taking refs
  const streamRef = useRef<MediaStream | null>(null);
  const lobbyVideoRef = useRef<HTMLVideoElement>(null);
  const callVideoRef = useRef<HTMLVideoElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const autoSendIntervalRef = useRef<number | null>(null);
  const draftRef = useRef<string>('');
  const submitLatestRef = useRef<() => void>(() => {});

  useEffect(() => {
    draftRef.current = answerDraft;
  }, [answerDraft]);

  // Check if backend Render server has GEMINI_API_KEY configured
  useEffect(() => {
    api.get('/ai/status')
      .then((res) => {
        if (res.data?.data?.serverKeyConfigured) {
          setServerKeyConfigured(true);
        }
      })
      .catch(() => {});
  }, []);

  // Sync Gemini key across tabs/components
  useEffect(() => {
    const sync = () => {
      try {
        setApiKey(localStorage.getItem('skillportal_gemini_api_key') || (import.meta as any).env?.VITE_GEMINI_API_KEY || '');
      } catch {}
    };
    window.addEventListener('skillex-gemini-key-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillex-gemini-key-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Cleanup camera/mic/speech on unmount
  useEffect(() => {
    return () => {
      stopAllMedia();
      stopSpeaking();
      stopRecognition();
    };
  }, []);

  // Bind active MediaStream whenever video element mounts across lobby/call
  useEffect(() => {
    const targetVideo = stage === 'call' ? callVideoRef.current : lobbyVideoRef.current;
    if (targetVideo && streamRef.current) {
      targetVideo.srcObject = streamRef.current;
      targetVideo.play().catch(() => {});
    }
  }, [stage, mediaEnabled, camMuted]);

  // Countdown & elapsed timer during active call
  useEffect(() => {
    if (stage !== 'call') return;
    const t = setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          finishInterview();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [stage]);

  const stopAllMedia = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setMediaEnabled(false);
    setMicLevel(0);
  };

  const stopSpeaking = () => {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {}
    setInterviewerSpeaking(false);
  };

  const speakInterviewer = (text: string, onEndCallback?: () => void) => {
    try {
      if (!('speechSynthesis' in window)) {
        onEndCallback?.();
        return;
      }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const picked =
        voices.find((v) => v.lang.startsWith('en') && persona.voiceHint.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (picked) utt.voice = picked;
      utt.rate = 1.02;
      utt.pitch = persona.pitch;
      utt.onstart = () => setInterviewerSpeaking(true);
      utt.onboundary = () => setWordPulseCount((c) => c + 1);
      utt.onend = () => {
        setInterviewerSpeaking(false);
        onEndCallback?.();
      };
      utt.onerror = () => {
        setInterviewerSpeaking(false);
        onEndCallback?.();
      };
      window.speechSynthesis.speak(utt);
    } catch {
      setInterviewerSpeaking(false);
      onEndCallback?.();
    }
  };

  const clearAutoSendTimers = () => {
    if (silenceTimerRef.current) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (autoSendIntervalRef.current) {
      window.clearInterval(autoSendIntervalRef.current);
      autoSendIntervalRef.current = null;
    }
    setAutoSendCountdown(null);
  };

  const stopRecognition = () => {
    clearAutoSendTimers();
    try {
      recognitionRef.current?.stop();
    } catch {}
    setIsListening(false);
  };

  const startRecognition = () => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      stopSpeaking();
      clearAutoSendTimers();
      recognitionRef.current?.stop();
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      let baseText = draftRef.current ? draftRef.current + ' ' : '';

      const scheduleAutoSend = (currentText: string) => {
        clearAutoSendTimers();
        if (!autoSendVoice) return;
        const words = currentText.trim().split(/\s+/).filter(Boolean).length;
        if (words < 3) return;
        setAutoSendCountdown(2);
        autoSendIntervalRef.current = window.setInterval(() => {
          setAutoSendCountdown((c) => (c != null && c > 1 ? c - 1 : c));
        }, 1000);
        silenceTimerRef.current = window.setTimeout(() => {
          clearAutoSendTimers();
          submitLatestRef.current();
        }, 2200);
      };

      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        let finalSeg = '';
        let interimSeg = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalSeg += piece + ' ';
          else interimSeg += piece;
        }
        if (finalSeg) baseText += finalSeg;
        const updated = (baseText + interimSeg).trim();
        setAnswerDraft(updated);
        draftRef.current = updated;
        setNodTrigger((n) => n + 1);
        scheduleAutoSend(updated);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const enableCameraAndMic = async () => {
    setMediaError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setMediaEnabled(true);
      setCamMuted(false);
      setMicMuted(false);

      if (lobbyVideoRef.current) {
        lobbyVideoRef.current.srcObject = stream;
        lobbyVideoRef.current.play().catch(() => {});
      }

      // Real-time mic audio meter
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        src.connect(analyser);
        const buf = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(buf);
          const avg = buf.reduce((a, b) => a + b, 0) / buf.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (err: any) {
      setMediaError(err?.message || 'Camera or microphone permission declined. You can still join using text/voice mode.');
    }
  };

  const toggleCameraTrack = () => {
    if (!streamRef.current) return;
    const next = !camMuted;
    streamRef.current.getVideoTracks().forEach((t) => (t.enabled = !next));
    setCamMuted(next);
  };

  const toggleMicTrack = () => {
    const next = !micMuted;
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => (t.enabled = !next));
    }
    setMicMuted(next);
    if (next) stopRecognition();
  };

  // Extract resume on file upload or paste
  const processResumeContent = async (raw: string, label: string) => {
    setReadingResume(true);
    setUploadError(null);
    setResumeText(raw);
    setResumeFileName(label);

    // Quick local parse immediately + optional Gemini refinement
    const local = parseResumeLocally(raw, user?.fullName || 'Candidate');
    setRoles(local.roles);
    setLevel(local.level);
    setSkills(local.skills);
    setProjectHighlights(local.projectHighlights);

    if (apiKey.trim() && raw.trim().length > 40) {
      try {
        const prompt = `Extract JSON strictly from this resume:
{"roles":["max 2 target job roles"],"level":"New to the field|Experienced|Senior|Lead","skills":["up to 8 core technical skills"],"projects":["up to 3 concise 1-line project/experience summaries"]}
Resume text:\n${raw.slice(0, 4500)}`;
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        const data = await res.json();
        const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = txt.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (Array.isArray(parsed.roles) && parsed.roles.length > 0) setRoles(parsed.roles.slice(0, 3));
          if (parsed.level && ['New to the field', 'Experienced', 'Senior', 'Lead'].includes(parsed.level)) {
            setLevel(parsed.level);
          }
          if (Array.isArray(parsed.skills) && parsed.skills.length > 0) setSkills(parsed.skills.slice(0, 8));
          if (Array.isArray(parsed.projects) && parsed.projects.length > 0) setProjectHighlights(parsed.projects.slice(0, 3));
        }
      } catch {
        // Silent fallback to local extraction
      }
    }

    setTimeout(() => {
      setReadingResume(false);
      setStage('confirm');
    }, 550);
  };

  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadingResume(true);
    setUploadError(null);
    try {
      if (file.type.startsWith('image/')) {
        // Image resumes prompt user or use profile + filename fallback cleanly
        await processResumeContent(
          `${user?.fullName || 'Candidate'} Full Stack Java SQL React Python developer resume (${file.name})`,
          file.name
        );
      } else {
        const text = await extractTextFromFile(file);
        if (!text || text.trim().length < 15) {
          setUploadError('Could not extract readable text from that PDF. Try pasting your resume text or using your SkillX profile.');
          setReadingResume(false);
          return;
        }
        await processResumeContent(text, file.name);
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to read file. Try pasting your resume text.');
      setReadingResume(false);
    }
  };

  const useSkillxProfile = () => {
    const profileResume = `Candidate: ${user?.fullName || 'Prajwal'}
Target Role: Java Full Stack Developer
Skills: Java, Spring Boot, JDBC, MySQL, SQL, HTML5, CSS3, JavaScript, React, Git
Projects:
- Built Skillex AI-Powered Learning Management System using Java, JDBC, MySQL, HTML, CSS, JavaScript
- Developed FinCore Core Banking System modeling Savings and Current accounts using Java OOP and MySQL transactions`;
    processResumeContent(profileResume, 'SkillX Profile');
  };

  // Fast Gemini Conversational Interviewer Step
  const generateNextInterviewerTurn = async (
    prevQuestion: string | null,
    candidateAnswer: string | null,
    nextIdx: number
  ): Promise<{ reaction: string; question: string; score: number; strength: string; fix: string }> => {
    const primarySkill = skills[(nextIdx - 1) % Math.max(1, skills.length)] || 'Java';
    const primaryRole = roles[0] || 'Software Developer';
    const projectRef = projectHighlights[0] || `your recent ${primarySkill} project`;

    // Local rapid fallback bank
    const buildLocalFallback = () => {
      const questions = [
        `Hi ${candidateFirst}! Thanks for joining. Looking at your resume for ${primaryRole}, walk me through ${projectRef} and the biggest technical challenge you solved.`,
        `Good context! Focusing on ${primarySkill}, how do you structure clean, maintainable code and handle edge cases or failures in production?`,
        `Let's go a bit deeper on ${skills[1] || 'SQL databases'}: how would you optimize slow queries or prevent data inconsistency during concurrent requests?`,
        `Suppose you shipped a feature for ${primaryRole} and a bug appeared in production under heavy load. How would you debug and resolve it step by step?`,
        `As we wrap up, why are you excited about this ${primaryRole} role, and what strength from your projects will help our team most?`,
      ];
      const wordCount = (candidateAnswer || '').trim().split(/\s+/).filter(Boolean).length;
      const sc = candidateAnswer ? Math.min(94, Math.max(68, 66 + Math.min(26, wordCount))) : 80;
      return {
        reaction: candidateAnswer
          ? wordCount >= 18
            ? 'Great breakdown—clear explanation and good technical ownership.'
            : 'Thanks for sharing that. Try adding one concrete example or metric next time.'
          : '',
        question: questions[Math.min(questions.length - 1, nextIdx - 1)],
        score: sc,
        strength: wordCount >= 15 ? 'Clear structure and relevant technical vocabulary.' : 'Concise response.',
        fix: wordCount >= 15 ? 'Add measurable impact or latency/scale numbers where possible.' : 'Elaborate with architecture details and trade-offs.',
      };
    };

    if (!apiKey.trim() && !serverKeyConfigured) {
      return buildLocalFallback();
    }

    const systemCtx = `You are ${persona.name} (${persona.role}), conducting a real-time live video interview with ${candidateFirst} for "${primaryRole}" (${level}).
Candidate Skills: ${skills.join(', ')}
Resume Highlights: ${projectHighlights.join(' | ')}
Resume Snippet: ${resumeText.slice(0, 1200)}
Round Focus: ${focusType}
Turn: Question ${nextIdx} of ${totalQuestions}

${
  prevQuestion
    ? `Previous Question: "${prevQuestion}"
Candidate's Spoken Answer: "${candidateAnswer}"
Respond strictly in valid JSON:
{"reaction":"1 crisp conversational sentence reacting directly to their answer","score":70-96,"strength":"1 short phrase on what was good","fix":"1 short actionable fix","question":"Your next concise, natural interview question referencing their resume/skills or a smart follow-up (max 28 words)"}`
    : `Respond strictly in valid JSON:
{"reaction":"","score":80,"strength":"","fix":"","question":"A warm, natural 1-2 sentence opening greeting to ${candidateFirst} plus Question 1 tailored directly to their resume highlights (${projectRef})"}`
}`;

    // Try backend Gemini proxy first if serverKeyConfigured, or direct client Gemini call
    if (serverKeyConfigured && !apiKey.trim()) {
      try {
        const res = await api.post('/ai/gemini', { prompt: systemCtx });
        const rawOut = res.data?.data?.text || '';
        const match = rawOut.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.question) {
            return {
              reaction: parsed.reaction || '',
              question: parsed.question,
              score: Number(parsed.score) || 82,
              strength: parsed.strength || 'Clear explanation.',
              fix: parsed.fix || 'Include a concrete code or metric example.',
            };
          }
        }
      } catch {
        return buildLocalFallback();
      }
    }

    for (const model of CANDIDATE_MODELS) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: systemCtx }] }] }),
          }
        );
        const data = await res.json();
        const rawOut = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = rawOut.match(/\{[\s\S]*\}/);
        if (res.ok && match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.question) {
            return {
              reaction: parsed.reaction || '',
              question: parsed.question,
              score: Number(parsed.score) || 82,
              strength: parsed.strength || 'Clear explanation.',
              fix: parsed.fix || 'Include a concrete code or metric example.',
            };
          }
        }
      } catch {
        continue;
      }
    }

    return buildLocalFallback();
  };

  const handleJoinInterview = async () => {
    setStage('call');
    setSecondsLeft(durationMins * 60);
    setElapsedSeconds(0);
    setTurns([]);
    setQuestionIndex(1);
    setAnswerDraft('');
    setInterviewerReaction('');
    setEvaluating(true);

    const firstTurn = await generateNextInterviewerTurn(null, null, 1);
    setCurrentQuestion(firstTurn.question);
    setEvaluating(false);
    speakInterviewer(firstTurn.question, () => {
      if (!micMuted) startRecognition();
    });
  };

  const handleSubmitAnswer = async () => {
    if (evaluating) return;
    stopRecognition();
    stopSpeaking();

    const finalAns = draftRef.current.trim() || answerDraft.trim() || '(No verbal answer recorded)';
    setEvaluating(true);
    setNodTrigger((n) => n + 1);

    const isLast = questionIndex >= totalQuestions;
    const evalRes = await generateNextInterviewerTurn(
      currentQuestion,
      finalAns,
      isLast ? totalQuestions : questionIndex + 1
    );

    const updatedTurns: QaTurn[] = [
      ...turns,
      {
        question: currentQuestion,
        answer: finalAns,
        reaction: evalRes.reaction,
        score: evalRes.score,
        strength: evalRes.strength,
        fix: evalRes.fix,
      },
    ];
    setTurns(updatedTurns);
    setAnswerDraft('');
    draftRef.current = '';
    setEvaluating(false);

    if (isLast) {
      const closing = `${evalRes.reaction} That completes our ${totalQuestions} questions today. Great job ${candidateFirst}—preparing your detailed scorecard now!`;
      setInterviewerReaction(evalRes.reaction);
      speakInterviewer(closing, () => {
        finishInterview();
      });
    } else {
      setQuestionIndex((i) => i + 1);
      setInterviewerReaction(evalRes.reaction);
      setCurrentQuestion(evalRes.question);
      const spoken = evalRes.reaction ? `${evalRes.reaction} ${evalRes.question}` : evalRes.question;
      speakInterviewer(spoken, () => {
        if (!micMuted) startRecognition();
      });
    }
  };

  useEffect(() => {
    submitLatestRef.current = handleSubmitAnswer;
  });

  const finishInterview = () => {
    stopRecognition();
    stopSpeaking();
    setStage('report');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const overallScore = useMemo(() => {
    if (turns.length === 0) return 0;
    return Math.round(turns.reduce((acc, t) => acc + t.score, 0) / turns.length);
  }, [turns]);

  return (
    <div className="max-w-6xl mx-auto pb-16 space-y-6">
      {/* ==================== STAGE 1: UPLOAD RESUME ==================== */}
      {stage === 'upload' && (
        <div className="max-w-2xl mx-auto pt-4 space-y-6">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Step 1 of 3</span>
              <span>Resume-based AI Video Interview</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-1 rounded-full bg-rose-500" />
              <div className="h-1 rounded-full bg-zinc-300 dark:bg-zinc-800" />
              <div className="h-1 rounded-full bg-zinc-300 dark:bg-zinc-800" />
            </div>
          </div>

          <div className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
                Got a resume?
              </h1>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                Upload your resume so our AI interviewer reads your skills and projects to conduct a tailored, real-time video call.
              </p>
            </div>

            {readingResume ? (
              <div className="py-14 rounded-2xl border border-dashed border-zinc-300 dark:border-[#2e2e34] bg-zinc-50 dark:bg-[#18181b] flex flex-col items-center justify-center gap-3">
                <SkillXCapLoader size="md" />
                <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  Reading your resume &amp; extracting skills...
                </p>
              </div>
            ) : (
              <label className="block rounded-2xl border-2 border-dashed border-zinc-300 dark:border-[#2e2e34] hover:border-rose-500/60 bg-zinc-50 dark:bg-[#18181b] p-10 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept=".pdf,.txt,.md,image/*"
                  onChange={handleResumeFileUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Upload your resume
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  PDF, TXT, or Image. Your skills &amp; projects are extracted automatically.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Choose a file</span>
                </div>
              </label>
            )}

            {uploadError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200 dark:border-[#242428] text-xs">
              <button
                type="button"
                onClick={() => setShowPasteBox((v) => !v)}
                className="font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                {showPasteBox ? 'Hide paste box' : "I'll type or paste instead"}
              </button>

              <button
                type="button"
                onClick={useSkillxProfile}
                className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] hover:bg-zinc-200 dark:hover:bg-[#232327] border border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200 font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Use My SkillX Profile</span>
              </button>
            </div>

            {showPasteBox && (
              <div className="space-y-2.5">
                <textarea
                  rows={5}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume summary, technical skills (Java, Spring Boot, SQL, React...), and project experience..."
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-[#111113] border border-zinc-300 dark:border-[#2a2a30] text-xs text-zinc-900 dark:text-white outline-none focus:border-rose-500"
                />
                <button
                  type="button"
                  disabled={resumeText.trim().length < 15}
                  onClick={() => processResumeContent(resumeText, 'Pasted Resume')}
                  className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Analyze &amp; Continue →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== STAGE 2: CONFIRM ROLES & SKILLS ==================== */}
      {stage === 'confirm' && (
        <div className="max-w-2xl mx-auto pt-4 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>Step 2 of 3</span>
              <span>{resumeFileName || 'Resume Parsed'}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-1 rounded-full bg-rose-500" />
              <div className="h-1 rounded-full bg-rose-500" />
              <div className="h-1 rounded-full bg-zinc-300 dark:bg-zinc-800" />
            </div>
          </div>

          <div className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">
                What are you looking for?
              </h1>
              <div className="mt-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-medium inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Filled in from your resume. Adjust roles or skills anytime.</span>
              </div>
            </div>

            {/* Roles */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Roles you want
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {roles.map((r) => (
                  <span
                    key={r}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium"
                  >
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => setRoles((prev) => prev.filter((x) => x !== r))}
                      className="hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {addingRole ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newRole.trim()) setRoles((p) => [...p, newRole.trim()]);
                      setNewRole('');
                      setAddingRole(false);
                    }}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="Role name..."
                      className="px-3 py-1 rounded-full bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e34] text-xs outline-none"
                    />
                    <button type="submit" className="px-2.5 py-1 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium">
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingRole(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-zinc-300 dark:border-[#2e2e34] text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#1b1b1e] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add another role</span>
                  </button>
                )}
              </div>
            </div>

            {/* Level */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Your level
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#26262a]">
                {(['New to the field', 'Experienced', 'Senior', 'Lead'] as ExperienceLevel[]).map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setLevel(lv)}
                    className={`py-2 px-3 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      level === lv
                        ? 'bg-white dark:bg-[#141416] text-zinc-900 dark:text-white shadow-sm font-semibold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Your skills (interview questions will target these)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-700 dark:text-violet-300 text-xs font-medium"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
                      className="hover:opacity-75"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {addingSkill ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newSkill.trim()) setSkills((p) => [...p, newSkill.trim()]);
                      setNewSkill('');
                      setAddingSkill(false);
                    }}
                    className="inline-flex items-center gap-1"
                  >
                    <input
                      autoFocus
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Skill..."
                      className="px-3 py-1 rounded-full bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e34] text-xs outline-none w-28"
                    />
                    <button type="submit" className="px-2.5 py-1 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-medium">
                      Add
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAddingSkill(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-zinc-300 dark:border-[#2e2e34] text-xs text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#1b1b1e] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add a skill</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStage('upload')}
                className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="flex-1 py-2.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Continue to Interview Setup →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STAGE 3: PRE-CALL HARDWARE LOBBY ==================== */}
      {stage === 'lobby' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStage('confirm')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Skills</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setKeyInput(apiKey);
                setShowKeyModal((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <Key className={`w-3.5 h-3.5 ${apiKey || serverKeyConfigured ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>
                {apiKey || serverKeyConfigured ? 'Gemini Real-Time Ready' : 'Link Gemini Key'}
              </span>
            </button>
          </div>

          {showKeyModal && (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row items-center gap-2.5 text-xs">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Paste your Gemini API key (AIza...) — shared with AI Mentor & Skillex"
                className="flex-1 w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-zinc-900 dark:text-white outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const trimmed = keyInput.trim();
                  setApiKey(trimmed);
                  try {
                    localStorage.setItem('skillportal_gemini_api_key', trimmed);
                    window.dispatchEvent(new Event('skillex-gemini-key-updated'));
                  } catch {}
                  setShowKeyModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold cursor-pointer"
              >
                Save Key
              </button>
            </div>
          )}

          {/* Header Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Conversational AI Video Interview
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white mt-0.5">
                {roles[0] || 'Software Development Trainee'}
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Skills: {skills.slice(0, 5).join(' · ')}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <UserCheck className="w-4 h-4 text-emerald-500" />
              <span>Eye-to-eye live call ready</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Camera & Mic Check */}
            <div className="lg:col-span-7 bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Camera &amp; microphone
                </h3>
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                    mediaEnabled
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-[#2a2a30]'
                  }`}
                >
                  {mediaEnabled ? 'Connected' : 'Not enabled yet'}
                </span>
              </div>

              <div className="relative aspect-video rounded-xl bg-[#09090b] overflow-hidden flex flex-col items-center justify-center border border-zinc-800">
                {mediaEnabled ? (
                  <>
                    <video
                      ref={lobbyVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    {/* Live audio meter pill */}
                    <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-sm border border-white/10 flex items-center gap-2 text-[11px] text-white">
                      <Mic className="w-3.5 h-3.5 text-emerald-400" />
                      <div className="w-20 h-1.5 rounded-full bg-zinc-700 overflow-hidden">
                        <div
                          className="h-full bg-emerald-400 transition-all duration-75"
                          style={{ width: `${Math.max(8, micLevel)}%` }}
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="p-6 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 mx-auto">
                      <Video className="w-5 h-5" />
                    </div>
                    <button
                      type="button"
                      onClick={enableCameraAndMic}
                      className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                      <span>Enable camera and microphone</span>
                    </button>
                    <p className="text-[11px] text-zinc-400">
                      Nothing is recorded externally. Runs live in your browser.
                    </p>
                  </div>
                )}
              </div>

              {mediaError && (
                <p className="text-xs text-amber-600 dark:text-amber-400">{mediaError}</p>
              )}

              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>Ensure quiet surroundings for clear voice recognition</span>
                <button
                  type="button"
                  onClick={() =>
                    speakInterviewer(`Hello ${candidateFirst}, audio and speaker check looks great!`)
                  }
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-200 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Test speaker</span>
                </button>
              </div>
            </div>

            {/* Right: Setup & Join */}
            <div className="lg:col-span-5 bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] rounded-2xl p-5 space-y-5">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">
                Your setup
              </h3>

              {/* Duration */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                  Duration
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { m: 5, qs: '3 questions' },
                    { m: 10, qs: '5 questions' },
                    { m: 15, qs: '7 questions' },
                  ].map((d) => (
                    <button
                      key={d.m}
                      type="button"
                      onClick={() => setDurationMins(d.m)}
                      className={`p-3 rounded-xl border text-center transition-colors cursor-pointer ${
                        durationMins === d.m
                          ? 'bg-rose-500/10 border-rose-500/50 text-zinc-900 dark:text-white'
                          : 'bg-zinc-50 dark:bg-[#18181b] border-zinc-200 dark:border-[#26262a] text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <div className="text-sm font-bold">{d.m} min</div>
                      <div className="text-[10px] opacity-75">{d.qs}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Human-Looking Interviewer */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                  Choose your interviewer (eye-to-eye video)
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {INTERVIEWERS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPersonaId(p.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        selectedPersonaId === p.id
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                          : 'bg-zinc-50 dark:bg-[#18181b] border-zinc-200 dark:border-[#26262a] text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/20"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{p.name}</div>
                        <div className="text-[10px] opacity-75 truncate">{p.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Round Focus */}
              <div className="space-y-2">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                  Interview focus
                </span>
                <select
                  value={focusType}
                  onChange={(e) => setFocusType(e.target.value as FocusType)}
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#26262a] text-xs text-zinc-900 dark:text-white outline-none"
                >
                  <option value="Resume & Projects">Resume &amp; Projects Deep-Dive</option>
                  <option value="Technical (Java / Full Stack)">Technical (Java, SQL &amp; Full Stack)</option>
                  <option value="Behavioral & HR">Behavioral &amp; HR Round</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleJoinInterview}
                className="w-full py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
              >
                <Mic className="w-4 h-4" />
                <span>Join interview with {persona.name.split(' ')[0]}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STAGE 4: LIVE EYE-TO-EYE VIDEO INTERVIEW ROOM ==================== */}
      {stage === 'call' && (
        <div className="space-y-4">
          {/* Top Call Bar */}
          <div className="px-4 py-3 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={persona.imageUrl}
                alt={persona.name}
                className="w-9 h-9 rounded-full object-cover border border-emerald-500/50"
              />
              <div>
                <div className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-2">
                  <span>{persona.name} · {persona.role}</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                </div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Question {questionIndex} of {totalQuestions} · {focusType}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-mono font-semibold text-zinc-900 dark:text-white tabular-nums flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-rose-500" />
                {formatTimer(secondsLeft)}
              </span>

              <button
                type="button"
                onClick={() => setCaptionsOn((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  captionsOn
                    ? 'bg-violet-600 text-white'
                    : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#2a2a30]'
                }`}
              >
                <Captions className="w-3.5 h-3.5" />
                <span>Captions</span>
              </button>

              <button
                type="button"
                onClick={finishInterview}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>End interview</span>
              </button>
            </div>
          </div>

          {/* Video Stage */}
          <div className="relative aspect-video min-h-[380px] rounded-2xl overflow-hidden bg-[#09090b] border border-zinc-300 dark:border-[#26262a] shadow-2xl">
            {/* Real-Time Canvas Interviewer with Lip Movement, Eye Blinks & Head Nod */}
            <LiveInterviewerViewport
              personaId={persona.id}
              imageUrl={persona.imageUrl}
              speaking={interviewerSpeaking}
              listening={isListening}
              wordPulseCount={wordPulseCount}
              nodTrigger={nodTrigger}
            />

            {/* Subtle studio vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25 pointer-events-none" />

            {/* Auto-Send Countdown Banner when candidate pauses */}
            {autoSendCountdown !== null && (
              <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-emerald-600/95 text-white text-xs font-semibold shadow-xl flex items-center gap-2.5 animate-fade-up">
                <span>Sending answer in {autoSendCountdown}s...</span>
                <button
                  type="button"
                  onClick={clearAutoSendTimers}
                  className="underline text-[11px] font-bold cursor-pointer"
                >
                  Keep talking
                </button>
              </div>
            )}

            {/* Top-left REC + Question Progress Pill */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <div className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white text-xs font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>REC {formatTimer(elapsedSeconds)}</span>
              </div>

              <div className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white text-xs font-semibold">
                Question {questionIndex} of {totalQuestions}
              </div>
            </div>

            {/* Bottom-left Captions + Equalizer Waveform (like Huru Screenshot 9) */}
            {captionsOn && (
              <div className="absolute bottom-4 left-4 right-4 sm:right-64 max-w-2xl rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 p-4 text-white space-y-2.5">
                {interviewerReaction && (
                  <div className="text-[11px] text-emerald-300 font-medium">
                    {persona.name.split(' ')[0]}: {interviewerReaction}
                  </div>
                )}

                <div className="text-[10px] uppercase tracking-wider text-zinc-300 font-semibold flex items-center gap-2">
                  <span>{focusType}</span>
                  {interviewerSpeaking && (
                    <span className="text-sky-300 animate-pulse">· Speaking</span>
                  )}
                  {evaluating && (
                    <span className="text-amber-300 animate-pulse">· Reviewing answer...</span>
                  )}
                </div>

                <p className="text-sm sm:text-base font-semibold leading-snug">
                  &ldquo;{currentQuestion || 'Joining interview room...'}&rdquo;
                </p>

                {/* Animated Live Voice Waveform */}
                <div className="flex items-center gap-1.5 h-4 pt-0.5">
                  {Array.from({ length: 24 }).map((_, i) => {
                    const active = interviewerSpeaking || isListening;
                    const barHeight = active
                      ? 4 + ((i * 7 + (interviewerSpeaking ? 11 : 5)) % 12)
                      : 3;
                    return (
                      <span
                        key={i}
                        className={`flex-1 rounded-full transition-all duration-150 ${
                          interviewerSpeaking
                            ? 'bg-rose-400'
                            : isListening
                            ? 'bg-emerald-400'
                            : 'bg-white/30'
                        }`}
                        style={{ height: `${barHeight}px` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Bottom-right Student Self-View PiP Webcam */}
            <div className="hidden sm:block absolute bottom-4 right-4 w-52 aspect-video rounded-xl overflow-hidden bg-zinc-900 border-2 border-white/25 shadow-2xl">
              {mediaEnabled && !camMuted ? (
                <video
                  ref={callVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 text-[11px] gap-1">
                  <VideoOff className="w-4 h-4" />
                  <span>{candidateFirst}</span>
                </div>
              )}
              <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-white font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                You
              </div>
            </div>
          </div>

          {/* Live Answer Input + Call Controls Dock */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <textarea
                rows={2}
                value={answerDraft}
                onChange={(e) => setAnswerDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitAnswer();
                  }
                }}
                placeholder={
                  isListening
                    ? 'Listening to your voice live... (click Send Answer when finished)'
                    : 'Click Speak Answer or type your response here...'
                }
                className="flex-1 p-3 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2a2a30] text-xs sm:text-sm text-zinc-900 dark:text-white outline-none focus:border-blue-500 resize-none"
              />
              <button
                type="button"
                disabled={evaluating}
                onClick={handleSubmitAnswer}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{evaluating ? 'Analyzing...' : 'Send Answer'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => (isListening ? stopRecognition() : startRecognition())}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isListening
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  {isListening ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{isListening ? 'Listening (Click to Pause)' : 'Speak Answer'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleMicTrack}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  {micMuted ? <MicOff className="w-3.5 h-3.5 text-rose-500" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{micMuted ? 'Unmute' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCameraTrack}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  {camMuted ? <VideoOff className="w-3.5 h-3.5 text-rose-500" /> : <Video className="w-3.5 h-3.5" />}
                  <span>{camMuted ? 'Cam Off' : 'Cam On'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => speakInterviewer(currentQuestion)}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat question</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !autoSendVoice;
                    setAutoSendVoice(next);
                    if (!next) clearAutoSendTimers();
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    autoSendVoice
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-600 dark:text-zinc-400'
                  }`}
                  title="Automatically sends your spoken answer after a brief pause"
                >
                  <span className={`w-2 h-2 rounded-full ${autoSendVoice ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                  <span>Hands-Free Auto Turn: {autoSendVoice ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== STAGE 5: PERFORMANCE SCORECARD ==================== */}
      {stage === 'report' && (
        <div className="space-y-5">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-500/30">
                <Award className="w-3.5 h-3.5" />
                <span>Mock Interview Completed</span>
              </div>
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                Performance Feedback Report
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {roles[0]} · Interviewed by {persona.name} · {formatTimer(elapsedSeconds)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-5 py-3 rounded-2xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-center">
                <div className="text-[10px] uppercase text-zinc-500 dark:text-zinc-400 font-semibold">
                  Readiness Score
                </div>
                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {overallScore || 82}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Practice Again
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {turns.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-xs text-zinc-500">
                Session ended before submitting an answer. Click Practice Again to complete a full round.
              </div>
            ) : (
              turns.map((t, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                        Question {idx + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mt-0.5">
                        {t.question}
                      </h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold tabular-nums shrink-0">
                      {t.score}%
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#26262a] text-zinc-700 dark:text-zinc-300">
                    <span className="font-semibold text-zinc-900 dark:text-white block mb-1">
                      Your Response:
                    </span>
                    {t.answer}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300">
                      <span className="font-semibold block mb-0.5">What worked well</span>
                      {t.strength}
                    </div>
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300">
                      <span className="font-semibold block mb-0.5">What to fix next time</span>
                      {t.fix}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterviewPage;
