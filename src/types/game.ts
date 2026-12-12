export type ProverbCategory =
  | 'الفصحى'
  | 'الشامية'
  | 'الخليجية'
  | 'العراقية'
  | 'المصرية'
  | 'المغاربية'
  | 'الشعبية المشتركة';

export interface Proverb {
  id: number;
  fullText: string;
  promptText: string;
  answer: string;
  wrongOptions: [string, string, string];
  difficulty: 1 | 2 | 3 | 4 | 5;
  category: ProverbCategory;
  meaning: string;
  source: string;
  region: string;
  worldId: number;
}

export type InputMethod = 'choices' | 'letters' | 'typing' | 'timed';

export type PlayMode =
  | 'campaign'
  | 'daily'
  | 'speed'
  | 'survival'
  | 'weekly'
  | 'iq'
  | 'pvp';

export type HintType = 'reveal_letter' | 'remove_wrong' | 'show_meaning' | 'solve_full';

export type ScreenId =
  | 'splash'
  | 'welcome'
  | 'home'
  | 'worlds'
  | 'level_map'
  | 'gameplay'
  | 'modes'
  | 'store'
  | 'hints'
  | 'achievements'
  | 'leaderboard'
  | 'profile'
  | 'stats'
  | 'settings'
  | 'about';

export interface WorldConfig {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  startLevel: number;
  endLevel: number;
  completionRewardCoins: number;
  completionRewardXP: number;
  badgeIcon: string;
}

export interface LevelProgress {
  level: number;
  stars: 1 | 2 | 3;
  bestScore: number;
  completedAt: string;
}

export interface HintInventory {
  reveal_letter: number;
  remove_wrong: number;
  show_meaning: number;
  solve_full: number;
}

export interface ChallengeHistoryEntry {
  id: string;
  mode: PlayMode;
  title: string;
  score: number;
  correctCount: number;
  totalCount: number;
  won?: boolean;
  date: string;
}

export interface PlayerProfile {
  name: string;
  avatarId: string;
  hasOnboarded: boolean;
  xp: number;
  level: number;
  coins: number;
  totalScore: number;
  totalCorrect: number;
  totalAttempted: number;
  currentStreak: number;
  bestStreak: number;
  dailyLoginStreak: number;
  lastLoginDate: string;
  dailyChallengeCompletedDate: string;
  weeklyContestBestWeek: string;
  weeklyContestScore: number;
  speedBestScore: number;
  survivalBestCount: number;
  iqBestScore: number;
  pvpWins: number;
  pvpMatches: number;
  pvpRating: number;
  highestUnlockedLevel: number;
  completedLevels: Record<number, LevelProgress>;
  claimedWorldRewards: number[];
  claimedGroupRewards: string[];
  unlockedAchievements: string[];
  claimedAchievements: string[];
  ownedStoreItems: string[];
  equippedBackground: string;
  equippedCardStyle: string;
  hints: HintInventory;
  categoryCorrectCounts: Record<ProverbCategory, number>;
  history: ChallengeHistoryEntry[];
}

export type FontSizeScale = 'small' | 'medium' | 'large';

export interface GameSettings {
  theme: 'light' | 'dark';
  musicEnabled: boolean;
  musicVolume: number;
  sfxEnabled: boolean;
  sfxVolume: number;
  fontSize: FontSizeScale;
  preferredCategory: ProverbCategory | 'الكل';
  notificationsEnabled: boolean;
  dailyReminderEnabled: boolean;
  weeklyReminderEnabled: boolean;
}

export interface StoreItem {
  id: string;
  kind: 'hint_pack' | 'background' | 'card_style' | 'coin_bonus';
  title: string;
  description: string;
  priceCoins: number;
  previewColor?: string;
  hintGrant?: Partial<HintInventory>;
  coinGrant?: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXP: number;
  iconKey: string;
  check: (profile: PlayerProfile) => boolean;
  progressText: (profile: PlayerProfile) => string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarId: string;
  level: number;
  dailyScore: number;
  weeklyScore: number;
  monthlyScore: number;
  overallScore: number;
  region: string;
  isCurrentUser?: boolean;
}
