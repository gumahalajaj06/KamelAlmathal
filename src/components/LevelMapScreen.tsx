import React from 'react';
import { ArrowRight, Check, Gift, Lock, Play, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS } from '../data/worlds';

export const LevelMapScreen: React.FC = () => {
  const {
    profile,
    selectedWorldId,
    setSelectedWorldId,
    startCampaignLevel,
    claimGroupReward,
    navigate,
  } = useGame();

  const world = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];

  // Divide 50 levels into 5 groups of 10 levels each for clear map milestones
  const groups = [0, 1, 2, 3, 4].map((gIdx) => {
    const start = world.startLevel + gIdx * 10;
    const end = start + 9;
    const levels = Array.from({ length: 10 }, (_, idx) => start + idx);
    const allCompleted = levels.every((l) => Boolean(profile.completedLevels[l]));
    const rewardKey = `${world.id}_${end}`;
    const rewardClaimed = profile.claimedGroupRewards.includes(rewardKey);
    return { gIdx, start, end, levels, allCompleted, rewardClaimed };
  });

  return (
    <div className="space-y-6">
      {/* Header & World Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
            {world.subtitle} · المراحل {world.startLevel}–{world.endLevel}
          </div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            خريطة مراحل: {world.title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="اختيار العالم"
            value={world.id}
            onChange={(e) => setSelectedWorldId(Number(e.target.value))}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold"
          >
            {WORLDS.map((w) => (
              <option
                key={w.id}
                value={w.id}
                disabled={profile.highestUnlockedLevel < w.startLevel}
              >
                {w.subtitle}: {w.title}
              </option>
            ))}
          </select>

          <button
            onClick={() => navigate('worlds')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العوالم</span>
          </button>
        </div>
      </div>

      {/* Groups along the Map */}
      <div className="space-y-5">
        {groups.map((grp) => (
          <section
            key={grp.start}
            className="rounded-3xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 p-5 shadow-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base">
                  المجموعة {grp.gIdx + 1}: المراحل {grp.start} – {grp.end}
                </h2>
              </div>

              {grp.allCompleted ? (
                grp.rewardClaimed ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <Check className="w-4 h-4" />
                    تم استلام مكافأة المجموعة
                  </span>
                ) : (
                  <button
                    onClick={() => claimGroupReward(world.id, grp.end)}
                    className="btn-3d flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs whitespace-nowrap"
                  >
                    <Gift className="w-4 h-4" />
                    <span>استلم صندوق المجموعة (+60 عملة)</span>
                  </button>
                )
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  أكمل المراحل العشر لفتح الصندوق
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {grp.levels.map((lvl) => {
                const progress = profile.completedLevels[lvl];
                const isCurrent = lvl === profile.highestUnlockedLevel;
                const isUnlocked = lvl <= profile.highestUnlockedLevel;

                return (
                  <button
                    key={lvl}
                    disabled={!isUnlocked}
                    onClick={() => startCampaignLevel(lvl)}
                    className={`btn-3d relative flex flex-col items-center justify-center min-h-[76px] p-3 rounded-2xl border transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-b from-purple-700 to-indigo-800 text-white border-amber-400 shadow-lg shadow-purple-900/30 ring-2 ring-amber-400/60'
                        : progress
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400/50 text-emerald-950 dark:text-emerald-100 hover:border-emerald-500'
                        : isUnlocked
                        ? 'bg-slate-50 dark:bg-[#0E142E] border-slate-300 dark:border-indigo-800 hover:border-purple-500'
                        : 'bg-slate-100/70 dark:bg-[#0B0F22]/70 border-slate-200/70 dark:border-indigo-950/60 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-xs opacity-75 mb-0.5">المرحلة</span>
                    <span className="text-xl font-extrabold tabular-nums">{lvl}</span>

                    <div className="mt-1.5 flex items-center gap-0.5">
                      {progress ? (
                        [1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= progress.stars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))
                      ) : isCurrent ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-amber-300">
                          <Play className="w-3 h-3 fill-current" /> العب الآن
                        </span>
                      ) : !isUnlocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <span className="text-[11px] text-slate-500">متاح</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
