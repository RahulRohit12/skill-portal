// High-Speed Native OpenJDK 21 & Python 3 Execution Service
// Primary: Skillex Backend Native Engine (/coding/execute - single-compile multi-case runner for Java 21 & Python 3)
// Fallback: Multi-compiler Wandbox cloud fallback (OpenJDK 22/21 & CPython 3.12/3.10)

import api, { checkBackendHealth } from '../api/client';

export interface TestCaseItem {
  id?: number | string;
  inputData: string;
  expectedOutput: string;
  isHidden?: boolean;
  explanation?: string;
}

export interface SingleRunResult {
  success: boolean;
  stdout: string;
  stderr: string;
  compileError?: string;
  runtimeMs: number;
  exitCode: number;
}

export interface TestCaseEvaluation {
  testCaseIndex: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden: boolean;
  runtimeMs: number;
  error?: string;
}

export interface EvaluationResult {
  status: 'ACCEPTED' | 'WRONG_ANSWER' | 'COMPILATION_ERROR' | 'RUNTIME_ERROR';
  passedTestCases: number;
  totalTestCases: number;
  marksAwarded: number;
  totalMarks: number;
  compileOutput?: string;
  runtimeMs: number;
  testCaseResults: TestCaseEvaluation[];
}

function prepareJavaCode(rawCode: string): string {
  let code = rawCode.trim();
  code = code.replace(/^\s*package\s+[^;]+;\s*/gm, '');
  code = code.replace(/\bpublic\s+class\s+/g, 'class ');
  return code;
}

function normalizeOutput(text: string | undefined | null): string {
  if (!text) return '';
  return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

async function executeViaWandbox(
  code: string,
  stdin: string,
  language: 'java' | 'python' = 'java'
): Promise<SingleRunResult> {
  const startTime = Date.now();
  const isPython = language === 'python';
  const sanitizedCode = isPython ? code.trim() : prepareJavaCode(code);
  const compilers = isPython
    ? ['cpython-3.12.7', 'cpython-3.10.15']
    : ['openjdk-jdk-22+36', 'openjdk-jdk-21+35'];
  let lastError = 'Compiler service temporarily unavailable';

  for (const compiler of compilers) {
    try {
      const res = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          compiler,
          code: sanitizedCode,
          stdin: stdin || '',
        }),
      });

      if (!res.ok) {
        lastError = `Fallback compiler (${compiler}) returned status ${res.status}`;
        continue;
      }

      const data = await res.json();
      const runtimeMs = Date.now() - startTime;
      const compileError = data.compiler_error || data.compiler_message || '';
      if (data.status !== '0' && compileError && !data.program_output) {
        return {
          success: false,
          stdout: '',
          stderr: compileError,
          compileError: compileError.trim(),
          runtimeMs,
          exitCode: Number(data.status) || 1,
        };
      }

      const stderr = data.program_error || '';
      const stdout = data.program_output || '';
      return {
        success: data.status === '0',
        stdout,
        stderr,
        compileError: data.status !== '0' ? compileError || stderr : undefined,
        runtimeMs,
        exitCode: Number(data.status) || 0,
      };
    } catch (err: any) {
      lastError = err?.message || 'Fallback compiler request failed';
    }
  }

  return {
    success: false,
    stdout: '',
    stderr: lastError,
    compileError: lastError,
    runtimeMs: Date.now() - startTime,
    exitCode: 1,
  };
}

async function postExecuteWithWarmup(payload: any, timeoutMs: number) {
  try {
    return await api.post('/coding/execute', payload, { timeout: timeoutMs } as any);
  } catch (err: any) {
    const status = err?.response?.status;
    const isTransient = !status || status === 502 || status === 503 || status === 504 || err?.code === 'ECONNABORTED';
    if (isTransient) {
      await checkBackendHealth(20000).catch(() => {});
      return await api.post('/coding/execute', payload, { timeout: timeoutMs } as any);
    }
    throw err;
  }
}

/**
 * Executes a single Java or Python 3 program run with given STDIN input
 */
export async function executeCode(
  code: string,
  stdin: string,
  language: 'java' | 'python' = 'java'
): Promise<SingleRunResult> {
  const startTime = Date.now();
  try {
    const res = await postExecuteWithWarmup(
      {
        code,
        language,
        maxMarks: 10,
        testCases: [
          {
            id: 1,
            inputData: stdin || '',
            expectedOutput: '',
            hidden: false,
          },
        ],
      },
      65000
    );

    const data = res.data?.data;
    if (data) {
      const runtimeMs = data.runtimeMs || Date.now() - startTime;
      if (data.status === 'COMPILATION_ERROR') {
        return {
          success: false,
          stdout: '',
          stderr: data.compileOutput || 'Compilation failed',
          compileError: data.compileOutput || 'Compilation failed',
          runtimeMs,
          exitCode: 1,
        };
      }
      const firstCase = Array.isArray(data.testCaseResults) ? data.testCaseResults[0] : null;
      const stdout = firstCase?.actualOutput || '';
      const hadErr = data.status === 'RUNTIME_ERROR';
      return {
        success: !hadErr,
        stdout,
        stderr: hadErr ? data.compileOutput || stdout : '',
        compileError: hadErr ? data.compileOutput : undefined,
        runtimeMs,
        exitCode: hadErr ? 1 : 0,
      };
    }
  } catch (err: any) {
    const status = err?.response?.status;
    if (status === 401 || status === 403) {
      return {
        success: false,
        stdout: '',
        stderr: 'Please sign in to run code on the Skillex Learning compiler server.',
        compileError: 'Authentication required (HTTP ' + status + '). Please sign in again.',
        runtimeMs: Date.now() - startTime,
        exitCode: 1,
      };
    }
    console.warn(`Backend ${language} runner unavailable, trying cloud fallback:`, err);
  }

  return executeViaWandbox(code, stdin, language);
}

/**
 * Backward-compatible single Java run helper
 */
export async function executeJavaCode(code: string, stdin: string): Promise<SingleRunResult> {
  return executeCode(code, stdin, 'java');
}

/**
 * Evaluates Java or Python 3 code against multiple test cases in ONE backend call (with cloud fallback)
 */
export async function evaluateAllTestCases(
  code: string,
  testCases: TestCaseItem[],
  maxMarks: number = 10,
  language: 'java' | 'python' = 'java'
): Promise<EvaluationResult> {
  const startTime = Date.now();

  try {
    const res = await postExecuteWithWarmup(
      {
        code,
        language,
        maxMarks,
        testCases: testCases.map((tc, idx) => ({
          id: typeof tc.id === 'number' ? tc.id : idx + 1,
          inputData: tc.inputData || '',
          expectedOutput: tc.expectedOutput || '',
          hidden: Boolean(tc.isHidden),
        })),
      },
      75000
    );

    const data = res.data?.data;
    if (data && Array.isArray(data.testCaseResults)) {
      return {
        status: data.status || 'WRONG_ANSWER',
        passedTestCases: data.passedTestCases ?? 0,
        totalTestCases: data.totalTestCases ?? testCases.length,
        marksAwarded: data.marksAwarded ?? 0,
        totalMarks: maxMarks,
        compileOutput: data.compileOutput || undefined,
        runtimeMs: data.runtimeMs || Date.now() - startTime,
        testCaseResults: data.testCaseResults.map((tc: any, idx: number) => ({
          testCaseIndex: idx + 1,
          input: tc.input || '',
          expectedOutput: tc.expectedOutput || '',
          actualOutput: tc.actualOutput || '',
          passed: Boolean(tc.passed),
          isHidden: Boolean(tc.hidden),
          runtimeMs: tc.runtimeMs || 15,
        })),
      };
    }
  } catch (err) {
    console.warn('Backend multi-case evaluation fallback triggered:', err);
  }

  // Fallback to per-case Wandbox cloud runner if backend is cold-starting/unreachable
  const results: TestCaseEvaluation[] = [];
  let passedCount = 0;
  let hasCompileError = false;
  let firstCompileOutput = '';

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await executeViaWandbox(code, tc.inputData, language);

    if (execRes.compileError && !execRes.stdout) {
      hasCompileError = true;
      firstCompileOutput = execRes.compileError;
      results.push({
        testCaseIndex: i + 1,
        input: tc.isHidden ? '[Hidden Test Case]' : tc.inputData,
        expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: 'Compilation Error',
        passed: false,
        isHidden: !!tc.isHidden,
        runtimeMs: execRes.runtimeMs,
        error: execRes.compileError,
      });
      break;
    }

    const actual = normalizeOutput(execRes.stdout);
    const expected = normalizeOutput(tc.expectedOutput);
    const isPassed = execRes.success && actual === expected;

    if (isPassed) passedCount++;

    results.push({
      testCaseIndex: i + 1,
      input: tc.isHidden ? '[Hidden Test Case]' : tc.inputData,
      expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
      actualOutput: tc.isHidden ? (isPassed ? '[Hidden - Passed]' : '[Hidden - Failed]') : actual,
      passed: isPassed,
      isHidden: !!tc.isHidden,
      runtimeMs: execRes.runtimeMs,
      error: execRes.stderr || undefined,
    });
  }

  const totalRuntimeMs = Date.now() - startTime;
  const totalCount = testCases.length;

  if (hasCompileError) {
    return {
      status: 'COMPILATION_ERROR',
      passedTestCases: 0,
      totalTestCases: totalCount,
      marksAwarded: 0,
      totalMarks: maxMarks,
      compileOutput: firstCompileOutput,
      runtimeMs: totalRuntimeMs,
      testCaseResults: results,
    };
  }

  const isAccepted = passedCount === totalCount && totalCount > 0;
  const marksAwarded = totalCount > 0 ? Math.round((passedCount / totalCount) * maxMarks) : 0;

  return {
    status: isAccepted ? 'ACCEPTED' : 'WRONG_ANSWER',
    passedTestCases: passedCount,
    totalTestCases: totalCount,
    marksAwarded,
    totalMarks: maxMarks,
    runtimeMs: totalRuntimeMs,
    testCaseResults: results,
  };
}
