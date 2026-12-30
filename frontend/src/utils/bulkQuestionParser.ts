import { QuestionCreateRequest, QuestionOptionItem, TestCaseItem } from '../types';

export interface CodingTemplatePreset {
  id: string;
  label: string;
  title: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  marks: number;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  starterCodeJava: string;
  starterCodePython: string;
  starterCodeJs: string;
  testCases: TestCaseItem[];
}

export const CODING_STARTER_TEMPLATES: CodingTemplatePreset[] = [
  {
    id: 'sum-two',
    label: 'Sum of Two Numbers',
    title: 'Add Two Integers',
    difficulty: 'EASY',
    marks: 10,
    description: 'Read two space-separated integers A and B from standard input and print their sum.',
    inputFormat: 'Two integers A and B on a single line.',
    outputFormat: 'Print A + B.',
    constraints: '-10^6 <= A, B <= 10^6',
    starterCodeJava: `import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int a = sc.nextInt();\n        int b = sc.nextInt();\n        System.out.println(a + b);\n    }\n}`,
    starterCodePython: `a, b = map(int, input().split())\nprint(a + b)`,
    starterCodeJs: `const fs = require('fs');\nconst [a, b] = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconsole.log(a + b);`,
    testCases: [
      { inputData: '5 7', expectedOutput: '12', hidden: false },
      { inputData: '-3 10', expectedOutput: '7', hidden: true },
    ],
  },
  {
    id: 'reverse-string',
    label: 'Reverse String',
    title: 'Reverse a String',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given a word S, reverse its characters and print the reversed string.',
    inputFormat: 'A single string S.',
    outputFormat: 'Print reversed string.',
    constraints: '1 <= |S| <= 1000',
    starterCodeJava: `import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.next();\n        System.out.println(new StringBuilder(s).reverse().toString());\n    }\n}`,
    starterCodePython: `s = input().strip()\nprint(s[::-1])`,
    starterCodeJs: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconsole.log(s.split('').reverse().join(''));`,
    testCases: [
      { inputData: 'hello', expectedOutput: 'olleh', hidden: false },
      { inputData: 'java', expectedOutput: 'avaj', hidden: true },
    ],
  },
  {
    id: 'prime-check',
    label: 'Check Prime',
    title: 'Check Prime Number',
    difficulty: 'MEDIUM',
    marks: 15,
    description: 'Given an integer N, print "Prime" if N is prime, otherwise print "Not Prime".',
    inputFormat: 'Single integer N.',
    outputFormat: 'Prime or Not Prime',
    constraints: '1 <= N <= 10^6',
    starterCodeJava: `import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n <= 1) { System.out.println("Not Prime"); return; }\n        for (int i = 2; i * i <= n; i++) {\n            if (n % i == 0) { System.out.println("Not Prime"); return; }\n        }\n        System.out.println("Prime");\n    }\n}`,
    starterCodePython: `n = int(input())\nif n <= 1:\n    print("Not Prime")\nelse:\n    print("Prime" if all(n % i != 0 for i in range(2, int(n**0.5) + 1)) else "Not Prime")`,
    starterCodeJs: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\nlet p = n > 1;\nfor (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; }\nconsole.log(p ? 'Prime' : 'Not Prime');`,
    testCases: [
      { inputData: '7', expectedOutput: 'Prime', hidden: false },
      { inputData: '12', expectedOutput: 'Not Prime', hidden: false },
      { inputData: '1', expectedOutput: 'Not Prime', hidden: true },
    ],
  },
  {
    id: 'array-max',
    label: 'Array Maximum',
    title: 'Find Largest Element in Array',
    difficulty: 'EASY',
    marks: 10,
    description: 'Given N integers, print the maximum integer among them.',
    inputFormat: 'Line 1: N. Line 2: N space-separated integers.',
    outputFormat: 'Print the maximum integer.',
    constraints: '1 <= N <= 10^5',
    starterCodeJava: `import java.util.Scanner;\n\nclass Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int max = Integer.MIN_VALUE;\n        for (int i = 0; i < n; i++) max = Math.max(max, sc.nextInt());\n        System.out.println(max);\n    }\n}`,
    starterCodePython: `n = int(input())\narr = list(map(int, input().split()))\nprint(max(arr))`,
    starterCodeJs: `const fs = require('fs');\nconst nums = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number).slice(1);\nconsole.log(Math.max(...nums));`,
    testCases: [
      { inputData: '5\n12 45 7 89 23', expectedOutput: '89', hidden: false },
      { inputData: '3\n-5 -2 -9', expectedOutput: '-2', hidden: true },
    ],
  },
];

const DEFAULT_JAVA_STARTER = `import java.util.Scanner;

class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your solution here
    }
}`;

const DEFAULT_PYTHON_STARTER = `import sys

def solve():
    data = sys.stdin.read().strip()
    # Write your solution here

if __name__ == "__main__":
    solve()`;

const DEFAULT_JS_STARTER = `const fs = require('fs');
const input = fs.readFileSync(0, 'utf8').trim();
// Write your solution here`;

function normalizeDifficulty(val?: string): 'EASY' | 'MEDIUM' | 'HARD' {
  const upper = (val || '').trim().toUpperCase();
  if (upper.startsWith('E') || upper === 'BEGINNER') return 'EASY';
  if (upper.startsWith('H') || upper === 'ADVANCED') return 'HARD';
  return 'MEDIUM';
}

function splitCsvLine(line: string, delimiter: string): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((c) => c.trim());
  }
  const cols: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

function parseJsonQuestions(text: string): QuestionCreateRequest[] | null {
  try {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : null;
    if (!list) return null;

    return list
      .filter((item: any) => item && (item.title || item.question))
      .map((item: any) => {
        const typeRaw = String(item.questionType || item.type || 'MCQ_SINGLE').toUpperCase();
        const isCoding = typeRaw.includes('COD');
        const qType: QuestionCreateRequest['questionType'] = isCoding
          ? 'CODING'
          : typeRaw.includes('MULTI')
          ? 'MCQ_MULTI'
          : 'MCQ_SINGLE';

        const title = String(item.title || item.question).trim();
        const description = String(item.description || item.problemStatement || title).trim();

        if (isCoding) {
          const tcs: TestCaseItem[] = Array.isArray(item.testCases) && item.testCases.length > 0
            ? item.testCases.map((tc: any) => ({
                inputData: String(tc.inputData ?? tc.input ?? ''),
                expectedOutput: String(tc.expectedOutput ?? tc.output ?? ''),
                hidden: Boolean(tc.hidden ?? tc.isHidden ?? false),
              }))
            : [{
                inputData: String(item.input ?? item.sampleInput ?? '1'),
                expectedOutput: String(item.output ?? item.expectedOutput ?? '1'),
                hidden: false,
              }];

          return {
            title,
            description,
            questionType: 'CODING',
            difficulty: normalizeDifficulty(item.difficulty),
            marks: Number(item.marks) || 10,
            negativeMarks: Number(item.negativeMarks) || 0,
            tags: item.tags ? String(item.tags) : 'Programming',
            active: true,
            codingSpecs: {
              problemStatement: description,
              inputFormat: String(item.inputFormat || 'Standard input'),
              outputFormat: String(item.outputFormat || 'Standard output'),
              constraints: String(item.constraints || 'Standard constraints'),
              starterCodeJava: String(item.starterCodeJava || DEFAULT_JAVA_STARTER),
              starterCodePython: String(item.starterCodePython || DEFAULT_PYTHON_STARTER),
              starterCodeJs: String(item.starterCodeJs || DEFAULT_JS_STARTER),
              testCases: tcs,
            },
          };
        }

        let opts: QuestionOptionItem[] = [];
        if (Array.isArray(item.options)) {
          opts = item.options.map((o: any, idx: number) => ({
            optionLabel: String(o.optionLabel || String.fromCharCode(65 + idx)),
            optionText: String(o.optionText ?? o.text ?? o),
            isCorrect: Boolean(o.isCorrect ?? o.correct),
          }));
        } else {
          const correctStr = String(item.correct || item.answer || 'A').toUpperCase();
          const rawOpts = [item.optionA, item.optionB, item.optionC, item.optionD].filter(
            (v) => v !== undefined && String(v).trim() !== ''
          );
          opts = rawOpts.map((txt, idx) => {
            const label = String.fromCharCode(65 + idx);
            return {
              optionLabel: label,
              optionText: String(txt).trim(),
              isCorrect: correctStr.includes(label),
            };
          });
        }
        if (opts.length > 0 && !opts.some((o) => o.isCorrect)) {
          opts[0].isCorrect = true;
        }

        return {
          title,
          description,
          explanation: item.explanation ? String(item.explanation) : '',
          questionType: qType,
          difficulty: normalizeDifficulty(item.difficulty),
          marks: Number(item.marks) || 5,
          negativeMarks: Number(item.negativeMarks) || 0,
          tags: item.tags ? String(item.tags) : 'MCQ',
          active: true,
          options: opts,
        };
      });
  } catch {
    return null;
  }
}

function parseCodingBlockText(text: string): QuestionCreateRequest[] {
  const blocks = text
    .split(/(?=^###\s*|^Q\d+:\s*|^Problem\s*\d*:\s*)/gim)
    .map((b) => b.trim())
    .filter(Boolean);

  const results: QuestionCreateRequest[] = [];
  for (const block of blocks) {
    if (!/(Statement:|Input:|Output:|TestCase|Sample Input)/i.test(block)) {
      continue;
    }
    const lines = block.split(/\r?\n/);
    const firstLine = lines[0]
      .replace(/^###\s*/i, '')
      .replace(/^Q\d+[:.)]\s*/i, '')
      .replace(/^Problem\s*\d*[:.)]\s*/i, '')
      .trim();

    let difficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM';
    let marks = 10;
    let statement = '';
    let inputFormat = '';
    let outputFormat = '';
    let constraints = '';
    let tags = 'Programming';
    const testCases: TestCaseItem[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      if (/^Difficulty:/i.test(line)) difficulty = normalizeDifficulty(line.replace(/^Difficulty:/i, ''));
      else if (/^Marks:/i.test(line)) marks = Number(line.replace(/^Marks:/i, '').trim()) || 10;
      else if (/^Tags?:/i.test(line)) tags = line.replace(/^Tags?:/i, '').trim();
      else if (/^(Statement|Description|Problem):/i.test(line)) {
        statement = line.replace(/^(Statement|Description|Problem):/i, '').trim();
      } else if (/^Input(\s*Format)?:/i.test(line)) {
        inputFormat = line.replace(/^Input(\s*Format)?:/i, '').trim();
      } else if (/^Output(\s*Format)?:/i.test(line)) {
        outputFormat = line.replace(/^Output(\s*Format)?:/i, '').trim();
      } else if (/^Constraints?:/i.test(line)) {
        constraints = line.replace(/^Constraints?:/i, '').trim();
      } else if (/^Test\s*Case\s*\d*:/i.test(line) || /^TC\d*:/i.test(line)) {
        const body = line.replace(/^(Test\s*Case|TC)\s*\d*:/i, '').trim();
        const parts = body.split('=>');
        if (parts.length >= 2) {
          testCases.push({
            inputData: parts[0].trim().replace(/\\n/g, '\n'),
            expectedOutput: parts[1].trim().replace(/\\n/g, '\n'),
            hidden: testCases.length >= 2,
          });
        }
      } else if (!statement) {
        statement = line;
      }
    }

    if (testCases.length === 0) {
      testCases.push({ inputData: '5', expectedOutput: '5', hidden: false });
    }

    if (firstLine) {
      results.push({
        title: firstLine,
        description: statement || firstLine,
        questionType: 'CODING',
        difficulty,
        marks,
        negativeMarks: 0,
        tags,
        active: true,
        codingSpecs: {
          problemStatement: statement || firstLine,
          inputFormat: inputFormat || 'Standard input',
          outputFormat: outputFormat || 'Standard output',
          constraints: constraints || 'Standard constraints',
          starterCodeJava: DEFAULT_JAVA_STARTER,
          starterCodePython: DEFAULT_PYTHON_STARTER,
          starterCodeJs: DEFAULT_JS_STARTER,
          testCases,
        },
      });
    }
  }
  return results;
}

function parseNumberedQuizText(text: string): QuestionCreateRequest[] {
  const lines = text.split(/\r?\n/);
  const items: QuestionCreateRequest[] = [];

  let currentTitle = '';
  let currentOpts: QuestionOptionItem[] = [];
  let currentCorrect = '';
  let currentDifficulty: 'EASY' | 'MEDIUM' | 'HARD' = 'MEDIUM';
  let currentMarks = 5;
  let currentExplanation = '';

  const flush = () => {
    if (!currentTitle.trim() || currentOpts.length < 2) return;
    const correctKeys = currentCorrect
      .toUpperCase()
      .split(/[,/\s]+/)
      .filter(Boolean);
    const finalizedOpts = currentOpts.map((o) => ({
      ...o,
      isCorrect: correctKeys.includes(o.optionLabel.toUpperCase()),
    }));
    if (!finalizedOpts.some((o) => o.isCorrect)) {
      finalizedOpts[0].isCorrect = true;
    }
    const correctCount = finalizedOpts.filter((o) => o.isCorrect).length;
    items.push({
      title: currentTitle.trim(),
      description: currentTitle.trim(),
      explanation: currentExplanation.trim(),
      questionType: correctCount > 1 ? 'MCQ_MULTI' : 'MCQ_SINGLE',
      difficulty: currentDifficulty,
      marks: currentMarks,
      negativeMarks: 0,
      tags: 'Quiz',
      active: true,
      options: finalizedOpts,
    });
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const optMatch = line.match(/^([A-F])[).:\]]\s+(.+)$/i);
    const ansMatch = line.match(/^(?:Answer|Ans|Correct|Key)\s*[:=-]\s*(.+)$/i);
    const diffMatch = line.match(/^Difficulty\s*[:=-]\s*(.+)$/i);
    const marksMatch = line.match(/^Marks?\s*[:=-]\s*(\d+)/i);
    const expMatch = line.match(/^Explanation\s*[:=-]\s*(.+)$/i);
    const qStartMatch = line.match(/^(?:Q\s*)?(\d+)[).:\]]\s+(.+)$/i);

    if (optMatch) {
      currentOpts.push({
        optionLabel: optMatch[1].toUpperCase(),
        optionText: optMatch[2].trim(),
        isCorrect: false,
      });
    } else if (ansMatch) {
      currentCorrect = ansMatch[1].trim();
    } else if (diffMatch) {
      currentDifficulty = normalizeDifficulty(diffMatch[1]);
    } else if (marksMatch) {
      currentMarks = Number(marksMatch[1]) || 5;
    } else if (expMatch) {
      currentExplanation = expMatch[1].trim();
    } else if (qStartMatch) {
      flush();
      currentTitle = qStartMatch[2].trim();
      currentOpts = [];
      currentCorrect = '';
      currentDifficulty = 'MEDIUM';
      currentMarks = 5;
      currentExplanation = '';
    } else if (currentOpts.length === 0) {
      currentTitle = currentTitle ? `${currentTitle} ${line}` : line;
    }
  }
  flush();
  return items;
}

function parseDelimitedRows(text: string): QuestionCreateRequest[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const delimiter = lines[0].includes('\t') ? '\t' : ',';
  const rows = lines.map((l) => splitCsvLine(l, delimiter));

  // Detect optional header row
  const firstRowJoined = rows[0].join(' ').toLowerCase();
  const startIdx =
    firstRowJoined.includes('title') ||
    firstRowJoined.includes('question') ||
    firstRowJoined.includes('optiona')
      ? 1
      : 0;

  const items: QuestionCreateRequest[] = [];
  for (let i = startIdx; i < rows.length; i++) {
    const cols = rows[i];
    if (cols.length < 2) continue;

    // Columns:
    // 0: Type (MCQ / CODING), 1: Title, 2: Description, 3: Difficulty, 4: Marks,
    // 5: OptionA/InputFormat, 6: OptionB/OutputFormat, 7: OptionC/TestCaseIn, 8: OptionD/TestCaseOut, 9: Correct/HiddenTestCase
    const firstColUpper = (cols[0] || '').toUpperCase();
    const hasExplicitType =
      firstColUpper.includes('MCQ') ||
      firstColUpper.includes('COD') ||
      firstColUpper.includes('PROG');

    const c = hasExplicitType ? cols : ['MCQ_SINGLE', ...cols];
    const typeStr = (c[0] || 'MCQ_SINGLE').toUpperCase();
    const title = (c[1] || '').trim();
    if (!title) continue;
    const desc = (c[2] || title).trim();
    const difficulty = normalizeDifficulty(c[3]);
    const marks = Number(c[4]) || (typeStr.includes('COD') ? 10 : 5);

    if (typeStr.includes('COD') || typeStr.includes('PROG')) {
      const inputFmt = (c[5] || 'Standard input').trim();
      const outputFmt = (c[6] || 'Standard output').trim();
      const tcIn1 = (c[7] || '5').replace(/\\n/g, '\n');
      const tcOut1 = (c[8] || '5').replace(/\\n/g, '\n');
      const tcIn2 = c[9] ? c[9].replace(/\\n/g, '\n') : '';
      const tcOut2 = c[10] ? c[10].replace(/\\n/g, '\n') : '';

      const testCases: TestCaseItem[] = [{ inputData: tcIn1, expectedOutput: tcOut1, hidden: false }];
      if (tcIn2 && tcOut2) {
        testCases.push({ inputData: tcIn2, expectedOutput: tcOut2, hidden: true });
      }

      items.push({
        title,
        description: desc,
        questionType: 'CODING',
        difficulty,
        marks,
        negativeMarks: 0,
        tags: 'Programming',
        active: true,
        codingSpecs: {
          problemStatement: desc,
          inputFormat: inputFmt,
          outputFormat: outputFmt,
          constraints: 'Standard time & memory limits',
          starterCodeJava: DEFAULT_JAVA_STARTER,
          starterCodePython: DEFAULT_PYTHON_STARTER,
          starterCodeJs: DEFAULT_JS_STARTER,
          testCases,
        },
      });
    } else {
      const rawOpts = [c[5], c[6], c[7], c[8]].filter((v) => v && v.trim() !== '');
      if (rawOpts.length < 2) continue;
      const correctStr = (c[9] || 'A').toUpperCase();
      const opts: QuestionOptionItem[] = rawOpts.map((txt, idx) => {
        const label = String.fromCharCode(65 + idx);
        return {
          optionLabel: label,
          optionText: txt.trim(),
          isCorrect: correctStr.split(/[,/\s]+/).includes(label),
        };
      });
      if (!opts.some((o) => o.isCorrect)) opts[0].isCorrect = true;
      const multi = opts.filter((o) => o.isCorrect).length > 1 || typeStr.includes('MULTI');

      items.push({
        title,
        description: desc,
        questionType: multi ? 'MCQ_MULTI' : 'MCQ_SINGLE',
        difficulty,
        marks,
        negativeMarks: 0,
        tags: 'Quiz',
        active: true,
        options: opts,
      });
    }
  }
  return items;
}

function cleanMarkdownText(raw: string): string {
  return raw
    .replace(/\\\\\(|\\\\\)|\\\(|\\\)|\\\[|\\\]/g, '')
    .replace(/\\leq/g, '<=')
    .replace(/\\geq/g, '>=')
    .replace(/\\times/g, 'x')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
    .replace(/\*\*/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .trim();
}

function cleanTableCell(cell: string): string {
  return cell
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((line) => line.trim().replace(/^`+|`+$/g, '').trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

function parseMarkdownCodingProblemSet(rawInput: string): QuestionCreateRequest[] {
  // Trim trailing guide/preparation sections if present
  const stopIdx = rawInput.search(/^#\s*\*{0,2}How to prepare\b/im);
  const body = (stopIdx > 0 ? rawInput.slice(0, stopIdx) : rawInput).replace(/\r\n/g, '\n');

  // Match either Markdown headings (`## **1. Title**`, `## 1. Title`) OR plain-text numbered titles followed soon by `Problem statement:`
  const headingRegex = /^(?:#{1,4}\s*)?\*{0,2}(?:Question|Problem|Q)?\s*(\d+)[.):]\s*(.+?)\*{0,2}\s*$/gm;
  const allMatches = Array.from(body.matchAll(headingRegex));
  // Filter out 1-line intro bullets like `1. **Problem statement** – ...`
  const matches = allMatches.filter((m) => {
    const titlePart = cleanMarkdownText(m[2]).toLowerCase();
    return !titlePart.startsWith('problem statement') && !titlePart.startsWith('input format') && !titlePart.startsWith('output format') && !titlePart.startsWith('constraints') && !titlePart.includes('sample test cases');
  });
  if (matches.length === 0) return [];

  const levelRegex = /^#{1,3}\s+\*{0,2}Level\s+(\d+)\b/gim;
  const levels = Array.from(body.matchAll(levelRegex)).map((m) => ({
    index: m.index ?? 0,
    level: Number(m[1]) || 1,
  }));

  const getLevelAt = (pos: number): number => {
    let cur = 1;
    for (const l of levels) {
      if (l.index <= pos) cur = l.level;
    }
    return cur;
  };

  const results: QuestionCreateRequest[] = [];

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const startPos = (m.index ?? 0) + m[0].length;
    const endPos = i + 1 < matches.length ? (matches[i + 1].index ?? body.length) : body.length;
    let chunk = body.slice(startPos, endPos);
    const nextLevelInChunk = chunk.search(/^#{1,3}\s+\*{0,2}Level\s+\d+/im);
    if (nextLevelInChunk >= 0) {
      chunk = chunk.slice(0, nextLevelInChunk);
    }

    const rawTitle = cleanMarkdownText(m[2]).replace(/^[-–:\s]+/, '').trim();
    if (!rawTitle) continue;

    // Require at least Problem statement/description OR Sample test cases OR Constraints so random list lines aren't captured
    if (!/(Problem\s*(?:statement|description)|Test\s*cases|Sample\s*test\s*cases|Constraints|Input\s*format|Expected\s*output)/i.test(chunk)) {
      continue;
    }

    const level = getLevelAt(m.index ?? 0);
    const difficulty: 'EASY' | 'MEDIUM' | 'HARD' =
      level <= 1 ? 'EASY' : level <= 3 ? 'MEDIUM' : 'HARD';
    const marks = level <= 1 ? 10 : level <= 3 ? 15 : 20;

    const extractSection = (labelPattern: string): string => {
      const re = new RegExp(
        `\\*{0,2}(?:${labelPattern})\\s*:\\*{0,2}\\s*([\\s\\S]*?)(?=\\n\\*{0,2}(?:Problem\\s*(?:statement|description)|Input(?:\\s*format)?|Expected\\s*output|Output(?:\\s*format)?|Constraints|Test\\s*cases|Sample\\s*test\\s*cases|Concept|Note)\\s*:\\*{0,2}|\\n#{1,4}\\s|$)`,
        'i'
      );
      const found = chunk.match(re);
      return found ? cleanMarkdownText(found[1]) : '';
    };

    const statement = extractSection('Problem\\s*(?:statement|description)|Statement|Description') || rawTitle;
    const inputFormat = extractSection('Input\\s*format') || 'Read input from standard input (see sample test cases).';
    const outputFormat = extractSection('Output\\s*format') || 'Print the expected output as shown in sample test cases.';
    const constraints = extractSection('Constraints|Limits') || '1 <= N <= 10^5';

    // Parse BOTH Markdown table rows AND bullet test cases (`- Input: ... -> Output: ...` or `→`)
    const testCases: TestCaseItem[] = [];
    const lines = chunk.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (line.startsWith('|')) {
        const cells = line
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        if (cells.length < 2) continue;

        const joinedLower = cells.join(' ').toLowerCase();
        if (joinedLower.includes('input') && joinedLower.includes('output')) continue;
        if (/^[-\s:|]+$/.test(cells.join(''))) continue;

        const tcInput = cells.length >= 3 ? cleanTableCell(cells[1]) : cleanTableCell(cells[0]);
        const tcOutput = cells.length >= 3 ? cleanTableCell(cells[2]) : cleanTableCell(cells[1]);
        if (tcInput || tcOutput) {
          testCases.push({
            inputData: tcInput,
            expectedOutput: tcOutput,
            hidden: testCases.length >= 2,
          });
        }
        continue;
      }

      if (/^[-*•]\s*Input\s*:/i.test(line)) {
        const stripped = line.replace(/^[-*•]\s*Input\s*:\s*/i, '');
        const arrowSplit = stripped.split(/\s*(?:→|=>|->)\s*/);
        if (arrowSplit.length >= 2) {
          const tcInput = cleanMarkdownText(arrowSplit[0]).replace(/^`|`$/g, '').trim();
          const tcOutput = cleanMarkdownText(arrowSplit.slice(1).join(' -> '))
            .replace(/^(?:Expected\s*)?Output\s*:\s*/i, '')
            .replace(/^`|`$/g, '')
            .trim();
          if (tcInput || tcOutput) {
            testCases.push({
              inputData: tcInput,
              expectedOutput: tcOutput,
              hidden: testCases.length >= 2,
            });
          }
        }
      }
    }

    if (testCases.length === 0) {
      const inlineIn = extractSection('Input').replace(/^`|`$/g, '').trim();
      const inlineOut = extractSection('Expected\\s*output|Output').replace(/^`|`$/g, '').trim();
      if (inlineIn || inlineOut) {
        testCases.push({ inputData: inlineIn || 'hello', expectedOutput: inlineOut || inlineIn, hidden: false });
      }
    }

    if (testCases.length === 0) {
      testCases.push({ inputData: '5\n1 2 3 4 5', expectedOutput: '5', hidden: false });
    }

    results.push({
      title: rawTitle.slice(0, 240),
      description: statement,
      questionType: 'CODING',
      difficulty,
      marks,
      negativeMarks: 0,
      tags: `Programming,Level ${level}`,
      active: true,
      codingSpecs: {
        problemStatement: statement,
        inputFormat,
        outputFormat,
        constraints,
        starterCodeJava: DEFAULT_JAVA_STARTER,
        starterCodePython: DEFAULT_PYTHON_STARTER,
        starterCodeJs: DEFAULT_JS_STARTER,
        testCases,
      },
    });
  }

  return results;
}

export function parseBulkQuestions(rawInput: string): {
  questions: QuestionCreateRequest[];
  detectedFormat: string;
} {
  const text = (rawInput || '').trim();
  if (!text) return { questions: [], detectedFormat: 'Empty' };

  if (text.startsWith('[') || text.startsWith('{')) {
    const jsonParsed = parseJsonQuestions(text);
    if (jsonParsed && jsonParsed.length > 0) {
      return { questions: jsonParsed, detectedFormat: 'JSON' };
    }
  }

  const mdCoding = parseMarkdownCodingProblemSet(text);
  if (mdCoding.length > 0) {
    return { questions: mdCoding, detectedFormat: 'Markdown Coding Problem Set' };
  }

  const codingBlocks = parseCodingBlockText(text);
  if (codingBlocks.length > 0) {
    return { questions: codingBlocks, detectedFormat: 'Programming Problem Blocks' };
  }

  const quizItems = parseNumberedQuizText(text);
  if (quizItems.length > 0) {
    return { questions: quizItems, detectedFormat: 'Numbered Quiz Text' };
  }

  const csvItems = parseDelimitedRows(text);
  if (csvItems.length > 0) {
    return {
      questions: csvItems,
      detectedFormat: text.includes('\t') ? 'Excel / Spreadsheet Paste' : 'CSV Format',
    };
  }

  return { questions: [], detectedFormat: 'Unrecognized format' };
}

export const SAMPLE_MCQ_BULK_TEXT = `1. Which Java keyword is used to inherit a class?
A) implements
B) extends
C) import
D) super
Answer: B

2. Which collection class allows key-value pairs and permits one null key?
A) TreeMap
B) Hashtable
C) HashMap
D) Vector
Answer: C

3. Which HTTP method is idempotent and typically used to update a full resource?
A) POST
B) PUT
C) CONNECT
D) PATCH
Answer: B

4. In Spring Boot, which annotation injects a dependency automatically?
A) @Repository
B) @Autowired
C) @RequestMapping
D) @Entity
Answer: B

5. Which SQL clause filters grouped rows after GROUP BY?
A) WHERE
B) ORDER BY
C) HAVING
D) DISTINCT
Answer: C`;

export const SAMPLE_CODING_BULK_TEXT = `### Q1: Sum of Two Integers
Difficulty: EASY
Marks: 10
Statement: Read two integers A and B and print their sum.
Input: Two space-separated integers A and B.
Output: Print A + B.
TestCase 1: 5 7 => 12
TestCase 2: -4 10 => 6

### Q2: Check Even or Odd
Difficulty: EASY
Marks: 10
Statement: Given an integer N, print "Even" if divisible by 2, else print "Odd".
Input: Single integer N.
Output: Print Even or Odd.
TestCase 1: 8 => Even
TestCase 2: 15 => Odd

### Q3: Reverse a Word
Difficulty: EASY
Marks: 10
Statement: Read a single word string S and print it in reverse order.
Input: A single word string S.
Output: Print the reversed string.
TestCase 1: java => avaj
TestCase 2: skillx => xlliks`;

export const CSV_TEMPLATE_50 = `Type,Title,Description,Difficulty,Marks,OptionA_or_InputFmt,OptionB_or_OutputFmt,OptionC_or_TestIn1,OptionD_or_TestOut1,Correct_or_TestIn2,TestOut2
MCQ_SINGLE,What is JVM?,Java Virtual Machine executes bytecode,EASY,5,Java Variable Manager,Java Virtual Machine,Java Verified Module,Just Value Memory,B,
MCQ_SINGLE,Default value of int field in Java?,Instance variable default value,EASY,5,0,null,1,undefined,A,
CODING,Sum of Two Numbers,Read A and B and print A + B,EASY,10,Two space-separated integers,Print single integer sum,4 6,10,12 8,20
CODING,Maximum of Two Numbers,Print the larger integer between A and B,EASY,10,Two integers A and B,Larger integer,9 3,9,10 25,25`;

export type QuestionDomainKey = 'ALL' | 'JAVA' | 'PYTHON' | 'HTML_CSS' | 'SQL' | 'WEB_JS';

export function suggestDomainFromTitle(title?: string | null): QuestionDomainKey {
  const t = (title || '').toLowerCase();
  if (!t) return 'ALL';
  if (t.includes('html') || t.includes('css')) return 'HTML_CSS';
  if (t.includes('sql') || t.includes('mysql') || t.includes('database')) return 'SQL';
  if (t.includes('python') || t.includes('django') || t.includes('data science')) return 'PYTHON';
  if (t.includes('javascript') || t.includes('react') || t.includes('web api')) return 'WEB_JS';
  if (t.includes('java') || t.includes('spring') || t.includes('hibernate')) return 'JAVA';
  return 'ALL';
}

export function matchesQuestionDomain(
  q: { title?: string; tags?: string; description?: string },
  domain: QuestionDomainKey
): boolean {
  if (domain === 'ALL') return true;
  const hay = `${q.tags || ''} ${q.title || ''} ${q.description || ''}`.toLowerCase();
  switch (domain) {
    case 'HTML_CSS':
      return /\b(html|html5|css|css3|flexbox|grid|navbar|weblab|semantic|stylesheet)\b/i.test(hay);
    case 'SQL':
      return /\b(sql|mysql|select|join|group by|having|database|normalization|table|query)\b/i.test(hay) &&
        !/\b(html|css)\b/i.test(q.tags || '');
    case 'PYTHON':
      return /\b(python|django|drf|pandas|numpy|flask|comprehension|generator|slugify|tuple|counter)\b/i.test(hay) ||
        /\bprogramming\b/i.test(q.tags || '');
    case 'JAVA':
      return /\b(java|jvm|jdk|spring|hibernate|servlet|jsp|scanner|array|string|loop|conditionals|programming)\b/i.test(hay) &&
        !/\b(django|drf|html5 web lab|css3)\b/i.test(hay);
    case 'WEB_JS':
      return /\b(javascript|js|react|dom|promise|async|await|fetch|es6|api)\b/i.test(hay);
    default:
      return true;
  }
}

export function detectPrimaryDomainBadge(q: { title?: string; tags?: string }): string | null {
  const hay = `${q.tags || ''} ${q.title || ''}`.toLowerCase();
  if (/\b(html|css|weblab|flexbox)\b/i.test(hay)) return 'HTML/CSS';
  if (/\b(sql|mysql|database)\b/i.test(hay)) return 'SQL';
  if (/\b(python|django|drf)\b/i.test(hay)) return 'Python';
  if (/\b(javascript|react|dom)\b/i.test(hay)) return 'JavaScript';
  if (/\b(java|spring|hibernate|jvm)\b/i.test(hay)) return 'Java';
  if (/\bprogramming\b/i.test(hay)) return 'Java / Python';
  return null;
}

export const AI_PROMPT_50_QUESTIONS = `Generate 50 Java Full Stack questions in clean numbered format so I can import them at once:
For each MCQ question use EXACTLY:
1. Question text
A) Option 1
B) Option 2
C) Option 3
D) Option 4
Answer: A

Or for 50 Programming Coding questions use EXACTLY:
### Q1: Problem Title
Difficulty: EASY
Marks: 10
Statement: Clear problem statement
Input: Input format
Output: Output format
TestCase 1: 5 7 => 12
TestCase 2: 10 20 => 30`;
