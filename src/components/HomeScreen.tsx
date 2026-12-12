import React from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Compass,
  Flame,
  Play,
  RotateCcw,
  Settings,
  ShoppingBag,
  Swords,
  Timer,
  Zap,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { WORLDS } from '../data/worlds';
import { getTodayKey } from '../utils/arabic';

export const HomeScreen: React.FC = () => {
  const {
    profile,
    levelMeta,
    navigate,
    startCampaignLevel,
    startGameMode,
    totalStars,
  } = useGame();

  const currentWorld =
    WORLDS.find(
      (w) => profile.highestUnlockedLevel >= w.startLevel && profile.highestUnlockedLevel <= w.endLevel,
    ) || WORLDS[0];

  const todayDone = profile.dailyChallengeCompletedDate === getTodayKey();
  const completedCount = Object.keys(profile.completedLevels).length;
  const xpPct = Math.min(100, Math.round((levelMeta.currentLevelXP / levelMeta.nextLevelXP) * 100));

  return (
    <div className="space-y-8">
      {/* Hero Game Centerpiece */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-500/30 bg-white/90 dark:bg-[#141A36]/90 p-6 sm:p-10 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
              <span>{levelMeta.rankTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">المستوى {levelMeta.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{completedCount} / 500 مرحلة</span>
            </div>

            <h1 className="font-proverb text-3xl sm:text-5xl font-bold leading-tight text-purple-950 dark:text-amber-300">
              اختبر ذكاءك وأكمل المثل!
            </h1>

            <p className="text-slate-700 dark:text-slate-300 max-w-xl leading-relaxed">
              انطلق في رحلة عبر 10 عوالم عربية أصيلة من الأمثال الفصحى والشعبية، اجمع النجوم والعملات الذهبية، وتحدَّ نفسك في أنماط السرعة والبقاء والمبارزة.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => startCampaignLevel(profile.highestUnlockedLevel)}
                className="btn-3d flex items-center gap-3 px-7 py-4 rounded-2xl bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold text-base shadow-lg shadow-purple-900/30 border-b-4 border-purple-950 whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current text-amber-300" />
                <span>
                  {completedCount > 0
                    ? `متابعة اللعب (المرحلة ${profile.highestUnlockedLevel})`
                    : 'ابدأ اللعب'}
                </span>
              </button>

              {completedCount > 0 && (
                <button
                  onClick={() => startCampaignLevel(1)}
                  className="btn-3d flex items-center gap-2 px-5 py-4 rounded-2xl bg-amber-100 dark:bg-indigo-900/60 hover:bg-amber-200 dark:hover:bg-indigo-800/70 text-purple-950 dark:text-amber-200 font-bold text-sm border border-amber-400/40 whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إعادة المرحلة الأولى</span>
                </button>
              )}

              <button
                onClick={() => startGameMode('daily')}
                className="btn-3d flex items-center gap-2 px-5 py-4 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm border-b-4 border-orange-700 whitespace-nowrap"
              >
                <Calendar className="w-4 h-4" />
                <span>{todayDone ? 'التحدي اليومي (مكتمل ✓)' : 'التحدي اليومي'}</span>
              </button>
            </div>

            {/* XP Bar */}
            <div className="pt-2 max-w-md">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5 tabular-nums">
                <span>تقدم الخبرة للمستوى التالي</span>
                <span>
                  {levelMeta.currentLevelXP} / {levelMeta.nextLevelXP} XP
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-400 to-purple-600 transition-all duration-300"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Emblem & Current World Highlight */}
          <div className="lg:col-span-5 flex flex-col items-center text-center bg-slate-50/80 dark:bg-[#0E142D]/80 border border-slate-200/80 dark:border-indigo-900/60 rounded-2xl p-6">
            <img
              src="/src/assets/images/kammel_logo_emblem_1797085110606.jpg"
              alt="شعار كمل المثل"
              referrerPolicy="no-referrer"
              className="w-28 h-28 rounded-2xl object-cover border border-amber-400/50 shadow-lg mb-4"
            />
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
              {currentWorld.subtitle}
            </div>
            <h2 className="font-proverb text-2xl font-bold mt-0.5 mb-2">
              {currentWorld.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
              {currentWorld.description}
            </p>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums mb-4">
              <span>{totalStars} نجمة</span>
              <span aria-hidden="true">·</span>
              <span>سلسلة دخول {profile.dailyLoginStreak} أيام</span>
            </div>
            <button
              onClick={() => navigate('worlds')}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-900/10 dark:bg-amber-400/15 text-purple-900 dark:text-amber-300 font-bold text-sm hover:bg-purple-900/20 dark:hover:bg-amber-400/25 transition-colors whitespace-nowrap"
            >
              استعراض خريطة العوالم (10 عوالم)
            </button>
          </div>
        </div>
      </section>

      {/* Quick Action Cards (Start Screen Menu Destinations) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">أنماط التحدي وأقسام اللعبة</h2>
          <button
            onClick={() => navigate('modes')}
            className="text-sm font-semibold text-purple-800 dark:text-amber-300 hover:underline whitespace-nowrap"
          >
            عرض جميع الأنماط
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('worlds')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-purple-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">المراحل والعوالم</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                500 مرحلة متدرجة عبر 10 عوالم ومكافآت خاصة لكل مجموعة.
              </p>
            </div>
          </button>

          <button
            onClick={() => startGameMode('speed')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-amber-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">تحدي السرعة</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                60 ثانية من الحماس! أجب عن أكبر عدد من الأمثال قبل نفاد الوقت.
              </p>
            </div>
          </button>

          <button
            onClick={() => startGameMode('survival')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-orange-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">نمط البقاء</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                3 قلوب فقط — واصل الإجابة الصحيحة لأطول سلسلة ممكنة.
              </p>
            </div>
          </button>

          <button
            onClick={() => startGameMode('pvp')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-indigo-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <Swords className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">مبارزة لاعب ضد لاعب</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                تحدٍ مباشر من 5 جولات زمنية لرفع تصنيفك في المبارزات.
              </p>
            </div>
          </button>

          <button
            onClick={() => navigate('store')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-emerald-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">المتجر والتلميحات</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                حزم التلميحات، خلفيات المجلس، وتصاميم البطاقات الثلاثية الأبعاد.
              </p>
            </div>
          </button>

          <button
            onClick={() => navigate('achievements')}
            className="btn-3d text-right p-5 rounded-2xl bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 hover:border-amber-500 transition-colors flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base">الإنجازات والموسوعة</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                تابع إنجازاتك، إحصائياتك، أو تصفح موسوعة الـ 500 مثل.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Secondary Quick Links Row */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/80 dark:border-indigo-900/60 text-sm">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => startGameMode('weekly')}
            className="flex items-center gap-1.5 font-semibold text-purple-900 dark:text-amber-300 hover:underline whitespace-nowrap"
          >
            <Zap className="w-4 h-4" />
            <span>المسابقة الأسبوعية</span>
          </button>
          <button
            onClick={() => startGameMode('iq')}
            className="flex items-center gap-1.5 font-semibold text-purple-900 dark:text-amber-300 hover:underline whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>اختبار ذكاء التراث</span>
          </button>
          <button
            onClick={() => navigate('hints')}
            className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:underline whitespace-nowrap"
          >
            <span>دليل التلميحات</span>
          </button>
          <button
            onClick={() => navigate('about')}
            className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:underline whitespace-nowrap"
          >
            <span>موسوعة الأمثال وعن اللعبة</span>
          </button>
        </div>

        <button
          onClick={() => navigate('settings')}
          className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-purple-900 dark:hover:text-amber-300 whitespace-nowrap"
        >
          <Settings className="w-4 h-4" />
          <span>الإعدادات</span>
        </button>
      </section>
    </div>
  );
};
