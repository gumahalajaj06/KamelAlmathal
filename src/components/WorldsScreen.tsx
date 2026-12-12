import React from 'react';
import { ArrowRight, CheckCircle2, Gift, Lock, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS } from '../data/worlds';

export const WorldsScreen: React.FC = () => {
  const {
    profile,
    navigate,
    setSelectedWorldId,
    claimWorldReward,
  } = useGame();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            عوالم كَمِّل المَثَل
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            10 عوالم متدرجة · 500 مرحلة · أكمل كل عالم لفتح مكافأة الختام الكبرى
          </p>
        </div>

        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold hover:border-purple-400 whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {WORLDS.map((world) => {
          const isUnlocked = profile.highestUnlockedLevel >= world.startLevel;
          let completedInWorld = 0;
          let starsInWorld = 0;
          for (let lvl = world.startLevel; lvl <= world.endLevel; lvl++) {
            const p = profile.completedLevels[lvl];
            if (p) {
              completedInWorld++;
              starsInWorld += p.stars;
            }
          }
          const isCompleted = completedInWorld === 50;
          const rewardClaimed = profile.claimedWorldRewards.includes(world.id);
          const progressPct = Math.round((completedInWorld / 50) * 100);

          return (
            <div
              key={world.id}
              className={`rounded-2xl border p-5 transition-all ${
                isUnlocked
                  ? 'bg-white/95 dark:bg-[#141A36]/95 border-slate-200 dark:border-indigo-900/60 shadow-md'
                  : 'bg-slate-100/75 dark:bg-[#0E1329]/75 border-slate-200/70 dark:border-indigo-950 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span style={{ color: world.accentHex }}>{world.subtitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      المراحل {world.startLevel}–{world.endLevel}
                    </span>
                  </div>
                  <h2 className="font-proverb text-2xl font-bold mt-1">{world.title}</h2>
                </div>

                <div className="flex items-center gap-1.5 text-sm font-bold tabular-nums text-amber-600 dark:text-amber-300 shrink-0">
                  <Star className="w-4 h-4 fill-current" />
                  <span>{starsInWorld} / 150</span>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {world.description}
              </p>

              {/* Progress Bar */}
              <div className="space-y-1.5 mb-4">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>التقدم: {completedInWorld} / 50 مرحلة</span>
                  <span>{progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${progressPct}%`,
                      backgroundColor: world.accentHex,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {isUnlocked ? (
                  <button
                    onClick={() => {
                      setSelectedWorldId(world.id);
                      navigate('level_map');
                    }}
                    className="btn-3d flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-sm border-b-2 border-purple-950 whitespace-nowrap"
                  >
                    دخول خريطة المراحل
                  </button>
                ) : (
                  <div className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-sm font-semibold">
                    <Lock className="w-4 h-4" />
                    <span>يُفتح بإتمام المرحلة {world.startLevel - 1}</span>
                  </div>
                )}

                {isCompleted && !rewardClaimed && (
                  <button
                    onClick={() => claimWorldReward(world.id)}
                    className="btn-3d flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm whitespace-nowrap"
                  >
                    <Gift className="w-4 h-4" />
                    <span>استلام الجائزة (+{world.completionRewardCoins})</span>
                  </button>
                )}

                {isCompleted && rewardClaimed && (
                  <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold whitespace-nowrap">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>مكتمل</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
