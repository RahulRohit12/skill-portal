import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import {
  Code2,
  Play,
  Send,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Cpu,
  History,
  Terminal,
  FileCode,
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Settings,
  Sun,
  Moon,
  Bot,
  Sparkles,
  Globe,
  Download,
  ExternalLink,
  Columns
} from 'lucide-react';
import api from '../api/client';
import { CodingProblemDetail, RunCodeResult, SubmitCodeResult } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { assignmentStore, AssignmentQuestion } from '../services/assignmentStore';
import { executeCode, evaluateAllTestCases, TestCaseItem } from '../services/compilerService';
import { AiCodeMentor } from '../components/coding/AiCodeMentor';
import { parseVisualSequence } from '../utils/problemVisualParser';
import { recordStudentSubmissionForToday } from '../components/dashboard/PracticeStreak';

export const CodingWorkspacePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdminOrInstructor = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_INSTRUCTOR';
  const problemId = Number(searchParams.get('problemId')) || 1;
  const questionId = Number(searchParams.get('questionId')) || 101;
  const assignmentId = searchParams.get('assignmentId') ? Number(searchParams.get('assignmentId')) : null;

  const [problem, setProblem] = useState<CodingProblemDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLeftTab, setActiveLeftTab] = useState<'description' | 'history' | 'ai-mentor'>('description');
  const [history, setHistory] = useState<any[]>([]);

  // Editor State
  const [language, setLanguage] = useState<'java' | 'python' | 'javascript'>('java');
  const [code, setCode] = useState<string>('');
  const [cssCode, setCssCode] = useState<string>('');
  const [webFileTab, setWebFileTab] = useState<'html' | 'css'>('html');
  const [previewExpanded, setPreviewExpanded] = useState<boolean>(false);
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'light'>('vs-dark');
  const editorInstanceRef = useRef<any>(null);

  useEffect(() => {
    const relayout = () => {
      try {
        editorInstanceRef.current?.layout();
      } catch {}
    };
    const t = window.setTimeout(relayout, 80);
    window.addEventListener('resize', relayout);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', relayout);
    };
  }, [language, webFileTab]);

  // Execution State
  const [activeConsoleTab, setActiveConsoleTab] = useState<'sample' | 'cases' | 'custom' | 'result' | 'preview'>('sample');
  const [selectedCaseIdx, setSelectedCaseIdx] = useState<number>(0);
  const [customInput, setCustomInput] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<RunCodeResult | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitCodeResult | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  // Interactive MCQ Quiz State (for Java Quiz, SQL, Spring, JS assignments)
  const [mcqOptions, setMcqOptions] = useState<Array<{ label: string; text: string; isCorrect: boolean }>>([]);
  const [mcqQuestionType, setMcqQuestionType] = useState<string>('CODING');
  const [mcqExplanation, setMcqExplanation] = useState<string>('');
  const [mcqMarks, setMcqMarks] = useState<number>(10);
  const [selectedMcqLabels, setSelectedMcqLabels] = useState<string[]>([]);
  const [mcqResult, setMcqResult] = useState<{ correct: boolean; message: string; marksAwarded: number } | null>(null);

  // Fallback problem details
  const fallbackProblem: CodingProblemDetail = {
    id: 101,
    title: 'Add 2 Integers',
    slug: 'add-2-integers',
    description: 'Write a Java program to read two integers m and n from standard input and print their sum.',
    inputFormat: 'First line contains integer m. Second line contains integer n.',
    outputFormat: 'Print the sum of both the integers m and n.',
    constraints: '-10^9 <= m, n <= 10^9',
    difficulty: 'EASY',
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    starterCodeJava: `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int m = scanner.nextInt();
        int n = scanner.nextInt();
        
        // Print sum of m and n
        System.out.println(m + n);
    }
}`,
    starterCodePython: `import sys\nlines = sys.stdin.read().split()\nif len(lines) >= 2:\n    print(int(lines[0]) + int(lines[1]))`,
    starterCodeJs: `const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);\nif (input.length >= 2) {\n    console.log(parseInt(input[0]) + parseInt(input[1]));\n}`,
    sampleTestCases: [
      { id: 1, orderIndex: 1, inputData: '5\n10\n', expectedOutput: '15', explanation: '5 + 10 = 15' },
      { id: 2, orderIndex: 2, inputData: '20\n30\n', expectedOutput: '50', explanation: '20 + 30 = 50' },
    ],
  };

  useEffect(() => {
    setLoading(true);
    setRunResult(null);
    setSubmitResult(null);
    setSelectedMcqLabels([]);
    setMcqResult(null);

    const initQuestion = async () => {
      // Detect whether student's domain is Python / Data Science (vs Java) so editor defaults to Python 3 seamlessly
      let preferPython = assignmentId === 10 || (questionId >= 951 && questionId <= 960);
      if (!preferPython && !isAdminOrInstructor) {
        try {
          const coursesRes = await api.get('/courses');
          const courseList = coursesRes.data?.data;
          if (Array.isArray(courseList) && courseList.length > 0) {
            const titles = courseList.map((c: any) => String(c.title || '').toLowerCase());
            const hasPy = titles.some((t) => t.includes('python') || t.includes('data science') || t.includes('django'));
            const hasJava = titles.some((t) => t.includes('java') && !t.includes('script'));
            if (hasPy && !hasJava) preferPython = true;
          }
        } catch {
          // ignore if offline
        }
      }

      const defaultPythonStub = `import sys\n\ndef solve():\n    data = sys.stdin.read().strip()\n    # Write your Python 3 solution here\n\nif __name__ == "__main__":\n    solve()`;

      // 1. Check local assignmentStore first
      let storeQ = assignmentStore.getQuestionById(questionId);

      // If not present in local store, fetch from backend assignment to sync latest questions
      if (!storeQ) {
        await assignmentStore.fetchFromBackend(assignmentId || 1);
        storeQ = assignmentStore.getQuestionById(questionId);
      }

      if (storeQ) {
        const qOptions = storeQ.options || [];
        setMcqOptions(qOptions);
        setMcqQuestionType(storeQ.questionType || 'CODING');
        setMcqExplanation(storeQ.explanation || '');
        setMcqMarks(storeQ.marks || 10);
        const pyStarter = storeQ.starterCodePython || defaultPythonStub;
        setProblem({
          id: storeQ.id,
          title: storeQ.title,
          slug: storeQ.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: storeQ.description,
          inputFormat: storeQ.inputFormat,
          outputFormat: storeQ.outputFormat,
          constraints: storeQ.constraints,
          difficulty: storeQ.difficulty,
          timeLimitMs: 2000,
          memoryLimitMb: 256,
          starterCodeJava: storeQ.starterCodeJava,
          starterCodePython: pyStarter,
          starterCodeJs: storeQ.starterCodeCss || '',
          sampleTestCases: storeQ.testCases.map((tc, idx) => ({
            id: tc.id || idx + 1,
            orderIndex: idx + 1,
            inputData: tc.inputData,
            expectedOutput: tc.expectedOutput,
            explanation: tc.explanation || `Test case ${idx + 1}`,
          })),
        });
        setCssCode(storeQ.starterCodeCss || '');
        const isJavaStarter = /class\s+Solution|import\s+java\.|public\s+static\s+void\s+main/i.test(storeQ.starterCodeJava || '');
        const webModeDetected =
          !isJavaStarter &&
          assignmentId !== 10 &&
          !(questionId >= 951 && questionId <= 960) &&
          (assignmentId === 5 ||
            assignmentId === 6 ||
            (questionId >= 701 && questionId <= 799) ||
            /html|css/i.test(storeQ.title || '') ||
            Boolean(storeQ.starterCodeCss) ||
            storeQ.testCases.some((tc) => /^(tags:|mincount:|contains:|css:)/i.test((tc.inputData || '').trim())));
        if (!webModeDetected && preferPython) {
          setLanguage('python');
          setCode(pyStarter);
        } else {
          setLanguage('java');
          setCode(storeQ.starterCodeJava || '');
        }
        setActiveConsoleTab(webModeDetected ? 'preview' : 'sample');
        setWebFileTab(assignmentId === 6 || (/css/i.test(storeQ.title || '') && !/html/i.test(storeQ.title || '')) ? 'css' : 'html');
        setBookmarked(storeQ.bookmarked || false);
        setSelectedCaseIdx(0);
        setLoading(false);
        return;
      }

      // 2. Direct Question API Fallback
      try {
        const res = await api.get(`/questions/${questionId}`);
        const qData = res.data?.data;
        const p = qData?.codingProblem;
        setMcqQuestionType(qData?.questionType || 'CODING');
        setMcqExplanation(qData?.explanation || '');
        setMcqMarks(qData?.marks || 10);
        const rawOpts = Array.isArray(qData?.options)
          ? qData.options.map((o: any) => ({
              label: o.optionLabel || o.label || 'A',
              text: o.optionText || o.text || '',
              isCorrect: Boolean(o.correct ?? o.isCorrect),
            }))
          : [];
        setMcqOptions(rawOpts);
        if (p) {
          const sampleCases = p.sampleCases || [];
          const pyStarter = p.starterCodePython || defaultPythonStub;
          setProblem({
            id: qData.id || questionId,
            title: qData.title || 'Coding Problem',
            slug: (qData.title || 'coding-problem').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: p.problemStatement || qData.description || '',
            inputFormat: p.inputFormat || '',
            outputFormat: p.outputFormat || '',
            constraints: p.constraints || '',
            difficulty: qData.difficulty || 'MEDIUM',
            timeLimitMs: p.timeLimitMs || 2000,
            memoryLimitMb: p.memoryLimitMb || 256,
            starterCodeJava: p.starterCodeJava || '',
            starterCodePython: pyStarter,
            starterCodeJs: p.starterCodeJs || '',
            sampleTestCases: sampleCases.map((tc: any, idx: number) => ({
              id: tc.id || idx + 1,
              orderIndex: tc.orderIndex || idx + 1,
              inputData: tc.inputData,
              expectedOutput: tc.expectedOutput,
              explanation: `Sample test case ${idx + 1}`,
            })),
          });
          setCssCode(p.starterCodeJs || '');
          const isJavaApi = /class\s+Solution|import\s+java\.|public\s+static\s+void\s+main/i.test(p.starterCodeJava || '');
          const webModeFromApi =
            !isJavaApi &&
            assignmentId !== 10 &&
            !(questionId >= 951 && questionId <= 960) &&
            (assignmentId === 5 ||
              assignmentId === 6 ||
              (questionId >= 701 && questionId <= 799) ||
              /html|css/i.test(qData.title || '') ||
              Boolean(p.starterCodeJs) ||
              sampleCases.some((tc: any) => /^(tags:|mincount:|contains:|css:)/i.test((tc.inputData || '').trim())));
          if (!webModeFromApi && preferPython) {
            setLanguage('python');
            setCode(pyStarter);
          } else {
            setLanguage('java');
            setCode(p.starterCodeJava || fallbackProblem.starterCodeJava || '');
          }
          if (webModeFromApi) {
            setActiveConsoleTab('preview');
            setWebFileTab(assignmentId === 6 ? 'css' : 'html');
          }
        } else if (rawOpts.length > 0 || (qData?.questionType && qData.questionType !== 'CODING')) {
          setProblem({
            id: qData.id || questionId,
            title: qData.title || 'Quiz Question',
            slug: (qData.title || 'quiz-question').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            description: qData.description || '',
            inputFormat: '',
            outputFormat: '',
            constraints: qData.tags || 'Multiple Choice Assessment',
            difficulty: qData.difficulty || 'MEDIUM',
            timeLimitMs: 2000,
            memoryLimitMb: 256,
            starterCodeJava: '',
            starterCodePython: '',
            starterCodeJs: '',
            sampleTestCases: [],
          });
        } else {
          setProblem(fallbackProblem);
          if (preferPython) {
            setLanguage('python');
            setCode(fallbackProblem.starterCodePython || defaultPythonStub);
          } else {
            setLanguage('java');
            setCode(fallbackProblem.starterCodeJava || '');
          }
        }
      } catch (err) {
        console.warn('Using fallback problem', err);
        setProblem(fallbackProblem);
        if (preferPython) {
          setLanguage('python');
          setCode(fallbackProblem.starterCodePython || defaultPythonStub);
        } else {
          setLanguage('java');
          setCode(fallbackProblem.starterCodeJava || '');
        }
      } finally {
        setLoading(false);
      }
    };

    initQuestion();
    loadHistory();
  }, [questionId, assignmentId]);

  const loadHistory = () => {
    api.get(`/coding/questions/${questionId}/submissions`)
      .then((res) => setHistory(res.data.data || []))
      .catch(() => {});
  };

  const handleLanguageChange = (newLang: 'java' | 'python' | 'javascript') => {
    setLanguage(newLang);
    const p = problem || fallbackProblem;
    if (newLang === 'java') setCode(p.starterCodeJava || '');
    if (newLang === 'python') setCode(p.starterCodePython || '');
    if (newLang === 'javascript') setCode(p.starterCodeJs || '');
  };

  const buildCombinedHtmlDoc = (htmlSource: string, cssSource: string) => {
    const styleBlock = cssSource.trim()
      ? `<style>\n${cssSource}\n</style>`
      : '';
    if (/<\/head>/i.test(htmlSource)) {
      return htmlSource.replace(/<\/head>/i, `${styleBlock}\n</head>`);
    }
    if (/<html[\s>]/i.test(htmlSource)) {
      return `${styleBlock}\n${htmlSource}`;
    }
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  ${styleBlock}\n</head>\n<body>\n${htmlSource}\n</body>\n</html>`;
  };

  const evaluateWebRule = (
    ruleInput: string,
    expectedDesc: string,
    htmlSource: string,
    cssSource: string
  ): { passed: boolean; actualOutput: string } => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlSource, 'text/html');
    const rule = (ruleInput || '').trim();
    const combinedCss = `${cssSource}\n${Array.from(doc.querySelectorAll('style')).map((s) => s.textContent || '').join('\n')}`.toLowerCase();

    if (rule.toLowerCase().startsWith('tags:')) {
      const selectors = rule.slice(5).split(',').map((s) => s.trim()).filter(Boolean);
      const missing = selectors.filter((sel) => {
        try {
          return !doc.querySelector(sel);
        } catch {
          return !htmlSource.toLowerCase().includes(`<${sel.toLowerCase()}`);
        }
      });
      return {
        passed: missing.length === 0,
        actualOutput:
          missing.length === 0
            ? `Matched all required elements: ${selectors.join(', ')}`
            : `Missing elements/selectors: ${missing.join(', ')}`,
      };
    }

    if (rule.toLowerCase().startsWith('mincount:')) {
      const rest = rule.slice(9).trim();
      const parts = rest.split(',').map((s) => s.trim()).filter(Boolean);
      const failures: string[] = [];
      const summary: string[] = [];
      for (const part of parts) {
        const eqIdx = part.lastIndexOf('=');
        const colonIdx = part.lastIndexOf(':');
        const splitIdx = eqIdx > 0 ? eqIdx : colonIdx;
        const selector = splitIdx > 0 ? part.slice(0, splitIdx).trim() : part.trim();
        const minCount = splitIdx > 0 ? Number(part.slice(splitIdx + 1).trim()) || 1 : 1;
        let count = 0;
        try {
          count = doc.querySelectorAll(selector).length;
        } catch {
          count = 0;
        }
        if (count < minCount) {
          failures.push(`"${selector}" found ${count} (need >= ${minCount})`);
        } else {
          summary.push(`${selector} (${count}/${minCount})`);
        }
      }
      return {
        passed: failures.length === 0,
        actualOutput:
          failures.length === 0
            ? `Count verified: ${summary.join(', ')}`
            : `Failed counts: ${failures.join('; ')}`,
      };
    }

    if (rule.toLowerCase().startsWith('contains:')) {
      const rest = rule.slice(9);
      const colonIdx = rest.indexOf(':');
      const selector = colonIdx > 0 ? rest.slice(0, colonIdx).trim() : 'body';
      const tokens = (colonIdx > 0 ? rest.slice(colonIdx + 1) : rest)
        .split('|')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
      const nodes = selector === 'body' ? [doc.body || doc.documentElement] : Array.from(doc.querySelectorAll(selector));
      const haystack = nodes.map((n) => `${n?.textContent || ''} ${n?.outerHTML || ''}`).join(' ').toLowerCase();
      const missing = tokens.filter((t) => !haystack.includes(t));
      return {
        passed: nodes.length > 0 && missing.length === 0,
        actualOutput:
          nodes.length === 0
            ? `No element matched "${selector}"`
            : missing.length === 0
            ? `Verified content inside ${selector}: ${tokens.join(', ')}`
            : `Missing inside "${selector}": ${missing.join(', ')}`,
      };
    }

    if (rule.toLowerCase().startsWith('css:')) {
      const normalizeCss = (s: string) => s.toLowerCase().replace(/\s*:\s*/g, ':').replace(/\s+/g, ' ');
      const normalizedCombinedCss = normalizeCss(combinedCss);
      const rest = rule.slice(4).trim();
      const parts = rest.split(':');
      let selectorPart = '';
      let propExpr = rest;
      if (parts.length >= 2 && !/^[a-z-]+\s*$/i.test(parts[0])) {
        selectorPart = parts[0].trim().toLowerCase();
        propExpr = parts.slice(1).join(':').trim();
      }
      const declarations = propExpr
        .split(/[;,]/)
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean);
      const missingTokens: string[] = [];
      if (selectorPart && !normalizedCombinedCss.includes(selectorPart)) {
        missingTokens.push(selectorPart);
      }
      for (const decl of declarations) {
        const [prop, val] = decl.split('=').map((s) => normalizeCss(s.trim()));
        if (prop && !normalizedCombinedCss.includes(prop)) {
          missingTokens.push(prop);
        }
        if (val && !normalizedCombinedCss.includes(val)) {
          missingTokens.push(val);
        }
      }
      return {
        passed: missingTokens.length === 0,
        actualOutput:
          missingTokens.length === 0
            ? `Matched CSS rules (${expectedDesc || rest})`
            : `Missing CSS declarations/selectors: ${missingTokens.join(', ')}`,
      };
    }

    const htmlNormalized = htmlSource.replace(/\s+/g, ' ').trim().toLowerCase();
    const expectedNormalized = (expectedDesc || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const passed = htmlNormalized.length > 20 && (!expectedNormalized || htmlNormalized.includes(expectedNormalized) || combinedCss.length > 0);
    return {
      passed,
      actualOutput: passed ? 'HTML/CSS structure rendered cleanly' : 'Provide valid HTML/CSS output matching requirements',
    };
  };

  const resetCode = () => {
    const storeQ = assignmentStore.getQuestionById(questionId);
    if (storeQ) {
      if (language === 'python') {
        setCode(storeQ.starterCodePython || activeProblem.starterCodePython || '');
      } else {
        setCode(storeQ.starterCodeJava || '');
      }
      setCssCode(storeQ.starterCodeCss || '');
    } else {
      handleLanguageChange(language);
      setCssCode(activeProblem.starterCodeJs || '');
    }
  };

  // Real Java Online Compilation via Wandbox OpenJDK 21 (or Live HTML/CSS Preview in Web Lab Mode)
  const handleRunCode = async () => {
    if (isWebLab) {
      setRunning(true);
      setSubmitResult(null);
      setActiveConsoleTab('preview');
      const start = performance.now();
      const firstRule = sampleCases[0];
      const check = firstRule
        ? evaluateWebRule(firstRule.inputData, firstRule.expectedOutput, code, cssCode)
        : { passed: true, actualOutput: 'Live preview rendered cleanly' };
      const runtimeMs = Math.max(12, Math.round(performance.now() - start));
      setRunResult({
        status: check.passed ? 'ACCEPTED' : 'PREVIEW_READY',
        passedCount: firstRule ? (check.passed ? 1 : 0) : 0,
        totalCount: firstRule ? 1 : 0,
        runtimeMs,
        memoryKb: 0,
        testCaseResults: firstRule
          ? [
              {
                testCaseId: Number(firstRule.id) || 1,
                passed: check.passed,
                input: firstRule.inputData,
                expectedOutput: firstRule.expectedOutput,
                actualOutput: check.actualOutput,
                runtimeMs,
                hidden: false,
              },
            ]
          : [],
      });
      setRunning(false);
      return;
    }

    setRunning(true);
    setActiveConsoleTab('result');
    setSubmitResult(null);

    try {
      let stdin = '';
      let expected = '';
      if (activeConsoleTab === 'custom') {
        stdin = customInput;
      } else {
        const selected = sampleCases[selectedCaseIdx];
        stdin = selected?.inputData || '';
        expected = selected?.expectedOutput || '';
      }

      const activeExecLang: 'java' | 'python' = language === 'python' ? 'python' : 'java';
      // Execute with Skillex native OpenJDK 21 / Python 3 runner
      const res = await executeCode(code, stdin, activeExecLang);

      const actualTrimmed = (res.stdout || '').trim();
      const expectedTrimmed = (expected || '').trim();
      const isMatch =
        activeConsoleTab === 'custom'
          ? res.success
          : res.success && (!expectedTrimmed || actualTrimmed === expectedTrimmed);

      const runStatus =
        res.compileError && !res.stdout
          ? 'COMPILATION_ERROR'
          : isMatch
          ? 'ACCEPTED'
          : 'WRONG_ANSWER';

      setRunResult({
        status: runStatus,
        passedCount: isMatch ? 1 : 0,
        totalCount: 1,
        runtimeMs: res.runtimeMs,
        memoryKb: 256,
        compileOutput: res.compileError || (res.stderr && !res.stdout ? res.stderr : undefined),
        testCaseResults: [
          {
            testCaseId: selectedCaseIdx + 1,
            passed: isMatch,
            input: stdin,
            expectedOutput: expectedTrimmed || '(Custom Run Output)',
            actualOutput: res.stdout || res.stderr || '(No output returned)',
            runtimeMs: res.runtimeMs,
            hidden: false,
          },
        ],
      });
    } catch (err: any) {
      setRunResult({
        status: 'EXECUTION_ERROR',
        passedCount: 0,
        totalCount: 0,
        runtimeMs: 0,
        memoryKb: 0,
        compileOutput: err.message || 'Execution error encountered.',
      });
    } finally {
      setRunning(false);
    }
  };

  // Real Multi-Case Test Suite Evaluation via Wandbox OpenJDK 21 (or Client-Side DOM/CSS Checker in Web Lab Mode)
  const handleSubmitCode = async () => {
    setSubmitting(true);
    setActiveConsoleTab('result');
    setRunResult(null);

    try {
      const q = assignmentStore.getQuestionById(questionId);
      const testCasesToEvaluate: TestCaseItem[] =
        q?.testCases?.map((tc) => ({
          id: tc.id,
          inputData: tc.inputData,
          expectedOutput: tc.expectedOutput,
          isHidden: tc.isHidden,
          explanation: tc.explanation,
        })) ||
        activeProblem.sampleTestCases?.map((tc) => ({
          id: tc.id,
          inputData: tc.inputData,
          expectedOutput: tc.expectedOutput,
          isHidden: false,
        })) || [
          { inputData: '5\n10\n', expectedOutput: '15' },
        ];

      if (isWebLab) {
        const start = performance.now();
        const combinedDoc = buildCombinedHtmlDoc(code, cssCode);
        const results = testCasesToEvaluate.map((tc, idx) => {
          const check = evaluateWebRule(tc.inputData, tc.expectedOutput, code, cssCode);
          return {
            testCaseId: Number(tc.id) || idx + 1,
            passed: check.passed,
            hidden: Boolean(tc.isHidden),
            input: tc.inputData,
            expectedOutput: tc.expectedOutput,
            actualOutput: check.actualOutput,
            runtimeMs: 8,
          };
        });
        const passedCount = results.filter((r) => r.passed).length;
        const allPassed = passedCount === results.length && results.length > 0;
        const runtimeMs = Math.max(15, Math.round(performance.now() - start));
        const earnedMarks = allPassed ? q?.marks || 20 : 0;

        setSubmitResult({
          submissionId: Date.now(),
          status: allPassed ? 'ACCEPTED' : 'WRONG_ANSWER',
          passedTestCases: passedCount,
          totalTestCases: results.length,
          runtimeMs,
          memoryKb: 0,
          marksAwarded: earnedMarks,
          testCaseResults: results,
        });

        if (allPassed) {
          assignmentStore.markSolved(questionId);
          recordStudentSubmissionForToday(user?.id);
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 },
          });
          api
            .post('/coding/record-solved', {
              questionId,
              marks: earnedMarks,
              assignmentId: assignmentId || 5,
              code: combinedDoc,
              language: 'HTML_CSS',
              runtimeMs,
            })
            .then(() => {
              window.dispatchEvent(new Event('refresh-leaderboard'));
            })
            .catch(() => {});
        }

        setHistory((prev) => [
          {
            id: Date.now(),
            status: allPassed ? 'ACCEPTED' : 'WRONG_ANSWER',
            language: 'HTML5 & CSS3 Web Lab',
            passedCases: passedCount,
            totalCases: results.length,
            runtimeMs,
            submittedAt: new Date().toISOString(),
          },
          ...prev,
        ]);

        api
          .post('/coding/submissions', {
            problemId: problem?.id || problemId,
            questionId,
            language: 'HTML_CSS',
            code: combinedDoc,
            assignmentId,
          })
          .catch(() => {});
        return;
      }

      const maxMarks = q?.marks || 10;
      const activeExecLang: 'java' | 'python' = language === 'python' ? 'python' : 'java';
      const evalRes = await evaluateAllTestCases(code, testCasesToEvaluate, maxMarks, activeExecLang);

      const submitData: SubmitCodeResult = {
        submissionId: Date.now(),
        status: evalRes.status,
        passedTestCases: evalRes.passedTestCases,
        totalTestCases: evalRes.totalTestCases,
        runtimeMs: evalRes.runtimeMs,
        memoryKb: 256,
        marksAwarded: evalRes.marksAwarded,
        compileOutput: evalRes.compileOutput,
        testCaseResults: evalRes.testCaseResults.map((tc) => ({
          testCaseId: tc.testCaseIndex,
          passed: tc.passed,
          input: tc.input,
          hidden: tc.isHidden,
          runtimeMs: tc.runtimeMs,
          actualOutput: tc.actualOutput,
          expectedOutput: tc.expectedOutput,
        })),
      };

      setSubmitResult(submitData);

      if (evalRes.status === 'ACCEPTED') {
        assignmentStore.markSolved(questionId);
        recordStudentSubmissionForToday(user?.id);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });

        // Sync with backend database in real time so student points and dashboard leaderboard update immediately
        api.post('/coding/record-solved', {
          questionId,
          marks: evalRes.marksAwarded || maxMarks,
          assignmentId: assignmentId || 1,
          code,
          language: activeExecLang === 'python' ? 'PYTHON' : 'JAVA',
          runtimeMs: evalRes.runtimeMs,
        }).then(() => {
          window.dispatchEvent(new Event('refresh-leaderboard'));
        }).catch((err) => {
          console.warn('Real-time leaderboard update notice:', err);
        });
      }

      // Add to local history list
      setHistory((prev) => [
        {
          id: Date.now(),
          status: evalRes.status,
          language: activeExecLang === 'python' ? 'PYTHON 3' : 'JAVA (OpenJDK 21)',
          passedCases: evalRes.passedTestCases,
          totalCases: evalRes.totalTestCases,
          runtimeMs: evalRes.runtimeMs,
          submittedAt: new Date().toISOString(),
        },
        ...prev,
      ]);

      // Log failed attempt via /coding/submissions (ACCEPTED is already persisted cleanly by /coding/record-solved above)
      if (evalRes.status !== 'ACCEPTED') {
        api.post('/coding/submissions', {
          problemId: problem?.id || problemId,
          questionId: questionId,
          language: activeExecLang === 'python' ? 'PYTHON' : 'JAVA',
          code: code,
          assignmentId: assignmentId,
        }).catch(() => {});
      }

    } catch (err: any) {
      setSubmitResult({
        submissionId: 0,
        status: 'EVALUATION_ERROR',
        passedTestCases: 0,
        totalTestCases: 0,
        runtimeMs: 0,
        memoryKb: 0,
        marksAwarded: 0,
        compileOutput: err.message || 'Submission failed to grade.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activeProblem = problem || fallbackProblem;
  const sampleCases = activeProblem.sampleTestCases || [
    { id: 1, inputData: '5\n10\n', expectedOutput: '15' },
    { id: 2, inputData: '20\n30\n', expectedOutput: '50' },
  ];

  const isMcqQuiz =
    mcqOptions.length > 0 ||
    mcqQuestionType.startsWith('MCQ') ||
    mcqQuestionType.endsWith('CHOICE');
  const isMultiSelectMcq = mcqQuestionType.includes('MULTI');

  const handleToggleMcqOption = (label: string) => {
    if (mcqResult?.correct) return;
    setMcqResult(null);
    if (isMultiSelectMcq) {
      setSelectedMcqLabels((prev) =>
        prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
      );
    } else {
      setSelectedMcqLabels([label]);
    }
  };

  const handleSubmitMcqAnswer = () => {
    if (selectedMcqLabels.length === 0) return;
    const correctLabels = mcqOptions.filter((o) => o.isCorrect).map((o) => o.label).sort();
    const chosenSorted = [...selectedMcqLabels].sort();
    const isCorrect =
      correctLabels.length > 0 &&
      correctLabels.length === chosenSorted.length &&
      correctLabels.every((val, idx) => val === chosenSorted[idx]);

    const awarded = isCorrect ? mcqMarks : 0;
    setMcqResult({
      correct: isCorrect,
      marksAwarded: awarded,
      message: isCorrect
        ? `Correct! You earned +${awarded} marks.`
        : `Not quite right. Review the highlighted answer and explanation, then try again.`,
    });

    setHistory((prev) => [
      {
        id: Date.now(),
        status: isCorrect ? 'ACCEPTED' : 'WRONG_ANSWER',
        language: 'MCQ QUIZ',
        passedCases: isCorrect ? 1 : 0,
        totalCases: 1,
        runtimeMs: 4,
        submittedAt: new Date().toISOString(),
      },
      ...prev,
    ]);

    if (isCorrect) {
      assignmentStore.markSolved(questionId);
      recordStudentSubmissionForToday(user?.id);
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });
      api
        .post('/coding/record-solved', {
          questionId,
          marks: awarded,
          assignmentId: assignmentId || 1,
          code: `MCQ:${chosenSorted.join(',')}`,
          language: 'MCQ',
          runtimeMs: 4,
        })
        .then(() => {
          window.dispatchEvent(new Event('refresh-leaderboard'));
        })
        .catch(() => {});
    }
  };

  const isJavaCodeActive =
    !isMcqQuiz &&
    language === 'java' &&
    /class\s+Solution|import\s+java\.|public\s+static\s+void\s+main/i.test(code || '');
  const isWebLab =
    !isMcqQuiz &&
    !isJavaCodeActive &&
    language !== 'python' &&
    assignmentId !== 10 &&
    !(questionId >= 951 && questionId <= 960) &&
    (Boolean(cssCode.trim()) ||
      (questionId >= 701 && questionId <= 799) ||
      /html|css/i.test(activeProblem.constraints || '') ||
      sampleCases.some((tc) => /^(tags:|mincount:|contains:|css:)/i.test((tc.inputData || '').trim())) ||
      /^<(?:!doctype|html|header|nav|main|section|article|div|form|table)/i.test(code.trim()) ||
      assignmentId === 5 ||
      assignmentId === 6);

  const combinedWebHtml = isWebLab ? buildCombinedHtmlDoc(code, cssCode) : '';

  const handleDownloadHtml = () => {
    const blob = new Blob([combinedWebHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeProblem.slug || 'skillex-web-lab'}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenPreviewTab = () => {
    const blob = new Blob([combinedWebHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Prev / Next Question Navigation
  const currentSubTopicId = assignmentStore.getQuestionById(questionId)?.subTopicId || 1;
  const subTopicQuestions = assignmentStore.getQuestionsBySubTopic(currentSubTopicId);
  const currentIdx = subTopicQuestions.findIndex((q) => q.id === questionId);
  const prevQuestion = currentIdx > 0 ? subTopicQuestions[currentIdx - 1] : null;
  const nextQuestion =
    currentIdx >= 0 && currentIdx < subTopicQuestions.length - 1
      ? subTopicQuestions[currentIdx + 1]
      : null;

  const handleToggleBookmark = () => {
    const newState = assignmentStore.toggleBookmark(questionId);
    setBookmarked(newState);
  };

  if (loading) return <LoadingSpinner fullPage message="Spinning up Monaco execution environment..." />;

  return (
    <div className="flex flex-col min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] -m-3 sm:-m-6 lg:-m-8 bg-[#090b0e] text-slate-200 overflow-y-auto lg:overflow-hidden">
      {/* Top Header Bar */}
      <header className="min-h-12 py-1.5 border-b border-[#26262a] bg-[#141416] px-3 sm:px-4 flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        {/* Left: Back Arrow + Title + EASY Badge */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={() => navigate(assignmentId ? `/assignments/${assignmentId}` : '/assignments')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181c26] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="font-semibold text-xs sm:text-sm text-white truncate">{activeProblem.title}</span>

          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 uppercase tracking-wider shrink-0">
            {activeProblem.difficulty || 'EASY'}
          </span>

          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/25 shrink-0">
            <Cpu className="w-3 h-3" /> {isMcqQuiz ? (isMultiSelectMcq ? 'MSQ Quiz' : 'MCQ Quiz') : isWebLab ? 'HTML5 / CSS3 Lab' : language === 'python' ? 'Python 3' : 'OpenJDK 21'}
          </span>
        </div>

        {/* Right: Bookmark + Prev / Next */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleToggleBookmark}
            className={`p-1.5 rounded-lg transition-colors ${
              bookmarked ? 'text-amber-400 bg-amber-950/40' : 'text-slate-400 hover:text-white hover:bg-[#181c26]'
            }`}
            title="Bookmark"
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          <button
            disabled={!prevQuestion}
            onClick={() => {
              if (prevQuestion) {
                navigate(`/coding?questionId=${prevQuestion.id}&assignmentId=${assignmentId || 1}`);
              }
            }}
            className="px-2.5 sm:px-3 py-1 bg-[#1b1b1e] hover:bg-[#242429] border border-[#2a2a30] text-zinc-300 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            disabled={!nextQuestion}
            onClick={() => {
              if (nextQuestion) {
                navigate(`/coding?questionId=${nextQuestion.id}&assignmentId=${assignmentId || 1}`);
              }
            }}
            className="px-3 sm:px-3.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-lg flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Split Body: Left Description Pane & Right Editor + Console */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-visible lg:overflow-hidden">
        {/* Left Column: Description / Submissions */}
        <div className="w-full lg:w-[45%] border-b lg:border-b-0 lg:border-r border-[#1f2430] flex flex-col bg-[#0c0e12] max-h-[55vh] lg:max-h-none overflow-hidden shrink-0 lg:shrink">
          {/* Left Tabs Bar */}
          <div className="h-10 border-b border-[#1f2430] px-4 flex items-center justify-between bg-[#0a0c10] shrink-0">
            <div className="flex items-center gap-4 h-full">
              <button
                onClick={() => setActiveLeftTab('description')}
                className={`text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all ${
                  activeLeftTab === 'description'
                    ? 'border-[#00c2ff] text-[#00c2ff]'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>Description</span>
              </button>

              <button
                onClick={() => setActiveLeftTab('ai-mentor')}
                className={`text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-2 transition-all ${
                  activeLeftTab === 'ai-mentor'
                    ? 'border-purple-500 text-purple-300 bg-purple-500/10'
                    : 'border-transparent text-purple-400 hover:text-purple-300'
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span>AI Mentor</span>
                <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1 py-0.2 rounded-full font-bold border border-purple-500/40">
                  Gemini
                </span>
              </button>

              <button
                onClick={() => setActiveLeftTab('history')}
                className={`text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all ${
                  activeLeftTab === 'history'
                    ? 'border-[#00c2ff] text-[#00c2ff]'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Submissions</span>
                <span className="text-[10px] bg-[#181c26] text-slate-400 px-1.5 py-0.2 rounded-full">
                  {history.length}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveLeftTab('ai-mentor')}
                className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 flex items-center gap-1.5 border border-purple-500/30 text-xs font-bold transition-all cursor-pointer shadow-sm"
                title="Open Skillex Learning AI Code Mentor"
              >
                <Bot className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span className="hidden sm:inline">Ask AI Mentor</span>
              </button>
            </div>
          </div>

          {/* Left Content Scrollable */}
          {activeLeftTab === 'ai-mentor' ? (
            <div className="flex-1 overflow-hidden flex flex-col">
              <AiCodeMentor
                problemTitle={activeProblem.title}
                problemDescription={activeProblem.description}
                currentCode={code}
                language={language}
                lastExecutionError={runResult?.compileOutput || undefined}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-300">
              {activeLeftTab === 'description' ? (
                <div className="space-y-6">
                  {/* Question Title & Statement */}
                  <section className="space-y-3" data-testid="problem-question-section">
                    <h2 className="text-[20px] font-semibold text-white leading-[1.4]">
                      {activeProblem.title}
                    </h2>
                    <p className="text-[16px] leading-[1.6] text-slate-200 whitespace-pre-line">
                      {activeProblem.description}
                    </p>
                  </section>

                  {/* Input Format */}
                  {activeProblem.inputFormat && (
                    <section className="space-y-2" data-testid="problem-input-format">
                      <h3 className="text-[16px] font-bold text-white">Input Format</h3>
                      <p className="text-[16px] leading-[1.6] text-slate-300 whitespace-pre-line">
                        {activeProblem.inputFormat}
                      </p>
                    </section>
                  )}

                  {/* Output Format */}
                  {activeProblem.outputFormat && (
                    <section className="space-y-2" data-testid="problem-output-format">
                      <h3 className="text-[16px] font-bold text-white">Output Format</h3>
                      <p className="text-[16px] leading-[1.6] text-slate-300 whitespace-pre-line">
                        {activeProblem.outputFormat}
                      </p>
                    </section>
                  )}

                  {/* Constraints */}
                  {activeProblem.constraints && (
                    <section className="space-y-2" data-testid="problem-constraints">
                      <h3 className="text-[16px] font-bold text-white">
                        {isMcqQuiz ? 'Topics / Tags' : 'Constraints'}
                      </h3>
                      <pre className="bg-[#090b0e] border border-[#1f2430] rounded-lg px-3.5 py-2.5 font-mono text-[15px] leading-[1.5] text-slate-200 whitespace-pre-wrap">
                        {activeProblem.constraints}
                      </pre>
                    </section>
                  )}

                  {isMcqQuiz && mcqResult && mcqExplanation && (
                    <section className="space-y-2 border border-[#1f2430] bg-[#090b0e] rounded-lg p-4">
                      <h3 className="text-[16px] font-bold text-white">Explanation</h3>
                      <p className="text-[16px] leading-[1.6] text-slate-200 whitespace-pre-line">
                        {mcqExplanation}
                      </p>
                    </section>
                  )}

                  {/* Sample Cases */}
                  {!isMcqQuiz && sampleCases.length > 0 && (
                    <section className="space-y-5" data-testid="problem-sample-cases">
                      {sampleCases.map((sc, idx) => {
                        const parseMeta = {
                          title: activeProblem.title,
                          description: activeProblem.description,
                          inputFormat: activeProblem.inputFormat,
                          outputFormat: activeProblem.outputFormat,
                          constraints: activeProblem.constraints,
                          isWebLab,
                          isMcqQuiz,
                        };
                        const inputSeq = parseVisualSequence(sc.inputData, 'input', parseMeta);
                        const outputSeq = parseVisualSequence(sc.expectedOutput, 'output', parseMeta);

                        return (
                          <div
                            key={idx}
                            className="space-y-3.5 border border-[#1f2430] bg-[#0c0e12] rounded-lg p-4"
                          >
                            <h3 className="text-[16px] font-bold text-white">
                              Sample Case {idx + 1}
                            </h3>

                            {([
                              { label: 'Input', raw: sc.inputData, seq: inputSeq, testId: `sample-${idx}-input-boxes` },
                              { label: 'Output', raw: sc.expectedOutput, seq: outputSeq, testId: `sample-${idx}-output-boxes` },
                            ] as const).map((io) => (
                              <div key={io.label} className="space-y-2">
                                <span className="text-[15px] font-semibold text-slate-300 block">
                                  {io.label}
                                </span>
                                <pre className="bg-[#090b0e] border border-[#1f2430] rounded-lg px-3.5 py-2.5 font-mono text-[15px] leading-[1.5] text-slate-100 whitespace-pre-wrap overflow-x-auto">
                                  {io.raw}
                                </pre>
                                {io.seq && (
                                  <div className="flex flex-wrap gap-1.5 pt-1" data-testid={io.testId}>
                                    {io.seq.items.map((item, boxIdx) => (
                                      <div key={boxIdx} className="flex flex-col items-center">
                                        <div className="min-w-[40px] h-[40px] px-2 border border-[#2a3140] bg-[#090b0e] rounded flex items-center justify-center font-mono text-[15px] text-slate-100 whitespace-pre">
                                          {item}
                                        </div>
                                        <span className="text-[11px] font-mono text-slate-400 mt-1">
                                          {boxIdx}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </section>
                  )}
                </div>
              ) : (
              /* Submissions History */
              <div className="space-y-3">
                {history.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    No submissions recorded yet. Submit your code to earn score points!
                  </div>
                ) : (
                  history.map((h) => (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-xl bg-[#090b0e] border border-[#1f2430] flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-bold text-xs flex items-center gap-1 ${
                              h.status === 'ACCEPTED' ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {h.status === 'ACCEPTED' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                            {h.status}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">
                            {h.language}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {h.passedCases}/{h.totalCases} passed • {h.runtimeMs}ms
                        </p>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {new Date(h.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
            </div>
          )}
        </div>

        {/* Right Column: Interactive MCQ Quiz OR Code Editor + Console */}
        <div className="w-full lg:w-[55%] flex flex-col bg-[#0c0e12] min-h-[420px] lg:min-h-0 overflow-visible lg:overflow-hidden">
          {isMcqQuiz ? (
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-[#1f2430]">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#00c2ff]">
                    {isMultiSelectMcq ? 'Select All Correct Options' : 'Choose the Best Option'}
                  </span>
                  <span className="text-xs font-bold text-emerald-400">+{mcqMarks} Marks</span>
                </div>

                <div className="space-y-3">
                  {mcqOptions.map((opt) => {
                    const isSelected = selectedMcqLabels.includes(opt.label);
                    const showCorrectState = mcqResult !== null && opt.isCorrect;
                    const showWrongSelected = mcqResult !== null && isSelected && !opt.isCorrect;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleToggleMcqOption(opt.label)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                          showCorrectState
                            ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-200'
                            : showWrongSelected
                            ? 'bg-rose-950/40 border-rose-500/60 text-rose-200'
                            : isSelected
                            ? 'bg-[#00c2ff]/15 border-[#00c2ff] text-white'
                            : 'bg-[#090b0e] hover:bg-[#121620] border-[#1f2430] text-slate-300'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-xl text-xs font-black flex items-center justify-center shrink-0 ${
                            showCorrectState
                              ? 'bg-emerald-500 text-slate-950'
                              : showWrongSelected
                              ? 'bg-rose-500 text-white'
                              : isSelected
                              ? 'bg-[#00c2ff] text-slate-950'
                              : 'bg-[#181c26] text-slate-300 border border-[#263147]'
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="text-xs sm:text-sm leading-relaxed pt-0.5">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {mcqResult && (
                  <div
                    className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${
                      mcqResult.correct
                        ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                        : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                    }`}
                  >
                    <span>{mcqResult.message}</span>
                    {mcqResult.correct && nextQuestion && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/coding?questionId=${nextQuestion.id}&assignmentId=${assignmentId || 1}`)
                        }
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs shrink-0 ml-3"
                      >
                        Next Question →
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#1f2430] flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={selectedMcqLabels.length === 0}
                  onClick={handleSubmitMcqAnswer}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs disabled:opacity-40 transition-colors flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Check Answer &amp; Submit</span>
                </button>
              </div>
            </div>
          ) : (
            <>
          {/* Editor Header Toolbar */}
          <div className="h-10 border-b border-[#1f2430] px-4 flex items-center justify-between bg-[#0a0c10] shrink-0">
            {isWebLab ? (
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <div className="flex items-center bg-[#121620] p-0.5 rounded-lg border border-[#1f2430]">
                  <button
                    onClick={() => setWebFileTab('html')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      webFileTab === 'html'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    index.html
                  </button>
                  <button
                    onClick={() => setWebFileTab('css')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      webFileTab === 'css'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    styles.css
                  </button>
                </div>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-sky-400 border border-blue-500/25">
                  Live Web Lab
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <div className="flex items-center bg-[#121620] p-0.5 rounded-lg border border-[#1f2430]">
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('java')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      language === 'java'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Java (OpenJDK 21)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageChange('python')}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all ${
                      language === 'python'
                        ? 'bg-emerald-400 text-[#090b0e] shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Python 3
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              {isWebLab && (
                <>
                  <button
                    onClick={handleDownloadHtml}
                    className="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-[#181c26] transition-colors flex items-center gap-1"
                    title="Download combined .html file"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="hidden md:inline">.html</span>
                  </button>
                  <button
                    onClick={handleOpenPreviewTab}
                    className="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-300 hover:text-white hover:bg-[#181c26] transition-colors flex items-center gap-1"
                    title="Open live page in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="hidden md:inline">New Tab</span>
                  </button>
                </>
              )}
              <button
                onClick={resetCode}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181c26] transition-colors"
                title="Reset starter template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setEditorTheme(editorTheme === 'vs-dark' ? 'light' : 'vs-dark')}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181c26] transition-colors"
                title="Toggle Theme"
              >
                {editorTheme === 'vs-dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Monaco Editor + Responsive Action Controls */}
          <div className="relative flex flex-col lg:flex-1 lg:min-h-0">
            <div
              data-testid="mobile-editor-container"
              className="relative w-full h-[45vh] min-h-[260px] max-h-[420px] lg:h-full lg:max-h-none lg:flex-1"
            >
              <Editor
                height="100%"
                language={isWebLab ? (webFileTab === 'html' ? 'html' : 'css') : language === 'python' ? 'python' : 'java'}
                theme={editorTheme}
                value={isWebLab && webFileTab === 'css' ? cssCode : code}
                onMount={(editor) => {
                  editorInstanceRef.current = editor;
                  requestAnimationFrame(() => editor.layout());
                  window.setTimeout(() => editor.layout(), 120);
                }}
                onChange={(val) => {
                  if (isWebLab && webFileTab === 'css') {
                    setCssCode(val || '');
                  } else {
                    setCode(val || '');
                  }
                }}
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  lineNumbers: 'on',
                  renderLineHighlight: 'all',
                  automaticLayout: true,
                  tabSize: isWebLab ? 2 : 4,
                }}
              />
            </div>

            {/* Action Buttons: full-width 2-col grid on mobile, floating bottom-right on desktop */}
            <div
              data-testid="editor-action-bar"
              className="grid grid-cols-2 gap-3 w-full px-3 py-2.5 bg-[#0a0c10] border-t border-[#1f2430] lg:p-0 lg:bg-transparent lg:border-0 lg:w-auto lg:flex lg:items-center lg:gap-2 lg:absolute lg:bottom-3 lg:right-4 lg:z-10"
            >
              <button
                disabled={running || submitting}
                onClick={handleRunCode}
                className="w-full justify-center py-2.5 lg:py-1.5 lg:w-auto lg:px-5 rounded-lg bg-[#00c853] hover:bg-[#00b248] text-white font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isWebLab ? 'Run Preview' : running ? 'Compiling & Running...' : 'Run'}</span>
              </button>

              <button
                disabled={running || submitting}
                onClick={handleSubmitCode}
                className="w-full justify-center py-2.5 lg:py-1.5 lg:w-auto lg:px-5 rounded-lg bg-[#ff9100] hover:bg-[#f57c00] text-white font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{isWebLab ? (submitting ? 'Checking DOM/CSS...' : 'Submit & Check') : submitting ? 'Evaluating Test Cases...' : 'Submit'}</span>
              </button>
            </div>
          </div>

          {/* Bottom Execution & Test Cases Drawer */}
          <div className={`${isWebLab && previewExpanded ? 'h-[26rem]' : isWebLab ? 'h-72' : 'min-h-[260px] lg:min-h-0 lg:h-60'} border-t border-[#1f2430] bg-[#090b0e] flex flex-col shrink-0 transition-all`}>
            {/* Console Drawer Tabs */}
            <div
              data-testid="console-tab-bar"
              className="h-10 lg:h-9 border-b border-[#1f2430] px-3 sm:px-4 flex items-center justify-between gap-4 bg-[#0a0c10] shrink-0 overflow-x-auto whitespace-nowrap"
            >
              <div className="flex items-center gap-4 h-full shrink-0 whitespace-nowrap">
                {isWebLab && (
                  <button
                    onClick={() => setActiveConsoleTab('preview')}
                    className={`shrink-0 text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all whitespace-nowrap ${
                      activeConsoleTab === 'preview'
                        ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Live Browser Preview</span>
                  </button>
                )}

                {!isWebLab && (
                  <button
                    onClick={() => setActiveConsoleTab('sample')}
                    className={`shrink-0 text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all whitespace-nowrap ${
                      activeConsoleTab === 'sample'
                        ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-emerald-500">✓</span>
                    <span>Sample Cases</span>
                  </button>
                )}

                <button
                  onClick={() => setActiveConsoleTab('cases')}
                  className={`shrink-0 text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all whitespace-nowrap ${
                    activeConsoleTab === 'cases'
                      ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{isWebLab ? ':: DOM/CSS Checks' : ':: All Cases'}</span>
                </button>

                {!isWebLab && (
                  <button
                    onClick={() => setActiveConsoleTab('custom')}
                    className={`shrink-0 text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all whitespace-nowrap ${
                      activeConsoleTab === 'custom'
                        ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>▶ Custom STDIN</span>
                  </button>
                )}

                <button
                  onClick={() => setActiveConsoleTab('result')}
                  className={`shrink-0 text-xs font-semibold h-full border-b-2 flex items-center gap-1.5 px-1 transition-all whitespace-nowrap ${
                    activeConsoleTab === 'result'
                      ? 'border-blue-600 dark:border-sky-400 text-blue-600 dark:text-sky-400'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{isWebLab ? '✓ Check Results' : '>_ Output Results'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                {isWebLab && activeConsoleTab === 'preview' && (
                  <button
                    onClick={() => setPreviewExpanded((prev) => !prev)}
                    className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 px-2 py-0.5 rounded bg-[#141923] border border-[#1f2430]"
                    title="Toggle Preview Height"
                  >
                    <Columns className="w-3 h-3" />
                    <span>{previewExpanded ? 'Compact' : 'Expand'}</span>
                  </button>
                )}
                <span className="text-[10px] text-slate-500 font-mono">
                  {isWebLab ? 'HTML5 + CSS3 Sandbox' : language === 'python' ? 'Skillex Learning Python 3 Engine' : 'Skillex Learning OpenJDK 21 Engine'}
                </span>
              </div>
            </div>

            {/* Console Content */}
            <div
              data-testid="console-content-container"
              className={`flex-1 overflow-y-auto ${activeConsoleTab === 'preview' && isWebLab ? 'p-2 bg-[#0f131a]' : 'p-4 pb-24 lg:pb-4'}`}
            >
              {activeConsoleTab === 'preview' && isWebLab && (
                <div className="h-full w-full rounded-xl overflow-hidden border border-[#242c3c] bg-white shadow-inner">
                  <iframe
                    title="Live HTML & CSS Preview"
                    srcDoc={combinedWebHtml}
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-white"
                  />
                </div>
              )}
              {activeConsoleTab === 'sample' && (
                <div className="space-y-3">
                  {/* Case selector pills */}
                  <div className="flex items-center gap-2">
                    {sampleCases.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedCaseIdx(idx)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                          selectedCaseIdx === idx
                            ? 'bg-[#181c26] text-white border border-[#2b354c] shadow-sm'
                            : 'bg-transparent text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        Case {idx + 1}
                      </button>
                    ))}
                  </div>

                  {/* Input & Output */}
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        INPUT
                      </label>
                      <pre className="bg-[#0c0e12] border border-[#1f2430] rounded-xl p-2.5 font-mono text-xs text-slate-200">
                        {sampleCases[selectedCaseIdx]?.inputData || ''}
                      </pre>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                        EXPECTED OUTPUT
                      </label>
                      <pre className="bg-[#0c0e12] border border-[#1f2430] rounded-xl p-2.5 font-mono text-xs text-emerald-400">
                        {sampleCases[selectedCaseIdx]?.expectedOutput || ''}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {activeConsoleTab === 'cases' && (
                <div className="space-y-2 text-xs">
                  <p className="text-slate-500">Test cases configured for this coding challenge:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sampleCases.map((tc, idx) => (
                      <div key={idx} className="p-3 bg-[#0c0e12] border border-[#1f2430] rounded-xl">
                        <span className="text-[10px] font-bold text-slate-400">Test Case {idx + 1}</span>
                        <p className="text-slate-200 font-mono mt-1 text-[11px]">Input: {tc.inputData.replace(/\n/g, ' ')}</p>
                        <p className="text-emerald-400 font-mono text-[11px]">Expected: {tc.expectedOutput.replace(/\n/g, ' ')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeConsoleTab === 'custom' && (
                <div className="h-full flex flex-col">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    CUSTOM STDIN INPUT
                  </label>
                  <textarea
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder={
                      language === 'python'
                        ? 'Provide custom input arguments to feed into input() / sys.stdin...'
                        : 'Provide custom input arguments to feed into Scanner (System.in)...'
                    }
                    className="flex-1 w-full bg-[#0c0e12] border border-[#1f2430] rounded-xl p-3 font-mono text-xs text-slate-200 outline-none resize-none focus:border-[#00c2ff]"
                  />
                </div>
              )}

              {activeConsoleTab === 'result' && (
                <div>
                  {runResult && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-xs px-2.5 py-0.5 rounded-full ${
                            runResult.status === 'ACCEPTED'
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                              : 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
                          }`}
                        >
                          {runResult.status}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {runResult.runtimeMs} ms runtime
                        </span>
                      </div>

                      {runResult.compileOutput && (
                        <pre className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/40 text-rose-300 text-[11px] whitespace-pre-wrap font-mono">
                          {runResult.compileOutput}
                        </pre>
                      )}

                      {runResult.testCaseResults && (
                        <div className="space-y-2">
                          {runResult.testCaseResults.map((tc, idx) => (
                            <div
                              key={tc.testCaseId || idx}
                              className={`p-3 rounded-xl border ${
                                tc.passed
                                  ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300'
                                  : 'bg-rose-950/20 border-rose-900/40 text-rose-300'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-xs">
                                  {tc.passed ? 'PASSED ✓' : 'FAILED ✗'}
                                </span>
                                <span className="text-[10px] text-slate-500">{tc.runtimeMs} ms</span>
                              </div>
                              <p className="text-[11px] font-mono">Expected: {tc.expectedOutput}</p>
                              <p className="text-[11px] font-mono mt-0.5">Actual: {tc.actualOutput}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {submitResult && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-xs px-2.5 py-0.5 rounded-full ${
                            submitResult.status === 'ACCEPTED'
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                              : 'bg-rose-950/60 text-rose-400 border border-rose-800/60'
                          }`}
                        >
                          {submitResult.status}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {submitResult.passedTestCases}/{submitResult.totalTestCases} Tests Passed • +
                          {submitResult.marksAwarded} Marks Awarded
                        </span>
                      </div>

                      {submitResult.compileOutput && (
                        <pre className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/40 text-rose-300 text-[11px] whitespace-pre-wrap font-mono">
                          {submitResult.compileOutput}
                        </pre>
                      )}

                      {submitResult.testCaseResults && (
                        <div className="grid grid-cols-2 gap-2">
                          {submitResult.testCaseResults.map((tc, idx) => (
                            <div
                              key={tc.testCaseId || idx}
                              className={`p-2.5 rounded-xl border text-[11px] ${
                                tc.passed
                                  ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300'
                                  : 'bg-rose-950/20 border-rose-900/40 text-rose-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold">Test Case {idx + 1} {tc.hidden && '(Hidden)'}</span>
                                <span>{tc.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                              </div>
                              {!tc.hidden && tc.actualOutput && (
                                <p className="text-[10px] text-slate-400 mt-1 font-mono truncate">
                                  Output: {tc.actualOutput}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {!runResult && !submitResult && !running && !submitting && (
                    <div className="text-slate-500 text-center py-6 text-xs">
                      No execution output yet. Click "Run" to test your solution, or "Submit" to grade all test cases.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
