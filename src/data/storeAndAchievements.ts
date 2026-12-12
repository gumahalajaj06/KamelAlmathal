import { AchievementDef, LeaderboardEntry, StoreItem } from '../types/game';

export const AVATAR_OPTIONS = [
  { id: 'scholar', label: 'الأديب', image: '/src/assets/images/kammel_avatar_default_1797085110247.jpg' },
  { id: 'emblem', label: 'الشعار الملكي', image: '/src/assets/images/kammel_logo_emblem_1797085110606.jpg' },
  { id: 'oasis', label: 'فارس الواحة', bg: 'from-purple-700 to-indigo-900', initials: 'ف' },
  { id: 'calligrapher', label: 'الخطاط', bg: 'from-amber-600 to-orange-800', initials: 'خ' },
  { id: 'poet', label: 'الشاعر', bg: 'from-teal-600 to-emerald-900', initials: 'ش' },
  { id: 'hakim', label: 'الحكيم', bg: 'from-violet-700 to-purple-950', initials: 'ح' },
];

export const STORE_ITEMS: StoreItem[] = [
  {
    id: 'pack_starter_hints',
    kind: 'hint_pack',
    title: 'حزمة الباحث (4 تلميحات)',
    description: 'تتضمن: 2 كشف حرف + 1 حذف خطأ + 1 إظهار معنى المثل.',
    priceCoins: 75,
    hintGrant: { reveal_letter: 2, remove_wrong: 1, show_meaning: 1 },
  },
  {
    id: 'pack_master_hints',
    kind: 'hint_pack',
    title: 'حزمة العلّامة (8 تلميحات)',
    description: 'تتضمن: 3 كشف حرف + 2 حذف خطأ + 2 إظهار معنى + 1 حل كامل.',
    priceCoins: 160,
    hintGrant: { reveal_letter: 3, remove_wrong: 2, show_meaning: 2, solve_full: 1 },
  },
  {
    id: 'pack_solve_duo',
    kind: 'hint_pack',
    title: 'مفتاح الحل الكامل (×2)',
    description: 'تلميحان للحل الفوري لأصعب الأمثال عند الحاجة.',
    priceCoins: 95,
    hintGrant: { solve_full: 2 },
  },
  {
    id: 'bg_default',
    kind: 'background',
    title: 'مجلس الحكمة الكلاسيكي',
    description: 'الخلفية الافتراضية المتكيفة مع الوضع الليلي والنهاري.',
    priceCoins: 0,
    previewColor: '#4C1D95',
  },
  {
    id: 'bg_oasis',
    kind: 'background',
    title: 'واحة النجوم الذهبية',
    description: 'مشهد ليلي ساحر لكثبان الواحة والفوانيس المضيئة.',
    priceCoins: 180,
    previewColor: '#D97706',
  },
  {
    id: 'bg_andalus',
    kind: 'background',
    title: 'قصر الأندلس المذهب',
    description: 'إطلالة تراثية مضيئة بزخارف ذهبية هادئة.',
    priceCoins: 220,
    previewColor: '#0EA5E9',
  },
  {
    id: 'card_ivory',
    kind: 'card_style',
    title: 'البطاقة العاجية الملكية',
    description: 'تصميم أنيق متوازن بإطار ذهبي خفيف.',
    priceCoins: 0,
    previewColor: '#FAF7F0',
  },
  {
    id: 'card_velvet',
    kind: 'card_style',
    title: 'بطاقة المخمل البنفسجي',
    description: 'واجهة فاخرة بتدرج بنفسجي ملكي وحدود ذهبية لامعة.',
    priceCoins: 140,
    previewColor: '#5B21B6',
  },
  {
    id: 'card_emerald',
    kind: 'card_style',
    title: 'بطاقة الزمرد الأندلسي',
    description: 'بطاقة تراثية بلمسات زمردية هادئة ومريحة للعين.',
    priceCoins: 160,
    previewColor: '#065F46',
  },
  {
    id: 'card_gold',
    kind: 'card_style',
    title: 'بطاقة التاج الذهبي',
    description: 'إطار احتفالي بلمسة ذهبية خالصة للمحترفين.',
    priceCoins: 260,
    previewColor: '#B45309',
  },
  {
    id: 'coin_chest_daily',
    kind: 'coin_bonus',
    title: 'صندوق التشجيع المجاني',
    description: 'مكافأة تشجيعية تمنحك +50 عملة ذهبية لدعم تقدمك.',
    priceCoins: 0,
    coinGrant: 50,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_correct',
    title: 'البداية الموفقة',
    description: 'أجب عن أول مثل عربي بشكل صحيح.',
    rewardCoins: 30,
    rewardXP: 50,
    iconKey: 'sparkles',
    check: (p) => p.totalCorrect >= 1,
    progressText: (p) => `${Math.min(p.totalCorrect, 1)} / 1`,
  },
  {
    id: 'ten_correct',
    title: 'تلميذ الحكمة',
    description: 'أجب عن 10 أمثال صحيحة.',
    rewardCoins: 50,
    rewardXP: 80,
    iconKey: 'book',
    check: (p) => p.totalCorrect >= 10,
    progressText: (p) => `${Math.min(p.totalCorrect, 10)} / 10`,
  },
  {
    id: 'fifty_stages',
    title: 'بطل المراحل الخمسين',
    description: 'أكمل 50 مرحلة في رحلة العوالم.',
    rewardCoins: 150,
    rewardXP: 250,
    iconKey: 'flag',
    check: (p) => Object.keys(p.completedLevels).length >= 50,
    progressText: (p) => `${Math.min(Object.keys(p.completedLevels).length, 50)} / 50`,
  },
  {
    id: 'world_one_clear',
    title: 'فاتح العالم الأول',
    description: 'أكمل جميع مراحل العالم الأول (50 مرحلة).',
    rewardCoins: 200,
    rewardXP: 300,
    iconKey: 'globe',
    check: (p) => {
      for (let i = 1; i <= 50; i++) {
        if (!p.completedLevels[i]) return false;
      }
      return true;
    },
    progressText: (p) => {
      let count = 0;
      for (let i = 1; i <= 50; i++) if (p.completedLevels[i]) count++;
      return `${count} / 50`;
    },
  },
  {
    id: 'streak_20',
    title: 'بلا خطأ',
    description: 'أجب عن 20 سؤالاً متتالياً دون أي خطأ.',
    rewardCoins: 180,
    rewardXP: 280,
    iconKey: 'flame',
    check: (p) => p.bestStreak >= 20,
    progressText: (p) => `${Math.min(p.bestStreak, 20)} / 20`,
  },
  {
    id: 'streak_5',
    title: 'سلسلة ذهبية',
    description: 'حقق 5 إجابات صحيحة متتالية.',
    rewardCoins: 40,
    rewardXP: 60,
    iconKey: 'zap',
    check: (p) => p.bestStreak >= 5,
    progressText: (p) => `${Math.min(p.bestStreak, 5)} / 5`,
  },
  {
    id: 'proverb_genius',
    title: 'عبقري الأمثال',
    description: 'أجب عن 150 مثلاً صحيحاً عبر جميع الأنماط.',
    rewardCoins: 300,
    rewardXP: 500,
    iconKey: 'crown',
    check: (p) => p.totalCorrect >= 150,
    progressText: (p) => `${Math.min(p.totalCorrect, 150)} / 150`,
  },
  {
    id: 'stars_100',
    title: 'جامع النجوم',
    description: 'اجمع 100 نجمة من المراحل.',
    rewardCoins: 140,
    rewardXP: 220,
    iconKey: 'star',
    check: (p) => {
      const stars = Object.values(p.completedLevels).reduce((acc, l) => acc + l.stars, 0);
      return stars >= 100;
    },
    progressText: (p) => {
      const stars = Object.values(p.completedLevels).reduce((acc, l) => acc + l.stars, 0);
      return `${Math.min(stars, 100)} / 100`;
    },
  },
  {
    id: 'daily_player',
    title: 'بطل التحدي اليومي',
    description: 'أكمل التحدي اليومي مرة واحدة على الأقل.',
    rewardCoins: 80,
    rewardXP: 120,
    iconKey: 'calendar',
    check: (p) => Boolean(p.dailyChallengeCompletedDate),
    progressText: (p) => (p.dailyChallengeCompletedDate ? '1 / 1' : '0 / 1'),
  },
  {
    id: 'speed_10',
    title: 'سريع البديهة',
    description: 'احصد 100 نقطة أو أكثر في تحدي السرعة.',
    rewardCoins: 110,
    rewardXP: 160,
    iconKey: 'timer',
    check: (p) => p.speedBestScore >= 100,
    progressText: (p) => `${Math.min(p.speedBestScore, 100)} / 100`,
  },
  {
    id: 'survival_10',
    title: 'الصامد في الميدان',
    description: 'واصل حتى 10 إجابات صحيحة في نمط البقاء.',
    rewardCoins: 120,
    rewardXP: 180,
    iconKey: 'shield',
    check: (p) => p.survivalBestCount >= 10,
    progressText: (p) => `${Math.min(p.survivalBestCount, 10)} / 10`,
  },
  {
    id: 'pvp_winner',
    title: 'فارس المبارزات',
    description: 'حقق أول انتصار في نمط لاعب ضد لاعب.',
    rewardCoins: 100,
    rewardXP: 150,
    iconKey: 'swords',
    check: (p) => p.pvpWins >= 1,
    progressText: (p) => `${Math.min(p.pvpWins, 1)} / 1`,
  },
];

export const BASE_LEADERBOARD_CONTENDERS: LeaderboardEntry[] = [
  { id: 'c1', name: 'طارق العتيبي', avatarId: 'scholar', level: 24, dailyScore: 420, weeklyScore: 2150, monthlyScore: 7800, overallScore: 18400, region: 'الرياض' },
  { id: 'c2', name: 'سارة الدمشقية', avatarId: 'poet', level: 21, dailyScore: 390, weeklyScore: 1980, monthlyScore: 7120, overallScore: 16250, region: 'دمشق' },
  { id: 'c3', name: 'أحمد المنصوري', avatarId: 'hakim', level: 19, dailyScore: 350, weeklyScore: 1840, monthlyScore: 6400, overallScore: 14900, region: 'دبي' },
  { id: 'c4', name: 'ليلى الإسكندرانية', avatarId: 'calligrapher', level: 17, dailyScore: 310, weeklyScore: 1620, monthlyScore: 5900, overallScore: 12750, region: 'الإسكندرية' },
  { id: 'c5', name: 'يوسف البغدادي', avatarId: 'oasis', level: 15, dailyScore: 280, weeklyScore: 1490, monthlyScore: 5100, overallScore: 10900, region: 'بغداد' },
  { id: 'c6', name: 'خديجة الفاسية', avatarId: 'emblem', level: 13, dailyScore: 240, weeklyScore: 1280, monthlyScore: 4300, overallScore: 9100, region: 'فاس' },
  { id: 'c7', name: 'فيصل الكويتي', avatarId: 'scholar', level: 11, dailyScore: 195, weeklyScore: 1020, monthlyScore: 3450, overallScore: 7200, region: 'الكويت' },
  { id: 'c8', name: 'نورا العمانية', avatarId: 'poet', level: 9, dailyScore: 150, weeklyScore: 840, monthlyScore: 2700, overallScore: 5400, region: 'مسقط' },
];
