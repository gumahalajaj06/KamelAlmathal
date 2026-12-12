import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';

export const SplashScreen: React.FC = () => {
  const { profile, navigate } = useGame();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      navigate(profile.hasOnboarded ? 'home' : 'welcome');
    }, 1500);
    return () => clearTimeout(timer);
  }, [profile.hasOnboarded]);

  const handleEnter = () => {
    navigate(profile.hasOnboarded ? 'home' : 'welcome');
  };

  return (
    <div
      onClick={handleEnter}
      className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[#0B1026] text-[#F8F5EE] cursor-pointer select-none px-6"
    >
      <img
        src="/src/assets/images/kammel_backdrop_night_1797085109666.jpg"
        alt="خلفية كمل المثل"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B1026]/80 via-[#151336]/75 to-[#0B1026]/95" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md animate-pop">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden shadow-2xl shadow-purple-950/70 border border-amber-400/40 mb-6 bg-purple-950 flex items-center justify-center">
          <img
            src="/src/assets/images/kammel_logo_emblem_1797085110606.jpg"
            alt="شعار لعبة كمل المثل"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="font-proverb text-4xl sm:text-5xl font-bold tracking-tight text-amber-300 mb-2">
          كَمِّل المَثَل
        </h1>
        <p className="text-sm sm:text-base text-slate-300 font-medium mb-8">
          اختبر ذكاءك وأكمل المثل!
        </p>

        <div className="w-40 h-1.5 rounded-full bg-white/10 overflow-hidden mb-4">
          <div className="h-full bg-gradient-to-l from-amber-400 to-purple-500 rounded-full w-full transition-all duration-1000" />
        </div>

        <span className="text-xs text-slate-400">
          تطوير: Gumah Alajaj – جمعه العجاج · اضغط للمتابعة
        </span>
      </div>
    </div>
  );
};
