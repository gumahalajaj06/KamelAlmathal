import React, { useMemo, useState } from 'react';
import { ArrowRight, Crown, Medal, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { AVATAR_OPTIONS, BASE_LEADERBOARD_CONTENDERS } from '../data/storeAndAchievements';
import { LeaderboardEntry } from '../types/game';
import { getTodayKey, getWeekKey } from '../utils/arabic';

type PeriodTab = 'daily' | 'weekly' | 'monthly' | 'overall';

export const LeaderboardScreen: React.FC = () => {
  const { profile, levelMeta, navigate } = useGame();
  const [period, setPeriod] = useState<PeriodTab>('overall');

  const todayKey = getTodayKey();
  const weekKey = getWeekKey();

  const entries: LeaderboardEntry[] = useMemo(() => {
    const userDaily = profile.history
      .filter((h) => h.date.startsWith(todayKey))
      .reduce((acc, h) => acc + h.score, 0);

    const userWeekly =
      profile.weeklyContestBestWeek === weekKey
        ? Math.max(profile.weeklyContestScore, userDaily)
        : userDaily;

    const currentUserEntry: LeaderboardEntry = {
      id: 'current_user',
      name: profile.name,
      avatarId: profile.avatarId,
      level: levelMeta.level,
      dailyScore: userDaily,
      weeklyScore: userWeekly + Math.min(profile.totalScore, 400),
      monthlyScore: profile.totalScore,
      overallScore: profile.totalScore,
      region: 'أنت',
      isCurrentUser: true,
    };

    const all = [...BASE_LEADERBOARD_CONTENDERS, currentUserEntry];
    const scoreKey =
      period === 'daily'
        ? 'dailyScore'
        : period === 'weekly'
        ? 'weeklyScore'
        : period === 'monthly'
        ? 'monthlyScore'
        : 'overallScore';

    return all.sort((a, b) => b[scoreKey] - a[scoreKey]);
  }, [profile, levelMeta.level, period, todayKey, weekKey]);

  const getScoreValue = (e: LeaderboardEntry) =>
    period === 'daily'
      ? e.dailyScore
      : period === 'weekly'
      ? e.weeklyScore
      : period === 'monthly'
      ? e.monthlyScore
      : e.overallScore;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            لوحة المتصدرين
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            ترتيبك المباشر في التحديات اليومية والأسبوعية والشهرية والعامة (تُحفظ نقاطك محلياً دون الحاجة لحساب)
          </p>
        </div>

        <button
          onClick={() => navigate('home')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الرئيسية</span>
        </button>
      </div>

      {/* Period Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-[#101631] w-fit">
        {[
          { id: 'daily' as const, label: 'اليومي' },
          { id: 'weekly' as const, label: 'الأسبوعي' },
          { id: 'monthly' as const, label: 'الشهري' },
          { id: 'overall' as const, label: 'الترتيب العام' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setPeriod(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              period === t.id
                ? 'bg-white dark:bg-purple-800 text-purple-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Ranking List */}
      <div className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 overflow-hidden shadow-md">
        <div className="divide-y divide-slate-200/70 dark:divide-indigo-900/50">
          {entries.map((entry, idx) => {
            const rank = idx + 1;
            const avatar = AVATAR_OPTIONS.find((a) => a.id === entry.avatarId) || AVATAR_OPTIONS[0];
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-4 px-5 py-4 ${
                  entry.isCurrentUser
                    ? 'bg-purple-50/90 dark:bg-purple-900/35'
                    : ''
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-8 text-center font-extrabold tabular-nums shrink-0">
                    {rank === 1 ? (
                      <Crown className="w-5 h-5 text-amber-500 mx-auto" />
                    ) : rank === 2 ? (
                      <Medal className="w-5 h-5 text-slate-400 mx-auto" />
                    ) : rank === 3 ? (
                      <Trophy className="w-5 h-5 text-orange-500 mx-auto" />
                    ) : (
                      <span className="text-slate-500">{rank}</span>
                    )}
                  </div>

                  {avatar.image ? (
                    <img
                      src={avatar.image}
                      alt={entry.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatar.bg} text-white font-bold flex items-center justify-center shrink-0`}
                    >
                      {avatar.initials}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">
                      {entry.name} {entry.isCurrentUser && ' (أنت)'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      المستوى {entry.level} · {entry.region}
                    </div>
                  </div>
                </div>

                <div className="text-left font-extrabold text-base tabular-nums text-purple-900 dark:text-amber-300 shrink-0">
                  {getScoreValue(entry).toLocaleString('en-US')} نقطة
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
