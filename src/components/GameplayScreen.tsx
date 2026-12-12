import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
  Swords,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { HINT_PRICES, useGame } from '../context/GameContext';
import {
  getAllProverbs,
  getProverbsForCampaignLevel,
  getSeededProverbs,
} from '../data/proverbs';
import { WORLDS } from '../data/worlds';
import { soundEngine } from '../services/soundEngine';
import { HintType, InputMethod, Proverb } from '../types/game';
import {
  buildLetterPool,
  extractAnswerLetters,
  getTodayKey,
  getWeekKey,
  isArabicAnswerCorrect,
  shuffleOptions,
} from '../utils/arabic';

type QuestionStatus = 'answering' | 'correct' | 'wrong_retry' | 'revealed_fail';

const PVP_RIVALS = [
  { name: 'طارق العتيبي', region: 'الرياض', skill: 0.78 },
  { name: 'سارة الدمشقية', region: 'دمشق', skill: 0.72 },
  { name: 'أحمد المنصوري', region: 'دبي', skill: 0.8 },
  { name: 'ليلى الإسكندرانية', region: 'الإسكندرية', skill: 0.68 },
  { name: 'يوسف البغدادي', region: 'بغداد', skill: 0.75 },
];

export const GameplayScreen: React.FC = () => {
  const {
    activeSession,
    profile,
    settings,
    navigate,
    startCampaignLevel,
    startGameMode,
    recordQuestionResult,
    completeCampaignLevel,
    recordModeFinish,
    consumeHint,
  } = useGame();

  const { mode, levelNumber = 1 } = activeSession;
  const world = WORLDS.find((w) => levelNumber >= w.startLevel && levelNumber <= w.endLevel) || WORLDS[0];

  // Build questions queue for this session
  const [sessionNonce, setSessionNonce] = useState(0);
  const questions: Proverb[] = useMemo(() => {
    if (mode === 'campaign') {
      return getProverbsForCampaignLevel(levelNumber, settings.preferredCategory);
    }
    if (mode === 'daily') {
      return getSeededProverbs(`daily-${getTodayKey()}`, 7, 1, 4);
    }
    if (mode === 'weekly') {
      return getSeededProverbs(`weekly-${getWeekKey()}`, 12, 2, 5);
    }
    if (mode === 'iq') {
      return getSeededProverbs(`iq-${Date.now()}-${sessionNonce}`, 10, 3, 5);
    }
    if (mode === 'pvp') {
      return getSeededProverbs(`pvp-${Date.now()}-${sessionNonce}`, 5, 1, 4);
    }
    if (mode === 'speed' || mode === 'survival') {
      return getSeededProverbs(`${mode}-${Date.now()}-${sessionNonce}`, 60, 1, 5);
    }
    return getAllProverbs().slice(0, 10);
  }, [mode, levelNumber, settings.preferredCategory, sessionNonce]);

  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [status, setStatus] = useState<QuestionStatus>('answering');
  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Timed / Speed / PvP timers
  const [timeLeft, setTimeLeft] = useState<number>(() => {
    if (mode === 'speed') return 60;
    if (mode === 'pvp' || mode === 'iq') return 20;
    return 25;
  });

  // PvP State
  const rival = useMemo(
    () => PVP_RIVALS[(levelNumber + sessionNonce + profile.pvpMatches) % PVP_RIVALS.length],
    [levelNumber, sessionNonce, profile.pvpMatches],
  );
  const [rivalScore, setRivalScore] = useState(0);

  // Input Method states
  const currentProverb = questions[qIndex] || questions[0];
  const inputMethod: InputMethod = useMemo(() => {
    if (mode === 'speed' || mode === 'survival' || mode === 'pvp') return 'choices';
    if (mode === 'iq') return qIndex % 2 === 0 ? 'choices' : 'typing';
    if (mode === 'daily') {
      const pattern: InputMethod[] = ['choices', 'letters', 'choices', 'typing', 'timed', 'letters', 'choices'];
      return pattern[qIndex % pattern.length];
    }
    if (mode === 'weekly') {
      const pattern: InputMethod[] = ['choices', 'letters', 'typing', 'timed'];
      return pattern[qIndex % pattern.length];
    }
    // Campaign mode rotates input styles by stage and question index
    if (levelNumber % 5 === 0 && qIndex === 2) return 'timed';
    if (qIndex === 0) return 'choices';
    if (qIndex === 1) return levelNumber % 2 === 0 ? 'letters' : 'choices';
    return levelNumber % 3 === 0 ? 'typing' : 'letters';
  }, [mode, levelNumber, qIndex]);

  // 4-choices state
  const shuffledChoices = useMemo(
    () => shuffleOptions(currentProverb, `${mode}-${levelNumber}-${qIndex}-${sessionNonce}`),
    [currentProverb, mode, levelNumber, qIndex, sessionNonce],
  );
  const [eliminatedChoices, setEliminatedChoices] = useState<string[]>([]);
  const [wrongSelectedChoice, setWrongSelectedChoice] = useState<string | null>(null);

  // Letter assembly state
  const targetLetters = useMemo(() => extractAnswerLetters(currentProverb.answer), [currentProverb]);
  const [letterPool, setLetterPool] = useState<string[]>([]);
  const [usedPoolIndices, setUsedPoolIndices] = useState<number[]>([]);
  const [hiddenDecoyIndices, setHiddenDecoyIndices] = useState<number[]>([]);

  // Typing state
  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealedPrefixCount, setRevealedPrefixCount] = useState(0);
  const [typingClue, setTypingClue] = useState<string | null>(null);

  // Meaning hint state
  const [meaningHintVisible, setMeaningHintVisible] = useState(false);

  const typingInputRef = useRef<HTMLInputElement | null>(null);

  // Reset per-question UI state when qIndex or session changes
  useEffect(() => {
    setStatus('answering');
    setEliminatedChoices([]);
    setWrongSelectedChoice(null);
    setTypedAnswer('');
    setRevealedPrefixCount(0);
    setTypingClue(null);
    setMeaningHintVisible(false);
    setUsedPoolIndices([]);
    setHiddenDecoyIndices([]);
    setLetterPool(
      buildLetterPool(
        currentProverb.answer,
        `${currentProverb.id}-${qIndex}-${sessionNonce}`,
        Math.min(5, Math.max(3, 8 - targetLetters.length)),
      ),
    );
    if (mode !== 'speed') {
      if (mode === 'pvp' || mode === 'iq') setTimeLeft(20);
      else if (inputMethod === 'timed') setTimeLeft(22);
      else setTimeLeft(0);
    }
    if (inputMethod === 'typing') {
      setTimeout(() => typingInputRef.current?.focus(), 60);
    }
  }, [qIndex, sessionNonce, currentProverb, inputMethod, mode, targetLetters.length]);

  // Reset full session when levelNumber/mode changes
  useEffect(() => {
    setQIndex(0);
    setHearts(3);
    setSessionScore(0);
    setSessionCoins(0);
    setSessionXP(0);
    setCorrectCount(0);
    setCombo(0);
    setMistakesCount(0);
    setRivalScore(0);
    setIsFinished(false);
    setTimeLeft(mode === 'speed' ? 60 : mode === 'pvp' || mode === 'iq' ? 20 : 25);
  }, [mode, levelNumber]);

  const finishSession = (
    finalScore: number,
    finalCoins: number,
    finalXP: number,
    finalCorrect: number,
    finalMistakes: number,
    finalRivalScore: number,
  ) => {
    setIsFinished(true);
    soundEngine.playLevelComplete();

    if (mode === 'campaign') {
      const passed = finalCorrect >= 2; // At least 2/3 or survived
      if (passed) {
        const stars: 1 | 2 | 3 = finalMistakes === 0 ? 3 : finalMistakes === 1 ? 2 : 1;
        const stageBonusCoins = stars * 10 + 15;
        const stageBonusXP = stars * 15 + 25;
        completeCampaignLevel({
          levelNumber,
          stars,
          score: finalScore,
          bonusCoins: stageBonusCoins,
          bonusXP: stageBonusXP,
        });
        setSessionCoins((c) => c + stageBonusCoins);
        setSessionXP((x) => x + stageBonusXP);
      }
      return;
    }

    const modeTitles: Record<string, string> = {
      daily: 'التحدي اليومي',
      speed: 'تحدي السرعة',
      survival: 'نمط البقاء',
      weekly: 'المسابقة الأسبوعية',
      iq: 'اختبار ذكاء التراث',
      pvp: `مبارزة ضد ${rival.name}`,
    };

    let bonusCoins = 0;
    let bonusXP = 0;
    let iqScore: number | undefined;
    let won: boolean | undefined;
    let pvpDeltaRating: number | undefined;

    if (mode === 'daily') {
      bonusCoins = finalCorrect >= 4 ? 90 : 35;
      bonusXP = finalCorrect * 15 + 40;
    } else if (mode === 'weekly') {
      bonusCoins = finalCorrect * 8 + 40;
      bonusXP = finalCorrect * 15 + 50;
    } else if (mode === 'iq') {
      iqScore = Math.round((finalCorrect / questions.length) * 100);
      bonusCoins = Math.round(iqScore * 0.8);
      bonusXP = iqScore;
    } else if (mode === 'pvp') {
      won = finalScore >= finalRivalScore;
      pvpDeltaRating = won ? 24 : -10;
      bonusCoins = won ? 75 : 20;
      bonusXP = won ? 90 : 35;
    } else {
      bonusCoins = finalCorrect * 4;
      bonusXP = finalCorrect * 8;
    }

    setSessionCoins((c) => c + bonusCoins);
    setSessionXP((x) => x + bonusXP);

    recordModeFinish({
      mode,
      title: modeTitles[mode] || mode,
      score: finalScore,
      correctCount: finalCorrect,
      totalCount: mode === 'speed' || mode === 'survival' ? finalCorrect + finalMistakes : questions.length,
      won,
      bonusCoins,
      bonusXP,
      iqScore,
      pvpDeltaRating,
    });
  };

  // Timer tick effect
  const hasTimer = mode === 'speed' || mode === 'pvp' || mode === 'iq' || inputMethod === 'timed';
  useEffect(() => {
    if (!hasTimer || isFinished) return;
    if (mode !== 'speed' && status !== 'answering' && status !== 'wrong_retry') return;

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (mode === 'speed') {
            finishSession(sessionScore, sessionCoins, sessionXP, correctCount, mistakesCount, rivalScore);
          } else if (status === 'answering' || status === 'wrong_retry') {
            handleTimeoutMiss();
          }
          return 0;
        }
        if (prev <= 6) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hasTimer, isFinished, mode, status, sessionScore, sessionCoins, sessionXP, correctCount, mistakesCount, rivalScore]);

  const handleTimeoutMiss = () => {
    soundEngine.playWrong();
    setCombo(0);
    setMistakesCount((m) => m + 1);
    recordQuestionResult({
      correct: false,
      category: currentProverb.category,
      pointsEarned: 0,
      coinsEarned: 0,
      xpEarned: 0,
    });
    if (mode === 'pvp') {
      const rivalGotIt = Math.random() < rival.skill;
      if (rivalGotIt) setRivalScore((rs) => rs + 22);
    }
    setStatus('revealed_fail');
  };

  const handleCorrectAnswer = () => {
    const nextCombo = combo + 1;
    soundEngine.playCorrect(nextCombo);

    const multiplier = nextCombo >= 5 ? 2 : nextCombo >= 3 ? 1.5 : 1;
    const speedBonus = hasTimer ? Math.min(15, Math.floor(timeLeft / 2)) : 0;
    const basePts = 20 + currentProverb.difficulty * 5 + speedBonus;
    const earnedPts = Math.round(basePts * multiplier);
    const earnedCoins = 8 + (nextCombo >= 3 ? 4 : 0);
    const earnedXP = 15 + currentProverb.difficulty * 4;

    const nextScore = sessionScore + earnedPts;
    const nextCoins = sessionCoins + earnedCoins;
    const nextXP = sessionXP + earnedXP;
    const nextCorrect = correctCount + 1;

    setCombo(nextCombo);
    setSessionScore(nextScore);
    setSessionCoins(nextCoins);
    setSessionXP(nextXP);
    setCorrectCount(nextCorrect);

    if (mode === 'speed' && nextCombo % 3 === 0) {
      setTimeLeft((t) => t + 3);
    }

    if (mode === 'pvp') {
      const rivalGotIt = Math.random() < rival.skill * 0.85;
      if (rivalGotIt) {
        setRivalScore((rs) => rs + 18 + Math.floor(Math.random() * 8));
      }
    }

    recordQuestionResult({
      correct: true,
      category: currentProverb.category,
      pointsEarned: earnedPts,
      coinsEarned: earnedCoins,
      xpEarned: earnedXP,
    });

    if (mode === 'speed') {
      // In speed blitz, advance rapidly after a brief beat
      setStatus('correct');
      window.setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          setQIndex((i) => i + 1);
        } else {
          finishSession(nextScore, nextCoins, nextXP, nextCorrect, mistakesCount, rivalScore);
        }
      }, 650);
    } else {
      setStatus('correct');
    }
  };

  const handleWrongAttempt = (pickedChoice?: string) => {
    soundEngine.playWrong();
    setShakeTrigger(true);
    window.setTimeout(() => setShakeTrigger(false), 420);

    setCombo(0);
    const nextMistakes = mistakesCount + 1;
    setMistakesCount(nextMistakes);
    if (pickedChoice) setWrongSelectedChoice(pickedChoice);

    recordQuestionResult({
      correct: false,
      category: currentProverb.category,
      pointsEarned: 0,
      coinsEarned: 0,
      xpEarned: 0,
    });

    if (mode === 'speed') {
      // Quick flash then move to next proverb
      setStatus('wrong_retry');
      window.setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          setQIndex((i) => i + 1);
        } else {
          finishSession(sessionScore, sessionCoins, sessionXP, correctCount, nextMistakes, rivalScore);
        }
      }, 650);
      return;
    }

    if (mode === 'survival') {
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts <= 0) {
        setStatus('revealed_fail');
        window.setTimeout(() => {
          finishSession(sessionScore, sessionCoins, sessionXP, correctCount, nextMistakes, rivalScore);
        }, 1100);
      } else {
        setStatus('wrong_retry');
      }
      return;
    }

    if (mode === 'pvp') {
      setRivalScore((rs) => rs + 22);
      setStatus('revealed_fail');
      return;
    }

    // Campaign / Daily / Weekly / IQ: allow retry with hearts
    const nextHearts = hearts - 1;
    setHearts(nextHearts);
    if (nextHearts <= 0) {
      setStatus('revealed_fail');
    } else {
      setStatus('wrong_retry');
    }
  };

  const handleSelectChoice = (choice: string) => {
    if (status === 'correct' || status === 'revealed_fail') return;
    if (choice === currentProverb.answer) {
      handleCorrectAnswer();
    } else {
      handleWrongAttempt(choice);
    }
  };

  const handlePickLetter = (poolIdx: number) => {
    if (status === 'correct' || status === 'revealed_fail') return;
    if (usedPoolIndices.includes(poolIdx)) return;
    soundEngine.playTap();
    const nextUsed = [...usedPoolIndices, poolIdx];
    setUsedPoolIndices(nextUsed);

    if (nextUsed.length === targetLetters.length) {
      const formed = nextUsed.map((i) => letterPool[i]).join('');
      if (isArabicAnswerCorrect(formed, currentProverb.answer)) {
        handleCorrectAnswer();
      } else {
        handleWrongAttempt();
      }
    }
  };

  const handleRemoveLetter = (slotIdx: number) => {
    if (status === 'correct' || status === 'revealed_fail') return;
    soundEngine.playTap();
    setUsedPoolIndices((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleSubmitTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'correct' || status === 'revealed_fail') return;
    if (!typedAnswer.trim()) return;
    if (isArabicAnswerCorrect(typedAnswer, currentProverb.answer)) {
      handleCorrectAnswer();
    } else {
      handleWrongAttempt();
    }
  };

  const handleAdvance = () => {
    soundEngine.playTap();
    if (mode === 'campaign' && hearts <= 0 && status === 'revealed_fail') {
      finishSession(sessionScore, sessionCoins, sessionXP, correctCount, mistakesCount, rivalScore);
      return;
    }
    if (qIndex + 1 >= questions.length) {
      finishSession(sessionScore, sessionCoins, sessionXP, correctCount, mistakesCount, rivalScore);
    } else {
      setQIndex((i) => i + 1);
    }
  };

  // Keyboard shortcuts for 4-choice mode (1-4) and Enter to advance after answer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFinished) return;
      if ((status === 'correct' || status === 'revealed_fail') && e.key === 'Enter' && mode !== 'speed') {
        e.preventDefault();
        handleAdvance();
        return;
      }
      if (inputMethod === 'choices' && (status === 'answering' || status === 'wrong_retry')) {
        const num = Number(e.key);
        if (num >= 1 && num <= 4) {
          const opt = shuffledChoices[num - 1];
          if (opt && !eliminatedChoices.includes(opt)) {
            handleSelectChoice(opt);
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFinished, status, inputMethod, shuffledChoices, eliminatedChoices, mode]);

  // 4 Working Hints handler
  const handleUseHint = (hint: HintType) => {
    if (status === 'correct' || status === 'revealed_fail') return;
    if (hint === 'show_meaning' && meaningHintVisible) return;

    const ok = consumeHint(hint);
    if (!ok) return;

    if (hint === 'show_meaning') {
      setMeaningHintVisible(true);
      return;
    }

    if (hint === 'solve_full') {
      if (inputMethod === 'typing') {
        setTypedAnswer(currentProverb.answer);
      }
      handleCorrectAnswer();
      return;
    }

    if (hint === 'reveal_letter') {
      if (inputMethod === 'letters') {
        const nextSlot = usedPoolIndices.length;
        if (nextSlot < targetLetters.length) {
          const neededChar = targetLetters[nextSlot];
          const foundIdx = letterPool.findIndex(
            (ch, idx) => ch === neededChar && !usedPoolIndices.includes(idx) && !hiddenDecoyIndices.includes(idx),
          );
          if (foundIdx !== -1) {
            handlePickLetter(foundIdx);
          }
        }
      } else {
        const nextCount = Math.min(targetLetters.length, revealedPrefixCount + 1);
        setRevealedPrefixCount(nextCount);
        const prefix = targetLetters.slice(0, nextCount).join('');
        setTypingClue(`تبدأ الإجابة بـ: «${prefix}...» (${targetLetters.length} أحرف)`);
      }
      return;
    }

    if (hint === 'remove_wrong') {
      if (inputMethod === 'choices') {
        const wrongRemaining = shuffledChoices.filter(
          (c) => c !== currentProverb.answer && !eliminatedChoices.includes(c),
        );
        const toRemove = wrongRemaining.slice(0, 2);
        if (toRemove.length > 0) {
          setEliminatedChoices((prev) => [...prev, ...toRemove]);
        }
      } else if (inputMethod === 'letters') {
        // Hide decoy indices that are not needed
        const neededCounts: Record<string, number> = {};
        targetLetters.forEach((ch) => {
          neededCounts[ch] = (neededCounts[ch] || 0) + 1;
        });
        const keptForAnswer = new Set<number>();
        letterPool.forEach((ch, idx) => {
          if (neededCounts[ch] && neededCounts[ch] > 0) {
            keptForAnswer.add(idx);
            neededCounts[ch] -= 1;
          }
        });
        const decoyIndices = letterPool
          .map((_, idx) => idx)
          .filter((idx) => !keptForAnswer.has(idx) && !usedPoolIndices.includes(idx));
        setHiddenDecoyIndices(decoyIndices);
      } else {
        setTypingClue(
          `عدد حروف الإجابة: ${targetLetters.length} أحرف · الحرف الأخير: «${targetLetters[targetLetters.length - 1]}»`,
        );
      }
    }
  };

  // Card skin styling from Store
  const getCardStyleClasses = () => {
    switch (profile.equippedCardStyle) {
      case 'card_velvet':
        return 'bg-gradient-to-br from-purple-950 via-[#1E1442] to-indigo-950 text-amber-50 border-amber-400/50';
      case 'card_emerald':
        return 'bg-gradient-to-br from-emerald-950 via-[#064E3B] to-teal-950 text-emerald-50 border-emerald-400/50';
      case 'card_gold':
        return 'bg-gradient-to-br from-amber-50 via-[#FEF3C7] to-orange-50 dark:from-[#291C07] dark:via-[#1F1506] dark:to-[#2B1906] text-amber-950 dark:text-amber-100 border-amber-500/70';
      default:
        return 'bg-white/95 dark:bg-[#141A36]/95 border-amber-500/30';
    }
  };

  const restartCurrentSession = () => {
    soundEngine.playTap();
    setSessionNonce((n) => n + 1);
    setQIndex(0);
    setHearts(3);
    setSessionScore(0);
    setSessionCoins(0);
    setSessionXP(0);
    setCorrectCount(0);
    setCombo(0);
    setMistakesCount(0);
    setRivalScore(0);
    setIsFinished(false);
    setTimeLeft(mode === 'speed' ? 60 : mode === 'pvp' || mode === 'iq' ? 20 : 25);
  };

  // --- RESULT SCREEN ---
  if (isFinished) {
    const campaignPassed = mode === 'campaign' && correctCount >= 2;
    const starsEarned: 1 | 2 | 3 = mistakesCount === 0 ? 3 : mistakesCount === 1 ? 2 : 1;
    const pvpWon = mode === 'pvp' && sessionScore >= rivalScore;
    const iqPercent = mode === 'iq' ? Math.round((correctCount / questions.length) * 100) : 0;

    return (
      <div className="max-w-xl mx-auto py-6 animate-pop">
        <div className="rounded-3xl bg-white/95 dark:bg-[#141A36]/95 border border-amber-500/40 p-7 sm:p-9 text-center shadow-2xl space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-lg">
            <Award className="w-9 h-9" />
          </div>

          <div>
            <h1 className="font-proverb text-3xl font-bold text-purple-950 dark:text-amber-300">
              {mode === 'campaign'
                ? campaignPassed
                  ? `أحسنت! أتممت المرحلة ${levelNumber}`
                  : `حاول مجدداً في المرحلة ${levelNumber}`
                : mode === 'pvp'
                ? pvpWon
                  ? 'انتصار مستحق في المبارزة!'
                  : 'انتهت المبارزة!'
                : mode === 'iq'
                ? `تقييم ذكاء التراث: ${iqPercent}%`
                : 'ملخص الجولة'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {mode === 'campaign'
                ? `${world.subtitle}: ${world.title}`
                : mode === 'pvp'
                ? `منافستك ضد ${rival.name} (${rival.region})`
                : 'تم حفظ نتيجتك وتقدمك تلقائياً'}
            </p>
          </div>

          {/* Stars for Campaign */}
          {mode === 'campaign' && campaignPassed && (
            <div className="flex items-center justify-center gap-3 py-1">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-10 h-10 ${
                    s <= starsEarned
                      ? 'text-amber-400 fill-amber-400 drop-shadow'
                      : 'text-slate-300 dark:text-slate-700'
                  }`}
                />
              ))}
            </div>
          )}

          {/* PvP Score Comparison */}
          {mode === 'pvp' && (
            <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-[#0D132B] p-4 rounded-2xl border border-slate-200 dark:border-indigo-900/60 tabular-nums">
              <div>
                <div className="text-xs text-slate-500">نقاطك</div>
                <div className="text-2xl font-extrabold text-purple-800 dark:text-amber-300">{sessionScore}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{rival.name}</div>
                <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">{rivalScore}</div>
              </div>
            </div>
          )}

          {/* Summary Metrics */}
          <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0D132B] border border-slate-200/80 dark:border-indigo-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">النقاط</div>
              <div className="text-xl font-extrabold text-purple-900 dark:text-amber-300 mt-0.5">
                {sessionScore}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0D132B] border border-slate-200/80 dark:border-indigo-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">العملات</div>
              <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                +{sessionCoins}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0D132B] border border-slate-200/80 dark:border-indigo-900/60">
              <div className="text-xs text-slate-500 dark:text-slate-400">الإجابات</div>
              <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {correctCount}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {mode === 'campaign' && campaignPassed && levelNumber < 500 && (
              <button
                onClick={() => startCampaignLevel(levelNumber + 1)}
                className="btn-3d flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-l from-purple-700 to-indigo-700 text-white font-bold border-b-4 border-purple-950 whitespace-nowrap"
              >
                المرحلة التالية ({levelNumber + 1})
              </button>
            )}
            <button
              onClick={restartCurrentSession}
              className="btn-3d flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-500 text-slate-950 font-bold border-b-4 border-orange-700 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>العب مجدداً</span>
            </button>
            <button
              onClick={() => navigate(mode === 'campaign' ? 'level_map' : 'modes')}
              className="py-3.5 px-5 rounded-xl bg-slate-100 dark:bg-[#0E142E] border border-slate-300 dark:border-indigo-800 font-bold text-sm whitespace-nowrap"
            >
              {mode === 'campaign' ? 'خريطة المراحل' : 'أنماط اللعب'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- ACTIVE QUESTION VIEW ---
  const modeHeaderLabel =
    mode === 'campaign'
      ? `المرحلة ${levelNumber} · ${world.title}`
      : mode === 'daily'
      ? 'التحدي اليومي'
      : mode === 'speed'
      ? 'تحدي السرعة'
      : mode === 'survival'
      ? 'نمط البقاء'
      : mode === 'weekly'
      ? 'المسابقة الأسبوعية'
      : mode === 'iq'
      ? 'اختبار ذكاء التراث'
      : `مبارزة ضد ${rival.name}`;

  const promptParts = currentProverb.promptText.split('....');

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Gameplay Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 dark:bg-[#141A36]/90 border border-slate-200 dark:border-indigo-900/60 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(mode === 'campaign' ? 'level_map' : 'modes')}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#0E142E] flex items-center justify-center hover:bg-slate-200 dark:hover:bg-indigo-900"
            aria-label="خروج"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <div>
            <div className="text-xs font-bold text-purple-800 dark:text-amber-300">
              {modeHeaderLabel}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {mode === 'speed' || mode === 'survival'
                ? `تم حل: ${correctCount}`
                : `السؤال ${qIndex + 1} من ${questions.length}`}
              {combo >= 2 && ` · سلسلة ×${combo}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 tabular-nums">
          {/* Hearts */}
          {mode !== 'speed' && mode !== 'pvp' && (
            <div className="flex items-center gap-1" aria-label="المحاولات المتبقية">
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  className={`w-4 h-4 ${
                    h <= hearts
                      ? 'text-rose-500 fill-rose-500'
                      : 'text-slate-300 dark:text-slate-700'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Timer */}
          {hasTimer && (
            <div
              className={`flex items-center gap-1.5 font-bold text-sm ${
                timeLeft <= 6 ? 'text-rose-500' : 'text-amber-600 dark:text-amber-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft} ث</span>
            </div>
          )}

          {/* Session Score */}
          <div className="flex items-center gap-1 font-bold text-sm text-purple-900 dark:text-amber-200">
            <Flame className="w-4 h-4 text-orange-500" />
            <span>{sessionScore}</span>
          </div>
        </div>
      </div>

      {/* PvP Live Score Strip */}
      {mode === 'pvp' && (
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 rounded-xl bg-indigo-950/90 text-white text-xs font-bold tabular-nums border border-indigo-700/60">
          <span className="flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-amber-300" />
            أنت: {sessionScore}
          </span>
          <span className="text-slate-300">الجولة {qIndex + 1} / {questions.length}</span>
          <span>
            {rival.name}: {rivalScore}
          </span>
        </div>
      )}

      {/* Main Proverb Card */}
      <div
        className={`relative rounded-3xl border-2 p-6 sm:p-9 shadow-xl transition-transform ${getCardStyleClasses()} ${
          shakeTrigger ? 'animate-shake' : ''
        }`}
      >
        {/* Confetti Particles on Correct */}
        {status === 'correct' && (
          <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center gap-6 overflow-hidden">
            {[0, 1, 2, 3, 4].map((i) => (
              <Sparkles
                key={i}
                className="w-6 h-6 text-amber-400 animate-confetti"
                style={{ animationDelay: `${i * 70}ms` }}
              />
            ))}
          </div>
        )}

        {/* Unboxed Metadata Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs opacity-80 mb-5">
          <div>
            <span>{currentProverb.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{currentProverb.region}</span>
          </div>
          <div>
            <span>
              {inputMethod === 'choices'
                ? 'اختر الإجابة الصحيحة'
                : inputMethod === 'letters'
                ? 'رتب حروف الإجابة'
                : inputMethod === 'typing'
                ? 'اكتب الكلمة المفقودة'
                : 'تحدي الوقت'}
            </span>
          </div>
        </div>

        {/* Proverb Text Display */}
        <div className="text-center py-4 sm:py-6">
          <p className="font-proverb text-2xl sm:text-4xl font-bold leading-relaxed tracking-wide">
            <span>«{promptParts[0]}</span>
            <span
              className={`inline-block min-w-[84px] mx-1 px-3 py-0.5 rounded-xl border-b-2 ${
                status === 'correct'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300'
                  : status === 'revealed_fail'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300'
                  : 'bg-purple-500/10 dark:bg-amber-400/10 border-purple-500 dark:border-amber-400 text-purple-800 dark:text-amber-300'
              }`}
            >
              {status === 'correct' || status === 'revealed_fail'
                ? currentProverb.answer
                : inputMethod === 'letters' && usedPoolIndices.length > 0
                ? usedPoolIndices.map((idx) => letterPool[idx]).join('')
                : revealedPrefixCount > 0
                ? `${targetLetters.slice(0, revealedPrefixCount).join('')}...`
                : '....'}
            </span>
            <span>{promptParts[1] || ''}»</span>
          </p>
        </div>

        {/* Optional Meaning Hint / Typing Clue */}
        {(meaningHintVisible || typingClue) && status === 'answering' && (
          <div className="mt-2 mb-4 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-sm text-center space-y-1">
            {meaningHintVisible && (
              <p>
                <span className="font-bold">تلميح المعنى: </span>
                {currentProverb.meaning}
              </p>
            )}
            {typingClue && <p className="font-semibold text-purple-900 dark:text-amber-200">{typingClue}</p>}
          </div>
        )}

        {/* Wrong Retry Feedback Banner */}
        {status === 'wrong_retry' && mode !== 'speed' && (
          <div className="mb-4 flex items-center justify-center gap-2 text-sm font-bold text-rose-600 dark:text-rose-400">
            <XCircle className="w-4 h-4" />
            <span>إجابة غير صحيحة، حاول مرة أخرى أو استعن بتلميح!</span>
          </div>
        )}

        {/* --- INPUT AREA --- */}
        {status !== 'correct' && status !== 'revealed_fail' && (
          <div className="mt-4">
            {/* 1. Four Choices */}
            {inputMethod === 'choices' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {shuffledChoices.map((choice, idx) => {
                  const eliminated = eliminatedChoices.includes(choice);
                  const isWrongPicked = wrongSelectedChoice === choice;
                  return (
                    <button
                      key={choice}
                      disabled={eliminated}
                      onClick={() => handleSelectChoice(choice)}
                      className={`btn-3d min-h-[54px] px-5 py-3.5 rounded-2xl font-bold text-base sm:text-lg border-b-4 transition-all flex items-center justify-between gap-3 ${
                        eliminated
                          ? 'opacity-25 cursor-not-allowed bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                          : isWrongPicked
                          ? 'bg-rose-100 dark:bg-rose-950/60 border-rose-500 text-rose-700 dark:text-rose-300'
                          : 'bg-slate-50 dark:bg-[#0D132C] hover:bg-purple-50 dark:hover:bg-indigo-900/70 border-slate-300 dark:border-indigo-800 text-inherit'
                      }`}
                    >
                      <span className="font-proverb text-xl">{choice}</span>
                      <span className="text-xs opacity-50 tabular-nums">{idx + 1}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 2. Letter Assembly */}
            {inputMethod === 'letters' && (
              <div className="space-y-4">
                {/* Answer Slots */}
                <div className="flex flex-wrap items-center justify-center gap-2" dir="rtl">
                  {targetLetters.map((_, slotIdx) => {
                    const poolIdx = usedPoolIndices[slotIdx];
                    const char = typeof poolIdx === 'number' ? letterPool[poolIdx] : '';
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => (char ? handleRemoveLetter(slotIdx) : undefined)}
                        className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl font-proverb text-2xl font-bold border-2 flex items-center justify-center transition-all ${
                          char
                            ? 'bg-purple-700 text-white border-amber-400 shadow-md'
                            : 'bg-slate-100/80 dark:bg-[#0D132C] border-dashed border-slate-300 dark:border-indigo-700'
                        }`}
                      >
                        {char}
                      </button>
                    );
                  })}
                  {usedPoolIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setUsedPoolIndices([])}
                      aria-label="مسح الحروف"
                      className="w-11 h-11 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Available Letter Tiles */}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  {letterPool.map((ch, idx) => {
                    const isUsed = usedPoolIndices.includes(idx);
                    const isHidden = hiddenDecoyIndices.includes(idx);
                    if (isHidden) return null;
                    return (
                      <button
                        key={`${ch}-${idx}`}
                        type="button"
                        disabled={isUsed}
                        onClick={() => handlePickLetter(idx)}
                        className={`btn-3d w-12 h-12 sm:w-13 sm:h-13 rounded-xl font-proverb text-2xl font-bold border-b-4 transition-all ${
                          isUsed
                            ? 'opacity-25 bg-slate-200 dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-not-allowed'
                            : 'bg-amber-100 dark:bg-indigo-900/80 hover:bg-amber-200 dark:hover:bg-indigo-800 border-amber-400 dark:border-indigo-950 text-purple-950 dark:text-amber-200'
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Keyboard Typing (and Timed Typing) */}
            {(inputMethod === 'typing' || inputMethod === 'timed') && (
              <form onSubmit={handleSubmitTyped} className="space-y-3 max-w-md mx-auto">
                <div className="flex gap-2">
                  <input
                    ref={typingInputRef}
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder="اكتب الإجابة هنا..."
                    className="flex-1 px-4 py-3.5 rounded-xl bg-slate-50 dark:bg-[#0D132C] border-2 border-slate-300 dark:border-indigo-700 text-lg font-bold text-center focus:outline-none focus:border-purple-600 dark:focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="btn-3d px-6 py-3.5 rounded-xl bg-gradient-to-l from-purple-700 to-indigo-700 text-white font-bold border-b-4 border-purple-950 whitespace-nowrap"
                  >
                    تحقق
                  </button>
                </div>
                {inputMethod === 'timed' && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <span className="text-xs opacity-70">مساعدة سريعة:</span>
                    {shuffledChoices.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handleSelectChoice(c)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0D132C] border border-slate-300 dark:border-indigo-800 text-xs font-bold hover:border-amber-400"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* --- POST-ANSWER EXPLANATION & CELEBRATION --- */}
        {(status === 'correct' || status === 'revealed_fail') && (
          <div className="mt-5 pt-5 border-t border-slate-200/80 dark:border-indigo-800/60 space-y-4 animate-pop">
            <div className="flex items-center justify-center gap-2 font-bold text-lg">
              {status === 'correct' ? (
                <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                  إجابة صحيحة! أحسنت
                </span>
              ) : (
                <span className="flex items-center gap-2 text-amber-600 dark:text-amber-300">
                  <HelpCircle className="w-6 h-6" />
                  الإجابة الصحيحة هي: «{currentProverb.answer}»
                </span>
              )}
            </div>

            <div className="rounded-2xl bg-slate-50/90 dark:bg-[#0C1127]/90 border border-slate-200 dark:border-indigo-900/60 p-4 space-y-2 text-right">
              <div className="flex items-center gap-2 text-xs font-bold text-purple-800 dark:text-amber-300">
                <BookOpen className="w-4 h-4" />
                <span>معنى المثل ومصدره</span>
              </div>
              <p className="text-sm leading-relaxed">{currentProverb.meaning}</p>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                المصدر: {currentProverb.source} · {currentProverb.region}
              </div>
            </div>

            {mode !== 'speed' && (
              <button
                onClick={handleAdvance}
                className="btn-3d w-full py-3.5 px-6 rounded-xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-base border-b-4 border-orange-700 whitespace-nowrap"
              >
                {qIndex + 1 >= questions.length || (mode === 'campaign' && hearts <= 0)
                  ? 'عرض النتيجة'
                  : 'السؤال التالي'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4 Working Hints Bar */}
      {status !== 'correct' && status !== 'revealed_fail' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              {
                key: 'reveal_letter' as HintType,
                label: 'كشف حرف',
                icon: <Lightbulb className="w-4 h-4 text-amber-500" />,
              },
              {
                key: 'remove_wrong' as HintType,
                label: 'حذف الخطأ',
                icon: <Eye className="w-4 h-4 text-purple-500" />,
              },
              {
                key: 'show_meaning' as HintType,
                label: 'معنى المثل',
                icon: <BookOpen className="w-4 h-4 text-emerald-500" />,
              },
              {
                key: 'solve_full' as HintType,
                label: 'حل السؤال',
                icon: <Wand2 className="w-4 h-4 text-orange-500" />,
              },
            ] as const
          ).map((h) => {
            const stock = profile.hints[h.key];
            const cost = HINT_PRICES[h.key];
            return (
              <button
                key={h.key}
                type="button"
                onClick={() => handleUseHint(h.key)}
                className="btn-3d flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl bg-white/95 dark:bg-[#141A36]/95 border border-slate-200 dark:border-indigo-900/60 hover:border-amber-400 text-xs font-bold min-h-[46px]"
              >
                <span className="flex items-center gap-1.5">
                  {h.icon}
                  <span>{h.label}</span>
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-300 flex items-center gap-1">
                  {stock > 0 ? (
                    <span>×{stock}</span>
                  ) : (
                    <>
                      <Coins className="w-3.5 h-3.5 text-amber-500" />
                      <span>{cost}</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
