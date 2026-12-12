import React from 'react';
import {
  Coins,
  Compass,
  Home,
  Moon,
  Settings,
  ShoppingBag,
  Star,
  Sun,
  Trophy,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ScreenId } from '../types/game';

interface Props {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}

export const GameShellLayout: React.FC<Props> = ({ children, hideBottomNav = false }) => {
  const {
    screen,
    navigate,
    profile,
    settings,
    toggleTheme,
    toggleMute,
    levelMeta,
    totalStars,
    dailyBannerCoins,
    dismissDailyBanner,
    toastMessage,
  } = useGame();

  const isDark = settings.theme === 'dark';

  const getBackdropUrl = () => {
    if (profile.equippedBackground === 'bg_oasis') {
      return '/src/assets/images/kammel_world_oasis_1797085110436.jpg';
    }
    if (profile.equippedBackground === 'bg_andalus') {
      return '/src/assets/images/kammel_backdrop_day_1797085110218.jpg';
    }
    return isDark
      ? '/src/assets/images/kammel_backdrop_night_1797085109666.jpg'
      : '/src/assets/images/kammel_backdrop_day_1797085110218.jpg';
  };

  const navItems: { id: ScreenId; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
    { id: 'worlds', label: 'المراحل', icon: <Compass className="w-5 h-5" /> },
    { id: 'store', label: 'المتجر', icon: <ShoppingBag className="w-5 h-5" /> },
    { id: 'leaderboard', label: 'المتصدرون', icon: <Trophy className="w-5 h-5" /> },
    { id: 'profile', label: 'ملفي', icon: <User className="w-5 h-5" /> },
  ];

  const fontSizeClass =
    settings.fontSize === 'large'
      ? 'text-[17px]'
      : settings.fontSize === 'small'
      ? 'text-[14px]'
      : 'text-[15px]';

  return (
    <div className={`relative min-h-screen flex flex-col bg-[#FAF7F0] dark:bg-[#0B1026] text-[#16122B] dark:text-[#F8F5EE] ${fontSizeClass}`}>
      {/* Atmospheric Backdrop Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={getBackdropUrl()}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-20 dark:opacity-30 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF7F0]/85 via-[#FAF7F0]/75 to-[#FAF7F0]/95 dark:from-[#0B1026]/85 dark:via-[#0B1026]/75 dark:to-[#0B1026]/95" />
      </div>

      {/* Top Game HUD */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-indigo-900/70 bg-[#FAF7F0]/90 dark:bg-[#0B1026]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-right shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
          >
            <img
              src="/src/assets/images/kammel_logo_emblem_1797085110606.jpg"
              alt="كمل المثل"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-amber-500/40"
            />
            <span className="font-proverb text-xl font-bold text-purple-900 dark:text-amber-300 whitespace-nowrap">
              كَمِّل المَثَل
            </span>
          </button>

          {/* Compact Player Readouts (tabular-nums, unboxed metadata discipline) */}
          <div className="flex items-center gap-4 sm:gap-6 text-sm font-semibold tabular-nums">
            <button
              onClick={() => navigate('profile')}
              className="hidden sm:flex items-center gap-1.5 text-purple-900 dark:text-purple-200 hover:opacity-80 whitespace-nowrap"
              title="المستوى والخبرة"
            >
              <span>المستوى {levelMeta.level}</span>
              <span className="text-slate-400">·</span>
              <span className="text-xs text-slate-600 dark:text-slate-400">{profile.totalScore.toLocaleString('en-US')} نقطة</span>
            </button>

            <button
              onClick={() => navigate('store')}
              className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 hover:opacity-80 whitespace-nowrap"
              title="العملات الذهبية"
            >
              <Coins className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{profile.coins.toLocaleString('en-US')}</span>
            </button>

            <div className="flex items-center gap-1 text-orange-600 dark:text-orange-400 whitespace-nowrap" title="النجوم">
              <Star className="w-4 h-4 fill-current shrink-0" />
              <span>{totalStars}</span>
            </div>
          </div>

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleMute}
              aria-label={settings.sfxEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-indigo-900/60 transition-colors"
            >
              {settings.sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
            </button>
            <button
              onClick={toggleTheme}
              aria-label={isDark ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-indigo-900/60 transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-800" />}
            </button>
            <button
              onClick={() => navigate('settings')}
              aria-label="الإعدادات"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-indigo-900/60 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Daily Login Reward Notification */}
      {dailyBannerCoins > 0 && (
        <div className="relative z-20 max-w-6xl mx-auto w-full px-4 pt-3">
          <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-gradient-to-l from-amber-500/20 to-orange-500/15 border border-amber-500/40 text-sm">
            <div>
              <span className="font-bold text-amber-800 dark:text-amber-300">
                مكافأة الدخول اليومي (اليوم {profile.dailyLoginStreak}):
              </span>{' '}
              <span>تمت إضافة +{dailyBannerCoins} عملة ذهبية إلى رصيدك!</span>
            </div>
            <button
              onClick={dismissDailyBanner}
              className="px-3 py-1 rounded-lg bg-amber-600 text-white text-xs font-bold whitespace-nowrap"
            >
              حسناً
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={`relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-6 ${hideBottomNav ? 'pb-8' : 'pb-24'}`}>
        {children}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-purple-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-sm shadow-xl animate-pop whitespace-nowrap">
          {toastMessage}
        </div>
      )}

      {/* Bottom Navigation Bar */}
      {!hideBottomNav && (
        <nav
          aria-label="التنقل الرئيسي"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/80 dark:border-indigo-900/70 bg-[#FAF7F0]/95 dark:bg-[#0B1026]/95 backdrop-blur-md"
        >
          <div className="max-w-3xl mx-auto px-2 h-16 flex items-center justify-around">
            {navItems.map((item) => {
              const active =
                screen === item.id ||
                (item.id === 'worlds' && screen === 'level_map') ||
                (item.id === 'profile' && (screen === 'achievements' || screen === 'stats'));
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[44px] px-3 py-1 rounded-xl transition-colors whitespace-nowrap ${
                    active
                      ? 'text-purple-800 dark:text-amber-300 font-bold'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="text-[11px] leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
