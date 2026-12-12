import { Proverb } from '../types/game';

const DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;

export function stripDiacritics(input: string): string {
  return input.replace(DIACRITICS_REGEX, '');
}

/**
 * Normalizes Arabic answers so typing variations (أ/إ/آ vs ا, ة vs ه, ى vs ي, spaces)
 * are judged fairly while preserving the authentic spelling in display.
 */
export function normalizeArabic(input: string): string {
  return stripDiacritics(input)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[«»"'،.؟!؛:ـ]/g, '');
}

export function isArabicAnswerCorrect(userInput: string, expectedAnswer: string): boolean {
  const normUser = normalizeArabic(userInput);
  const normExpected = normalizeArabic(expectedAnswer);
  if (!normUser) return false;
  if (normUser === normExpected) return true;

  // Allow omitting leading "ال" if user answered the bare noun or vice versa when prompt ends with "الـ"
  if (normExpected.startsWith('ال') && normUser === normExpected.slice(2)) {
    return true;
  }
  if (normUser.startsWith('ال') && normUser.slice(2) === normExpected) {
    return true;
  }
  return false;
}

export function extractAnswerLetters(answer: string): string[] {
  // Remove spaces & diacritics for letter tiles
  return Array.from(stripDiacritics(answer).replace(/\s+/g, ''));
}

const COMMON_ARABIC_LETTERS = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'
];

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildLetterPool(answer: string, seedStr: string, decoyCount = 4): string[] {
  const targetLetters = extractAnswerLetters(answer);
  const rng = seededRandom(hashString(seedStr));
  const pool = [...targetLetters];

  for (let i = 0; i < decoyCount; i++) {
    const pick = COMMON_ARABIC_LETTERS[Math.floor(rng() * COMMON_ARABIC_LETTERS.length)];
    pool.push(pick);
  }

  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function shuffleOptions(proverb: Proverb, seedKey: string): string[] {
  const all = [proverb.answer, ...proverb.wrongOptions];
  const rng = seededRandom(hashString(`${proverb.id}-${seedKey}`));
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekKey(): string {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function computePlayerLevel(xp: number): {
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  rankTitle: string;
} {
  let level = 1;
  let remaining = xp;
  let threshold = 120;

  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = 120 + (level - 1) * 45;
  }

  let rankTitle = 'هاوي الأمثال';
  if (level >= 40) rankTitle = 'سلطان الحكمة';
  else if (level >= 30) rankTitle = 'عَلّامة التراث';
  else if (level >= 22) rankTitle = 'أديب العرب';
  else if (level >= 15) rankTitle = 'راوي البلاغة';
  else if (level >= 9) rankTitle = 'فصيح اللسان';
  else if (level >= 4) rankTitle = 'طالب الحكمة';

  return {
    level,
    currentLevelXP: remaining,
    nextLevelXP: threshold,
    rankTitle,
  };
}
