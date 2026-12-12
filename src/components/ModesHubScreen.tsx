import React from 'react';
import {
  ArrowRight,
  Brain,
  Calendar,
  Flame,
  Swords,
  Timer,
  Trophy,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getTodayKey, getWeekKey } from '../utils/arabic';

export const ModesHubScreen: React.FC = () => {
  const { profile, startGameMode, navigate } = useGame();
  const todayDone = profile.dailyChallengeCompletedDate === getTodayKey();
  const weekDone = profile.weeklyContestBestWeek === getWeekKey();

  const modes = [
    {
      id: 'daily' as const,
      title: 'التحدي اليومي',
      desc: '7 أمثال مختارة تتجدد كل يوم مع جائزة ذهبية خاصة وسلسلة يومية.',
      stat: todayDone ? 'مكتمل اليوم ✓' : 'متاح الآن · جائزة +90 عملة',
      icon: <Calendar className="w-6 h-6 text-amber-500" />,
      cta: todayDone ? 'إعادة التدريب' : 'ابدأ التحدي اليومي',
    },
    {
      id: 'speed' as const,
      title: 'تحدي السرعة (60 ثانية)',
      desc: 'أجب عن أكبر عدد ممكن من الأمثال قبل انتهاء المؤقت مع مكافأة ثوانٍ إضافية عند التتابع.',
      stat: `أفضل رقم: ${profile.speedBestScore} نقطة`,
      icon: <Timer className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
      cta: 'انطلق في سباق السرعة',
    },
    {
      id: 'survival' as const,
      title: 'نمط البقاء (3 قلوب)',
      desc: 'استمر في حل الأمثال المتدرجة في الصعوبة حتى تخسر قلوبك الثلاثة.',
      stat: `أطول صمود: ${profile.survivalBestCount} أمثال`,
      icon: <Flame className="w-6 h-6 text-orange-500" />,
      cta: 'ابدأ تحدي البقاء',
    },
    {
      id: 'weekly' as const,
      title: 'المسابقة الأسبوعية',
      desc: '12 مثلاً تنافسياً تتجدد أسبوعياً وتُحتسب نتيجتها في لوحة المتصدرين الأسبوعية.',
      stat: weekDone
        ? `نتيجتك هذا الأسبوع: ${profile.weeklyContestScore} نقطة`
        : 'مفتوحة هذا الأسبوع',
      icon: <Trophy className="w-6 h-6 text-emerald-500" />,
      cta: 'خض المسابقة الأسبوعية',
    },
    {
      id: 'iq' as const,
      title: 'اختبار ذكاء التراث',
      desc: '10 أسئلة دقيقة من عوالم النخبة والأمثال النادرة لتقييم مستواك اللغوي.',
      stat: `أعلى تقييم: ${profile.iqBestScore}%`,
      icon: <Brain className="w-6 h-6 text-indigo-500" />,
      cta: 'ابدأ الاختبار',
    },
    {
      id: 'pvp' as const,
      title: 'مبارزة لاعب ضد لاعب',
      desc: 'مواجهة سريعة من 5 جولات ضد منافسين عرب لرفع تصنيفك وكسب نقاط المبارزات.',
      stat: `التصنيف: ${profile.pvpRating} · الانتصارات: ${profile.pvpWins}`,
      icon: <Swords className="w-6 h-6 text-rose-500" />,
      cta: 'ابدأ المبارزة الآن',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            أنماط التحدي الإضافية
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            اختبر سرعتك، ذاكرتك، ومهارتك في المبارزة عبر 6 أنماط لعب متنوعة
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modes.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 flex flex-col justify-between gap-4 shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#0D132B] flex items-center justify-center shrink-0">
                    {m.icon}
                  </div>
                  <h2 className="font-bold text-lg">{m.title}</h2>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                {m.desc}
              </p>
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                {m.stat}
              </div>
            </div>

            <button
              onClick={() => startGameMode(m.id)}
              className="btn-3d w-full py-3 px-4 rounded-xl bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-sm border-b-2 border-purple-950 whitespace-nowrap"
            >
              {m.cta}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
