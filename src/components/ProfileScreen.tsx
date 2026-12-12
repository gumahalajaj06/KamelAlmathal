import React, { useState } from 'react';
import { Award, BarChart3, Check, Edit3, Flame, Star, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ACHIEVEMENTS, AVATAR_OPTIONS } from '../data/storeAndAchievements';

export const ProfileScreen: React.FC = () => {
  const { profile, levelMeta, totalStars, updateProfileInfo, navigate } = useGame();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [avatarInput, setAvatarInput] = useState(profile.avatarId);

  const completedStages = Object.keys(profile.completedLevels).length;
  const currentAvatar =
    AVATAR_OPTIONS.find((a) => a.id === profile.avatarId) || AVATAR_OPTIONS[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileInfo(nameInput, avatarInput);
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Player Header Card */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-amber-500/30 p-6 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-right">
            {currentAvatar.image ? (
              <img
                src={currentAvatar.image}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-24 h-24 rounded-2xl object-cover border-2 border-amber-400/60 shadow-lg"
              />
            ) : (
              <div
                className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${currentAvatar.bg} text-white font-extrabold text-3xl flex items-center justify-center border-2 border-amber-400/60 shadow-lg`}
              >
                {currentAvatar.initials}
              </div>
            )}

            <div>
              <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
                {levelMeta.rankTitle} · المستوى {levelMeta.level}
              </div>
              <h1 className="font-proverb text-3xl font-bold mt-1">{profile.name}</h1>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                مجموع النقاط: {profile.totalScore.toLocaleString('en-US')} · تصنيف المبارزات: {profile.pvpRating}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setEditing((v) => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0D132B] border border-slate-300 dark:border-indigo-800 text-xs font-bold whitespace-nowrap"
            >
              <Edit3 className="w-4 h-4" />
              <span>{editing ? 'إغلاق التعديل' : 'تعديل الملف'}</span>
            </button>
            <button
              onClick={() => navigate('stats')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 text-white text-xs font-bold whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              <span>إحصائيات اللاعب</span>
            </button>
          </div>
        </div>

        {/* Inline Edit Form */}
        {editing && (
          <form onSubmit={handleSave} className="mt-6 pt-6 border-t border-slate-200 dark:border-indigo-900/60 space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1.5">الاسم</label>
              <input
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full max-w-sm px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0D132B] border border-slate-300 dark:border-indigo-800 text-sm"
              />
            </div>
            <div>
              <p className="text-xs font-bold mb-2">الصورة الرمزية</p>
              <div className="flex flex-wrap gap-2.5">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarInput(av.id)}
                    className={`p-1.5 rounded-xl border ${
                      avatarInput === av.id
                        ? 'border-amber-500 bg-amber-50 dark:bg-purple-900/50'
                        : 'border-slate-200 dark:border-indigo-900'
                    }`}
                  >
                    {av.image ? (
                      <img src={av.image} alt={av.label} referrerPolicy="no-referrer" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${av.bg} text-white font-bold flex items-center justify-center`}>
                        {av.initials}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="btn-3d inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm"
            >
              <Check className="w-4 h-4" />
              <span>حفظ التغييرات</span>
            </button>
          </form>
        )}
      </section>

      {/* Core Metrics Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">المراحل المكتملة</div>
          <div className="text-2xl font-extrabold mt-1">{completedStages} / 500</div>
        </div>
        <div className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">الإجابات الصحيحة</div>
          <div className="text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
            {profile.totalCorrect}
          </div>
        </div>
        <div className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" /> أطول سلسلة
          </div>
          <div className="text-2xl font-extrabold mt-1">{profile.bestStreak}</div>
        </div>
        <div className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500" /> مجموع النجوم
          </div>
          <div className="text-2xl font-extrabold mt-1 text-amber-600 dark:text-amber-300">{totalStars}</div>
        </div>
      </section>

      {/* Unlocked Achievements Preview & Challenge History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>الإنجازات ({profile.unlockedAchievements.length}/{ACHIEVEMENTS.length})</span>
            </h2>
            <button
              onClick={() => navigate('achievements')}
              className="text-xs font-bold text-purple-800 dark:text-amber-300 hover:underline"
            >
              عرض الكل
            </button>
          </div>
          <div className="space-y-2.5">
            {ACHIEVEMENTS.slice(0, 4).map((a) => {
              const unlocked = profile.unlockedAchievements.includes(a.id);
              return (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-200/70 dark:border-indigo-900/50 text-sm"
                >
                  <div>
                    <div className="font-bold">{a.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{a.description}</div>
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums whitespace-nowrap ${
                      unlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'
                    }`}
                  >
                    {unlocked ? 'مفتوح ✓' : a.progressText(profile)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-5 space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Trophy className="w-5 h-5 text-purple-600 dark:text-amber-300" />
            <span>سجل التحديات الأخيرة</span>
          </h2>
          {profile.history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              لم تسجل أي تحديات إضافية بعد. جرب التحدي اليومي أو تحدي السرعة!
            </p>
          ) : (
            <div className="space-y-2.5">
              {profile.history.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-200/70 dark:border-indigo-900/50 text-sm"
                >
                  <div>
                    <div className="font-bold">{entry.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {entry.correctCount} إجابة صحيحة · {new Date(entry.date).toLocaleDateString('ar')}
                    </div>
                  </div>
                  <span className="font-extrabold tabular-nums text-purple-800 dark:text-amber-300 whitespace-nowrap">
                    {entry.score} نقطة
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
