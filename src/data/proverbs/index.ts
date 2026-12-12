import { Proverb, ProverbCategory } from '../../types/game';
import { hashString, seededRandom } from '../../utils/arabic';
import { WORLD_1_PROVERBS } from './world1';
import { WORLD_2_PROVERBS } from './world2';
import { WORLD_3_PROVERBS } from './world3';
import { WORLD_4_PROVERBS } from './world4';
import { WORLD_5_PROVERBS } from './world5';
import { WORLD_6_PROVERBS } from './world6';
import { WORLD_7_PROVERBS } from './world7';
import { WORLD_8_PROVERBS } from './world8';
import { WORLD_9_PROVERBS } from './world9';
import { WORLD_10_PROVERBS } from './world10';

export const CORE_PROVERBS: Proverb[] = [
  ...WORLD_1_PROVERBS,
  ...WORLD_2_PROVERBS,
  ...WORLD_3_PROVERBS,
  ...WORLD_4_PROVERBS,
  ...WORLD_5_PROVERBS,
  ...WORLD_6_PROVERBS,
  ...WORLD_7_PROVERBS,
  ...WORLD_8_PROVERBS,
  ...WORLD_9_PROVERBS,
  ...WORLD_10_PROVERBS,
];

const CUSTOM_PROVERBS_KEY = 'kammel_custom_proverbs_v1';

export function loadCustomProverbs(): Proverb[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROVERBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Proverb =>
        item &&
        typeof item.fullText === 'string' &&
        typeof item.promptText === 'string' &&
        typeof item.answer === 'string' &&
        Array.isArray(item.wrongOptions) &&
        item.wrongOptions.length === 3,
    );
  } catch {
    return [];
  }
}

export function saveCustomProverbs(list: Proverb[]): void {
  localStorage.setItem(CUSTOM_PROVERBS_KEY, JSON.stringify(list));
}

export function getAllProverbs(): Proverb[] {
  return [...CORE_PROVERBS, ...loadCustomProverbs()];
}

/**
 * Returns the 3 unique proverbs for a given Campaign level (1..500).
 * Primary proverb matches the exact level index (1..500 -> CORE_PROVERBS[level-1])
 * and two reinforcement proverbs from the same world spaced far apart so nearby levels never repeat.
 */
export function getProverbsForCampaignLevel(
  levelNumber: number,
  preferredCategory: ProverbCategory | 'الكل' = 'الكل',
): Proverb[] {
  const all = getAllProverbs();
  const clamped = Math.max(1, Math.min(500, levelNumber));
  const worldId = Math.ceil(clamped / 50);
  const worldPool = all.filter((p) => p.worldId === worldId);

  const primary = CORE_PROVERBS[clamped - 1] ?? worldPool[0] ?? all[0];

  // Pick 2 companion proverbs from the same world (or preferred category) spaced far away
  const candidatePool =
    preferredCategory !== 'الكل'
      ? all.filter((p) => p.category === preferredCategory && p.id !== primary.id)
      : worldPool.filter((p) => p.id !== primary.id);

  const fallbackPool = candidatePool.length >= 2 ? candidatePool : all.filter((p) => p.id !== primary.id);

  const idxInWorld = (clamped - 1) % 50;
  const second = fallbackPool[(idxInWorld + 17) % fallbackPool.length] ?? primary;
  const third = fallbackPool[(idxInWorld + 33) % fallbackPool.length] ?? second;

  // Ensure uniqueness within the 3 questions of this level
  const picked: Proverb[] = [primary];
  for (const cand of [second, third, ...fallbackPool]) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === cand.id)) {
      picked.push(cand);
    }
  }
  return picked;
}

export function getSeededProverbs(
  seedKey: string,
  count: number,
  minDifficulty = 1,
  maxDifficulty = 5,
): Proverb[] {
  const all = getAllProverbs();
  const filtered = all.filter((p) => p.difficulty >= minDifficulty && p.difficulty <= maxDifficulty);
  const pool = [...(filtered.length >= count ? filtered : all)];
  const rng = seededRandom(hashString(seedKey));

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}
