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
  Code2,
  Pause,
  Play,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { extractTextFromFile } from '../services/pdfParserService';
import { SkillXCapLoader } from '../components/common/LoadingSpinner';
import {
  LiveInterviewerViewport,
  type LiveInterviewerHandle,
} from '../components/interview/LiveInterviewerViewport';
import { unlockSharedAudioContext, playAudioViaSharedContext } from '../utils/audioUnlock';
import {
  AI_PROVIDERS,
  type AiProviderConfig,
  loadAiProviderConfig,
  saveAiProviderConfig,
  callUnifiedAi,
  transcribeAudioChunk,
  hasAnyKeyConfigured,
  countConfiguredProviders,
  formatSpeechForNaturalIndianVoice,
} from '../utils/aiProviderHub';
import { StudentAiKeysModal } from '../components/interview/StudentAiKeysModal';

type Stage = 'upload' | 'confirm' | 'lobby' | 'call' | 'report';
type ExperienceLevel = 'New to the field' | 'Experienced' | 'Senior' | 'Lead';
type FocusType = 'Resume & Projects' | 'Technical (Java / Full Stack)' | 'Behavioral & HR';
type DifficultyTier = 'Beginner' | 'Intermediate' | 'Advanced';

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
  category: string;
  stageNum?: number;
  difficulty?: DifficultyTier;
  submittedCode?: string;
}

interface CurriculumStageMeta {
  stage: number;
  title: string;
  category: string;
  topics: string;
  codeEncouraged?: boolean;
}

const CURRICULUM_STAGES: CurriculumStageMeta[] = [
  {
    stage: 1,
    title: 'Java Basics & Execution',
    category: 'HR & Communication',
    topics: 'Self-introduction, Java features & data types, combined JDK vs JRE vs JVM + platform independence & bytecode execution, classes/objects/constructors',
  },
  {
    stage: 2,
    title: 'OOP Concepts & Design',
    category: 'Core Technical',
    topics: 'Four pillars of OOP with real-world examples, encapsulation, inheritance -> multiple class inheritance -> Diamond Problem & interfaces, overloading vs overriding, abstract class vs interface',
  },
  {
    stage: 3,
    title: 'Core Java & Strings',
    category: 'Core Technical',
    topics: '== vs .equals(), hashCode-equals contract, String immutability + String vs StringBuilder vs StringBuffer, arrays, static vs final keywords',
  },
  {
    stage: 4,
    title: 'Exceptions, Collections & Threads',
    category: 'Core Technical',
    topics: 'Exception handling (try-catch-finally, multiple catch blocks, throw vs throws), ArrayList vs LinkedList, HashMap internal working & collisions, multithreading lifecycle',
  },
  {
    stage: 5,
    title: 'JDBC & SQL Databases',
    category: 'SQL & Database',
    topics: 'JDBC architecture & PreparedStatement SQL-injection prevention, SQL SELECT/WHERE/ORDER BY/GROUP BY/HAVING, INNER/LEFT JOINs, subqueries, keys & SQL coding',
    codeEncouraged: true,
  },
  {
    stage: 6,
    title: 'Hibernate, Spring Boot & Projects',
    category: 'Project & Scenarios',
    topics: 'Hibernate/ORM basics, Spring Boot REST APIs & Dependency Injection/IoC, candidate resume project end-to-end architecture, individual contribution & bottlenecks',
  },
  {
    stage: 7,
    title: 'Practical Coding & Production Scenarios',
    category: 'Coding & DSA',
    topics: 'Array/String Java coding, edge cases & complexity trade-offs, debugging slow DB queries or HTTP 500 errors cleanly',
    codeEncouraged: true,
  },
];

const IS_MOBILE_DEVICE =
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

const TECH_WORD_HINT_RE =
  /\b(java|jvm|jre|jdk|jdbc|sql|mysql|mongodb|spring|hibernate|react|javascript|typescript|python|hashmap|hashset|arraylist|linkedlist|polymorphism|encapsulation|inheritance|abstraction|interface|constructor|exception|multithreading|thread|servlet|jsp|rest|api|dsa|oop|git|stack|queue|heap|stringbuilder)\b/i;

function normalizeTechTranscript(text: string): string {
  return text
    .replace(/\bmy\s*sequel\b/gi, 'MySQL')
    .replace(/\bsequel\b/gi, 'SQL')
    .replace(/\bhash\s*map\b/gi, 'HashMap')
    .replace(/\barray\s*list\b/gi, 'ArrayList')
    .replace(/\blinked\s*list\b/gi, 'LinkedList')
    .replace(/\bspring\s*board\b/gi, 'Spring Boot')
    .replace(/\bj\s*d\s*b\s*c\b/gi, 'JDBC')
    .replace(/\bj\s*v\s*m\b/gi, 'JVM')
    .replace(/\bj\s*r\s*e\b/gi, 'JRE')
    .replace(/\bj\s*d\s*k\b/gi, 'JDK')
    .replace(/\boops\b/gi, 'OOP')
    .replace(/\bpoly\s*morphism\b/gi, 'polymorphism')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickBestAlternative(resultItem: any): string {
  if (!resultItem || resultItem.length <= 1) return resultItem?.[0]?.transcript || '';
  const best = resultItem[0]?.transcript || '';
  if (TECH_WORD_HINT_RE.test(best)) return best;
  for (let k = 1; k < resultItem.length; k++) {
    const cand = resultItem[k]?.transcript || '';
    if (TECH_WORD_HINT_RE.test(cand)) return cand;
  }
  return best;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = String(reader.result || '');
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(new Error('Audio read error'));
    reader.readAsDataURL(blob);
  });
}

function splitSpeechSentences(text: string, maxLen = 165): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];
  const rawSentences = clean.match(/[^.!?]+[.!?]*/g) || [clean];
  const chunks: string[] = [];
  let buf = '';
  for (const s of rawSentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if ((buf + ' ' + trimmed).trim().length <= maxLen) {
      buf = (buf + ' ' + trimmed).trim();
    } else {
      if (buf) chunks.push(buf);
      if (trimmed.length <= maxLen) {
        buf = trimmed;
      } else {
        let rest = trimmed;
        while (rest.length > maxLen) {
          let cut = Math.max(rest.lastIndexOf(', ', maxLen), rest.lastIndexOf(' ', maxLen));
          if (cut <= 10) cut = maxLen;
          chunks.push(rest.slice(0, cut + 1).trim());
          rest = rest.slice(cut + 1).trim();
        }
        buf = rest;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function wrapPcmAsWavBrowser(pcmBytes: Uint8Array, sampleRate = 24000): ArrayBuffer {
  const dataLen = pcmBytes.byteLength;
  const buffer = new ArrayBuffer(44 + dataLen);
  const view = new DataView(buffer);
  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLen, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataLen, true);
  new Uint8Array(buffer, 44).set(pcmBytes);
  return buffer;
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
  const [durationMins, setDurationMins] = useState<number>(15);
  const [selectedPersonaId, setSelectedPersonaId] = useState<'maya' | 'aarav'>('maya');
  const [focusType, setFocusType] = useState<FocusType>('Technical (Java / Full Stack)');
  const [mediaEnabled, setMediaEnabled] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [micSpectrum, setMicSpectrum] = useState<number[]>(() => Array(24).fill(6));
  const [camMuted, setCamMuted] = useState(false);
  const [micMuted, setMicMuted] = useState(false);

  // Unified multi-provider AI & voice keys (Gemini, Groq, OpenRouter Free, Mistral Free, Cloudflare Workers AI, Sarvam, ElevenLabs)
  const [aiConfig, setAiConfig] = useState<AiProviderConfig>(loadAiProviderConfig);
  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [elevenLabsConfigured, setElevenLabsConfigured] = useState(false);
  const [serverProviders, setServerProviders] = useState<Record<string, boolean>>({});
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [lastProviderTag, setLastProviderTag] = useState<string>('');
  const apiKey = aiConfig.geminiKey;
  const elevenLabsKey = aiConfig.elevenLabsKey;

  // Live Call State
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [autoSendVoice, setAutoSendVoice] = useState(true);
  const [listenPatience, setListenPatience] = useState<'patient' | 'standard'>('standard');
  const [autoSendCountdown, setAutoSendCountdown] = useState<number | null>(null);
  const [interviewerSpeaking, setInterviewerSpeaking] = useState(false);
  const [wordPulseCount, setWordPulseCount] = useState(0);
  const [nodTrigger, setNodTrigger] = useState(0);
  const [interviewerReaction, setInterviewerReaction] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [questionIndex, setQuestionIndex] = useState(1);
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [difficultyTier, setDifficultyTier] = useState<DifficultyTier>('Beginner');
  const [isListening, setIsListening] = useState(false);
  const [answerDraft, setAnswerDraft] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [turns, setTurns] = useState<QaTurn[]>([]);
  const [showCodePad, setShowCodePad] = useState(false);
  const [codeLang, setCodeLang] = useState<'java' | 'sql'>('java');
  const [codeDraft, setCodeDraft] = useState('');
  const [voiceMode, setVoiceMode] = useState<'hd' | 'realtime'>('hd');
  const [speechPace, setSpeechPace] = useState<'calm' | 'natural' | 'brisk'>('calm');
  const [speechLang, setSpeechLang] = useState<'en-IN' | 'en-US'>('en-IN');
  const [sttMode, setSttMode] = useState<'browser' | 'audio-backup'>('browser');
  const [sttTranscribing, setSttTranscribing] = useState(false);
  const [micWarning, setMicWarning] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(true);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string>('Indian Neural');
  const [micRms, setMicRms] = useState<number>(0);
  const [noiseFloorRmsState, setNoiseFloorRmsState] = useState<number>(0.008);
  const [speechDetected, setSpeechDetected] = useState<boolean>(false);
  const [silenceElapsedMs, setSilenceElapsedMs] = useState<number>(0);
  const [vadStatus, setVadStatus] = useState<
    'IDLE' | 'LISTENING' | 'SPEAKING' | 'SILENCE_COUNTDOWN' | 'FINALIZING' | 'SUBMITTING' | 'AI_SPEAKING' | 'PAUSED'
  >('IDLE');
  const [liveFeed, setLiveFeed] = useState<Array<{ role: 'interviewer' | 'candidate' | 'note'; text: string; tag?: string }>>([]);

  const totalQuestions = durationMins <= 10 ? 8 : durationMins <= 15 ? 12 : durationMins <= 20 ? 16 : 24;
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
  const codeDraftRef = useRef<string>('');
  const avatarHandleRef = useRef<LiveInterviewerHandle>(null);
  const speechRunIdRef = useRef<number>(0);
  const shouldListenRef = useRef<boolean>(false);
  const stageRef = useRef<Stage>('upload');
  const pausedRef = useRef<boolean>(false);
  const micMutedRef = useRef<boolean>(false);
  const autoSendVoiceRef = useRef<boolean>(true);
  const voiceModeRef = useRef<'hd' | 'realtime'>('hd');
  const micLevelRef = useRef<number>(0);
  const micRmsRef = useRef<number>(0);
  const noiseFloorRef = useRef<number>(0.008);
  const speechDetectedRef = useRef<boolean>(false);
  const isVocalizingRef = useRef<boolean>(false);
  const vadBelowOffsetSinceRef = useRef<number>(0);
  const lastSpeechActivityAtRef = useRef<number>(0);
  const lastTranscriptChangeAtRef = useRef<number>(0);
  const vadActiveSpeechMsRef = useRef<number>(0);
  const elevatedNoiseSinceRef = useRef<number>(0);
  const finalizingVadRef = useRef<boolean>(false);
  const hasInterimSpeechRef = useRef<boolean>(false);
  const lastWaveUiPushRef = useRef<number>(0);
  const recognitionTokenRef = useRef<number>(0);
  const isArmingRecRef = useRef<boolean>(false);
  const speechLangRef = useRef<'en-IN' | 'en-US'>('en-IN');
  const speechPaceRef = useRef<'calm' | 'natural' | 'brisk'>('calm');
  const listenPatienceRef = useRef<'patient' | 'standard'>('standard');
  const sttModeRef = useRef<'browser' | 'audio-backup'>('browser');
  const recSoundDetectedRef = useRef<boolean>(false);
  const silentSpeechTicksRef = useRef<number>(0);
  const triedLangFallbackRef = useRef<boolean>(false);
  const emptyEndStreakRef = useRef<number>(0);
  const backupFlushTimerRef = useRef<number | null>(null);
  const backupVoiceSeenRef = useRef<boolean>(false);
  const backupSegmentStartedAtRef = useRef<number>(0);
  const aiConfigRef = useRef<AiProviderConfig>(aiConfig);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recorderMimeRef = useRef<string>('audio/webm');
  const evaluatingRef = useRef<boolean>(false);
  const submittingRef = useRef<boolean>(false);
  const interviewerSpeakingRef = useRef<boolean>(false);
  const stickyTtsProviderRef = useRef<string>('');
  const lockedOsVoiceUriRef = useRef<string>('');
  const ttsAbortRef = useRef<AbortController | null>(null);
  const currentStageRef = useRef<number>(1);
  const difficultyTierRef = useRef<DifficultyTier>('Beginner');
  const followUpDepthRef = useRef<number>(0);
  const activeConceptRef = useRef<string>('');
  const voicesCacheRef = useRef<SpeechSynthesisVoice[]>([]);
  const speechKeepAliveRef = useRef<number | null>(null);
  const elevenKeyRef = useRef<string>('');
  const elevenVoiceRef = useRef<string>('');
  const elevenServerRef = useRef<boolean>(false);
  const preloadedGreetingRef = useRef<{ persona: string; mode: string; bytes: ArrayBuffer } | null>(null);
  const answerInputRef = useRef<HTMLTextAreaElement>(null);
  const submitLatestRef = useRef<() => void>(() => {});

  useEffect(() => {
    draftRef.current = answerDraft;
  }, [answerDraft]);

  useEffect(() => {
    codeDraftRef.current = codeDraft;
  }, [codeDraft]);

  useEffect(() => {
    stageRef.current = stage;
    if (stage !== 'call') shouldListenRef.current = false;
  }, [stage]);

  useEffect(() => {
    micMutedRef.current = micMuted;
  }, [micMuted]);

  useEffect(() => {
    autoSendVoiceRef.current = autoSendVoice;
  }, [autoSendVoice]);

  useEffect(() => {
    voiceModeRef.current = voiceMode;
  }, [voiceMode]);

  useEffect(() => {
    speechLangRef.current = speechLang;
  }, [speechLang]);

  useEffect(() => {
    speechPaceRef.current = speechPace;
  }, [speechPace]);

  useEffect(() => {
    listenPatienceRef.current = listenPatience;
  }, [listenPatience]);

  useEffect(() => {
    sttModeRef.current = sttMode;
  }, [sttMode]);

  useEffect(() => {
    aiConfigRef.current = aiConfig;
    elevenKeyRef.current = aiConfig.elevenLabsKey;
    elevenVoiceRef.current = aiConfig.elevenVoiceId;
  }, [aiConfig]);

  useEffect(() => {
    evaluatingRef.current = evaluating;
  }, [evaluating]);

  useEffect(() => {
    interviewerSpeakingRef.current = interviewerSpeaking;
  }, [interviewerSpeaking]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    currentStageRef.current = currentStage;
  }, [currentStage]);

  useEffect(() => {
    difficultyTierRef.current = difficultyTier;
  }, [difficultyTier]);

  // Self-healing SpeechRecognition watchdog + True RMS Hysteresis 2.5s VAD Auto-Submit + Spacebar barge-in
  useEffect(() => {
    if (stage !== 'call') return;

    const triggerFinalizeAndSubmit = () => {
      if (
        finalizingVadRef.current ||
        submittingRef.current ||
        evaluatingRef.current ||
        interviewerSpeakingRef.current ||
        pausedRef.current
      ) {
        return;
      }
      finalizingVadRef.current = true;
      shouldListenRef.current = false;
      setVadStatus('FINALIZING');
      setAutoSendCountdown(null);

      // Flush any Chrome SpeechRecognition interim tail synchronously within max 220ms
      const activeRec = recognitionRef.current;
      if (activeRec && sttModeRef.current === 'browser') {
        try {
          activeRec.onend = null;
          activeRec.stop();
        } catch {}
        recognitionRef.current = null;
      }

      window.setTimeout(() => {
        try {
          if (stageRef.current !== 'call' || pausedRef.current || submittingRef.current) return;
          const hasText = draftRef.current.trim().length > 0;
          const hasCode = codeDraftRef.current.trim().length > 0;
          const hasValidBackupAudio =
            sttModeRef.current === 'audio-backup' &&
            speechDetectedRef.current &&
            vadActiveSpeechMsRef.current >= 320;
          if (hasText || hasCode || hasValidBackupAudio) {
            setVadStatus('SUBMITTING');
            submitLatestRef.current();
          } else {
            // Never submit empty noise
            speechDetectedRef.current = false;
            setSpeechDetected(false);
            lastSpeechActivityAtRef.current = 0;
            lastTranscriptChangeAtRef.current = 0;
            vadActiveSpeechMsRef.current = 0;
            setSilenceElapsedMs(0);
            if (!micMutedRef.current && !pausedRef.current) {
              shouldListenRef.current = true;
              setVadStatus('LISTENING');
              if (sttModeRef.current === 'browser') startRecognition(true);
            } else {
              setVadStatus('IDLE');
            }
          }
        } finally {
          finalizingVadRef.current = false;
        }
      }, activeRec ? 220 : 10);
    };

    const watchdog = window.setInterval(() => {
      if (pausedRef.current) {
        setVadStatus('PAUSED');
        setSilenceElapsedMs(0);
        return;
      }
      if (interviewerSpeakingRef.current) {
        setVadStatus('AI_SPEAKING');
        setSilenceElapsedMs(0);
        return;
      }
      if (submittingRef.current || evaluatingRef.current) {
        setVadStatus('SUBMITTING');
        return;
      }
      if (finalizingVadRef.current) {
        setVadStatus('FINALIZING');
        return;
      }
      if (!shouldListenRef.current || micMutedRef.current) {
        setVadStatus('IDLE');
        setSilenceElapsedMs(0);
        return;
      }

      const now = Date.now();
      const targetSilenceMs = listenPatienceRef.current === 'patient' ? 4000 : 2500;
      const draftWords = draftRef.current.trim().split(/\s+/).filter(Boolean).length;
      const hasValidCandidateSpeech =
        draftWords >= 1 ||
        (sttModeRef.current === 'audio-backup' && speechDetectedRef.current && vadActiveSpeechMsRef.current >= 320);

      if (!hasValidCandidateSpeech) {
        setVadStatus(isVocalizingRef.current ? 'SPEAKING' : 'LISTENING');
        setSilenceElapsedMs(0);
        setAutoSendCountdown(null);
      } else if (isVocalizingRef.current) {
        // Candidate is actively speaking right now — reset countdown immediately!
        lastSpeechActivityAtRef.current = now;
        setVadStatus('SPEAKING');
        setSilenceElapsedMs(0);
        setAutoSendCountdown(null);
      } else {
        const latestActivity = Math.max(
          lastSpeechActivityAtRef.current,
          lastTranscriptChangeAtRef.current
        );
        const silenceMs = latestActivity > 0 ? Math.max(0, now - latestActivity) : 0;
        setSilenceElapsedMs(silenceMs);

        if (autoSendVoiceRef.current && latestActivity > 0) {
          if (silenceMs >= targetSilenceMs) {
            triggerFinalizeAndSubmit();
            return;
          }
          if (silenceMs >= 650) {
            setVadStatus('SILENCE_COUNTDOWN');
            setAutoSendCountdown(Math.max(1, Math.ceil((targetSilenceMs - silenceMs) / 1000)));
          } else {
            setVadStatus('LISTENING');
            setAutoSendCountdown(null);
          }
        } else {
          setVadStatus('LISTENING');
          setAutoSendCountdown(null);
        }
      }

      // Audio-backup fallback skips SpeechRecognition health checks
      if (sttModeRef.current === 'audio-backup') {
        return;
      }

      // On mobile browsers, never auto-restart SpeechRecognition in background (prevents repeating Android ding-dong chime beeps)
      if (!IS_MOBILE_DEVICE && !isArmingRecRef.current && !recognitionRef.current && emptyEndStreakRef.current < 4) {
        startRecognition(true);
        return;
      }

      if (
        recognitionRef.current &&
        isVocalizingRef.current &&
        !recSoundDetectedRef.current &&
        !draftRef.current.trim()
      ) {
        silentSpeechTicksRef.current += 1;

        if (silentSpeechTicksRef.current === 14 && !triedLangFallbackRef.current && speechLangRef.current === 'en-IN') {
          triedLangFallbackRef.current = true;
          setSpeechLang('en-US');
          speechLangRef.current = 'en-US';
          setMicWarning('Voice heard — switching detector to en-US...');
          startRecognition(true);
          return;
        }

        if (silentSpeechTicksRef.current >= 32 && vadActiveSpeechMsRef.current >= 1500) {
          silentSpeechTicksRef.current = 0;
          const canTranscribeAudio = Boolean(
            aiConfigRef.current.groqKey.trim() ||
              aiConfigRef.current.geminiKey.trim() ||
              serverProviders.groq ||
              serverProviders.gemini
          );
          if (canTranscribeAudio) {
            setSttMode('audio-backup');
            sttModeRef.current = 'audio-backup';
            setMicWarning('Browser speech stayed silent — switched to Audio AI Transcription.');
            startRecognition(true);
          } else {
            setMicWarning('Restarting browser speech listener while preserving VAD RMS...');
            startRecognition(true);
          }
        }
      } else if (recSoundDetectedRef.current || draftRef.current.trim()) {
        silentSpeechTicksRef.current = 0;
      }
    }, 80);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
        if (interviewerSpeakingRef.current) {
          e.preventDefault();
          interruptAndAnswerNow();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearInterval(watchdog);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [stage, serverProviders]);

  useEffect(() => {
    elevenServerRef.current = elevenLabsConfigured;
  }, [elevenLabsConfigured]);

  // Cache OS/browser neural voices cleanly as soon as available
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refreshVoices = () => {
      try {
        voicesCacheRef.current = window.speechSynthesis.getVoices();
      } catch {}
    };
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, []);

  // Only pre-warm Turn 1 when dedicated zero-drop voice (ElevenLabs/Sarvam) is connected
  // so free Gemini TTS burst RPM is preserved for live responses.
  useEffect(() => {
    const hasDedicatedTts = Boolean(
      elevenLabsKey.trim() ||
        elevenServerRef.current ||
        aiConfig.sarvamKey.trim() ||
        serverProviders.sarvam ||
        aiConfig.deepgramKey?.trim() ||
        serverProviders.deepgram
    );
    if (stage !== 'lobby' || voiceMode !== 'hd' || !hasDedicatedTts) return;
    const greeting = 'Good morning! Welcome to the interview. How are you doing today?';
    if (
      preloadedGreetingRef.current?.persona === selectedPersonaId &&
      preloadedGreetingRef.current?.mode === voiceMode
    ) {
      return;
    }
    let cancelled = false;
    api
      .post(
        '/ai/tts',
        {
          text: greeting,
          persona: selectedPersonaId,
          apiKey: apiKey.trim(),
          elevenLabsKey: elevenLabsKey.trim(),
          elevenVoiceId: aiConfig.elevenVoiceId.trim(),
          sarvamKey: aiConfig.sarvamKey.trim(),
          groqKey: aiConfig.groqKey.trim(),
          mode: 'hd',
          strictIndianAccent: 'true',
        },
        { responseType: 'arraybuffer', timeout: 8000 }
      )
      .then((resp) => {
        if (!cancelled && resp.data && (resp.data as ArrayBuffer).byteLength > 256) {
          const providerHdr = String(resp.headers?.['x-tts-provider'] || '').trim().toLowerCase();
          if (providerHdr) stickyTtsProviderRef.current = providerHdr;
          preloadedGreetingRef.current = {
            persona: selectedPersonaId,
            mode: voiceMode,
            bytes: resp.data as ArrayBuffer,
          };
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [stage, selectedPersonaId, voiceMode, apiKey, elevenLabsKey, aiConfig.elevenVoiceId, aiConfig.sarvamKey]);

  // Check if backend Render server has AI / ElevenLabs keys configured
  useEffect(() => {
    api.get('/ai/status')
      .then((res) => {
        if (res.data?.data?.serverKeyConfigured) {
          setServerKeyConfigured(true);
        }
        if (res.data?.data?.elevenLabsConfigured) {
          setElevenLabsConfigured(true);
        }
        if (res.data?.data?.providers) {
          setServerProviders(res.data.data.providers);
        }
      })
      .catch(() => {});
  }, []);

  // Sync AI provider keys across tabs/components
  useEffect(() => {
    const sync = () => {
      setAiConfig(loadAiProviderConfig());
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

  // Countdown & elapsed timer during active call (freezes cleanly while paused)
  useEffect(() => {
    if (stage !== 'call' || isPaused) return;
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
  }, [stage, isPaused]);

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
    setMicSpectrum(Array(24).fill(6));
  };

  const stopSpeaking = () => {
    speechRunIdRef.current += 1;
    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort();
      } catch {}
      ttsAbortRef.current = null;
    }
    if (speechKeepAliveRef.current) {
      window.clearInterval(speechKeepAliveRef.current);
      speechKeepAliveRef.current = null;
    }
    try {
      avatarHandleRef.current?.stopAudio();
      avatarHandleRef.current?.stopLipSync();
    } catch {}
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {}
    setInterviewerSpeaking(false);
  };

  const fetchTtsAudioBytes = async (
    spokenText: string,
    modeOverride?: 'hd' | 'indian-fast'
  ): Promise<ArrayBuffer | null> => {
  const localElevenKey = elevenKeyRef.current.trim();
    const customVoice = elevenVoiceRef.current.trim();
    const localSarvamKey = aiConfigRef.current.sarvamKey.trim();
    const localDeepgramKey = aiConfigRef.current.deepgramKey?.trim() || '';
    const localGemKey = aiConfigRef.current.geminiKey.trim();
    const localGroqKey = aiConfigRef.current.groqKey.trim();
    const hasStudioVoiceKey = Boolean(
      localElevenKey ||
        elevenServerRef.current ||
        localSarvamKey ||
        serverProviders.sarvam ||
        localDeepgramKey ||
        serverProviders.deepgram
    );
    const speechReadyText = formatSpeechForNaturalIndianVoice(
      spokenText,
      hasStudioVoiceKey ? 'neural' : 'plain'
    );

    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort();
      } catch {}
    }
    const abortCtrl = new AbortController();
    ttsAbortRef.current = abortCtrl;

    // 1. Direct ElevenLabs Bunty/Monika Indian voice if student linked their ElevenLabs key (sticky across full session)
    if (localElevenKey && modeOverride !== 'indian-fast' && (!stickyTtsProviderRef.current || stickyTtsProviderRef.current === 'elevenlabs')) {
      const voiceId =
        customVoice || (persona.id === 'aarav' ? '2I56yvR6ubAyIbBlNfn7' : '1qEiC6qsybMkmnNdVMbK');
      try {
        const res = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
            voiceId
          )}?optimize_streaming_latency=3&output_format=mp3_44100_128`,
          {
            method: 'POST',
            signal: abortCtrl.signal,
            headers: {
              'xi-api-key': localElevenKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              text: speechReadyText.slice(0, 950),
              model_id: 'eleven_turbo_v2_5',
              voice_settings: {
                stability: 0.52,
                similarity_boost: 0.80,
                style: 0.25,
                use_speaker_boost: true,
              },
            }),
          }
        );
        if (res.ok) {
          const buf = await res.arrayBuffer();
          if (buf.byteLength > 256) {
            stickyTtsProviderRef.current = 'elevenlabs';
            setActiveVoiceLabel('ElevenLabs Indian Studio');
            return buf;
          }
        }
      } catch {}
    }

    // 2. Unified Backend Indian Neural TTS Engine (respects sticky session voice lock & exposes X-TTS-Provider)
    try {
      const resp = await api.post(
        '/ai/tts',
        {
          text: speechReadyText,
          persona: persona.id,
          apiKey: localGemKey,
          elevenLabsKey: localElevenKey,
          elevenVoiceId: customVoice,
          sarvamKey: localSarvamKey,
          deepgramKey: localDeepgramKey,
          groqKey: localGroqKey,
          mode: modeOverride || 'hd',
          preferredProvider: stickyTtsProviderRef.current,
          strictIndianAccent: 'true',
        },
        { responseType: 'arraybuffer', timeout: 14000, signal: abortCtrl.signal }
      );
      if (resp.data && (resp.data as ArrayBuffer).byteLength > 256) {
        const providerHdr = String(resp.headers?.['x-tts-provider'] || '').trim().toLowerCase();
        if (providerHdr) {
          stickyTtsProviderRef.current = providerHdr;
          setActiveVoiceLabel(
            providerHdr === 'elevenlabs'
              ? 'ElevenLabs Indian Studio'
              : providerHdr === 'sarvam-en-in'
              ? 'Sarvam Indian Neural'
              : providerHdr === 'deepgram-aura'
              ? 'Deepgram Aura-2'
              : providerHdr === 'edge-neural-en-in'
              ? 'Edge Neural IndE (Free)'
              : providerHdr === 'gemini-tts-indian'
              ? 'Gemini Neural IndE'
              : providerHdr === 'google-en-in'
              ? 'Google Indian En-IN'
              : 'Indian Studio Voice'
          );
        }
        return resp.data as ArrayBuffer;
      }
    } catch {}

    // 3. Direct Client Gemini 2.5 Neural Indian TTS fallback ONLY if sticky isn't locked elsewhere
    if (localGemKey && (!stickyTtsProviderRef.current || stickyTtsProviderRef.current === 'gemini-tts-indian')) {
      const speakerLabel =
        persona.id === 'aarav'
          ? 'Aarav Mehta, Indian Senior Tech Lead'
          : 'Maya Sharma, Indian Engineering Hiring Manager';
      const directorScript = `# AUDIO PROFILE: ${speakerLabel}
## THE SCENE
Sitting across a wooden desk in a quiet Bengaluru software office, having an encouraging one-on-one interview conversation.
### DIRECTOR'S NOTES
* Accent: Authentic educated Indian English (IndE)—syllable-timed clarity retaining full vowels in function words, crisp gentle retroflex T/D stops on technical words (Java, SQL, JDBC, OOP, Spring Boot, Hibernate, database), natural Indian corporate intonation.
* Style & Pacing: Calm, patient, conversational rhythm with soft pauses after natural transitions ('Alright,', 'I see,', 'Right,').
#### TRANSCRIPT
[warm] ${speechReadyText.slice(0, 950)}`;
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${localGemKey}`,
          {
            method: 'POST',
            signal: abortCtrl.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: directorScript }] }],
              generationConfig: {
                responseModalities: ['AUDIO'],
                temperature: 0.48,
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: {
                      voiceName: persona.id === 'aarav' ? 'Orus' : 'Aoede',
                    },
                  },
                },
              },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const inlineData = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          const b64 = inlineData?.data as string | undefined;
          if (b64) {
            stickyTtsProviderRef.current = 'gemini-tts-indian';
            setActiveVoiceLabel('Gemini Neural IndE');
            const raw = atob(b64);
            const bytes = new Uint8Array(raw.length);
            for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
            const mime = String(inlineData?.mimeType || '');
            const rateMatch = mime.match(/rate=(\d+)/);
            const rate = rateMatch ? Number(rateMatch[1]) : 24000;
            return mime.includes('wav') ? bytes.buffer : wrapPcmAsWavBrowser(bytes, rate);
          }
        }
      } catch {}
    }

    return null;
  };

  /**
   * Instant 0ms Realtime voice + 3D phoneme lip-sync locked word-by-word (`onboundary`),
   * or optional pre-rendered HD server audio when `voiceMode === 'hd'`.
   */
  const speakInterviewer = async (textOrParts: string | string[], onEndCallback?: () => void) => {
    const rawList = Array.isArray(textOrParts) ? textOrParts : [textOrParts];
    const parts = rawList.map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) {
      onEndCallback?.();
      return;
    }

    stopSpeaking();
    // Strictly stop candidate mic capture & VAD while AI is speaking so AI voice never triggers candidate STT
    stopRecognition();
    const runId = ++speechRunIdRef.current;

    const voices =
      voicesCacheRef.current.length > 0
        ? voicesCacheRef.current
        : typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis.getVoices()
        : [];

    const hasElevenLabs = Boolean(elevenKeyRef.current.trim() || elevenServerRef.current);
    const hasSarvam = Boolean(aiConfigRef.current.sarvamKey.trim() || serverProviders.sarvam);
    const hasDeepgram = Boolean(aiConfigRef.current.deepgramKey?.trim() || serverProviders.deepgram);
    const hasDedicatedStudioVoice = Boolean(hasElevenLabs || hasSarvam || hasDeepgram);

    const isRoboticLocalSapi = (v: SpeechSynthesisVoice) =>
      v.localService === true && /microsoft\s+(ravi|heera|david|zira|mark)|espeak/i.test(v.name);

    const isCloudIndianEnglish = (v: SpeechSynthesisVoice) =>
      /en[-_]?in/i.test(v.lang) &&
      !isRoboticLocalSapi(v) &&
      (v.localService === false || /natural|online|google|neerja|prabhat|rishi|veena|sangeeta|lekha/i.test(v.name));

    const hasNaturalIndianBrowserVoice = voices.some((v) => isCloudIndianEnglish(v));
    const hasStudioNeuralCloud = Boolean(
      hasDedicatedStudioVoice ||
        aiConfigRef.current.geminiKey.trim() ||
        serverProviders.gemini ||
        aiConfigRef.current.groqKey.trim() ||
        serverProviders.groq
    );

    // Zero mid-session accent drift:
    // 1) Always prefer genuine Indian English cloud voices (Sarvam bulbul:v3 / ElevenLabs / Gemini IndE / Google en-IN)
    //    instead of accidentally settling on British (Google UK) or US (Google US) Chrome voices!
    // 2) Only run Chrome OS SpeechSynthesis directly when an explicit en-IN neural voice exists AND no studio key is set.
    const useCloudAudio =
      voiceModeRef.current === 'hd' &&
      (hasDedicatedStudioVoice ||
        !hasNaturalIndianBrowserVoice ||
        ['google-en-in', 'edge-neural-en-in', 'gemini-tts-indian', 'sarvam-en-in', 'elevenlabs'].includes(
          stickyTtsProviderRef.current
        ));

    if (useCloudAudio) {
      const cloudMode: 'hd' | 'indian-fast' = hasStudioNeuralCloud ? 'hd' : 'indian-fast';
      const greetingExact = 'Good morning! Welcome to the interview. How are you doing today?';
      const mergedTurn = parts.join(' ');
      const fastPipelinedProvider = Boolean(
        hasSarvam ||
          hasElevenLabs ||
          !hasStudioNeuralCloud ||
          stickyTtsProviderRef.current === 'edge-neural-en-in'
      );
      const sentenceQueue = splitSpeechSentences(mergedTurn, fastPipelinedProvider ? 320 : 900);

      const loadSegment = (seg: string): Promise<ArrayBuffer | null> =>
        seg === greetingExact &&
        preloadedGreetingRef.current?.persona === persona.id &&
        preloadedGreetingRef.current?.mode === voiceModeRef.current
          ? Promise.resolve(preloadedGreetingRef.current.bytes.slice(0))
          : fetchTtsAudioBytes(seg, cloudMode);

      let nextAudioPromise: Promise<ArrayBuffer | null> | null =
        sentenceQueue.length > 0 ? loadSegment(sentenceQueue[0]) : null;

      let playedAnyAudio = false;
      for (let i = 0; i < sentenceQueue.length; i++) {
        const segment = sentenceQueue[i];
        const curPromise = nextAudioPromise || loadSegment(segment);
        nextAudioPromise = i + 1 < sentenceQueue.length ? loadSegment(sentenceQueue[i + 1]) : null;
        const audioBytes = await curPromise;
        if (runId !== speechRunIdRef.current) return;
        if (!audioBytes) {
          playedAnyAudio = false;
          break;
        }
        try {
          interviewerSpeakingRef.current = true;
          setInterviewerSpeaking(true);
          if (avatarHandleRef.current) {
            await avatarHandleRef.current.speakAudio(audioBytes, segment);
          } else {
            await playAudioViaSharedContext(audioBytes);
          }
          playedAnyAudio = true;
          if (runId !== speechRunIdRef.current) return;
          if (i < sentenceQueue.length - 1) {
            await new Promise<void>((r) => window.setTimeout(r, 35));
            if (runId !== speechRunIdRef.current) return;
          }
        } catch {
          playedAnyAudio = false;
          break;
        }
      }

      if (playedAnyAudio) {
        interviewerSpeakingRef.current = false;
        setInterviewerSpeaking(false);
        window.setTimeout(() => {
          if (runId === speechRunIdRef.current && !pausedRef.current) onEndCallback?.();
        }, 200);
        return;
      }
      if (runId !== speechRunIdRef.current) return;
      interviewerSpeakingRef.current = false;
      setInterviewerSpeaking(false);
    }

    // Consistent Locked Neural Voice Fallback (explicitly skips robotic local Windows/Android SAPI voices)
    const combinedRaw = parts.join(' ');
    const spokenFormatted = formatSpeechForNaturalIndianVoice(combinedRaw, 'plain');
    const osSentences = splitSpeechSentences(spokenFormatted, 175);
    if (osSentences.length === 0) osSentences.push(spokenFormatted || combinedRaw);

    const paceRate =
      speechPaceRef.current === 'calm' ? 0.92 : speechPaceRef.current === 'natural' ? 0.97 : 1.03;

    try {
      if (!('speechSynthesis' in window)) {
        interviewerSpeakingRef.current = false;
        setInterviewerSpeaking(false);
        if (!pausedRef.current) onEndCallback?.();
        return;
      }
      const wasSpeaking = window.speechSynthesis.speaking || window.speechSynthesis.pending;
      if (wasSpeaking) {
        window.speechSynthesis.cancel();
      }
      const genderRegex =
        persona.id === 'maya'
          ? /neerja|veena|sangeeta|heera|lekha|aria|sonia|libby|jenny|female|google uk english female|samantha|victoria/i
          : /prabhat|rishi|ravi|hemant|ryan|guy|male|google uk english male|daniel|alex/i;

      const isNaturalQuality = (v: SpeechSynthesisVoice) =>
        !isRoboticLocalSapi(v) &&
        (v.localService === false || /natural|online|google|rishi|veena|samantha|daniel/i.test(v.name));

      const previouslyLocked = lockedOsVoiceUriRef.current
        ? voices.find((v) => v.voiceURI === lockedOsVoiceUriRef.current)
        : undefined;

      const picked =
        previouslyLocked ||
        voices.find((v) => /en[-_]?in/i.test(v.lang) && isNaturalQuality(v) && genderRegex.test(v.name)) ||
        voices.find((v) => /en[-_]?in/i.test(v.lang) && isNaturalQuality(v)) ||
        voices.find((v) => /en[-_]?in/i.test(v.lang) && !isRoboticLocalSapi(v)) ||
        voices.find((v) => /en[-_]?in/i.test(v.lang)) ||
        voices.find((v) => /en[-_]?gb/i.test(v.lang) && isNaturalQuality(v) && genderRegex.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en') && isNaturalQuality(v) && genderRegex.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en') && isNaturalQuality(v)) ||
        voices.find((v) => v.lang.startsWith('en') && genderRegex.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));

      if (picked && !lockedOsVoiceUriRef.current) {
        lockedOsVoiceUriRef.current = picked.voiceURI;
        setActiveVoiceLabel(picked.name.replace(/Microsoft\s+/i, '').split(' - ')[0] || 'Neural Voice');
      }

      const isNeuralVoice = Boolean(picked && isNaturalQuality(picked));
      const basePitch = isNeuralVoice ? 1.0 : persona.id === 'maya' ? 1.01 : 0.97;

      interviewerSpeakingRef.current = true;
      setInterviewerSpeaking(true);

      const speakSentence = (sentence: string, isFirst: boolean): Promise<void> =>
        new Promise((resolve) => {
          if (runId !== speechRunIdRef.current) {
            resolve();
            return;
          }
          let settled = false;
          let retriedSameVoice = false;
          let localWatch: number | null = null;
          const finishOne = () => {
            if (settled) return;
            settled = true;
            if (localWatch) window.clearTimeout(localWatch);
            resolve();
          };
          const estWords = Math.max(3, sentence.split(/\s+/).length);
          localWatch = window.setTimeout(finishOne, estWords * 720 + 2800);

          const isQuestion = sentence.trim().endsWith('?');
          const isWarmReaction = /^(alright|i see|that's|oh|nice|great|good|right|got it|fair enough|sure)/i.test(sentence.trim());
          const makeUtterance = (voiceToUse: SpeechSynthesisVoice | undefined) => {
            const u = new SpeechSynthesisUtterance(sentence);
            if (voiceToUse) u.voice = voiceToUse;
            u.lang = voiceToUse?.lang || 'en-IN';
            u.rate = isQuestion
              ? Math.max(0.86, paceRate - 0.02)
              : isWarmReaction
              ? Math.min(1.03, paceRate + 0.01)
              : paceRate;
            u.pitch = basePitch;
            u.onstart = () => {
              if (runId !== speechRunIdRef.current) return;
              avatarHandleRef.current?.startTextLipSync(sentence);
            };
            u.onboundary = (ev: SpeechSynthesisEvent) => {
              if (runId !== speechRunIdRef.current) return;
              setWordPulseCount((c) => c + 1);
              avatarHandleRef.current?.syncCharIndex(ev.charIndex);
            };
            u.onend = finishOne;
            u.onerror = () => {
              // Retry once with the EXACT SAME locked Indian voice rather than dropping to robotic OS default
              if (!retriedSameVoice && runId === speechRunIdRef.current) {
                retriedSameVoice = true;
                window.setTimeout(() => {
                  if (runId !== speechRunIdRef.current) {
                    finishOne();
                    return;
                  }
                  try {
                    window.speechSynthesis.speak(makeUtterance(voiceToUse));
                  } catch {
                    finishOne();
                  }
                }, 80);
                return;
              }
              finishOne();
            };
            return u;
          };

          const firstUtt = makeUtterance(picked);
          // Start lip timeline immediately so 3D lips move smoothly even if browser delays onstart
          avatarHandleRef.current?.startTextLipSync(sentence);
          // Consistent 65ms settle gap after cancel/previous utterance prevents Chrome cloud voices from choking mid-session
          window.setTimeout(() => {
            if (runId !== speechRunIdRef.current) {
              finishOne();
              return;
            }
            window.speechSynthesis.speak(firstUtt);
          }, isFirst && wasSpeaking ? 85 : 55);
        });

      for (let i = 0; i < osSentences.length; i++) {
        if (runId !== speechRunIdRef.current) return;
        await speakSentence(osSentences[i], i === 0);
        if (runId !== speechRunIdRef.current) return;
        if (i < osSentences.length - 1) {
          await new Promise<void>((r) => window.setTimeout(r, 75));
        }
      }

      if (runId !== speechRunIdRef.current) return;
      avatarHandleRef.current?.stopLipSync();
      interviewerSpeakingRef.current = false;
      setInterviewerSpeaking(false);
      window.setTimeout(() => {
        if (runId === speechRunIdRef.current) onEndCallback?.();
      }, 190);
    } catch {
      if (runId === speechRunIdRef.current) {
        avatarHandleRef.current?.stopLipSync();
        interviewerSpeakingRef.current = false;
        setInterviewerSpeaking(false);
        onEndCallback?.();
      }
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

  const startTurnRecorder = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') return;
    const stream = streamRef.current;
    if (!stream || !stream.getAudioTracks().length || typeof MediaRecorder === 'undefined') return;
    try {
      const audioOnlyStream = new MediaStream(stream.getAudioTracks());
      const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      const chosenMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
      const recorder = chosenMime
        ? new MediaRecorder(audioOnlyStream, { mimeType: chosenMime, audioBitsPerSecond: 64000 })
        : new MediaRecorder(audioOnlyStream);
      audioChunksRef.current = [];
      recorderMimeRef.current = recorder.mimeType || chosenMime || 'audio/webm';
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.start(250);
      mediaRecorderRef.current = recorder;
    } catch {
      mediaRecorderRef.current = null;
    }
  };

  const stopTurnRecorderBase64 = async (): Promise<{ base64: string; mimeType: string } | null> => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return null;
    mediaRecorderRef.current = null;
    try {
      if (recorder.state !== 'inactive') {
        await new Promise<void>((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          recorder.onstop = () => window.setTimeout(finish, 55);
          window.setTimeout(finish, 380);
          try {
            recorder.stop();
          } catch {
            finish();
          }
        });
      }
      const chunks = audioChunksRef.current;
      audioChunksRef.current = [];
      if (!chunks.length) return null;
      const blob = new Blob(chunks, { type: recorderMimeRef.current });
      // Skip tiny noise-only snippets (< 2.5 KB) or huge files (> 2.5 MB)
      if (blob.size < 2500 || blob.size > 2_500_000) return null;
      const base64 = await blobToBase64(blob);
      const cleanMime = recorderMimeRef.current.split(';')[0].trim() || 'audio/webm';
      return { base64, mimeType: cleanMime };
    } catch {
      audioChunksRef.current = [];
      return null;
    }
  };

  const stopAudioBackupLoop = () => {
    if (backupFlushTimerRef.current) {
      window.clearInterval(backupFlushTimerRef.current);
      backupFlushTimerRef.current = null;
    }
    backupVoiceSeenRef.current = false;
  };

  const stopRecognition = () => {
    shouldListenRef.current = false;
    isArmingRecRef.current = false;
    recognitionTokenRef.current += 1;
    clearAutoSendTimers();
    stopAudioBackupLoop();
    const prevRec = recognitionRef.current;
    recognitionRef.current = null;
    if (prevRec) {
      try {
        prevRec.onresult = null;
        prevRec.onerror = null;
        prevRec.onend = null;
        prevRec.abort ? prevRec.abort() : prevRec.stop();
      } catch {}
    }
    setIsListening(false);
  };

  const startAudioBackupListening = async () => {
    stopAudioBackupLoop();
    const prevRec = recognitionRef.current;
    recognitionRef.current = null;
    if (prevRec) {
      try {
        prevRec.onresult = null;
        prevRec.onerror = null;
        prevRec.onend = null;
        prevRec.abort ? prevRec.abort() : prevRec.stop();
      } catch {}
    }

    await ensureAudioMicMeter();
    startTurnRecorder();
    shouldListenRef.current = true;
    backupSegmentStartedAtRef.current = Date.now();
    vadActiveSpeechMsRef.current = 0;
    lastSpeechActivityAtRef.current = 0;
    setIsListening(true);

    // Roll over long audio recordings cleanly every 18s (never chops mid-2.5s sentence!);
    // Actual end-of-turn auto-submit is driven accurately by the 2.5s adaptive VAD watchdog.
    backupFlushTimerRef.current = window.setInterval(async () => {
      if (
        !shouldListenRef.current ||
        micMutedRef.current ||
        pausedRef.current ||
        interviewerSpeakingRef.current ||
        evaluatingRef.current ||
        sttModeRef.current !== 'audio-backup'
      ) {
        return;
      }
      if (!backupVoiceSeenRef.current) return;
      const elapsedSeg = Date.now() - backupSegmentStartedAtRef.current;
      if (elapsedSeg < 18000) return;

      backupVoiceSeenRef.current = false;
      backupSegmentStartedAtRef.current = Date.now();

      const clip = await stopTurnRecorderBase64();
      if (shouldListenRef.current && stageRef.current === 'call' && !micMutedRef.current && !pausedRef.current && sttModeRef.current === 'audio-backup') {
        startTurnRecorder();
      }
      if (!clip) return;

      setSttTranscribing(true);
      const chunkText = await transcribeAudioChunk(clip.base64, clip.mimeType, aiConfigRef.current);
      setSttTranscribing(false);

      if (chunkText && stageRef.current === 'call') {
        const merged = normalizeTechTranscript(
          [draftRef.current.trim(), chunkText.trim()].filter(Boolean).join(' ')
        );
        setAnswerDraft(merged);
        draftRef.current = merged;
        setNodTrigger((n) => n + 1);
      }
    }, 1000);
  };

  const releaseAudioTracksForBrowserSpeech = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((tr) => {
        try {
          tr.stop();
        } catch {}
        streamRef.current?.removeTrack(tr);
      });
    }
  };

  const ensureAudioMicMeter = async () => {
    if (IS_MOBILE_DEVICE && sttModeRef.current === 'browser') {
      // Android/iOS OS gives exclusive hardware mic access: never hold getUserMedia audio open alongside native SpeechRecognition
      return;
    }
    const hasLiveAudio = Boolean(streamRef.current?.getAudioTracks().some((t) => t.readyState === 'live'));
    if (hasLiveAudio || !navigator.mediaDevices?.getUserMedia) return;
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (streamRef.current) {
        audioStream.getAudioTracks().forEach((tr) => streamRef.current!.addTrack(tr));
      } else {
        streamRef.current = audioStream;
        setCamMuted(true);
      }
      setMediaEnabled(true);
      setMicMuted(false);
      attachMicMeter(streamRef.current);
      if (shouldListenRef.current && stageRef.current === 'call' && !micMutedRef.current && sttModeRef.current === 'audio-backup') {
        startTurnRecorder();
      }
    } catch {
      // Recognition still works in many browsers even if separate meter check failed
    }
  };

  const attachMicMeter = (stream: MediaStream) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx || !stream.getAudioTracks().length) return;
    try {
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.55;
      src.connect(analyser);
      const freqBuf = new Uint8Array(analyser.frequencyBinCount);
      const timeBuf = new Float32Array(analyser.fftSize);
      const binHz = ctx.sampleRate / analyser.fftSize;
      const vLo = Math.max(1, Math.floor(260 / binHz));
      const vHi = Math.min(freqBuf.length - 1, Math.ceil(3600 / binHz));
      let prevFrameMs = performance.now();

      const tick = () => {
        const frameNow = performance.now();
        const dtMs = Math.min(80, Math.max(5, frameNow - prevFrameMs));
        prevFrameMs = frameNow;

        // 1. Real Time-Domain Audio RMS calculation (0.000 - 1.000)
        analyser.getFloatTimeDomainData(timeBuf);
        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) {
          const sample = timeBuf[i];
          sumSq += sample * sample;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, timeBuf.length));
        micRmsRef.current = rms;

        // 2. Voice-band FFT spectrum for live waveform
        analyser.getByteFrequencyData(freqBuf);
        const lv = Math.min(100, Math.round(rms * 420));
        micLevelRef.current = lv;

        const nowEpoch = Date.now();
        const canVad =
          shouldListenRef.current &&
          !micMutedRef.current &&
          !pausedRef.current &&
          !interviewerSpeakingRef.current &&
          !evaluatingRef.current &&
          !submittingRef.current &&
          !finalizingVadRef.current;

        if (canVad) {
          const onsetThreshold = Math.max(0.015, noiseFloorRef.current * 2.2 + 0.006);
          const offsetThreshold = Math.max(0.009, noiseFloorRef.current * 1.55 + 0.003);

          if (!isVocalizingRef.current) {
            if (rms >= onsetThreshold) {
              isVocalizingRef.current = true;
              speechDetectedRef.current = true;
              backupVoiceSeenRef.current = true;
              vadBelowOffsetSinceRef.current = 0;
              lastSpeechActivityAtRef.current = nowEpoch;
              elevatedNoiseSinceRef.current = 0;
            } else {
              // Fast adaptive quiet ambient noise floor tracking
              noiseFloorRef.current = Math.min(
                0.032,
                Math.max(0.002, noiseFloorRef.current * 0.94 + Math.min(rms, 0.032) * 0.06)
              );
              elevatedNoiseSinceRef.current = 0;
            }
          } else {
            if (rms >= offsetThreshold) {
              // Protect against constant fan/AGC noise locking VAD forever when no SpeechRecognition words change
              if (!elevatedNoiseSinceRef.current) {
                elevatedNoiseSinceRef.current = nowEpoch;
              }
              const msSinceTranscript =
                lastTranscriptChangeAtRef.current > 0
                  ? nowEpoch - lastTranscriptChangeAtRef.current
                  : nowEpoch - elevatedNoiseSinceRef.current;
              if (sttModeRef.current === 'browser' && draftRef.current.trim().length > 0 && msSinceTranscript > 2800 && rms < onsetThreshold * 1.35) {
                // Laptop AGC/fan baseline shifted while silent -> recalibrate floor & drop vocalizing cleanly
                noiseFloorRef.current = Math.min(0.035, Math.max(noiseFloorRef.current, rms * 0.92));
                isVocalizingRef.current = false;
                vadBelowOffsetSinceRef.current = 0;
              } else {
                vadBelowOffsetSinceRef.current = 0;
                lastSpeechActivityAtRef.current = nowEpoch;
                vadActiveSpeechMsRef.current += dtMs;
              }
            } else {
              if (!vadBelowOffsetSinceRef.current) {
                vadBelowOffsetSinceRef.current = nowEpoch;
              }
              const hangoverMs = IS_MOBILE_DEVICE ? 360 : 180;
              if (nowEpoch - vadBelowOffsetSinceRef.current >= hangoverMs) {
                isVocalizingRef.current = false;
                // Anchor silence countdown precisely at speech offset time so 2.5s feels exact!
                lastSpeechActivityAtRef.current = vadBelowOffsetSinceRef.current;
                vadBelowOffsetSinceRef.current = 0;
              }
            }
          }
        } else {
          isVocalizingRef.current = false;
          vadBelowOffsetSinceRef.current = 0;
        }

        const bars: number[] = [];
        for (let b = 0; b < 24; b++) {
          const binIdx = Math.min(freqBuf.length - 1, vLo + Math.floor((b / 24) * Math.max(1, vHi - vLo)));
          bars.push(Math.max(4, Math.min(28, Math.round((freqBuf[binIdx] / 170) * 26))));
        }

        if (frameNow - lastWaveUiPushRef.current > 75) {
          lastWaveUiPushRef.current = frameNow;
          setMicLevel(lv);
          setMicRms(Number(rms.toFixed(3)));
          setNoiseFloorRmsState(Number(noiseFloorRef.current.toFixed(3)));
          setSpeechDetected(speechDetectedRef.current);
          setMicSpectrum(bars);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {}
  };

  const startRecognition = (isAutoRestart = false) => {
    if (micMutedRef.current) return;

    if (interviewerSpeakingRef.current || !isAutoRestart) {
      stopSpeaking();
    }

    if (sttModeRef.current === 'audio-backup') {
      startAudioBackupListening();
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      const canTranscribeAudio = Boolean(
        aiConfigRef.current.groqKey.trim() ||
          aiConfigRef.current.geminiKey.trim() ||
          serverProviders.groq ||
          serverProviders.gemini
      );
      if (canTranscribeAudio) {
        setSttMode('audio-backup');
        sttModeRef.current = 'audio-backup';
        setMicWarning('Using Audio AI Transcription (SpeechRecognition unavailable in this browser).');
        startAudioBackupListening();
      } else {
        setMicWarning('Live browser speech requires Chrome/Edge (or link a free Groq/Gemini key for Audio STT).');
      }
      return;
    }

    // Never run MediaRecorder alongside Web SpeechRecognition (prevents Windows WASAPI & Android mic lock)
    stopAudioBackupLoop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
      mediaRecorderRef.current = null;
    }
    if (IS_MOBILE_DEVICE) {
      // Free WebAudio/getUserMedia audio track on mobile so Google/Apple SpeechRecognition never throws "can't record"
      releaseAudioTracksForBrowserSpeech();
    }

    if (!isAutoRestart) {
      emptyEndStreakRef.current = 0;
      silentSpeechTicksRef.current = 0;
      triedLangFallbackRef.current = false;
    }

    shouldListenRef.current = true;
    isArmingRecRef.current = true;
    if (!isAutoRestart) setMicWarning(null);
    const token = ++recognitionTokenRef.current;
    clearAutoSendTimers();

    const oldRec = recognitionRef.current;
    recognitionRef.current = null;
    if (oldRec) {
      try {
        oldRec.onend = null;
        oldRec.onerror = null;
        oldRec.onresult = null;
        oldRec.abort ? oldRec.abort() : oldRec.stop();
      } catch {}
    }

    // Safe Chromium settle gap (160ms on restart, 200ms after TTS stop) prevents mic handle contention
    const settleMs = isAutoRestart ? 160 : 200;
    window.setTimeout(() => {
      if (token !== recognitionTokenRef.current || !shouldListenRef.current || micMutedRef.current || sttModeRef.current !== 'browser') {
        isArmingRecRef.current = false;
        return;
      }
      isArmingRecRef.current = false;
      try {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        rec.lang = speechLangRef.current;
        recSoundDetectedRef.current = false;
        const preSessionText = draftRef.current.trim();

        const scheduleAutoSend = (_currentText: string, hasInterim: boolean) => {
          const now = Date.now();
          hasInterimSpeechRef.current = hasInterim;
          speechDetectedRef.current = true;
          lastSpeechActivityAtRef.current = now;
          lastTranscriptChangeAtRef.current = now;
          setSpeechDetected(true);
          clearAutoSendTimers();
        };

        rec.onstart = () => {
          if (token === recognitionTokenRef.current) {
            setIsListening(true);
          }
        };
        rec.onaudiostart = () => {
          if (token === recognitionTokenRef.current) {
            silentSpeechTicksRef.current = 0;
          }
        };
        rec.onsoundstart = () => {
          if (token === recognitionTokenRef.current) {
            recSoundDetectedRef.current = true;
            silentSpeechTicksRef.current = 0;
            lastSpeechActivityAtRef.current = Date.now();
          }
        };
        rec.onspeechstart = () => {
          if (token === recognitionTokenRef.current) {
            recSoundDetectedRef.current = true;
            silentSpeechTicksRef.current = 0;
            lastSpeechActivityAtRef.current = Date.now();
          }
        };
        rec.onresult = (event: any) => {
          if (token !== recognitionTokenRef.current) return;
          recSoundDetectedRef.current = true;
          emptyEndStreakRef.current = 0;
          silentSpeechTicksRef.current = 0;
          setMicWarning(null);

          let sessionFinal = '';
          let sessionInterim = '';
          for (let i = 0; i < event.results.length; i++) {
            const piece = pickBestAlternative(event.results[i]).trim();
            if (!piece) continue;
            if (event.results[i].isFinal) sessionFinal += piece + ' ';
            else sessionInterim += piece + ' ';
          }
          if (!sessionFinal.trim() && !sessionInterim.trim()) return;

          const combined = [preSessionText, sessionFinal.trim(), sessionInterim.trim()]
            .filter(Boolean)
            .join(' ');
          const updated = normalizeTechTranscript(combined);
          setAnswerDraft(updated);
          draftRef.current = updated;
          setNodTrigger((n) => n + 1);
          scheduleAutoSend(updated, sessionInterim.trim().length > 0);
        };
        rec.onerror = (ev: any) => {
          if (token !== recognitionTokenRef.current) return;
          const errCode = String(ev?.error || '');
          setIsListening(false);
          if (errCode === 'not-allowed') {
            shouldListenRef.current = false;
            setMicWarning('Microphone permission blocked. Allow mic access in browser bar or type below.');
          } else if (errCode === 'language-not-supported' && speechLangRef.current === 'en-IN') {
            speechLangRef.current = 'en-US';
            setSpeechLang('en-US');
            setMicWarning('Switched speech accent to en-US for browser compatibility.');
          } else if (errCode === 'network' || errCode === 'service-not-allowed' || errCode === 'audio-capture' || errCode === 'aborted') {
            const canTranscribeAudio = Boolean(
              aiConfigRef.current.sarvamKey.trim() ||
                aiConfigRef.current.deepgramKey?.trim() ||
                aiConfigRef.current.groqKey.trim() ||
                aiConfigRef.current.geminiKey.trim() ||
                serverProviders.sarvam ||
                serverProviders.deepgram ||
                serverProviders.groq ||
                serverProviders.gemini
            );
            if (canTranscribeAudio) {
              setSttMode('audio-backup');
              sttModeRef.current = 'audio-backup';
              setMicWarning(`Mobile/Browser STT (${errCode}) busy — switched to Audio AI Transcription.`);
              startAudioBackupListening();
            } else if (errCode === 'audio-capture') {
              releaseAudioTracksForBrowserSpeech();
              setMicWarning('Mic capture busy on this device — freed background audio tap, tap Speak Answer to retry.');
            } else if (errCode !== 'aborted') {
              shouldListenRef.current = false;
              setMicWarning(`Browser speech unreachable (${errCode}). Check mic permissions or add a free Sarvam / Deepgram / Groq key.`);
            }
          }
        };
        rec.onend = () => {
          if (token !== recognitionTokenRef.current) return;
          recognitionRef.current = null;
          hasInterimSpeechRef.current = false;
          setIsListening(false);
          if (!recSoundDetectedRef.current) {
            emptyEndStreakRef.current += 1;
          } else {
            emptyEndStreakRef.current = 0;
          }
          if (
            shouldListenRef.current &&
            stageRef.current === 'call' &&
            !micMutedRef.current &&
            !pausedRef.current &&
            sttModeRef.current === 'browser'
          ) {
            // Never loop SpeechRecognition restarts on mobile phones (avoids repeating OS mic beep)
            if (IS_MOBILE_DEVICE) {
              setMicWarning('Tap "Speak Answer" when ready, or connect a free Deepgram / Sarvam / Groq key for silent mobile auto-VAD.');
              return;
            }
            if (emptyEndStreakRef.current >= 5) {
              setMicWarning('Browser speech stopped hearing audio — tap "STT: Audio AI" or "Speak Answer" to retry.');
              return;
            }
            const restartDelay = emptyEndStreakRef.current >= 2 ? 750 : 280;
            window.setTimeout(() => {
              if (
                token === recognitionTokenRef.current &&
                shouldListenRef.current &&
                stageRef.current === 'call' &&
                !micMutedRef.current &&
                sttModeRef.current === 'browser'
              ) {
                startRecognition(true);
              }
            }, restartDelay);
          }
        };
        recognitionRef.current = rec;
        rec.start();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        if (shouldListenRef.current && stageRef.current === 'call' && !micMutedRef.current) {
          window.setTimeout(() => {
            if (token === recognitionTokenRef.current && shouldListenRef.current) {
              startRecognition(true);
            }
          }, 350);
        }
      }
    }, settleMs);
  };

  const interruptAndAnswerNow = () => {
    if (pausedRef.current) {
      setIsPaused(false);
      pausedRef.current = false;
    }
    stopSpeaking();
    clearAutoSendTimers();
    lastSpeechActivityAtRef.current = 0;
    vadActiveSpeechMsRef.current = 0;
    if (!micMutedRef.current) {
      startRecognition(false);
    }
    answerInputRef.current?.focus();
  };

  const togglePauseInterview = () => {
    const nextPaused = !pausedRef.current;
    pausedRef.current = nextPaused;
    setIsPaused(nextPaused);
    if (nextPaused) {
      stopSpeaking();
      stopRecognition();
      clearAutoSendTimers();
    } else if (!micMutedRef.current && !interviewerSpeakingRef.current && !evaluatingRef.current) {
      lastSpeechActivityAtRef.current = 0;
      startRecognition(false);
    }
  };

  const enableCameraAndMic = async () => {
    setMediaError(null);
    setMicWarning(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      setMediaEnabled(true);
      setCamMuted(false);
      setMicMuted(false);

      if (lobbyVideoRef.current) {
        lobbyVideoRef.current.srcObject = stream;
        lobbyVideoRef.current.play().catch(() => {});
      }

      attachMicMeter(stream);
    } catch (err: any) {
      setMediaError(err?.message || 'Camera or microphone permission declined. You can still join using audio/text mode.');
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

    // Quick local parse immediately + optional AI refinement via any configured student key
    const local = parseResumeLocally(raw, user?.fullName || 'Candidate');
    setRoles(local.roles);
    setLevel(local.level);
    setSkills(local.skills);
    setProjectHighlights(local.projectHighlights);

    if (hasAnyKeyConfigured(aiConfigRef.current, serverProviders) && raw.trim().length > 40) {
      try {
        const prompt = `Extract JSON strictly from this resume:
{"roles":["max 2 target job roles"],"level":"New to the field|Experienced|Senior|Lead","skills":["up to 8 core technical skills"],"projects":["up to 3 concise 1-line project/experience summaries"]}
Resume text:\n${raw.slice(0, 4500)}`;
        const aiRes = await callUnifiedAi({
          prompt,
          config: aiConfigRef.current,
          jsonMode: true,
          timeoutMs: 9000,
        });
        const match = (aiRes.text || '').match(/\{[\s\S]*\}/);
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
          setUploadError('Could not extract readable text from that PDF. Try pasting your resume text or using your Skillex Learning profile.');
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
- Built Skillex Learning – AI-Powered Learning Management System using Java, JDBC, MySQL, HTML, CSS, JavaScript
- Developed FinCore Core Banking System modeling Savings and Current accounts using Java OOP and MySQL transactions`;
    processResumeContent(profileResume, 'Skillex Learning Profile');
  };

  // Authentic Indian IT 7-Stage Progressive & Adaptive Interviewer Engine
  const generateNextInterviewerTurn = async (
    prevQuestion: string | null,
    candidateAnswer: string | null,
    nextIdx: number,
    historyTurns: QaTurn[],
    capturedAudio?: { base64: string; mimeType: string } | null
  ): Promise<{
    reaction: string;
    question: string;
    score: number;
    strength: string;
    fix: string;
    category: string;
    stageNum: number;
    difficulty: DifficultyTier;
    needsCodePad?: boolean;
    advanceTurn?: boolean;
    heardTranscript?: string;
  }> => {
    const t0 = performance.now();
    const primaryRole = roles[0] || 'Java Full Stack Developer';
    const projectRef = projectHighlights[0] || `your recent ${skills[0] || 'Java'} project`;
    const isFinalQ = nextIdx >= totalQuestions;

    // Map nextIdx proportionally across Curriculum Stages 1..7 based on totalQuestions (8/12/16/24)
    const progressRatio = Math.min(1, Math.max(0, (nextIdx - 1) / Math.max(1, totalQuestions - 2)));
    const plannedStageNum =
      nextIdx <= 2
        ? 1
        : Math.min(7, Math.max(1, Math.floor(progressRatio * 7) + 1));
    const stageMeta = CURRICULUM_STAGES[plannedStageNum - 1] || CURRICULUM_STAGES[0];

    // Adaptive difficulty progression from recent candidate scores
    const prevScores = historyTurns.slice(-3).map((t) => t.score);
    const avgRecent =
      prevScores.length > 0 ? prevScores.reduce((a, b) => a + b, 0) / prevScores.length : 72;
    const nextDifficulty: DifficultyTier =
      plannedStageNum <= 1
        ? 'Beginner'
        : avgRecent >= 82 || plannedStageNum >= 6
        ? 'Advanced'
        : avgRecent >= 66 || plannedStageNum >= 3
        ? 'Intermediate'
        : 'Beginner';

    const buildLocalFallback = () => {
      if (!prevQuestion) {
        return {
          reaction: '',
          question: 'Good morning! Welcome to the interview. How are you doing today?',
          score: 80,
          strength: 'Opening greeting',
          fix: '',
          category: 'HR & Communication',
          stageNum: 1,
          difficulty: 'Beginner' as DifficultyTier,
          needsCodePad: false,
          advanceTurn: true,
        };
      }

      const rawAns = (candidateAnswer || '').trim();
      const lowerAns = rawAns.toLowerCase();
      const ansWordCount = lowerAns.split(/\s+/).filter(Boolean).length;
      const hasTechSignal =
        /\b(java|sql|class|object|thread|list|map|spring|oop|join|table|db|api|code|project|string|array|exception|hibernate|jdbc|jvm|jdk|jre|encapsulation|inheritance|polymorphism|abstraction|interface)\b/i.test(
          lowerAns
        );
      const isClarification =
        /\b(repeat|say that again|didn'?t hear|didn'?t understand|clarify|explain the question|give.*hint|pardon|sorry\??)\b/.test(
          lowerAns
        ) && ansWordCount < 18;
      const isOtherLanguage =
        /[\u0900-\u0D7F]/.test(rawAns) ||
        (/\b(hindi|hinglish|kannada|tamil|telugu|marathi|bengali|malayalam|samajh|samjha|nahi|kya|bolu|bolun|bhai|arre|yaar|matlab|haan|acha|theek hai|mera|meri|thoda|batao|karo)\b/i.test(
          lowerAns
        ) &&
          !hasTechSignal);
      const isOffTopic =
        ansWordCount < 22 &&
        !hasTechSignal &&
        /\b(wait|hold on|one second|one minute|someone at the door|call|phone|hungry|coffee|tea|water|joke|cricket|ipl|movie|song|weather|bored|testing mic|mic check|hello hello|nothing much|skip this|random)\b/i.test(
          lowerAns
        );

      if (isClarification) {
        return {
          reaction: 'Sure, let me rephrase that clearly for you.',
          question: prevQuestion,
          score: 75,
          strength: 'Asked for clarification rather than guessing.',
          fix: '',
          category: stageMeta.category,
          stageNum: currentStageRef.current,
          difficulty: difficultyTierRef.current,
          needsCodePad: false,
          advanceTurn: false,
        };
      }

      if (isOtherLanguage) {
        return {
          reaction: 'No problem at all! Think comfortably, and try putting your point in simple English.',
          question: prevQuestion,
          score: 75,
          strength: 'Communicated candidly when switching language.',
          fix: 'Summarise your technical thought in clear, simple English for the interview.',
          category: stageMeta.category,
          stageNum: currentStageRef.current,
          difficulty: difficultyTierRef.current,
          needsCodePad: false,
          advanceTurn: false,
        };
      }

      if (isOffTopic) {
        return {
          reaction: 'Sure, take a quick breath—no rush. Whenever you are ready, let us continue.',
          question: prevQuestion,
          score: 75,
          strength: 'Paused before answering.',
          fix: '',
          category: stageMeta.category,
          stageNum: currentStageRef.current,
          difficulty: difficultyTierRef.current,
          needsCodePad: false,
          advanceTurn: false,
        };
      }

      const wordCount = (candidateAnswer || '').trim().split(/\s+/).filter(Boolean).length;
      const saidDontKnow = /don'?t know|not sure|no idea|skipped|pass/i.test(lowerAns);
      const sc = saidDontKnow
        ? 46
        : candidateAnswer
        ? Math.min(94, Math.max(54, 52 + Math.min(36, wordCount * 2)))
        : 64;

      // Topic cross-questioning chains for authentic Java technical interview progression
      const lowerPrev = prevQuestion.toLowerCase();
      let crossUp: { q: string; cat: string; code?: boolean } | null = null;
      if (followUpDepthRef.current < 2) {
        if (/inheritance|acquire properties/i.test(lowerPrev) && !/diamond/i.test(lowerPrev)) {
          crossUp = /two classes|multiple inheritance/i.test(lowerPrev)
            ? {
                q: 'Exactly! Have you heard about the diamond problem—how does Java handle that ambiguity using interfaces?',
                cat: 'Core Technical',
              }
            : {
                q: "Nice! That's the idea. Why do we actually need inheritance, and can one Java class extend two classes simultaneously?",
                cat: 'Core Technical',
              };
        } else if (/jdk|jre|jvm/i.test(lowerPrev) && !/bytecode|platform/i.test(lowerAns)) {
          crossUp = {
            q: 'Good attempt! Let us explore that—how exactly does bytecode inside the JVM make Java platform-independent?',
            cat: 'Core Technical',
          };
        } else if (/==.*equals|equals.*==/i.test(lowerPrev) && !/hashcode/i.test(lowerPrev)) {
          crossUp = {
            q: 'That makes sense. Now what happens in a HashMap if you override equals() on a custom class without overriding hashCode()?',
            cat: 'Core Technical',
          };
        } else if (/hashmap/i.test(lowerPrev) && !/collision|tree/i.test(lowerPrev)) {
          crossUp = {
            q: "Interesting. What happens inside HashMap when two different keys produce the same bucket index, and how did Java 8 optimize it?",
            cat: 'Core Technical',
          };
        }
      }

      const stageBank: Record<number, Array<{ q: string; cat: string; code?: boolean }>> = {
        1: [
          {
            q: `That's good to hear. I'm ${persona.name}, ${persona.role}. Could you briefly introduce yourself and tell me how you got started with Java?`,
            cat: 'HR & Communication',
          },
          {
            q: `Thanks ${candidateFirst}. Let's start with Java fundamentals—how do JDK, JRE, and JVM work together, and how do they achieve platform independence?`,
            cat: 'Core Technical',
          },
          {
            q: 'In Java basics, how do primitive data types differ from reference types, and why do classes use constructors when initializing objects?',
            cat: 'Core Technical',
          },
          {
            q: 'Could you highlight the core features of Java that make it preferred for enterprise backend applications over C or C++?',
            cat: 'Core Technical',
          },
        ],
        2: [
          {
            q: 'Let us cover OOP concepts—what is inheritance in Java, and why do we use it instead of just copying code?',
            cat: 'Core Technical',
          },
          {
            q: 'Explain encapsulation and abstraction with a practical real-world banking or e-commerce example rather than textbook lines.',
            cat: 'Core Technical',
          },
          {
            q: 'How do method overloading and overriding differ at compile time versus runtime polymorphism?',
            cat: 'Core Technical',
          },
          {
            q: 'When designing a payment module, would you choose an abstract class or an interface—and why?',
            cat: 'Core Technical',
          },
        ],
        3: [
          {
            q: 'In Core Java, what is the difference between == and .equals(), and why did Java designers make String immutable?',
            cat: 'Core Technical',
          },
          {
            q: 'When building multi-threaded code vs heavy string concatenation, how would you choose between String, StringBuilder, and StringBuffer?',
            cat: 'Core Technical',
          },
          {
            q: 'What is the practical difference between the static and final keywords on variables, methods, and classes?',
            cat: 'Core Technical',
          },
          {
            q: 'Why does HashMap rely on both equals() and hashCode(), and how do arrays and strings handle memory in heap vs stack?',
            cat: 'Core Technical',
          },
        ],
        4: [
          {
            q: 'Explain exception handling in Java—how do multiple catch blocks order exceptions, and what is the difference between throw and throws?',
            cat: 'Core Technical',
          },
          {
            q: 'How does HashMap work internally in Java compared to storing objects in an ArrayList or LinkedList?',
            cat: 'Core Technical',
          },
          {
            q: 'How do ArrayList and LinkedList differ in internal structure, random lookup speed, and mid-list insertions?',
            cat: 'Core Technical',
          },
          {
            q: 'How do you create a thread using Runnable versus extending Thread, and when do you need synchronization?',
            cat: 'Core Technical',
          },
        ],
        5: [
          {
            q: 'In JDBC and SQL—how does PreparedStatement prevent SQL injection, and when do you use WHERE vs HAVING with GROUP BY?',
            cat: 'SQL & Database',
          },
          {
            q: 'Open the Code Pad and write a SQL query using a JOIN or subquery to find the second-highest salary from an Employees table.',
            cat: 'SQL & Database',
            code: true,
          },
          {
            q: 'Explain the practical difference between INNER JOIN and LEFT JOIN, and why database indexes speed up lookups but slow down writes.',
            cat: 'SQL & Database',
          },
          {
            q: 'Why is database normalization important, and how do DELETE, TRUNCATE, and DROP behave differently inside transactions?',
            cat: 'SQL & Database',
          },
        ],
        6: [
          {
            q: `Coming to your project (${projectRef}), walk me through the end-to-end flow from frontend to database—and what was your individual contribution?`,
            cat: 'Project & Scenarios',
          },
          {
            q: 'How does Dependency Injection work in Spring Boot, and how does Hibernate simplify database mapping compared to plain JDBC?',
            cat: 'Project & Scenarios',
          },
          {
            q: `In ${projectRef}, what was the toughest technical challenge you solved and how did you handle errors or validation?`,
            cat: 'Project & Scenarios',
          },
          {
            q: 'How does a Spring Boot REST controller process an HTTP request from JSON deserialization to database persistence?',
            cat: 'Project & Scenarios',
          },
        ],
        7: [
          {
            q: 'Open the Code Pad and write a Java method to find the second-largest distinct element in an integer array without sorting.',
            cat: 'Coding & DSA',
            code: true,
          },
          {
            q: 'Suppose a Spring Boot or JDBC endpoint suddenly starts returning HTTP 500 or slowing down under load. Step by step, how would you debug it?',
            cat: 'Project & Scenarios',
          },
          {
            q: 'Open the Code Pad and write a Java method to find the first non-repeating character in a string in linear time.',
            cat: 'Coding & DSA',
            code: true,
          },
          {
            q: 'If two concurrent requests update the same bank account balance simultaneously in MySQL, how would you prevent lost updates?',
            cat: 'Project & Scenarios',
          },
        ],
      };

      const askedSet = new Set(historyTurns.map((h) => h.question));
      if (prevQuestion) askedSet.add(prevQuestion);
      const orderedCandidates: Array<{ q: string; cat: string; code?: boolean }> = [];
      for (let s = plannedStageNum; s <= 7; s++) {
        orderedCandidates.push(...(stageBank[s] || []));
      }
      for (let s = 1; s < plannedStageNum; s++) {
        orderedCandidates.push(...(stageBank[s] || []));
      }
      const unasked =
        orderedCandidates.find((item) => !askedSet.has(item.q)) ||
        orderedCandidates[nextIdx % Math.max(1, orderedCandidates.length)];
      const closingQ = {
        q: `Alright ${candidateFirst}, before we wrap up—are you comfortable relocating or working from the office, and do you have any questions for me?`,
        cat: 'HR & Communication',
        code: false,
      };
      const picked = isFinalQ ? closingQ : crossUp && !askedSet.has(crossUp.q) ? crossUp : unasked;
      followUpDepthRef.current = crossUp && picked === crossUp ? followUpDepthRef.current + 1 : 0;

      const calibratedScore = saidDontKnow
        ? 38
        : wordCount < 6
        ? 54
        : Math.min(92, Math.max(58, 54 + Math.min(34, wordCount * 2)));

      return {
        reaction: saidDontKnow
          ? "You're alright, let's break it down simply—under the hood Java separates concerns cleanly here so code stays safe and reusable."
          : calibratedScore >= 78
          ? crossUp
            ? 'Oh, nice! Let us explore one deeper angle right on that.'
            : 'That is accurate. Let me give you a connected follow-up.'
          : "Good attempt! You're on the right track—there is one more practical detail worth connecting.",
        question: picked.q,
        score: calibratedScore,
        strength: saidDontKnow
          ? 'Honest about knowledge boundary rather than guessing blindly.'
          : wordCount >= 14
          ? 'Clear explanation covering core fundamentals.'
          : 'Direct response; expand with concrete examples and trade-offs.',
        fix: saidDontKnow
          ? 'Revise this topic with one hands-on Java example before your drive.'
          : calibratedScore >= 78
          ? 'Keep connecting "why" and complexity/edge cases clearly.'
          : 'Explain both what happens internally and why Java designed it that way.',
        category: picked.cat,
        stageNum: plannedStageNum,
        difficulty: nextDifficulty,
        needsCodePad: Boolean(picked.code),
        advanceTurn: true,
      };
    };

    // Turn 1: Natural warm greeting
    if (!prevQuestion) {
      setLastLatencyMs(10);
      return {
        reaction: '',
        question: 'Good morning! Welcome to the interview. How are you doing today?',
        score: 80,
        strength: 'Opening greeting',
        fix: '',
        category: 'HR & Communication',
        stageNum: 1,
        difficulty: 'Beginner',
        needsCodePad: false,
        advanceTurn: true,
      };
    }

    if (!hasAnyKeyConfigured(aiConfigRef.current, serverProviders)) {
      setLastLatencyMs(Math.round(performance.now() - t0));
      setLastProviderTag('Built-in Curriculum Engine');
      return buildLocalFallback();
    }

    // Compact full-session memory so 30-min (24-turn) interviews NEVER repeat topics or lose prior context
    const compactMemory = historyTurns
      .map((t, i) => `Q${i + 1}[S${t.stageNum || 1}:${t.score}]: "${t.question.slice(0, 72)}" -> "${t.answer.slice(0, 85)}"`)
      .join('\n');

    const roundGuidance =
      nextIdx === 2
        ? `Candidate replied to your greeting. Warmly introduce yourself in 1 sentence (${persona.name}, ${persona.role}), mention we will start from Java fundamentals and work through OOP, Core Java, SQL, and projects, and ask them to introduce themselves.`
        : isFinalQ
        ? `FINAL exchange (${nextIdx}/${totalQuestions}): shift smoothly to a friendly Indian IT HR closing (work mode / location comfort + if they have any questions for you).`
        : focusType === 'Behavioral & HR'
        ? `Keep a warm HR hiring manager focus while exploring ownership, teamwork, and previous answers.`
        : `CURRICULUM STAGE ${stageMeta.stage}/7 (${stageMeta.title}) | TARGET DIFFICULTY: ${nextDifficulty} | CURRENT TOPIC CROSS-QUESTION DEPTH: ${followUpDepthRef.current}/2.
Stage Topics: ${stageMeta.topics}.
Natural Cross-Questioning & Honest Evaluation Rules:
- Evaluate Candidate Answer strictly on technical correctness—no fake praise or inflated scores (wrong/"I don't know": 30-48, partial/vague: 52-74, solid: 76-90, deep with trade-offs: 91-97).
- NEVER jump straight to an unrelated topic if depth < 2! Stay on their answer:
  * If CORRECT: acknowledge naturally (vary phrasing like "Oh, nice! Why is that?", "Exactly! Let me give you a practical scenario.", "That's interesting. What happens if...") and ask a deeper WHY/HOW/EDGE-CASE cross-question (e.g., Inheritance -> why multiple class inheritance fails -> Diamond Problem -> interfaces; == vs .equals -> String pool -> hashCode contract; JDK/JRE/JVM -> platform independence).
  * If PARTIAL: point out the exact missing concept ("You're almost there—think about...") and ask a guiding cross-question.
  * If WRONG or UNKNOWN: calmly explain the real concept in 1-2 plain sentences and check understanding with a simpler connected question.
- Combine related concepts meaningfully (e.g., JDK vs JRE vs JVM + platform independence in one question) rather than separate trivial definitions.
- Probe declared skills (${skills.join(', ')}) and projects (${projectHighlights.slice(0, 2).join('; ')}). NEVER repeat questions from Session Memory.
- Ask ONLY ONE concise question at a time. Set "needsCodePad":true if asking to write Java or SQL.`;

    const hasAudio = Boolean(capturedAudio && capturedAudio.base64);
    const systemCtx = `You are ${persona.name} (${persona.role}), a genuinely warm, experienced Indian IT technical interviewer conducting a real-time voice/video interview with ${candidateFirst} for ${primaryRole} (${level}).
Real-Time AI Agent & Indian Interviewer Behaviour:
- Speak in warm, natural Indian corporate English—like a helpful Bengaluru/Pune/Hyderabad tech lead sitting across the table.
- Use brief, natural transitions ("Alright", "I see", "That's interesting", "Right, let's explore that") without robotic repetition.
- Keep spoken replies tight so real-time audio feels instantaneous (reaction <= 15 words, question <= 24 words).
- Multilingual / Hinglish Intelligence: If the candidate speaks Hindi, Hinglish, or another regional/world language, UNDERSTAND their meaning fully! If they gave a valid technical point in another language, acknowledge that technical point kindly and invite them to explain or answer in simple English; if they only asked to speak another language or hesitated, reassure them gently and set "advanceTurn":false on the pending question.
- Unnecessary / Off-Topic Speech Intelligence: If the candidate says unrelated casual remarks ("wait a minute", mic check, side jokes, background distractions, off-topic chatter), react with calm human warmth/tact in one brief sentence, set "advanceTurn":false, and bring them cleanly back to the pending question without moving forward or failing the interview.
- If candidate asks to repeat or clarify, set "advanceTurn":false and rephrase clearly.
${
  hasAudio
    ? 'Audio/Whisper speech is attached: capture clean verbatim speech (keeping Java, SQL, JDBC, Spring Boot, Hibernate, HashMap, OOP accurate, and preserving any Hindi/Hinglish words clearly) into "heardTranscript" and evaluate THAT answer.'
    : ''
}
Candidate Profile -> Skills: ${skills.join(', ')} | Projects: ${projectHighlights.slice(0, 2).join(' | ')}
Full Session Memory (${historyTurns.length} earlier exchanges — DO NOT REPEAT):\n${compactMemory || 'Q1: Greeting'}
Just Asked: "${prevQuestion}"
Candidate Said / Typed: "${(candidateAnswer || '').slice(0, 900)}"
Turn Directive: ${roundGuidance}
Respond strictly in JSON: {${hasAudio ? '"heardTranscript":"clean verbatim transcript",' : ''}"responseIntent":"technical_answer|other_language|off_topic_unnecessary|clarification","reaction":"max 15w warm human acknowledgement","score":75,"category":"${stageMeta.category}","stageNum":${stageMeta.stage},"difficulty":"${nextDifficulty}","strength":"short strength","fix":"short actionable correction or next step","needsCodePad":false,"advanceTurn":true,"question":"max 24w single clear spoken question"}`;

    const parseJsonReply = (rawOut: string, whisperHeard?: string) => {
      const match = rawOut.match(/\{[\s\S]*\}/);
      if (!match) return null;
      const parsed = JSON.parse(match[0]);
      if (!parsed.question) return null;
      setLastLatencyMs(Math.round(performance.now() - t0));
      const heard =
        (typeof parsed.heardTranscript === 'string' && parsed.heardTranscript.trim()) ||
        (whisperHeard && whisperHeard.trim()) ||
        undefined;
      const parsedStage = Number(parsed.stageNum);
      const safeStage = parsedStage >= 1 && parsedStage <= 7 ? parsedStage : plannedStageNum;
      const safeDiff: DifficultyTier =
        parsed.difficulty === 'Beginner' || parsed.difficulty === 'Intermediate' || parsed.difficulty === 'Advanced'
          ? parsed.difficulty
          : nextDifficulty;
      return {
        reaction: parsed.reaction || '',
        question: parsed.question,
        score: Math.max(25, Math.min(98, Number(parsed.score) || 75)),
        strength: parsed.strength || 'Clear response.',
        fix: parsed.fix || '',
        category: parsed.category || stageMeta.category,
        stageNum: safeStage,
        difficulty: safeDiff,
        needsCodePad: Boolean(parsed.needsCodePad),
        advanceTurn: parsed.advanceTurn !== false,
        heardTranscript: heard,
      };
    };

    try {
      const res = await callUnifiedAi({
        prompt: systemCtx,
        config: aiConfigRef.current,
        jsonMode: true,
        audio: hasAudio ? capturedAudio : null,
        timeoutMs: hasAudio ? 14000 : 11000,
      });
      const parsed = parseJsonReply(res.text, res.heardTranscript);
      if (parsed) {
        const cleanModel = res.model.split('/').pop()?.replace(/:free$/, '') || res.model;
        setLastProviderTag(`${res.provider} · ${cleanModel}`);
        return parsed;
      }
    } catch {
      // Fall through cleanly to local curriculum fallback if offline/rate-limited
    }

    setLastLatencyMs(Math.round(performance.now() - t0));
    setLastProviderTag('Local Curriculum Fallback');
    return buildLocalFallback();
  };

  const handleJoinInterview = async () => {
    // Unlock Web Audio + SpeechSynthesis synchronously during user gesture
    unlockSharedAudioContext();
    stickyTtsProviderRef.current = '';
    lockedOsVoiceUriRef.current = '';
    submittingRef.current = false;
    setIsPaused(false);
    pausedRef.current = false;
    // Reset all VAD & audio tracking refs cleanly on join
    speechDetectedRef.current = false;
    isVocalizingRef.current = false;
    vadBelowOffsetSinceRef.current = 0;
    lastSpeechActivityAtRef.current = 0;
    lastTranscriptChangeAtRef.current = 0;
    vadActiveSpeechMsRef.current = 0;
    finalizingVadRef.current = false;
    followUpDepthRef.current = 0;
    setSpeechDetected(false);
    setSilenceElapsedMs(0);
    setVadStatus('AI_SPEAKING');
    setStage('call');
    setSecondsLeft(durationMins * 60);
    setElapsedSeconds(0);
    setTurns([]);
    setQuestionIndex(1);
    setCurrentStage(1);
    setDifficultyTier('Beginner');
    setAnswerDraft('');
    setCodeDraft('');
    setShowCodePad(false);
    setInterviewerReaction('');
    setLastLatencyMs(null);
    setEvaluating(true);
    const canAudioStt = Boolean(
      aiConfigRef.current.sarvamKey.trim() ||
        aiConfigRef.current.deepgramKey?.trim() ||
        aiConfigRef.current.groqKey.trim() ||
        aiConfigRef.current.geminiKey.trim() ||
        serverProviders.sarvam ||
        serverProviders.deepgram ||
        serverProviders.groq ||
        serverProviders.gemini
    );
    if (IS_MOBILE_DEVICE) {
      if (canAudioStt) {
        // On Android/iOS phones, Audio AI + RMS VAD avoids "Google can't record you" & repeating OS mic chimes
        setSttMode('audio-backup');
        sttModeRef.current = 'audio-backup';
      } else {
        setSttMode('browser');
        sttModeRef.current = 'browser';
        releaseAudioTracksForBrowserSpeech();
      }
    }
    if (!micMutedRef.current) {
      ensureAudioMicMeter();
    }

    const firstTurn = await generateNextInterviewerTurn(null, null, 1, []);
    setCurrentQuestion(firstTurn.question);
    setCurrentStage(firstTurn.stageNum);
    setDifficultyTier(firstTurn.difficulty);
    setLiveFeed([{ role: 'interviewer', text: firstTurn.question, tag: 'Stage 1 · Opening' }]);
    setEvaluating(false);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    speakInterviewer(firstTurn.question, () => {
      if (!micMutedRef.current && !pausedRef.current) startRecognition(false);
    });
  };

  const handleSubmitAnswer = async () => {
    if (evaluatingRef.current || submittingRef.current) return;
    submittingRef.current = true;
    unlockSharedAudioContext();
    const wasAudioBackup = sttModeRef.current === 'audio-backup';
    clearAutoSendTimers();
    stopRecognition();
    stopSpeaking();

    try {
      const capturedAudio = await stopTurnRecorderBase64();
      let spokenRaw = draftRef.current.trim() || answerDraft.trim();
      if (wasAudioBackup && capturedAudio) {
        setSttTranscribing(true);
        const tailText = await transcribeAudioChunk(capturedAudio.base64, capturedAudio.mimeType, aiConfigRef.current);
        setSttTranscribing(false);
        if (tailText) {
          spokenRaw = [spokenRaw, tailText].filter(Boolean).join(' ');
        }
      }
      const writtenCode = codeDraftRef.current.trim();
      const spokenPart = normalizeTechTranscript(spokenRaw);
      if (wasAudioBackup && !spokenPart && !writtenCode) {
        // Never skip a turn with blank/noise-only audio when transcription returned empty
        speechDetectedRef.current = false;
        isVocalizingRef.current = false;
        vadBelowOffsetSinceRef.current = 0;
        lastSpeechActivityAtRef.current = 0;
        lastTranscriptChangeAtRef.current = 0;
        vadActiveSpeechMsRef.current = 0;
        finalizingVadRef.current = false;
        setSpeechDetected(false);
        setSilenceElapsedMs(0);
        setMicWarning("Didn't catch clear words — please speak clearly or check your Audio STT key.");
        if (!micMutedRef.current && !pausedRef.current) startRecognition(false);
        return;
      }
      const combinedAnswer = writtenCode
        ? `${spokenPart || 'Submitted implementation in code pad.'}\n\n[${codeLang.toUpperCase()} Code Submitted]:\n${writtenCode}`
        : spokenPart || '(Audio recorded — listen carefully)';

      setLiveFeed((prev) => [
        ...prev,
        {
          role: 'candidate',
          text: spokenPart || (capturedAudio ? '(Processing spoken audio...)' : '(Submitted code solution)'),
          tag: writtenCode ? `+ ${codeLang.toUpperCase()} Code` : capturedAudio ? 'Audio Sync' : undefined,
        },
      ]);
      evaluatingRef.current = true;
      setEvaluating(true);
      setNodTrigger((n) => n + 1);

      const isLast = questionIndex >= totalQuestions;
      // Avoid duplicate STT round-trips when Audio Backup already transcribed spokenPart cleanly
      const audioForAi = wasAudioBackup && spokenPart ? null : capturedAudio;
      const evalRes = await generateNextInterviewerTurn(
        currentQuestion,
        combinedAnswer,
        isLast ? totalQuestions : questionIndex + 1,
        turns,
        audioForAi
      );

      const finalHeardText =
        evalRes.heardTranscript && evalRes.heardTranscript.length >= spokenPart.length * 0.7
          ? evalRes.heardTranscript
          : spokenPart || evalRes.heardTranscript || '(Submitted code solution)';

      if (evalRes.heardTranscript && finalHeardText !== spokenPart) {
        setLiveFeed((prev) => {
          const idx = [...prev].reverse().findIndex((item) => item.role === 'candidate');
          if (idx < 0) return prev;
          const targetIdx = prev.length - 1 - idx;
          const copy = [...prev];
          copy[targetIdx] = { ...copy[targetIdx], text: finalHeardText };
          return copy;
        });
      }

      const isClarification = evalRes.advanceTurn === false && !isLast;
      if (!isClarification) {
        const updatedTurns: QaTurn[] = [
          ...turns,
          {
            question: currentQuestion,
            answer: finalHeardText,
            reaction: evalRes.reaction,
            score: evalRes.score,
            strength: evalRes.strength,
            fix: evalRes.fix,
            category: evalRes.category,
            stageNum: currentStageRef.current,
            difficulty: difficultyTierRef.current,
            submittedCode: writtenCode || undefined,
          },
        ];
        setTurns(updatedTurns);
      }

      setAnswerDraft('');
      draftRef.current = '';
      hasInterimSpeechRef.current = false;
      speechDetectedRef.current = false;
      isVocalizingRef.current = false;
      vadBelowOffsetSinceRef.current = 0;
      lastSpeechActivityAtRef.current = 0;
      lastTranscriptChangeAtRef.current = 0;
      vadActiveSpeechMsRef.current = 0;
      finalizingVadRef.current = false;
      setSpeechDetected(false);
      setSilenceElapsedMs(0);
      setAutoSendCountdown(null);
      if (!isClarification) {
        setCodeDraft('');
        codeDraftRef.current = '';
      }
      evaluatingRef.current = false;
      setEvaluating(false);

      if (isLast && !isClarification) {
        setShowCodePad(false);
        const closing = `Thank you for your time today, ${candidateFirst}. It was nice interacting with you—I am generating your full interview scorecard now.`;
        setInterviewerReaction(evalRes.reaction);
        setLiveFeed((prev) => [
          ...prev,
          ...(evalRes.reaction ? [{ role: 'note' as const, text: evalRes.reaction, tag: `Score ${evalRes.score}/100` }] : []),
          { role: 'interviewer', text: closing, tag: 'Closing' },
        ]);
        speakInterviewer([evalRes.reaction, closing].filter(Boolean), () => {
          finishInterview();
        });
      } else {
        if (!isClarification) {
          setQuestionIndex((i) => i + 1);
        }
        setCurrentStage(evalRes.stageNum);
        setDifficultyTier(evalRes.difficulty);
        setInterviewerReaction(evalRes.reaction);
        setCurrentQuestion(evalRes.question);
        setLiveFeed((prev) => [
          ...prev,
          ...(evalRes.reaction && !isClarification
            ? [{ role: 'note' as const, text: evalRes.reaction, tag: `${evalRes.score}/100` }]
            : []),
          {
            role: 'interviewer',
            text: evalRes.reaction && isClarification ? `${evalRes.reaction} ${evalRes.question}` : evalRes.question,
            tag: isClarification ? 'Clarification' : `Stage ${evalRes.stageNum} · ${evalRes.difficulty}`,
          },
        ]);
        if (evalRes.needsCodePad) {
          if (/\bsql\b|select\s+|query|table|salary/i.test(evalRes.question)) {
            setCodeLang('sql');
          } else {
            setCodeLang('java');
          }
          setShowCodePad(true);
        }
        const segments = evalRes.reaction ? [evalRes.reaction, evalRes.question] : [evalRes.question];
        speakInterviewer(segments, () => {
          if (!micMutedRef.current && !pausedRef.current) startRecognition(false);
        });
      }
    } finally {
      evaluatingRef.current = false;
      setEvaluating(false);
      submittingRef.current = false;
    }
  };

  useEffect(() => {
    submitLatestRef.current = handleSubmitAnswer;
  });

  const finishInterview = () => {
    stopRecognition();
    stopTurnRecorderBase64();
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
              <div className="h-1 rounded-full bg-zinc-900 dark:bg-white" />
              <div className="h-1 rounded-full bg-zinc-300 dark:bg-zinc-800" />
              <div className="h-1 rounded-full bg-zinc-300 dark:bg-zinc-800" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-xs">
            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>
                {hasAnyKeyConfigured(aiConfig, serverProviders)
                  ? `AI Engine Ready (${aiConfig.activeProvider === 'auto' ? 'Auto Route' : AI_PROVIDERS.find((p) => p.id === aiConfig.activeProvider)?.shortLabel || 'Custom'} · ${countConfiguredProviders(aiConfig)} key${countConfiguredProviders(aiConfig) === 1 ? '' : 's'})`
                  : 'Connect Gemini, Groq, OpenRouter Free, Mistral, or Cloudflare AI'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowKeyModal((v) => !v)}
              className="px-3 py-1 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer hover:border-emerald-500/40"
            >
              <Key className="w-3.5 h-3.5 text-emerald-500" />
              <span>{showKeyModal ? 'Hide Keys' : 'Add / Configure AI Keys'}</span>
            </button>
          </div>

          {showKeyModal && (
            <StudentAiKeysModal
              config={aiConfig}
              serverProviders={serverProviders}
              onSave={(next) => {
                setAiConfig(next);
                saveAiProviderConfig(next);
              }}
              onClose={() => setShowKeyModal(false)}
            />
          )}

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
              <label className="block rounded-2xl border-2 border-dashed border-zinc-300 dark:border-[#2e2e34] hover:border-zinc-500 dark:hover:border-zinc-400 bg-zinc-50 dark:bg-[#18181b] p-10 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept=".pdf,.txt,.md,image/*"
                  onChange={handleResumeFileUpload}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-2xl bg-zinc-200/80 dark:bg-[#242429] border border-zinc-300 dark:border-[#323238] text-zinc-900 dark:text-white flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Upload your resume
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  PDF, TXT, or Image. Your skills &amp; projects are extracted automatically.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-semibold transition-colors">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Choose a file</span>
                </div>
              </label>
            )}

            {uploadError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200 dark:border-[#242428] text-xs">
              <button
                type="button"
                onClick={() => setShowPasteBox((v) => !v)}
                className="font-semibold text-zinc-900 dark:text-white hover:underline cursor-pointer"
              >
                {showPasteBox ? 'Hide paste box' : "I'll type or paste instead"}
              </button>

              <button
                type="button"
                onClick={useSkillxProfile}
                className="px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] hover:bg-zinc-200 dark:hover:bg-[#232327] border border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200 font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Use My Skillex Learning Profile</span>
              </button>
            </div>

            {showPasteBox && (
              <div className="space-y-2.5">
                <textarea
                  rows={5}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume summary, technical skills (Java, Spring Boot, SQL, React...), and project experience..."
                  className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-[#111113] border border-zinc-300 dark:border-[#2a2a30] text-xs text-zinc-900 dark:text-white outline-none focus:border-blue-500"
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
              <div className="h-1 rounded-full bg-zinc-900 dark:bg-white" />
              <div className="h-1 rounded-full bg-zinc-900 dark:bg-white" />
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-300 dark:border-[#2e2e34] text-zinc-800 dark:text-zinc-200 text-xs font-medium"
                  >
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => setRoles((prev) => prev.filter((x) => x !== r))}
                      className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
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
                className="flex-1 py-2.5 px-5 rounded-xl bg-zinc-900 dark:bg-white hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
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
              onClick={() => setShowKeyModal((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer hover:border-emerald-500/40"
            >
              <Key className={`w-3.5 h-3.5 ${hasAnyKeyConfigured(aiConfig, serverProviders) ? 'text-emerald-500' : 'text-amber-500'}`} />
              <span>
                {elevenLabsKey || elevenLabsConfigured
                  ? `Bunty HD + ${countConfiguredProviders(aiConfig) || 'Server'} AI Ready`
                  : hasAnyKeyConfigured(aiConfig, serverProviders)
                  ? `AI Keys (${countConfiguredProviders(aiConfig)} linked · ${aiConfig.activeProvider === 'auto' ? 'Auto' : aiConfig.activeProvider})`
                  : 'Link Gemini / Groq / OpenRouter / Mistral / Cloudflare'}
              </span>
            </button>
          </div>

          {showKeyModal && (
            <StudentAiKeysModal
              config={aiConfig}
              serverProviders={serverProviders}
              onSave={(next) => {
                setAiConfig(next);
                saveAiProviderConfig(next);
              }}
              onClose={() => setShowKeyModal(false)}
            />
          )}

          {/* Header Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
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
                  onClick={() => {
                    unlockSharedAudioContext();
                    speakInterviewer(`Hello ${candidateFirst}, audio and speaker check looks great!`);
                  }}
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
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { m: 10, qs: '8 Qs' },
                    { m: 15, qs: '12 Qs' },
                    { m: 20, qs: '16 Qs' },
                    { m: 30, qs: '24 Qs' },
                  ].map((d) => (
                    <button
                      key={d.m}
                      type="button"
                      onClick={() => setDurationMins(d.m)}
                      className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        durationMins === d.m
                          ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white'
                          : 'bg-zinc-50 dark:bg-[#18181b] border-zinc-200 dark:border-[#26262a] text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{d.m} min</div>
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

              {/* Round Focus & Voice Engine */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                    Interview focus
                  </span>
                  <select
                    value={focusType}
                    onChange={(e) => setFocusType(e.target.value as FocusType)}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#26262a] text-xs text-zinc-900 dark:text-white outline-none"
                  >
                    <option value="Resume & Projects">Resume &amp; Projects</option>
                    <option value="Technical (Java / Full Stack)">Technical (Java / SQL)</option>
                    <option value="Behavioral & HR">Behavioral &amp; HR</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                    Voice engine
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#26262a]">
                    <button
                      type="button"
                      onClick={() => setVoiceMode('hd')}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        voiceMode === 'hd'
                          ? 'bg-white dark:bg-[#141416] text-emerald-600 dark:text-emerald-400 shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      Neural Indian
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoiceMode('realtime')}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        voiceMode === 'realtime'
                          ? 'bg-white dark:bg-[#141416] text-zinc-900 dark:text-white shadow-sm'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      Instant (0ms)
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 block">
                    Speaking cadence (Bunty Indian clarity)
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#26262a]">
                    {(
                      [
                        { id: 'calm', label: 'Slow & Clear' },
                        { id: 'natural', label: 'Natural' },
                        { id: 'brisk', label: 'Brisk' },
                      ] as const
                    ).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSpeechPace(sp.id)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          speechPace === sp.id
                            ? 'bg-white dark:bg-[#141416] text-emerald-600 dark:text-emerald-400 shadow-sm'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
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
          <div className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={persona.imageUrl}
                  alt={persona.name}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-emerald-500/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                    <span className="truncate">{persona.name}</span>
                    <span className="hidden md:inline text-zinc-400">· {persona.role}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                      <span className={`w-1.5 h-1.5 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`} />
                      {isPaused ? 'Paused' : 'Live'}
                    </span>
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-1.5">
                    <span>Q {questionIndex}/{totalQuestions}</span>
                    <span>·</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate max-w-[175px] sm:max-w-none">
                      Stage {currentStage}/7: {CURRICULUM_STAGES[currentStage - 1]?.title || focusType}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[10px] font-semibold">
                      {difficultyTier}
                    </span>
                    <span className="hidden md:inline text-[10px] opacity-75">· {activeVoiceLabel}</span>
                  </div>
                </div>
              </div>

              {/* Mobile-quick timer + Pause + End in first row */}
              <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[11px] font-mono font-semibold text-zinc-900 dark:text-white tabular-nums">
                  {formatTimer(secondsLeft)}
                </span>
                <button
                  type="button"
                  onClick={togglePauseInterview}
                  className="p-1.5 rounded-lg bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200 cursor-pointer"
                  aria-label={isPaused ? 'Resume interview' : 'Pause interview'}
                >
                  {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={finishInterview}
                  className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                >
                  End
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {lastLatencyMs !== null && (
                <span
                  title="Last AI response turnaround & active model"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  <span>{lastLatencyMs}ms</span>
                  {lastProviderTag && <span className="opacity-80">· {lastProviderTag}</span>}
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  setSpeechPace((p) => (p === 'calm' ? 'natural' : p === 'natural' ? 'brisk' : 'calm'))
                }
                className="px-2.5 py-1 sm:py-1.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[10px] sm:text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                title="Adjust interviewer speaking pace (Slow & Clear, Natural, Brisk)"
              >
                Pace: {speechPace === 'calm' ? 'Slow & Clear' : speechPace === 'natural' ? 'Natural' : 'Brisk'}
              </button>

              <button
                type="button"
                onClick={() => setVoiceMode((m) => (m === 'hd' ? 'realtime' : 'hd'))}
                className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[10px] sm:text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                title="Switch between ElevenLabs/Gemini Neural Indian voice and 0ms browser voice"
              >
                {voiceMode === 'hd' ? 'Neural Voice' : 'Instant (0ms)'}
              </button>

              <span className="hidden sm:flex px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-mono font-semibold text-zinc-900 dark:text-white tabular-nums items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                {formatTimer(secondsLeft)}
              </span>

              <button
                type="button"
                onClick={() => setCaptionsOn((v) => !v)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  captionsOn
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#2a2a30]'
                }`}
              >
                <Captions className="w-3.5 h-3.5" />
                <span>Captions</span>
              </button>

              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showTranscript
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-950'
                    : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-[#2a2a30]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Transcript</span>
              </button>

              <button
                type="button"
                onClick={togglePauseInterview}
                className={`hidden sm:flex px-3 py-1.5 rounded-xl text-xs font-semibold items-center gap-1.5 cursor-pointer border transition-colors ${
                  isPaused
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-zinc-100 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200'
                }`}
                title="Pause or resume the live interview cleanly"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={finishInterview}
                className="hidden sm:flex px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold items-center gap-1.5 cursor-pointer"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>End</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className={`${showTranscript ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-3 sm:space-y-4`}>
              {/* Video Stage: Unobstructed avatar frame on mobile, wide 16:9 w/ captions on desktop */}
              <div className="relative w-full aspect-[4/3] sm:aspect-video min-h-[255px] sm:min-h-[380px] rounded-2xl overflow-hidden bg-[#0b0b0d] border border-zinc-300 dark:border-[#26262a] shadow-2xl">
            {/* Real-Time 3D WebGL Talking Interviewer Model */}
            <LiveInterviewerViewport
              ref={avatarHandleRef}
              personaId={persona.id}
              imageUrl={persona.imageUrl}
              speaking={interviewerSpeaking}
              listening={isListening}
              thinking={evaluating}
              wordPulseCount={wordPulseCount}
              nodTrigger={nodTrigger}
            />

            {/* Subtle studio vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20 pointer-events-none" />

            {/* Auto-Send 2.5s VAD Silence Countdown Banner */}
            {autoSendCountdown !== null && (
              <div className="absolute top-11 sm:top-14 left-1/2 -translate-x-1/2 z-20 max-w-[92%] px-3 sm:px-4 py-1.5 rounded-full bg-emerald-600/95 text-white text-[11px] sm:text-xs font-semibold shadow-xl flex items-center gap-2 sm:gap-3 animate-fade-up whitespace-nowrap">
                <span>Sending in {autoSendCountdown}s</span>
                <button
                  type="button"
                  onClick={() => {
                    clearAutoSendTimers();
                    lastSpeechActivityAtRef.current = Date.now() + 2500;
                  }}
                  className="px-2 py-0.5 rounded bg-black/25 hover:bg-black/40 text-[10px] sm:text-[11px] font-bold cursor-pointer"
                >
                  Wait
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAutoSendTimers();
                    handleSubmitAnswer();
                  }}
                  className="underline text-[10px] sm:text-[11px] font-bold cursor-pointer"
                >
                  Send now
                </button>
              </div>
            )}

            {/* Top-left REC + Question Progress Pill */}
            <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between pointer-events-none">
              <div className="px-2.5 sm:px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 sm:gap-2">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-red-500 animate-pulse" />
                <span>REC {formatTimer(elapsedSeconds)}</span>
              </div>

              <div className="px-2.5 sm:px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-white text-[10px] sm:text-xs font-semibold">
                Question {questionIndex} of {totalQuestions}
              </div>
            </div>

            {/* Desktop Floating Captions + Equalizer Waveform (hidden on mobile so avatar face stays 100% clear) */}
            {captionsOn && (
              <div className="hidden sm:block absolute bottom-4 left-4 right-64 max-w-2xl rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 p-4 text-white space-y-2.5">
                {interviewerReaction && (
                  <div className="text-[11px] text-emerald-300 font-medium">
                    {persona.name.split(' ')[0]}: {interviewerReaction}
                  </div>
                )}

                <div className="text-[10px] uppercase tracking-wider text-zinc-300 font-semibold flex items-center gap-2">
                  <span>{focusType}</span>
                  {interviewerSpeaking && (
                    <span className="text-amber-300 animate-pulse">· Speaking</span>
                  )}
                  {evaluating && (
                    <span className="text-amber-300 animate-pulse">· Reviewing answer...</span>
                  )}
                </div>

                <p className="text-sm sm:text-base font-semibold leading-snug">
                  &ldquo;{currentQuestion || 'Joining interview room...'}&rdquo;
                </p>

                {/* Real-Time Audio-Driven Live Voice Waveform */}
                <div className="flex items-center gap-1.5 h-6 pt-0.5">
                  {Array.from({ length: 24 }).map((_, i) => {
                    const wavePx = interviewerSpeaking
                      ? 5 + Math.round(Math.abs(Math.sin((wordPulseCount + 1) * 0.8 + i * 0.55)) * 16)
                      : isListening && !micMuted && !isPaused
                      ? micSpectrum[i] ?? 5
                      : 3;
                    return (
                      <span
                        key={i}
                        className={`flex-1 rounded-full transition-all duration-75 ${
                          interviewerSpeaking
                            ? 'bg-amber-400'
                            : isListening && !micMuted && !isPaused
                            ? 'bg-emerald-400'
                            : 'bg-white/25'
                        }`}
                        style={{ height: `${wavePx}px` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Self-View PiP Webcam (Compact corner card on mobile, full PiP on desktop) */}
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 w-20 sm:w-52 aspect-[3/4] sm:aspect-video rounded-xl overflow-hidden bg-zinc-900 border border-white/25 sm:border-2 shadow-2xl">
              {mediaEnabled && !camMuted ? (
                <video
                  ref={callVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-400 text-[10px] sm:text-[11px] gap-1">
                  <VideoOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="truncate max-w-[90%]">{candidateFirst}</span>
                </div>
              )}
              <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-[8px] sm:text-[9px] text-white font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                You
              </div>
            </div>
          </div>

          {/* Mobile Question & Waveform Card (Cleanly below video so mobile 3D avatar is 100% unobstructed) */}
          {captionsOn && (
            <div className="sm:hidden p-3.5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-2">
              {interviewerReaction && (
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  {persona.name.split(' ')[0]}: {interviewerReaction}
                </div>
              )}
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                <span>Stage {currentStage}/7 · {difficultyTier}</span>
                {interviewerSpeaking ? (
                  <span className="text-amber-500 animate-pulse">AI Speaking</span>
                ) : evaluating ? (
                  <span className="text-amber-500 animate-pulse">Evaluating...</span>
                ) : isListening ? (
                  <span className="text-emerald-500">Listening</span>
                ) : null}
              </div>
              <p className="text-sm font-semibold leading-snug text-zinc-900 dark:text-white">
                &ldquo;{currentQuestion || 'Joining interview room...'}&rdquo;
              </p>
              <div className="flex items-center gap-1 h-5 pt-0.5">
                {Array.from({ length: 24 }).map((_, i) => {
                  const wavePx = interviewerSpeaking
                    ? 4 + Math.round(Math.abs(Math.sin((wordPulseCount + 1) * 0.8 + i * 0.55)) * 13)
                    : isListening && !micMuted && !isPaused
                    ? Math.min(18, micSpectrum[i] ?? 4)
                    : 3;
                  return (
                    <span
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-75 ${
                        interviewerSpeaking
                          ? 'bg-amber-400'
                          : isListening && !micMuted && !isPaused
                          ? 'bg-emerald-500'
                          : 'bg-zinc-300 dark:bg-zinc-700'
                      }`}
                      style={{ height: `${wavePx}px` }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Live Coding / SQL Scratchpad (collapsible when interviewer asks code/query) */}
          {showCodePad && (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#141416] border border-blue-500/35 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-blue-500" />
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Live Coding &amp; SQL Pad (evaluated with your answer)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['java', 'sql'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setCodeLang(lang)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase cursor-pointer ${
                        codeLang === lang
                          ? 'bg-blue-600 text-white'
                          : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-600 dark:text-zinc-400'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowCodePad(false)}
                    className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    title="Hide Code Pad"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                spellCheck={false}
                value={codeDraft}
                onChange={(e) => {
                  clearAutoSendTimers();
                  setCodeDraft(e.target.value);
                }}
                placeholder={
                  codeLang === 'java'
                    ? '// Write your Java solution here (clean method + time/space complexity)...\npublic static int[] twoSum(int[] nums, int target) {\n    \n}'
                    : '-- Write your SQL query here...\nSELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);'
                }
                className="w-full p-3.5 rounded-xl bg-zinc-950 text-emerald-300 font-mono text-xs border border-zinc-800 outline-none focus:border-blue-500 resize-y leading-relaxed"
              />
            </div>
          )}

          {/* Live Answer Input + Call Controls Dock */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-3">
            {/* Live Mic Health & Activity Meter Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-semibold border ${
                    micMuted
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                      : isListening
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : interviewerSpeaking
                      ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-[#2a2a30]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isPaused
                        ? 'bg-amber-500'
                        : micMuted
                        ? 'bg-amber-500'
                        : evaluating || sttTranscribing
                        ? 'bg-amber-400 animate-pulse'
                        : interviewerSpeaking
                        ? 'bg-amber-400 animate-pulse'
                        : isListening
                        ? 'bg-emerald-500 animate-ping'
                        : 'bg-zinc-400'
                    }`}
                  />
                  <span>
                    {isPaused
                      ? 'Interview Paused · Tap Resume above'
                      : micMuted
                      ? 'Mic Muted'
                      : evaluating || sttTranscribing
                      ? 'Processing your response...'
                      : interviewerSpeaking
                      ? 'AI Responding · Press Space or Interrupt to speak'
                      : isListening
                      ? 'Listening · Auto-submits after 2.5s silence'
                      : 'Ready · Tap Speak Answer'}
                  </span>
                </span>

                {!micMuted && (
                  <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30]">
                    <Mic className="w-3 h-3 text-emerald-500" />
                    <div className="w-16 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-75"
                        style={{ width: `${Math.max(micLevel > 2 ? 12 : 4, micLevel)}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const next = speechLang === 'en-IN' ? 'en-US' : 'en-IN';
                    setSpeechLang(next);
                    speechLangRef.current = next;
                    if (isListening && sttMode === 'browser') startRecognition(true);
                  }}
                  className="px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-[10px] font-semibold text-zinc-600 dark:text-zinc-300 hover:border-zinc-400 cursor-pointer"
                  title="Switch live speech accent detection between Indian English and US English"
                >
                  Mic Lang: {speechLang}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = sttMode === 'browser' ? 'audio-backup' : 'browser';
                    setSttMode(next);
                    sttModeRef.current = next;
                    setMicWarning(null);
                    if (isListening || shouldListenRef.current) {
                      startRecognition(false);
                    }
                  }}
                  className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer ${
                    sttMode === 'audio-backup'
                      ? 'bg-violet-500/15 border-violet-500/35 text-violet-700 dark:text-violet-300'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-600 dark:text-zinc-300 hover:border-zinc-400'
                  }`}
                  title="Switch between Chrome live speech recognition and Audio AI transcription backup"
                >
                  {sttTranscribing
                    ? 'Transcribing...'
                    : sttMode === 'audio-backup'
                    ? 'STT: Audio AI'
                    : 'STT: Browser'}
                </button>
              </div>

              {micWarning && (
                <span className="text-amber-600 dark:text-amber-400 font-medium">{micWarning}</span>
              )}
            </div>

            {/* Live Mic & VAD Telemetry Debug Strip */}
            <div
              data-testid="vad-telemetry-bar"
              className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-1.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#24242a] text-[10px] font-mono text-zinc-600 dark:text-zinc-400"
            >
              <span data-testid="vad-mic-status">
                Mic: <strong className="text-zinc-900 dark:text-zinc-200">{isListening ? 'ACTIVE' : interviewerSpeaking ? 'LOCKED(AI)' : isPaused ? 'PAUSED' : 'IDLE'}</strong>
              </span>
              <span data-testid="vad-rms">
                RMS: <strong className="text-zinc-900 dark:text-zinc-200">{micRms.toFixed(3)}</strong> (Floor {noiseFloorRmsState.toFixed(3)})
              </span>
              <span data-testid="vad-speech-detected">
                Speech: <strong className={speechDetected ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500'}>{speechDetected ? 'YES' : 'NO'}</strong>
              </span>
              <span data-testid="vad-silence-timer">
                Silence: <strong className="text-zinc-900 dark:text-zinc-200">{(silenceElapsedMs / 1000).toFixed(1)}s / {(listenPatience === 'patient' ? 4.0 : 2.5).toFixed(1)}s</strong>
              </span>
              <span data-testid="vad-status-pill">
                Auto-Submit: <strong className={vadStatus === 'SILENCE_COUNTDOWN' || vadStatus === 'SUBMITTING' || vadStatus === 'FINALIZING' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-900 dark:text-zinc-200'}>{autoSendVoice ? vadStatus : 'OFF'}</strong>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <textarea
                ref={answerInputRef}
                rows={2}
                value={answerDraft}
                onChange={(e) => {
                  if (interviewerSpeaking) stopSpeaking();
                  clearAutoSendTimers();
                  setAnswerDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmitAnswer();
                  }
                }}
                placeholder={
                  isPaused
                    ? 'Interview paused. Resume when ready to continue...'
                    : interviewerSpeaking
                    ? 'AI responding... start typing or click Interrupt & Answer Now'
                    : isListening
                    ? 'Listening live (auto-submits after 2.5s silence)... press Enter anytime to send'
                    : 'Click Speak Answer or type your response here (Enter to send)...'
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
                {interviewerSpeaking ? (
                  <button
                    type="button"
                    onClick={interruptAndAnswerNow}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Interrupt &amp; Answer Now</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => (isListening ? stopRecognition() : startRecognition(false))}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isListening
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {isListening ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isListening ? 'Listening Live (Pause)' : 'Speak Answer'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleMicTrack}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  {micMuted ? <MicOff className="w-3.5 h-3.5 text-amber-500" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{micMuted ? 'Unmute' : 'Mute'}</span>
                </button>

                <button
                  type="button"
                  onClick={toggleCameraTrack}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  {camMuted ? <VideoOff className="w-3.5 h-3.5 text-amber-500" /> : <Video className="w-3.5 h-3.5" />}
                  <span>{camMuted ? 'Cam Off' : 'Cam On'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCodePad((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center gap-1.5 cursor-pointer transition-colors ${
                    showCodePad
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-zinc-100 dark:bg-[#1b1b1e] border-zinc-200 dark:border-[#2a2a30] text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showCodePad ? 'Hide Code Pad' : 'Code / SQL Pad'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    unlockSharedAudioContext();
                    speakInterviewer(currentQuestion);
                  }}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat</span>
                </button>

                <button
                  type="button"
                  onClick={() => setListenPatience((p) => (p === 'patient' ? 'standard' : 'patient'))}
                  className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer"
                  title="Switch silence auto-submit timeout between 2.5s VAD (Standard) and 4s Think Time"
                >
                  Auto-Send: {listenPatience === 'patient' ? '4.0s Think' : '2.5s VAD'}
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
                  <span>Auto Turn: {autoSendVoice ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          </div>
            </div>

            {showTranscript && (
              <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col max-h-[600px] overflow-hidden">
                <div className="px-4 py-3 border-b border-zinc-200 dark:border-[#26262a] flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">
                      Live Dialogue &amp; Insights
                    </h3>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Say &ldquo;repeat&rdquo; or &ldquo;clarify&rdquo; anytime
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300">
                    {turns.length}/{totalQuestions}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
                  {liveFeed.map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border ${
                        item.role === 'interviewer'
                          ? 'bg-zinc-50 dark:bg-[#18181b] border-zinc-200 dark:border-[#26262a] text-zinc-800 dark:text-zinc-200'
                          : item.role === 'note'
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                          : 'bg-blue-500/10 border-blue-500/25 text-zinc-900 dark:text-blue-100 ml-4'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wide opacity-75">
                          {item.role === 'interviewer'
                            ? persona.name.split(' ')[0]
                            : item.role === 'note'
                            ? 'Live Evaluation'
                            : 'You'}
                        </span>
                        {item.tag && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-medium">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="leading-relaxed">{item.text}</p>
                    </div>
                  ))}

                  {isListening && answerDraft.trim() && (
                    <div className="p-2.5 rounded-xl border border-dashed border-emerald-500/40 bg-emerald-500/5 text-zinc-800 dark:text-zinc-200 ml-4">
                      <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400 block mb-0.5">
                        You (speaking...)
                      </span>
                      <p className="leading-relaxed opacity-90">{answerDraft}</p>
                    </div>
                  )}

                  {evaluating && (
                    <div className="p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                      <span>Understanding your response...</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== STAGE 5: PERFORMANCE SCORECARD ==================== */}
      {stage === 'report' && (() => {
        const finalScore = overallScore || 0;
        const verdict =
          finalScore >= 80 ? 'Strong' : finalScore >= 62 ? 'Average' : 'Needs Improvement';
        const verdictCls =
          verdict === 'Strong'
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
            : verdict === 'Average'
            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35'
            : 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/35';

        const categoryGroups = Array.from(
          turns.reduce((map, t) => {
            const k = t.category || 'Core Technical';
            const arr = map.get(k) || [];
            arr.push(t.score);
            map.set(k, arr);
            return map;
          }, new Map<string, number[]>())
        ).map(([cat, scores]) => ({
          cat,
          avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
          count: scores.length,
        }));

        const strongPoints = turns.filter((t) => t.score >= 76 && t.strength).map((t) => t.strength);
        const weakPoints = turns.filter((t) => t.fix && t.fix.trim()).map((t) => t.fix);

        return (
          <div className="space-y-5">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-700 dark:text-zinc-300 text-[11px] font-semibold border border-zinc-200 dark:border-[#2a2a30]">
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                    <span>Interview Evaluation</span>
                  </div>
                  {turns.length > 0 && (
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${verdictCls}`}>
                      Verdict: {verdict}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
                  Performance Feedback Report
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {roles[0]} · Panelist: {persona.name} · Duration: {formatTimer(elapsedSeconds)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-5 py-3 rounded-2xl bg-zinc-100 dark:bg-[#1b1b1e] border border-zinc-200 dark:border-[#2a2a30] text-center">
                  <div className="text-[10px] uppercase text-zinc-500 dark:text-zinc-400 font-semibold">
                    Overall Score
                  </div>
                  <div className="text-2xl font-bold text-zinc-900 dark:text-white tabular-nums">
                    {turns.length > 0 ? `${finalScore} / 100` : '--'}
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

            {turns.length > 0 && (
              <>
                {/* Category Score Bars */}
                <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-3">
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                    Category Breakdown
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {categoryGroups.map((g) => (
                      <div
                        key={g.cat}
                        className="p-3.5 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#26262a] space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                            {g.cat}
                          </span>
                          <span className="font-bold text-zinc-900 dark:text-white tabular-nums">
                            {g.avg}/100
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              g.avg >= 80
                                ? 'bg-emerald-500'
                                : g.avg >= 62
                                ? 'bg-amber-500'
                                : 'bg-zinc-500'
                            }`}
                            style={{ width: `${g.avg}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Strong & Weak Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-2">
                    <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Strong Areas
                    </h3>
                    <ul className="space-y-1.5 list-disc pl-4 text-zinc-700 dark:text-zinc-300">
                      {(strongPoints.length > 0
                        ? strongPoints
                        : ['Completed responses and participated in the live call.']
                      ).map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] space-y-2">
                    <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                      Recommended Focus &amp; Fixes
                    </h3>
                    <ul className="space-y-1.5 list-disc pl-4 text-zinc-700 dark:text-zinc-300">
                      {(weakPoints.length > 0
                        ? weakPoints
                        : ['Keep practicing concise STAR project explanations and time/space analysis.']
                      ).map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}

            <div className="space-y-3">
              {turns.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#141416] border border-zinc-200 dark:border-[#26262a] text-xs text-zinc-500">
                  Session ended before submitting an answer. Click Practice Again to complete a round.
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
                          Question {idx + 1} · {t.category}
                        </span>
                        <h3 className="text-sm font-semibold text-zinc-900 dark:text-white mt-0.5">
                          {t.question}
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-[#1b1b1e] text-zinc-900 dark:text-white font-bold tabular-nums shrink-0 border border-zinc-200 dark:border-[#2a2a30]">
                        {t.score}/100
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-[#18181b] border border-zinc-200 dark:border-[#26262a] text-zinc-700 dark:text-zinc-300 space-y-2">
                      <div>
                        <span className="font-semibold text-zinc-900 dark:text-white block mb-1">
                          Your Response:
                        </span>
                        {t.answer}
                      </div>
                      {t.submittedCode && (
                        <pre className="p-2.5 rounded-lg bg-zinc-950 text-emerald-300 font-mono text-[11px] overflow-x-auto border border-zinc-800">
                          {t.submittedCode}
                        </pre>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300">
                        <span className="font-semibold block mb-0.5">What worked well</span>
                        {t.strength}
                      </div>
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300">
                        <span className="font-semibold block mb-0.5">Correction / Next Step</span>
                        {t.fix || 'Keep this clarity and pace consistent.'}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default MockInterviewPage;
