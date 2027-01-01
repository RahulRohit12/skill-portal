export interface ParsedVisualSequence {
  kind: 'array' | 'string';
  items: string[];
}

const ARRAY_KEYWORDS = /\b(array|elements?|subarray|sub-array|sorted|pair|pairs|rearrange|merge)\b/i;
const MATRIX_OR_MULTI_ARRAY = /\b(matrix|2d|row|column|three arrays|two arrays|array a|array b)\b/i;
const STRING_KEYWORDS = /\b(string|strings|word|words|character|characters|vowel|vowels|consonant|consonants|palindrome|substring|substrings|anagram|uppercase|lowercase|alphanumeric|alphabet|whitespace|trim|asterisks?)\b/i;
const SCALAR_ONLY_OUTPUT = /^(yes|no|none|true|false|valid|invalid|prime|not prime|palindrome|not palindrome|anagram|not anagram|sorted|not sorted|even|odd|positive|negative|zero|equal|not equal|found|not found)$/i;

/**
 * Dynamically extracts a 1D array or character string sequence (up to 30 items)
 * from raw sample Input or Output when the format is unambiguous.
 * Returns null if the format is unclear, multi-part, non-coding, or > 30 items.
 */
export function parseVisualSequence(
  rawText: string,
  role: 'input' | 'output',
  meta: {
    title?: string;
    description?: string;
    inputFormat?: string;
    outputFormat?: string;
    tags?: string;
    constraints?: string;
    isWebLab?: boolean;
    isMcqQuiz?: boolean;
  }
): ParsedVisualSequence | null {
  if (!rawText || meta.isWebLab || meta.isMcqQuiz) return null;

  // Strip only trailing line endings so meaningful leading/trailing spaces in string samples stay intact
  const raw = rawText.replace(/\r\n/g, '\n').replace(/\n+$/, '');
  if (!raw) return null;

  // Skip HTML/CSS/SQL/label verification payloads
  if (/^(tags:|mincount:|contains:|css:|select\s|insert\s|update\s|delete\s|create\s|<)/i.test(raw.trim())) {
    return null;
  }

  const lines = raw.split('\n');
  const trimmedLines = lines.map((l) => l.trim()).filter((l) => l.length > 0);
  if (trimmedLines.length === 0) return null;

  const combinedContext = `${meta.title || ''} ${meta.description || ''} ${meta.tags || ''} ${meta.inputFormat || ''} ${meta.outputFormat || ''}`;
  const isMatrixOrMulti = MATRIX_OR_MULTI_ARRAY.test(combinedContext);
  const isNumericArrayCtx =
    !isMatrixOrMulti &&
    (ARRAY_KEYWORDS.test(combinedContext) || /\bn\s+integers\b/i.test(meta.inputFormat || ''));

  const isStringCtx =
    !isNumericArrayCtx &&
    !isMatrixOrMulti &&
    STRING_KEYWORDS.test(`${meta.title || ''} ${meta.description || ''} ${meta.tags || ''}`) &&
    !/\bn\s+names\b/i.test(meta.inputFormat || '');

  // 1. Array Detection
  if (isNumericArrayCtx) {
    if (role === 'input') {
      // Standard 1D array format: line 1 = size n, line 2 = n (or n-1 for missing element) space-separated numbers
      if (trimmedLines.length === 2 && /^\d+$/.test(trimmedLines[0])) {
        const declaredN = Number(trimmedLines[0]);
        const elements = trimmedLines[1].split(/\s+/);
        const allNumbers = elements.every((tok) => /^-?\d+(?:\.\d+)?$/.test(tok));
        const looksLikeMissingOne = /\bmissing\b/i.test(combinedContext) && elements.length === declaredN - 1;
        if (
          allNumbers &&
          elements.length > 0 &&
          elements.length <= 30 &&
          (elements.length === declaredN || looksLikeMissingOne)
        ) {
          return { kind: 'array', items: elements };
        }
      }

      // Single-line space-separated numeric array (>= 2 elements)
      if (trimmedLines.length === 1) {
        const elements = trimmedLines[0].split(/\s+/);
        if (
          elements.length >= 2 &&
          elements.length <= 30 &&
          elements.every((tok) => /^-?\d+(?:\.\d+)?$/.test(tok))
        ) {
          return { kind: 'array', items: elements };
        }
      }
      return null;
    }

    // Array output: single line with >= 2 space-separated numbers (leave scalar outputs as raw text only)
    if (trimmedLines.length === 1) {
      if (SCALAR_ONLY_OUTPUT.test(trimmedLines[0])) return null;
      const elements = trimmedLines[0].split(/\s+/);
      if (
        elements.length >= 2 &&
        elements.length <= 30 &&
        elements.every((tok) => /^-?\d+(?:\.\d+)?$/.test(tok))
      ) {
        return { kind: 'array', items: elements };
      }
    }
    return null;
  }

  // 2. String Detection (single-line strings <= 30 items)
  if (isStringCtx && lines.length === 1) {
    const trimmed = raw.trim();
    if (role === 'output') {
      if (!trimmed || SCALAR_ONLY_OUTPUT.test(trimmed) || /^-?\d+$/.test(trimmed) || /^[a-z\s]+:\s*-?\d+/i.test(trimmed)) {
        return null;
      }
      // Outputs explicitly formatted as space-separated tokens (e.g., ASCII values or extracted characters)
      if (/separated by spaces/i.test(meta.outputFormat || '') && /^\S+(?:\s+\S+)+$/.test(trimmed)) {
        const tokens = trimmed.split(/\s+/);
        return tokens.length <= 30 ? { kind: 'array', items: tokens } : null;
      }
    } else {
      // Exclude numeric-only ASCII code inputs passed to a char converter
      if (/^-?\d+$/.test(trimmed) && /\bascii\b/i.test(combinedContext)) {
        return null;
      }
    }

    const chars = Array.from(raw);
    if (chars.length >= 1 && chars.length <= 30) {
      return { kind: 'string', items: chars };
    }
  }

  return null;
}
