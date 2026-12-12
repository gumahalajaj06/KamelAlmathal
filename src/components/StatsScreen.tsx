import React from 'react';
import { ArrowRight, BarChart3 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ProverbCategory } from '../types/game';

const CATEGORIES: ProverbCategory[] = [
  'الفصحى',
  'الشامية',
  'الخليجية',
  'العراقية',
  'المصرية',
  'المغاربية',
  'الشعبية المشتركة',
];

export const StatsScreen: React.FC = () => {
  const { profile, levelMeta, totalStars, navigate } = useGame();

  const accuracy =
    profile.totalAttempted > 0
      ? Math.round((profile.totalCorrect / profile.totalAttempted) * 100)
      : 0;

  const maxCatCount = Math.max(
    1,
    ...CATEGORIES.map((c) => profile.categoryCorrectCounts[c] || 0),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            إحصائيات اللاعب التفصيلية
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            تحليل أدائك عبر اللهجات العربية وأنماط اللعب المختلفة
          </p>
        </div>

        <button
          onClick={() => navigate('profile')}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>ملفي</span>
        </button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 tabular-nums">
        {[
          { label: 'دقة الإجابات', value: `${accuracy}%` },
          { label: 'إجمالي المحاولات', value: profile.totalAttempted },
          { label: 'الخبرة الكلية', value: `${profile.xp} XP` },
          { label: 'الرتبة', value: levelMeta.rankTitle },
          { label: 'أفضل سرعة', value: `${profile.speedBestScore} ن` },
          { label: 'أفضل بقاء', value: `${profile.survivalBestCount} مثل` },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
            <div className="text-lg font-extrabold mt-1">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Category Breakdown */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-700 dark:text-amber-300" />
          <span>الأمثال المتقنة حسب التصنيف واللهجة</span>
        </h2>
        <div className="space-y-3">
          {CATEGORIES.map((cat) => {
            const count = profile.categoryCorrectCounts[cat] || 0;
            const pct = Math.round((count / maxCatCount) * 100);
            return (
              <div key={cat} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{cat}</span>
                  <span className="tabular-nums font-bold text-purple-800 dark:text-amber-300">
                    {count} مثل
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-purple-600 to-amber-500 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mode Records */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">مبارزات لاعب ضد لاعب</div>
          <div className="text-xl font-extrabold mt-1">
            {profile.pvpWins} فوز من {profile.pvpMatches} مباراة
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">أعلى اختبار ذكاء</div>
          <div className="text-xl font-extrabold mt-1">{profile.iqBestScore}%</div>
        </div>
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">إجمالي النجوم المحققة</div>
          <div className="text-xl font-extrabold mt-1">{totalStars} / 1500 نجمة</div>
        </div>
      </section>
    </div>
  );
};
