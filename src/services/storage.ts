import { GameSettings, PlayerProfile } from '../types/game';
import { getTodayKey } from '../utils/arabic';

const PROFILE_STORAGE_KEY = 'kammel_al_mathal_profile_v1';
const SETTINGS_STORAGE_KEY = 'kammel_al_mathal_settings_v1';

export const DEFAULT_PROFILE: PlayerProfile = {
  name: 'محب الأمثال',
  avatarId: 'scholar',
  hasOnboarded: false,
  xp: 0,
  level: 1,
  coins: 120,
  totalScore: 0,
  totalCorrect: 0,
  totalAttempted: 0,
  currentStreak: 0,
  bestStreak: 0,
  dailyLoginStreak: 1,
  lastLoginDate: '',
  dailyChallengeCompletedDate: '',
  weeklyContestBestWeek: '',
  weeklyContestScore: 0,
  speedBestScore: 0,
  survivalBestCount: 0,
  iqBestScore: 0,
  pvpWins: 0,
  pvpMatches: 0,
  pvpRating: 1000,
  highestUnlockedLevel: 1,
  completedLevels: {},
  claimedWorldRewards: [],
  claimedGroupRewards: [],
  unlockedAchievements: [],
  claimedAchievements: [],
  ownedStoreItems: ['bg_default', 'card_ivory'],
  equippedBackground: 'bg_default',
  equippedCardStyle: 'card_ivory',
  hints: {
    reveal_letter: 3,
    remove_wrong: 2,
    show_meaning: 2,
    solve_full: 1,
  },
  categoryCorrectCounts: {
    الفصحى: 0,
    الشامية: 0,
    الخليجية: 0,
    العراقية: 0,
    المصرية: 0,
    المغاربية: 0,
    'الشعبية المشتركة': 0,
  },
  history: [],
};

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'dark',
  musicEnabled: false,
  musicVolume: 0.35,
  sfxEnabled: true,
  sfxVolume: 0.75,
  fontSize: 'medium',
  preferredCategory: 'الكل',
  notificationsEnabled: true,
  dailyReminderEnabled: true,
  weeklyReminderEnabled: true,
};

export function loadProfile(): { profile: PlayerProfile; dailyRewardGranted: number } {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      const fresh: PlayerProfile = {
        ...DEFAULT_PROFILE,
        lastLoginDate: today,
      };
      saveProfile(fresh);
      return { profile: fresh, dailyRewardGranted: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const merged: PlayerProfile = {
      ...DEFAULT_PROFILE,
      ...parsed,
      hints: {
        ...DEFAULT_PROFILE.hints,
        ...(parsed.hints || {}),
      },
      categoryCorrectCounts: {
        ...DEFAULT_PROFILE.categoryCorrectCounts,
        ...(parsed.categoryCorrectCounts || {}),
      },
      completedLevels: parsed.completedLevels || {},
      claimedWorldRewards: parsed.claimedWorldRewards || [],
      claimedGroupRewards: parsed.claimedGroupRewards || [],
      unlockedAchievements: parsed.unlockedAchievements || [],
      claimedAchievements: parsed.claimedAchievements || [],
      ownedStoreItems: parsed.ownedStoreItems || DEFAULT_PROFILE.ownedStoreItems,
      history: parsed.history || [],
    };

    let dailyRewardGranted = 0;
    if (merged.lastLoginDate !== today) {
      // Check if yesterday was lastLoginDate
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
      const nextStreak = merged.lastLoginDate === yKey ? merged.dailyLoginStreak + 1 : 1;
      dailyRewardGranted = 25 + Math.min(nextStreak - 1, 6) * 10;
      merged.dailyLoginStreak = nextStreak;
      merged.lastLoginDate = today;
      merged.coins += dailyRewardGranted;
      saveProfile(merged);
    }

    return { profile: merged, dailyRewardGranted };
  } catch {
    return { profile: { ...DEFAULT_PROFILE, lastLoginDate: today }, dailyRewardGranted: 0 };
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors gracefully
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GameSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors gracefully
  }
}

export function resetAllProgress(): PlayerProfile {
  const today = getTodayKey();
  const fresh: PlayerProfile = {
    ...DEFAULT_PROFILE,
    hasOnboarded: true,
    lastLoginDate: today,
  };
  saveProfile(fresh);
  return fresh;
}
