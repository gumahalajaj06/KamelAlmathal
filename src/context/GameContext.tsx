import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ACHIEVEMENTS, STORE_ITEMS } from '../data/storeAndAchievements';
import { WORLDS } from '../data/worlds';
import { soundEngine } from '../services/soundEngine';
import {
  loadProfile,
  loadSettings,
  resetAllProgress,
  saveProfile,
  saveSettings,
} from '../services/storage';
import {
  ChallengeHistoryEntry,
  GameSettings,
  HintType,
  PlayerProfile,
  PlayMode,
  ProverbCategory,
  ScreenId,
} from '../types/game';
import { computePlayerLevel, getTodayKey, getWeekKey } from '../utils/arabic';

export const HINT_PRICES: Record<HintType, number> = {
  reveal_letter: 15,
  remove_wrong: 20,
  show_meaning: 25,
  solve_full: 50,
};

interface ActiveSessionConfig {
  mode: PlayMode;
  levelNumber?: number;
  worldId?: number;
}

interface GameContextValue {
  screen: ScreenId;
  navigate: (screen: ScreenId) => void;
  selectedWorldId: number;
  setSelectedWorldId: (id: number) => void;
  activeSession: ActiveSessionConfig;
  startCampaignLevel: (levelNumber: number) => void;
  startGameMode: (mode: PlayMode) => void;
  profile: PlayerProfile;
  settings: GameSettings;
  updateSettings: (patch: Partial<GameSettings>) => void;
  toggleTheme: () => void;
  toggleMute: () => void;
  completeOnboarding: (name: string, avatarId: string) => void;
  updateProfileInfo: (name: string, avatarId: string) => void;
  recordQuestionResult: (opts: {
    correct: boolean;
    category: ProverbCategory;
    pointsEarned: number;
    coinsEarned: number;
    xpEarned: number;
  }) => void;
  completeCampaignLevel: (opts: {
    levelNumber: number;
    stars: 1 | 2 | 3;
    score: number;
    bonusCoins: number;
    bonusXP: number;
  }) => void;
  recordModeFinish: (entry: Omit<ChallengeHistoryEntry, 'id' | 'date'> & {
    bonusCoins?: number;
    bonusXP?: number;
    iqScore?: number;
    pvpDeltaRating?: number;
  }) => void;
  consumeHint: (hint: HintType) => boolean;
  buyOrEquipStoreItem: (itemId: string) => { ok: boolean; message: string };
  claimAchievement: (id: string) => void;
  claimGroupReward: (worldId: number, groupEndLevel: number) => void;
  claimWorldReward: (worldId: number) => void;
  resetProgress: () => void;
  dailyBannerCoins: number;
  dismissDailyBanner: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  levelMeta: ReturnType<typeof computePlayerLevel>;
  totalStars: number;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialLoad = useMemo(() => loadProfile(), []);
  const [profile, setProfile] = useState<PlayerProfile>(initialLoad.profile);
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [selectedWorldId, setSelectedWorldId] = useState<number>(() =>
    Math.min(10, Math.ceil(initialLoad.profile.highestUnlockedLevel / 50)),
  );
  const [activeSession, setActiveSession] = useState<ActiveSessionConfig>({
    mode: 'campaign',
    levelNumber: initialLoad.profile.highestUnlockedLevel,
    worldId: Math.ceil(initialLoad.profile.highestUnlockedLevel / 50),
  });
  const [dailyBannerCoins, setDailyBannerCoins] = useState<number>(initialLoad.dailyRewardGranted);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Apply light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
    soundEngine.configure({
      sfxEnabled: settings.sfxEnabled,
      sfxVolume: settings.sfxVolume,
      musicEnabled: settings.musicEnabled,
      musicVolume: settings.musicVolume,
    });
  }, [settings]);

  // Check and unlock achievements automatically whenever profile metrics change
  const applyProfileUpdate = (updater: (prev: PlayerProfile) => PlayerProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      const levelInfo = computePlayerLevel(next.xp);
      const newlyUnlocked = ACHIEVEMENTS.filter(
        (ach) => !next.unlockedAchievements.includes(ach.id) && ach.check(next),
      ).map((a) => a.id);

      const finalized: PlayerProfile = {
        ...next,
        level: levelInfo.level,
        unlockedAchievements:
          newlyUnlocked.length > 0
            ? [...next.unlockedAchievements, ...newlyUnlocked]
            : next.unlockedAchievements,
      };
      saveProfile(finalized);
      if (newlyUnlocked.length > 0) {
        const firstTitle = ACHIEVEMENTS.find((a) => a.id === newlyUnlocked[0])?.title;
        if (firstTitle) {
          setTimeout(() => showToast(`تم فتح إنجاز جديد: ${firstTitle}`), 150);
        }
      }
      return finalized;
    });
  };

  const navigate = (nextScreen: ScreenId) => {
    soundEngine.playTap();
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startCampaignLevel = (levelNumber: number) => {
    soundEngine.playTap();
    const worldId = Math.ceil(levelNumber / 50);
    setSelectedWorldId(worldId);
    setActiveSession({ mode: 'campaign', levelNumber, worldId });
    setScreen('gameplay');
  };

  const startGameMode = (mode: PlayMode) => {
    soundEngine.playTap();
    if (mode === 'campaign') {
      startCampaignLevel(profile.highestUnlockedLevel);
      return;
    }
    setActiveSession({ mode });
    setScreen('gameplay');
  };

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const toggleTheme = () => {
    soundEngine.playTap();
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleMute = () => {
    setSettings((prev) => ({
      ...prev,
      sfxEnabled: !prev.sfxEnabled,
      musicEnabled: prev.sfxEnabled ? false : prev.musicEnabled,
    }));
  };

  const completeOnboarding = (name: string, avatarId: string) => {
    soundEngine.playCoin();
    applyProfileUpdate((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      avatarId,
      hasOnboarded: true,
    }));
    setScreen('home');
  };

  const updateProfileInfo = (name: string, avatarId: string) => {
    applyProfileUpdate((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      avatarId,
    }));
    showToast('تم حفظ بيانات الملف الشخصي');
  };

  const recordQuestionResult: GameContextValue['recordQuestionResult'] = ({
    correct,
    category,
    pointsEarned,
    coinsEarned,
    xpEarned,
  }) => {
    applyProfileUpdate((prev) => {
      const nextStreak = correct ? prev.currentStreak + 1 : 0;
      const bestStreak = Math.max(prev.bestStreak, nextStreak);
      const catCounts = { ...prev.categoryCorrectCounts };
      if (correct) {
        catCounts[category] = (catCounts[category] || 0) + 1;
      }
      return {
        ...prev,
        totalAttempted: prev.totalAttempted + 1,
        totalCorrect: prev.totalCorrect + (correct ? 1 : 0),
        currentStreak: nextStreak,
        bestStreak,
        totalScore: prev.totalScore + pointsEarned,
        coins: prev.coins + coinsEarned,
        xp: prev.xp + xpEarned,
        categoryCorrectCounts: catCounts,
      };
    });
  };

  const completeCampaignLevel: GameContextValue['completeCampaignLevel'] = ({
    levelNumber,
    stars,
    score,
    bonusCoins,
    bonusXP,
  }) => {
    applyProfileUpdate((prev) => {
      const existing = prev.completedLevels[levelNumber];
      const mergedStars = existing ? (Math.max(existing.stars, stars) as 1 | 2 | 3) : stars;
      const mergedScore = existing ? Math.max(existing.bestScore, score) : score;
      const nextUnlocked = Math.min(500, Math.max(prev.highestUnlockedLevel, levelNumber + 1));

      return {
        ...prev,
        coins: prev.coins + bonusCoins,
        xp: prev.xp + bonusXP,
        totalScore: prev.totalScore + score,
        highestUnlockedLevel: nextUnlocked,
        completedLevels: {
          ...prev.completedLevels,
          [levelNumber]: {
            level: levelNumber,
            stars: mergedStars,
            bestScore: mergedScore,
            completedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  const recordModeFinish: GameContextValue['recordModeFinish'] = (entry) => {
    const today = getTodayKey();
    const week = getWeekKey();
    applyProfileUpdate((prev) => {
      const logEntry: ChallengeHistoryEntry = {
        id: `${entry.mode}_${Date.now()}`,
        mode: entry.mode,
        title: entry.title,
        score: entry.score,
        correctCount: entry.correctCount,
        totalCount: entry.totalCount,
        won: entry.won,
        date: new Date().toISOString(),
      };
      return {
        ...prev,
        coins: prev.coins + (entry.bonusCoins || 0),
        xp: prev.xp + (entry.bonusXP || 0),
        totalScore: prev.totalScore + entry.score,
        dailyChallengeCompletedDate:
          entry.mode === 'daily' ? today : prev.dailyChallengeCompletedDate,
        weeklyContestBestWeek:
          entry.mode === 'weekly' ? week : prev.weeklyContestBestWeek,
        weeklyContestScore:
          entry.mode === 'weekly'
            ? prev.weeklyContestBestWeek === week
              ? Math.max(prev.weeklyContestScore, entry.score)
              : entry.score
            : prev.weeklyContestScore,
        speedBestScore:
          entry.mode === 'speed'
            ? Math.max(prev.speedBestScore, entry.score)
            : prev.speedBestScore,
        survivalBestCount:
          entry.mode === 'survival'
            ? Math.max(prev.survivalBestCount, entry.correctCount)
            : prev.survivalBestCount,
        iqBestScore:
          entry.mode === 'iq' && typeof entry.iqScore === 'number'
            ? Math.max(prev.iqBestScore, entry.iqScore)
            : prev.iqBestScore,
        pvpMatches: entry.mode === 'pvp' ? prev.pvpMatches + 1 : prev.pvpMatches,
        pvpWins:
          entry.mode === 'pvp' && entry.won ? prev.pvpWins + 1 : prev.pvpWins,
        pvpRating:
          entry.mode === 'pvp' && typeof entry.pvpDeltaRating === 'number'
            ? Math.max(600, prev.pvpRating + entry.pvpDeltaRating)
            : prev.pvpRating,
        history: [logEntry, ...prev.history].slice(0, 30),
      };
    });
  };

  const consumeHint = (hint: HintType): boolean => {
    if (profile.hints[hint] > 0) {
      soundEngine.playHint();
      applyProfileUpdate((prev) => ({
        ...prev,
        hints: {
          ...prev.hints,
          [hint]: Math.max(0, prev.hints[hint] - 1),
        },
      }));
      return true;
    }

    const price = HINT_PRICES[hint];
    if (profile.coins >= price) {
      soundEngine.playHint();
      applyProfileUpdate((prev) => ({
        ...prev,
        coins: prev.coins - price,
      }));
      return true;
    }

    soundEngine.playWrong();
    showToast(`تحتاج إلى ${price} عملة لاستخدام هذا التلميح`);
    return false;
  };

  const buyOrEquipStoreItem = (itemId: string): { ok: boolean; message: string } => {
    const item = STORE_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, message: 'العنصر غير موجود' };

    const alreadyOwned = profile.ownedStoreItems.includes(item.id);
    if ((item.kind === 'background' || item.kind === 'card_style') && alreadyOwned) {
      soundEngine.playTap();
      applyProfileUpdate((prev) => ({
        ...prev,
        equippedBackground: item.kind === 'background' ? item.id : prev.equippedBackground,
        equippedCardStyle: item.kind === 'card_style' ? item.id : prev.equippedCardStyle,
      }));
      return { ok: true, message: `تم تفعيل ${item.title}` };
    }

    if (item.kind === 'coin_bonus') {
      if (profile.ownedStoreItems.includes(`claimed_${getTodayKey()}_${item.id}`)) {
        return { ok: false, message: 'تم استلام صندوق التشجيع اليوم بالفعل' };
      }
      soundEngine.playCoin();
      applyProfileUpdate((prev) => ({
        ...prev,
        coins: prev.coins + (item.coinGrant || 50),
        ownedStoreItems: [...prev.ownedStoreItems, `claimed_${getTodayKey()}_${item.id}`],
      }));
      return { ok: true, message: `تمت إضافة +${item.coinGrant} عملة ذهبية!` };
    }

    if (profile.coins < item.priceCoins) {
      soundEngine.playWrong();
      return { ok: false, message: 'رصيد العملات غير كافٍ حالياً' };
    }

    soundEngine.playCoin();
    applyProfileUpdate((prev) => {
      const nextHints = { ...prev.hints };
      if (item.hintGrant) {
        (Object.keys(item.hintGrant) as HintType[]).forEach((k) => {
          nextHints[k] = (nextHints[k] || 0) + (item.hintGrant?.[k] || 0);
        });
      }
      return {
        ...prev,
        coins: prev.coins - item.priceCoins,
        hints: nextHints,
        ownedStoreItems:
          item.kind === 'background' || item.kind === 'card_style'
            ? [...prev.ownedStoreItems, item.id]
            : prev.ownedStoreItems,
        equippedBackground: item.kind === 'background' ? item.id : prev.equippedBackground,
        equippedCardStyle: item.kind === 'card_style' ? item.id : prev.equippedCardStyle,
      };
    });

    return { ok: true, message: `تم اقتناء ${item.title} بنجاح!` };
  };

  const claimAchievement = (id: string) => {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    if (!profile.unlockedAchievements.includes(id) || profile.claimedAchievements.includes(id)) {
      return;
    }
    soundEngine.playCoin();
    applyProfileUpdate((prev) => ({
      ...prev,
      coins: prev.coins + def.rewardCoins,
      xp: prev.xp + def.rewardXP,
      claimedAchievements: [...prev.claimedAchievements, id],
    }));
    showToast(`حصلت على +${def.rewardCoins} عملة و +${def.rewardXP} XP`);
  };

  const claimGroupReward = (worldId: number, groupEndLevel: number) => {
    const key = `${worldId}_${groupEndLevel}`;
    if (profile.claimedGroupRewards.includes(key)) return;
    const start = groupEndLevel - 9;
    for (let lvl = start; lvl <= groupEndLevel; lvl++) {
      if (!profile.completedLevels[lvl]) return;
    }
    soundEngine.playLevelComplete();
    applyProfileUpdate((prev) => ({
      ...prev,
      coins: prev.coins + 60,
      xp: prev.xp + 90,
      claimedGroupRewards: [...prev.claimedGroupRewards, key],
    }));
    showToast(`مكافأة المجموعة: +60 عملة و +90 XP!`);
  };

  const claimWorldReward = (worldId: number) => {
    if (profile.claimedWorldRewards.includes(worldId)) return;
    const world = WORLDS.find((w) => w.id === worldId);
    if (!world) return;
    for (let lvl = world.startLevel; lvl <= world.endLevel; lvl++) {
      if (!profile.completedLevels[lvl]) return;
    }
    soundEngine.playLevelComplete();
    applyProfileUpdate((prev) => ({
      ...prev,
      coins: prev.coins + world.completionRewardCoins,
      xp: prev.xp + world.completionRewardXP,
      claimedWorldRewards: [...prev.claimedWorldRewards, worldId],
    }));
    showToast(`مبارك إكمال ${world.subtitle}! +${world.completionRewardCoins} عملة`);
  };

  const resetProgress = () => {
    const fresh = resetAllProgress();
    setProfile(fresh);
    setSelectedWorldId(1);
    showToast('تمت إعادة ضبط التقدم بنجاح');
    setScreen('home');
  };

  const levelMeta = useMemo(() => computePlayerLevel(profile.xp), [profile.xp]);
  const totalStars = useMemo(
    () => Object.values(profile.completedLevels).reduce((sum, l) => sum + l.stars, 0),
    [profile.completedLevels],
  );

  return (
    <GameContext.Provider
      value={{
        screen,
        navigate,
        selectedWorldId,
        setSelectedWorldId,
        activeSession,
        startCampaignLevel,
        startGameMode,
        profile,
        settings,
        updateSettings,
        toggleTheme,
        toggleMute,
        completeOnboarding,
        updateProfileInfo,
        recordQuestionResult,
        completeCampaignLevel,
        recordModeFinish,
        consumeHint,
        buyOrEquipStoreItem,
        claimAchievement,
        claimGroupReward,
        claimWorldReward,
        resetProgress,
        dailyBannerCoins,
        dismissDailyBanner: () => setDailyBannerCoins(0),
        toastMessage,
        showToast,
        levelMeta,
        totalStars,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
