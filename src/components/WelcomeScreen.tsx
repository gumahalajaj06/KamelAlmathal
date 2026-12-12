import React, { useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { AVATAR_OPTIONS } from '../data/storeAndAchievements';

export const WelcomeScreen: React.FC = () => {
  const { profile, completeOnboarding } = useGame();
  const [name, setName] = useState(profile.name === 'محب الأمثال' ? '' : profile.name);
  const [avatarId, setAvatarId] = useState(profile.avatarId || 'scholar');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding(name.trim() || 'محب الأمثال', avatarId);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-4 py-10 bg-[#FAF7F0] dark:bg-[#0B1026] text-[#16122B] dark:text-[#F8F5EE]">
      <img
        src="/src/assets/images/kammel_backdrop_night_1797085109666.jpg"
        alt=""
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover opacity-15 dark:opacity-30 pointer-events-none"
      />
      <div className="relative z-10 w-full max-w-xl bg-white/95 dark:bg-[#141A36]/95 border border-amber-500/25 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-6">
          <img
            src="/src/assets/images/kammel_logo_emblem_1797085110606.jpg"
            alt="شعار كمل المثل"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-2xl object-cover border border-amber-400/40 shrink-0"
          />
          <div>
            <h1 className="font-proverb text-2xl sm:text-3xl font-bold text-purple-900 dark:text-amber-300">
              أهلاً بك في كَمِّل المَثَل
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              500 مرحلة و10 عوالم من روائع الأمثال العربية الفصحى والشعبية — تعمل دون إنترنت.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="player-name"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2"
            >
              اختر اسمك في اللعبة (يمكنك اللعب فوراً دون إنشاء حساب)
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: أبو الفضل، سارة، محب الأمثال..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D1229] border border-slate-300 dark:border-indigo-800 text-base focus:outline-none focus:ring-2 focus:ring-purple-600 dark:focus:ring-amber-400"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">
              اختر صورتك الرمزية
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {AVATAR_OPTIONS.map((av) => {
                const selected = avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition-transform btn-3d ${
                      selected
                        ? 'border-amber-500 bg-amber-50 dark:bg-purple-900/50 scale-105'
                        : 'border-slate-200 dark:border-indigo-900/60 hover:border-purple-400'
                    }`}
                  >
                    {av.image ? (
                      <img
                        src={av.image}
                        alt={av.label}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${av.bg} text-white font-bold text-lg flex items-center justify-center`}
                      >
                        {av.initials}
                      </div>
                    )}
                    <span className="text-xs font-medium truncate max-w-full">{av.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="flex-1 btn-3d flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-l from-purple-700 to-indigo-700 hover:from-purple-600 hover:to-indigo-600 text-white font-bold shadow-lg shadow-purple-900/25 border-b-4 border-purple-950 whitespace-nowrap"
            >
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>ابدأ رحلة الأمثال</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
