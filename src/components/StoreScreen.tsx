import React, { useState } from 'react';
import { ArrowRight, Check, Coins, Palette, Sparkles, Wand2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STORE_ITEMS } from '../data/storeAndAchievements';
import { getTodayKey } from '../utils/arabic';

export const StoreScreen: React.FC = () => {
  const { profile, buyOrEquipStoreItem, showToast, navigate } = useGame();
  const [tab, setTab] = useState<'all' | 'hint_pack' | 'background' | 'card_style'>('all');

  const items = STORE_ITEMS.filter((i) => tab === 'all' || i.kind === tab);

  const handleAction = (id: string) => {
    const res = buyOrEquipStoreItem(id);
    showToast(res.message);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
            متجر كَمِّل المَثَل
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            اقتنِ التلميحات والخلفيات وتصاميم البطاقات باستخدام العملات التي تكسبها باللعب (اختياري بالكامل)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 font-bold text-amber-800 dark:text-amber-300 tabular-nums">
            <Coins className="w-4 h-4 text-amber-500" />
            <span>{profile.coins} عملة</span>
          </div>
          <button
            onClick={() => navigate('home')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-[#141A36] border border-slate-200 dark:border-indigo-900/60 text-sm font-semibold whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الرئيسية</span>
          </button>
        </div>
      </div>

      {/* Filter Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-[#101631] w-fit">
        {[
          { id: 'all' as const, label: 'الكل' },
          { id: 'hint_pack' as const, label: 'حزم التلميحات' },
          { id: 'background' as const, label: 'الخلفيات' },
          { id: 'card_style' as const, label: 'أشكال البطاقات' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-white dark:bg-purple-800 text-purple-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Store Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => {
          const isOwned = profile.ownedStoreItems.includes(item.id);
          const isEquipped =
            profile.equippedBackground === item.id || profile.equippedCardStyle === item.id;
          const isDailyClaimed =
            item.kind === 'coin_bonus' &&
            profile.ownedStoreItems.includes(`claimed_${getTodayKey()}_${item.id}`);

          return (
            <div
              key={item.id}
              className="rounded-2xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 p-5 flex flex-col justify-between gap-4 shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/30"
                    style={{
                      backgroundColor: item.previewColor
                        ? `${item.previewColor}22`
                        : 'rgba(124, 58, 237, 0.14)',
                    }}
                  >
                    {item.kind === 'hint_pack' ? (
                      <Wand2 className="w-5 h-5 text-purple-700 dark:text-amber-300" />
                    ) : item.kind === 'coin_bonus' ? (
                      <Sparkles className="w-5 h-5 text-amber-500" />
                    ) : (
                      <Palette className="w-5 h-5 text-purple-700 dark:text-amber-300" />
                    )}
                  </div>
                  <div className="text-xs font-bold tabular-nums text-amber-700 dark:text-amber-300">
                    {item.priceCoins === 0 ? 'مجاني' : `${item.priceCoins} عملة`}
                  </div>
                </div>

                <div>
                  <h2 className="font-bold text-base">{item.title}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <button
                disabled={isEquipped || isDailyClaimed}
                onClick={() => handleAction(item.id)}
                className={`btn-3d w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 whitespace-nowrap ${
                  isEquipped || isDailyClaimed
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-default'
                    : isOwned
                    ? 'bg-slate-100 dark:bg-[#0D132B] border border-purple-500/40 text-purple-900 dark:text-amber-300'
                    : 'bg-gradient-to-l from-amber-500 to-orange-500 text-slate-950 border-b-2 border-orange-700'
                }`}
              >
                {isEquipped ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>مُفعّل حالياً</span>
                  </>
                ) : isDailyClaimed ? (
                  <span>تم الاستلام اليوم ✓</span>
                ) : isOwned ? (
                  <span>تفعيل</span>
                ) : item.kind === 'coin_bonus' ? (
                  <span>استلم المكافأة المجانية</span>
                ) : (
                  <span>اقتناء ({item.priceCoins} عملة)</span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
