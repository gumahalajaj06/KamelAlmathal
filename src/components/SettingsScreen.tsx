import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Info,
  Moon,
  RotateCcw,
  Sun,
  Upload,
  Volume2,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { loadCustomProverbs, saveCustomProverbs } from '../data/proverbs';
import { FontSizeScale, Proverb, ProverbCategory } from '../types/game';

const CATEGORY_FILTERS: (ProverbCategory | 'الكل')[] = [
  'الكل',
  'الفصحى',
  'الشامية',
  'الخليجية',
  'العراقية',
  'المصرية',
  'المغاربية',
  'الشعبية المشتركة',
];

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, resetProgress, showToast, navigate } = useGame();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [customCount, setCustomCount] = useState(() => loadCustomProverbs().length);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        showToast('يجب أن يحتوي الملف على مصفوفة JSON من الأمثال');
        return;
      }
      const existing = loadCustomProverbs();
      const valid: Proverb[] = [];
      parsed.forEach((item, idx) => {
        if (
          item &&
          typeof item.fullText === 'string' &&
          typeof item.promptText === 'string' &&
          typeof item.answer === 'string' &&
          Array.isArray(item.wrongOptions) &&
          item.wrongOptions.length === 3
        ) {
          valid.push({
            id: 1000 + existing.length + idx,
            fullText: item.fullText,
            promptText: item.promptText,
            answer: item.answer,
            wrongOptions: item.wrongOptions as [string, string, string],
            difficulty: item.difficulty || 2,
            category: item.category || 'الشعبية المشتركة',
            meaning: item.meaning || 'مثل مضاف من حزمة مخصصة.',
            source: item.source || 'حزمة JSON مخصصة',
            region: item.region || 'عام',
            worldId: item.worldId || 1,
          });
        }
      });
      if (valid.length === 0) {
        showToast('لم يتم العثور على أمثال صالحة بالصيغة المطلوبة');
        return;
      }
      const combined = [...existing, ...valid];
      saveCustomProverbs(combined);
      setCustomCount(combined.length);
      showToast(`تمت إضافة ${valid.length} مثلاً جديداً إلى القاعدة المحلية!`);
    } catch {
      showToast('تعذر قراءة ملف JSON، تحقق من صحة التنسيق');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            الإعدادات والتخصيص
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            تحكم بالصوت، المظهر، حجم الخط، الإشعارات، واستيراد حزم الأمثال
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

      {/* Audio Settings */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 space-y-5">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-purple-700 dark:text-amber-300" />
          <span>الصوت والموسيقى</span>
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-sm">المؤثرات الصوتية</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                أصوات الإجابات الصحيحة والخاطئة والعملات وفتح المراحل
              </div>
            </div>
            <button
              onClick={() => updateSettings({ sfxEnabled: !settings.sfxEnabled })}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
                settings.sfxEnabled
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.sfxEnabled ? 'مفعلة' : 'متوقفة'}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs w-28 shrink-0">مستوى المؤثرات</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
              className="flex-1 accent-purple-700 dark:accent-amber-400"
            />
            <span className="text-xs font-bold tabular-nums w-10 text-left">
              {Math.round(settings.sfxVolume * 100)}%
            </span>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-indigo-900/50 flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-sm">موسيقى الخلفية الهادئة</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                أنغام تراثية هادئة أثناء اللعب
              </div>
            </div>
            <button
              onClick={() => updateSettings({ musicEnabled: !settings.musicEnabled })}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold ${
                settings.musicEnabled
                  ? 'bg-purple-700 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {settings.musicEnabled ? 'مفعلة' : 'متوقفة'}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs w-28 shrink-0">مستوى الموسيقى</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
              className="flex-1 accent-purple-700 dark:accent-amber-400"
            />
            <span className="text-xs font-bold tabular-nums w-10 text-left">
              {Math.round(settings.musicVolume * 100)}%
            </span>
          </div>
        </div>
      </section>

      {/* Appearance & Accessibility */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 space-y-5">
        <h2 className="font-bold text-lg">المظهر والقراءة واللغة</h2>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">المظهر الليلي والنهاري</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              اختر الوضع المريح لعينيك
            </div>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0D132B]">
            <button
              onClick={() => updateSettings({ theme: 'light' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                settings.theme === 'light'
                  ? 'bg-white text-purple-950 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> نهاري
            </button>
            <button
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                settings.theme === 'dark'
                  ? 'bg-purple-800 text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> ليلي
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">حجم الخط</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              تكبير أو تصغير نصوص الواجهة
            </div>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#0D132B]">
            {(
              [
                { id: 'small', label: 'صغير' },
                { id: 'medium', label: 'متوسط' },
                { id: 'large', label: 'كبير' },
              ] as { id: FontSizeScale; label: string }[]
            ).map((fs) => (
              <button
                key={fs.id}
                onClick={() => updateSettings({ fontSize: fs.id })}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  settings.fontSize === fs.id
                    ? 'bg-white dark:bg-purple-800 text-purple-950 dark:text-white shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                {fs.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-semibold text-sm">تفضيل لهجة أو تصنيف الأمثال</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              توجيه الأسئلة المرافقة في المراحل نحو تصنيف محدد
            </div>
          </div>
          <select
            aria-label="تفضيل التصنيف"
            value={settings.preferredCategory}
            onChange={(e) =>
              updateSettings({ preferredCategory: e.target.value as ProverbCategory | 'الكل' })
            }
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#0D132B] border border-slate-300 dark:border-indigo-800 text-xs font-bold"
          >
            {CATEGORY_FILTERS.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'الكل' ? 'جميع التصنيفات العربية' : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 text-sm">
          <span>لغة الواجهة</span>
          <span className="font-bold text-purple-900 dark:text-amber-300">العربية (RTL)</span>
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-500" />
          <span>التنبيهات الاختيارية</span>
        </h2>

        <label className="flex items-center justify-between gap-4 cursor-pointer text-sm">
          <span>تفعيل تذكير التحدي اليومي والمكافأة اليومية</span>
          <input
            type="checkbox"
            checked={settings.dailyReminderEnabled}
            onChange={(e) => updateSettings({ dailyReminderEnabled: e.target.checked })}
            className="w-5 h-5 accent-purple-700"
          />
        </label>

        <label className="flex items-center justify-between gap-4 cursor-pointer text-sm">
          <span>تنبيه بدء المسابقة الأسبوعية</span>
          <input
            type="checkbox"
            checked={settings.weeklyReminderEnabled}
            onChange={(e) => updateSettings({ weeklyReminderEnabled: e.target.checked })}
            className="w-5 h-5 accent-purple-700"
          />
        </label>
      </section>

      {/* Custom JSON Proverb Pack & About/Legal & Reset */}
      <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 space-y-4">
        <h2 className="font-bold text-lg">قاعدة البيانات والخصوصية</h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-sm">استيراد أمثال إضافية (JSON)</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              500 مثل أساسي مدمج · {customCount} مثل مضاف محلياً
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0D132B] border border-slate-300 dark:border-indigo-800 text-xs font-bold"
          >
            <Upload className="w-4 h-4" />
            <span>استيراد ملف JSON</span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-200/70 dark:border-indigo-900/50 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate('about')}
            className="flex items-center gap-1.5 text-sm font-bold text-purple-800 dark:text-amber-300 hover:underline"
          >
            <Info className="w-4 h-4" />
            <span>عن اللعبة · سياسة الخصوصية · شروط الاستخدام</span>
          </button>

          <button
            onClick={() => setConfirmResetOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/25"
          >
            <RotateCcw className="w-4 h-4" />
            <span>إعادة ضبط التقدم</span>
          </button>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
          الإصدار 1.0.0 · الحزمة: com.gumah.kammelmathal · المطور: Gumah Alajaj – جمعه العجاج
        </div>
      </section>

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#141A36] border border-rose-500/40 p-6 space-y-4 shadow-2xl animate-pop">
            <h3 className="text-xl font-bold text-rose-600 dark:text-rose-400">
              تأكيد إعادة ضبط التقدم
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              هل أنت متأكد من رغبتك في مسح جميع المراحل المكتملة والنجوم والعملات والإنجازات والبدء من جديد؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  setConfirmResetOpen(false);
                  resetProgress();
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold"
              >
                نعم، أعد الضبط
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
