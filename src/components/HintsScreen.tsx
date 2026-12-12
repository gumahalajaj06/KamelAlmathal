import React from 'react';
import { ArrowRight, BookOpen, Coins, Eye, Lightbulb, ShoppingBag, Wand2 } from 'lucide-react';
import { HINT_PRICES, useGame } from '../context/GameContext';
import { HintType } from '../types/game';

export const HintsScreen: React.FC = () => {
  const { profile, navigate } = useGame();

  const hintsMeta: {
    key: HintType;
    title: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'reveal_letter',
      title: 'كشف حرف واحد',
      desc: 'يكشف الحرف التالي الصحيح في نمط تجميع الحروف أو يعطي تلميح الحرف الأول عند الكتابة.',
      icon: <Lightbulb className="w-6 h-6 text-amber-500" />,
    },
    {
      key: 'remove_wrong',
      title: 'حذف الخيارات أو الحروف الخاطئة',
      desc: 'يحذف خيارين خاطئين من الاختيارات الأربعة، أو يزيل الحروف الزائدة في نمط التركيب.',
      icon: <Eye className="w-6 h-6 text-purple-600 dark:text-purple-300" />,
    },
    {
      key: 'show_meaning',
      title: 'إظهار معنى المثل',
      desc: 'يعرض لك شرح المثل وسياقه التراثي داخل بطاقة السؤال ليساعدك في استنتاج الإجابة.',
      icon: <BookOpen className="w-6 h-6 text-emerald-500" />,
    },
    {
      key: 'solve_full',
      title: 'حل السؤال بالكامل',
      desc: 'يكمل المثل فوراً ويسجل لك النقاط والتقدم إذا واجهت مثلاً نادراً أو صعباً.',
      icon: <Wand2 className="w-6 h-6 text-orange-500" />,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            حقيبة التلميحات
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            تعمل التلميحات تلقائياً من رصيدك أو بالعملات الذهبية داخل شاشة اللعب
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('store')}
            className="btn-3d flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>شراء حزم من المتجر</span>
          </button>
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hintsMeta.map((h) => (
          <div
            key={h.key}
            className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-5 flex items-start gap-4 shadow-md"
          >
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#0D132B] flex items-center justify-center shrink-0">
              {h.icon}
            </div>
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-base">{h.title}</h2>
                <span className="text-sm font-extrabold tabular-nums text-purple-800 dark:text-amber-300">
                  المتوفر: {profile.hints[h.key]}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{h.desc}</p>
              <div className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 pt-1 tabular-nums">
                <Coins className="w-3.5 h-3.5" />
                <span>التكلفة المباشرة عند نفاد الرصيد: {HINT_PRICES[h.key]} عملة</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
