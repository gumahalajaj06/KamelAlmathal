import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, ShieldCheck } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getAllProverbs } from '../data/proverbs';
import { ProverbCategory } from '../types/game';

export const AboutScreen: React.FC = () => {
  const { navigate } = useGame();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<ProverbCategory | 'الكل'>('الكل');
  const [activeTab, setActiveTab] = useState<'encyclopedia' | 'about' | 'legal'>('encyclopedia');

  const allProverbs = useMemo(() => getAllProverbs(), []);

  const filtered = useMemo(() => {
    const q = query.trim();
    return allProverbs
      .filter((p) => {
        if (catFilter !== 'الكل' && p.category !== catFilter) return false;
        if (!q) return true;
        return (
          p.fullText.includes(q) ||
          p.meaning.includes(q) ||
          p.region.includes(q) ||
          p.source.includes(q)
        );
      })
      .slice(0, 40);
  }, [allProverbs, query, catFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            موسوعة الأمثال وعن اللعبة
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            قاعدة بيانات موثقة تضم {allProverbs.length} مثلاً عربياً أصيلاً تعمل دون إنترنت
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

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-[#101631] w-fit">
        {[
          { id: 'encyclopedia' as const, label: 'موسوعة الأمثال' },
          { id: 'about' as const, label: 'عن اللعبة والمطور' },
          { id: 'legal' as const, label: 'الخصوصية والشروط' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-white dark:bg-purple-800 text-purple-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'encyclopedia' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث في الأمثال أو المعاني أو المصادر..."
                className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm"
              />
            </div>

            <select
              aria-label="تصفية التصنيف"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as ProverbCategory | 'الكل')}
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold"
            >
              <option value="الكل">كل التصنيفات</option>
              <option value="الفصحى">الفصحى</option>
              <option value="الشامية">الشامية</option>
              <option value="الخليجية">الخليجية</option>
              <option value="العراقية">العراقية</option>
              <option value="المصرية">المصرية</option>
              <option value="المغاربية">المغاربية</option>
              <option value="الشعبية المشتركة">الشعبية المشتركة</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((p) => (
              <article
                key={p.id}
                className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {p.category} · {p.region}
                  </span>
                  <span>#{p.id}</span>
                </div>
                <h2 className="font-proverb text-xl font-bold text-purple-950 dark:text-amber-300">
                  «{p.fullText}»
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {p.meaning}
                </p>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  المرجع: {p.source}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'about' && (
        <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-amber-500/30 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/kammel_logo_emblem_1797085110606.jpg"
              alt="كمل المثل"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-amber-400/50"
            />
            <div>
              <h2 className="font-proverb text-2xl font-bold text-purple-950 dark:text-amber-300">
                كَمِّل المَثَل – Kammel Al Mathal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                الإصدار 1.0.0 · الحزمة: com.gumah.kammelmathal
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            لعبة ألغاز ثقافية عربية متكاملة تهدف إلى إحياء التراث العربي من الأمثال الفصحى والشعبية بأسلوب تفاعلي ممتع لجميع الأعمار، مع 500 مرحلة متدرجة عبر 10 عوالم و6 أنماط تحدٍ إضافية، وتعمل بالكامل دون إنترنت.
          </p>

          <div className="rounded-2xl bg-slate-50 dark:bg-[#0D132B] border border-slate-200 dark:border-indigo-900/60 p-4 space-y-1 text-sm">
            <div className="font-bold flex items-center gap-2 text-purple-900 dark:text-amber-300">
              <BookOpen className="w-4 h-4" />
              <span>التطوير والتصميم وحقوق النشر</span>
            </div>
            <p className="font-semibold">Gumah Alajaj – جمعه العجاج</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              جميع الحقوق محفوظة © 2026
            </p>
          </div>
        </section>
      )}

      {activeTab === 'legal' && (
        <section className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <span>سياسة الخصوصية</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              تحترم لعبة «كمّل المثل» خصوصيتك بالكامل. يتم حفظ تقدمك، نقاطك، عملاتك، وإعداداتك محلياً على جهازك دون جمع أي بيانات شخصية حساسة أو مشاركتها مع أطراف خارجية. يمكنك اللعب بالكامل دون إنشاء حساب، كما يمكنك إعادة ضبط بياناتك المحلية في أي وقت من الإعدادات.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-200/70 dark:border-indigo-900/50">
            <h2 className="font-bold text-lg">شروط الاستخدام</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              تُقدَّم اللعبة لأغراض الترفيه والتثقيف باللغة العربية والتراث الشعبي والفصيح. العملات الذهبية والتلميحات داخل اللعبة افتراضية وتُكتسب عبر اللعب ولا تمثل قيمة مالية حقيقية. جميع العلامات والتصاميم تابعة للمطور Gumah Alajaj – جمعه العجاج.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
