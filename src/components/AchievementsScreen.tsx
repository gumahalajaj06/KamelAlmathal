import React from 'react';
import { ArrowRight, Award, CheckCircle2, Coins, Lock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ACHIEVEMENTS } from '../data/storeAndAchievements';

export const AchievementsScreen: React.FC = () => {
  const { profile, claimAchievement, navigate } = useGame();

  const unlockedCount = profile.unlockedAchievements.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            الإنجازات والأوسمة
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            المفتوحة: {unlockedCount} من {ACHIEVEMENTS.length} إنجازاً
          </p>
        </div>

        <button
          onClick={() => navigate('profile')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الملف الشخصي</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = profile.unlockedAchievements.includes(ach.id);
          const isClaimed = profile.claimedAchievements.includes(ach.id);

          return (
            <div
              key={ach.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                isUnlocked
                  ? 'bg-white/95 dark:bg-[#141A36]/95 border-amber-500/40 shadow-md'
                  : 'bg-slate-100/75 dark:bg-[#0D132B]/75 border-slate-200/80 dark:border-indigo-950 opacity-85'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {isUnlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-bold text-base">{ach.title}</h2>
                    <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
                      {ach.progressText(profile)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {ach.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/60 dark:border-indigo-900/50 text-xs">
                <div className="flex items-center gap-3 font-bold tabular-nums text-amber-700 dark:text-amber-300">
                  <span className="flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> +{ach.rewardCoins} عملة
                  </span>
                  <span>+{ach.rewardXP} XP</span>
                </div>

                {isUnlocked ? (
                  isClaimed ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                      <CheckCircle2 className="w-4 h-4" /> تم الاستلام
                    </span>
                  ) : (
                    <button
                      onClick={() => claimAchievement(ach.id)}
                      className="btn-3d px-4 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold whitespace-nowrap"
                    >
                      استلم المكافأة
                    </button>
                  )
                ) : (
                  <span className="text-slate-400">قيد التقدم</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
