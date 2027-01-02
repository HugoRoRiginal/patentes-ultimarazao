import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Layers,
  RotateCcw,
  Share2,
  Timer,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { APP_OFFICIAL_ORIGIN } from '../data/community';
import type {
  ForceCountry,
  ForceId,
  QuizMode,
  Rank,
  RankCategory,
  UserProgress,
} from '../types/ranks';
import { COUNTRY_META, COUNTRY_ORDER, FORCE_MAP, FORCES_BY_COUNTRY } from '../data/forces';
import { getEquivalentRanks, RANKS } from '../data/ranks';
import { getUserRankStatus } from '../data/progression';
import { shareOrDownloadQuizCard } from '../utils/shareQuizCard';
import { getDailyChallenge, getLocalDateKey, getYesterdayDateKey } from '../utils/dailyChallenge';
import { playAnswerFeedback, type FeedbackPrefs } from '../utils/feedback';
import { RankInsignia } from './RankInsignia';
import { FlashcardsView } from './FlashcardsView';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { RankOrderGame } from './games/RankOrderGame';
import { RankBattleGame } from './games/RankBattleGame';
import { ForceGuessGame } from './games/ForceGuessGame';
import { TrueFalseGame } from './games/TrueFalseGame';
import { WhoAmIGame } from './games/WhoAmIGame';
import { AcronymBingoGame } from './games/AcronymBingoGame';
import { MiniGamesSection } from './games/MiniGamesSection';
import type { MiniGameId } from './games/miniGameStorage';
import { useI18n } from '../i18n/I18nContext';
import { localizeForce, localizeSubCategory } from '../i18n/contentTranslations';
import { isUserPollAdmin, subscribePollAuth } from '../services/polls';
import type { TranslationKey } from '../i18n/translations';

const loadTetrisGame = () => import('./games/TetrisTaticoGame');
const loadPinballGame = () => import('./games/PinballTaticoGame');

const TetrisTaticoGame = React.lazy(() =>
  loadTetrisGame().then((m) => ({ default: m.TetrisTaticoGame }))
);
const PinballTaticoGame = React.lazy(() =>
  loadPinballGame().then((m) => ({ default: m.PinballTaticoGame }))
);

interface QuizViewProps {
  progress: UserProgress;
  feedbackPrefs: FeedbackPrefs;
  onChangeFeedbackPrefs: (next: FeedbackPrefs) => void;
  onRecordResult: (payload: {
    mode: QuizMode;
    score: number;
    maxStreak: number;
    total: number;
  }) => void;
  onRecordDailyChallenge: (payload: {
    dateKey: string;
    isCorrect: boolean;
    rankId: string;
  }) => void;
  onRecordMistake: (rankId: string) => void;
  onRecordCorrectRank: (rankId: string) => void;
  onMarkFlashcardKnown: (rankId: string) => void;
}

interface QuizQuestion {
  kind: 'insignia' | 'equivalence' | 'superior';
  target: Rank;
  options: Rank[];
  correctId: string;
  correctRank?: Rank;
  lowerRank?: Rank;
  isDuel?: boolean;
}

const ROUND_LENGTH = 10;
const TIME_ATTACK_SECONDS = 60;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type TranslateFn = (key: TranslationKey, vars?: Record<string, string | number>) => string;

function formatQuestionText(
  q: QuizQuestion,
  t: TranslateFn
): { promptLabel: string; explanation: string } {
  const targetForceShort = FORCE_MAP[q.target.forceId].shortName;

  if (q.kind === 'superior' && q.lowerRank) {
    const lowerForceShort = FORCE_MAP[q.lowerRank.forceId].shortName;
    const sameForce = q.target.forceId === q.lowerRank.forceId;
    return {
      promptLabel: sameForce
        ? t('quiz.promptSuperiorSame', { force: targetForceShort })
        : t('quiz.promptSuperiorDiff'),
      explanation: t('quiz.explSuperior', {
        higher: q.target.shortName || q.target.name,
        higherForce: `${targetForceShort}${q.target.natoCode ? ` · ${q.target.natoCode}` : ''}`,
        lower: q.lowerRank.shortName || q.lowerRank.name,
        lowerForce: `${lowerForceShort}${q.lowerRank.natoCode ? ` · ${q.lowerRank.natoCode}` : ''}`,
      }),
    };
  }

  if (q.kind === 'equivalence' && q.correctRank) {
    const correctForceShort = FORCE_MAP[q.correctRank.forceId].shortName;
    return {
      promptLabel: t('quiz.promptEquivalence', { force: correctForceShort }),
      explanation: t('quiz.explEquivalence', {
        target: q.target.shortName || q.target.name,
        targetForce: targetForceShort,
        correct: q.correctRank.shortName || q.correctRank.name,
        correctForce: correctForceShort,
      }),
    };
  }

  return {
    promptLabel: t('quiz.promptInsignia', { force: targetForceShort }),
    explanation: `${q.target.name}${q.target.natoCode ? ` (${q.target.natoCode})` : ''} — ${q.target.roleSummary}`,
  };
}

function makeInsigniaQuestion(target: Rank): QuizQuestion {
  const sameForce = RANKS.filter((r) => r.forceId === target.forceId && r.id !== target.id);
  const distractors = shuffle(sameForce).slice(0, 3);
  return {
    kind: 'insignia',
    target,
    options: shuffle([target, ...distractors]),
    correctId: target.id,
  };
}

function filterPool(
  countryFilter: 'all' | ForceCountry,
  forceFilter: 'all' | ForceId,
  categoryFilter: 'all' | RankCategory
): Rank[] {
  return RANKS.filter((r) => {
    if (countryFilter !== 'all' && FORCE_MAP[r.forceId].country !== countryFilter) return false;
    if (forceFilter !== 'all' && r.forceId !== forceFilter) return false;
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    return true;
  });
}

function buildDuelQuestions(pool: Rank[]): QuizQuestion[] {
  if (pool.length < 2) return [];
  const shuffledPool = shuffle(pool);
  const questions: QuizQuestion[] = [];
  const usedPairs = new Set<string>();

  for (let attempt = 0; attempt < 250 && questions.length < ROUND_LENGTH; attempt++) {
    const first = shuffledPool[attempt % shuffledPool.length];
    const candidates = pool.filter(
      (r) => r.id !== first.id && Math.abs(r.tier - first.tier) >= 3
    );
    if (candidates.length === 0) continue;

    // Prefer somewhat challenging close comparisons 60% of the time
    const closeCandidates = candidates.filter((r) => Math.abs(r.tier - first.tier) <= 32);
    const pickFrom =
      closeCandidates.length > 0 && Math.random() < 0.6 ? closeCandidates : candidates;
    const second = pickFrom[Math.floor(Math.random() * pickFrom.length)];
    const pairKey = [first.id, second.id].sort().join('|');
    if (usedPairs.has(pairKey)) continue;
    usedPairs.add(pairKey);

    const higher = first.tier > second.tier ? first : second;
    const lower = first.tier > second.tier ? second : first;
    const ordered = Math.random() < 0.5 ? [first, second] : [second, first];

    questions.push({
      kind: 'superior',
      target: higher,
      lowerRank: lower,
      options: ordered,
      correctId: higher.id,
      isDuel: true,
    });
  }

  return questions;
}

function buildRound(
  mode: QuizMode,
  countryFilter: 'all' | ForceCountry,
  forceFilter: 'all' | ForceId,
  categoryFilter: 'all' | RankCategory,
  missedCounts: Record<string, number>,
  favorites: string[]
): QuizQuestion[] {
  const pool = filterPool(countryFilter, forceFilter, categoryFilter);

  if (mode === 'favorites') {
    const favRanks = favorites
      .map((id) => RANKS.find((r) => r.id === id))
      .filter((r): r is Rank => Boolean(r));
    return shuffle(favRanks).slice(0, ROUND_LENGTH).map((r) => makeInsigniaQuestion(r));
  }

  if (mode === 'superior') {
    return buildDuelQuestions(pool);
  }

  if (mode === 'review-weak') {
    const weakRanks = Object.entries(missedCounts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => RANKS.find((r) => r.id === id))
      .filter((r): r is Rank => Boolean(r));
    const chosen = shuffle(weakRanks.length > 0 ? weakRanks : pool).slice(0, ROUND_LENGTH);
    return chosen.map((r) => makeInsigniaQuestion(r));
  }

  if (mode === 'equivalence') {
    const eligible = shuffle(pool.filter((r) => getEquivalentRanks(r).length > 0)).slice(
      0,
      ROUND_LENGTH
    );

    return eligible.map((target) => {
      const equivs = getEquivalentRanks(target);
      const correct = equivs[Math.floor(Math.random() * equivs.length)];
      const distractors = shuffle(
        RANKS.filter((r) => r.forceId === correct.forceId && r.id !== correct.id)
      ).slice(0, 3);
      return {
        kind: 'equivalence',
        target,
        correctRank: correct,
        options: shuffle([correct, ...distractors]),
        correctId: correct.id,
      };
    });
  }

  if (mode === 'sudden-death' || mode === 'time-attack') {
    return shuffle(pool).map((r) => makeInsigniaQuestion(r));
  }

  const targets = shuffle(pool).slice(0, Math.min(ROUND_LENGTH, pool.length));
  return targets.map((r) => makeInsigniaQuestion(r));
}

type MainQuizMode = Exclude<QuizMode, 'review-weak' | 'favorites'>;

const MODE_CARD_KEYS: Array<{
  id: MainQuizMode;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  tagKey: TranslationKey;
}> = [
  {
    id: 'insignia',
    titleKey: 'quiz.mode.insignia.title',
    descKey: 'quiz.mode.insignia.desc',
    tagKey: 'quiz.mode.insignia.tag',
  },
  {
    id: 'equivalence',
    titleKey: 'quiz.mode.equivalence.title',
    descKey: 'quiz.mode.equivalence.desc',
    tagKey: 'quiz.mode.equivalence.tag',
  },
  {
    id: 'superior',
    titleKey: 'quiz.mode.superior.title',
    descKey: 'quiz.mode.superior.desc',
    tagKey: 'quiz.mode.superior.tag',
  },
  {
    id: 'sudden-death',
    titleKey: 'quiz.mode.sudden-death.title',
    descKey: 'quiz.mode.sudden-death.desc',
    tagKey: 'quiz.mode.sudden-death.tag',
  },
  {
    id: 'time-attack',
    titleKey: 'quiz.mode.time-attack.title',
    descKey: 'quiz.mode.time-attack.desc',
    tagKey: 'quiz.mode.time-attack.tag',
  },
];

export const QuizView: React.FC<QuizViewProps> = ({
  progress,
  feedbackPrefs,
  onChangeFeedbackPrefs,
  onRecordResult,
  onRecordDailyChallenge,
  onRecordMistake,
  onRecordCorrectRank,
  onMarkFlashcardKnown,
}) => {
  const { t, lang, countryName } = useI18n();
  const [selectedMode, setSelectedMode] = useState<MainQuizMode>('insignia');
  const [activeMode, setActiveMode] = useState<QuizMode>('insignia');
  const [countryFilter, setCountryFilter] = useState<'all' | ForceCountry>('all');
  const [forceFilter, setForceFilter] = useState<'all' | ForceId>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | RankCategory>('all');
  const [showFlashcards, setShowFlashcards] = useState(false);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);
  const [dailyChoiceId, setDailyChoiceId] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIME_ATTACK_SECONDS);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [challengeCopied, setChallengeCopied] = useState(false);
  const [isFounderAdmin, setIsFounderAdmin] = useState(false);

  useEffect(() => subscribePollAuth((user) => setIsFounderAdmin(isUserPollAdmin(user))), []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadTetrisGame();
      void loadPinballGame();
    }, 150);
    return () => window.clearTimeout(id);
  }, []);

  const resultRecordedRef = useRef(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const scoreRef = useRef(0);
  const maxStreakRef = useRef(0);
  const answeredRef = useRef(0);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    maxStreakRef.current = maxStreak;
  }, [maxStreak]);
  useEffect(() => {
    answeredRef.current = answeredCount;
  }, [answeredCount]);

  const clearAutoAdvance = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAutoAdvance(), []);

  const weakCount = useMemo(
    () => Object.values(progress.missedCounts || {}).filter((c) => c > 0).length,
    [progress.missedCounts]
  );

  const accuracy = useMemo(() => {
    if (progress.totalAnswered === 0) return 0;
    return Math.round((progress.totalCorrect / progress.totalAnswered) * 100);
  }, [progress.totalCorrect, progress.totalAnswered]);

  const rankStatus = useMemo(
    () => getUserRankStatus(progress.totalCorrect),
    [progress.totalCorrect]
  );

  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();
  const dailyChallenge = useMemo(() => getDailyChallenge(todayKey, lang), [todayKey, lang]);
  const dailyCompleted = progress.dailyLastDate === todayKey;
  const activeDailyStreak =
    progress.dailyLastDate === todayKey || progress.dailyLastDate === yesterdayKey
      ? progress.dailyStreak
      : 0;

  const availablePool = useMemo(
    () => filterPool(countryFilter, forceFilter, categoryFilter),
    [countryFilter, forceFilter, categoryFilter]
  );
  const eligibleCount = useMemo(() => {
    if (selectedMode === 'equivalence') {
      return availablePool.filter((r) => getEquivalentRanks(r).length > 0).length;
    }
    if (selectedMode === 'superior') {
      const tiers = new Set(availablePool.map((r) => r.tier));
      return availablePool.length >= 2 && tiers.size >= 2 ? availablePool.length : 0;
    }
    return availablePool.length;
  }, [availablePool, selectedMode]);

  const categoryLabels =
    forceFilter === 'all'
      ? { oficiais: t('common.officers'), sargentos: t('common.ncos'), pracas: t('common.enlisted') }
      : localizeForce(forceFilter, lang, FORCE_MAP[forceFilter]).categoryLabels;

  const handleDailyAnswer = (optionId: string) => {
    if (dailyCompleted || dailyChoiceId !== null) return;
    setDailyChoiceId(optionId);
    const isCorrect = optionId === dailyChallenge.target.id;
    playAnswerFeedback(isCorrect, feedbackPrefs);
    onRecordDailyChallenge({
      dateKey: todayKey,
      isCorrect,
      rankId: dailyChallenge.target.id,
    });
  };

  const finishRound = useCallback(
    (modeToSave: QuizMode, finalScore: number, finalStreak: number, finalTotal: number) => {
      clearAutoAdvance();
      setFinished(true);
      if (!resultRecordedRef.current) {
        resultRecordedRef.current = true;
        onRecordResult({
          mode: modeToSave,
          score: finalScore,
          maxStreak: finalStreak,
          total: Math.max(finalTotal, 1),
        });
      }
    },
    [onRecordResult]
  );

  // Countdown timer for Time Attack
  useEffect(() => {
    if (!questions || finished || activeMode !== 'time-attack') return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishRound(
            'time-attack',
            scoreRef.current,
            maxStreakRef.current,
            answeredRef.current
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [questions, finished, activeMode, finishRound]);

  const startQuiz = (modeToStart: QuizMode = selectedMode) => {
    clearAutoAdvance();
    const round = buildRound(
      modeToStart,
      countryFilter,
      forceFilter,
      modeToStart === 'review-weak' || modeToStart === 'favorites' ? 'all' : categoryFilter,
      progress.missedCounts || {},
      progress.favorites || []
    );
    if (round.length === 0) return;
    resultRecordedRef.current = false;
    setActiveMode(modeToStart);
    setQuestions(round);
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setAnsweredCount(0);
    setStreak(0);
    setMaxStreak(0);
    setTimeLeft(TIME_ATTACK_SECONDS);
    setFinished(false);
    setShareStatus(null);
  };

  const advanceQuestion = useCallback(
    (nextScore: number, nextStreak: number, nextAnswered: number, wrongInSudden: boolean) => {
      if (!questions) return;
      if (wrongInSudden && activeMode === 'sudden-death') {
        finishRound(activeMode, nextScore, nextStreak, nextAnswered);
        return;
      }
      if (currentIdx + 1 >= questions.length) {
        finishRound(activeMode, nextScore, nextStreak, nextAnswered);
        return;
      }
      setCurrentIdx((i) => i + 1);
      setSelectedId(null);
    },
    [questions, activeMode, currentIdx, finishRound]
  );

  const handleAnswer = (optionId: string) => {
    if (!questions || selectedId !== null || finished) return;
    const q = questions[currentIdx];
    const isCorrect = optionId === q.correctId;
    setSelectedId(optionId);

    const nextAnswered = answeredCount + 1;
    const nextScore = isCorrect ? score + 1 : score;
    const nextStreak = isCorrect ? streak + 1 : 0;
    const nextMaxStreak = Math.max(maxStreak, nextStreak);

    setAnsweredCount(nextAnswered);
    playAnswerFeedback(isCorrect, feedbackPrefs);
    if (isCorrect) {
      setScore(nextScore);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      onRecordCorrectRank(q.target.id);
    } else {
      setStreak(0);
      onRecordMistake(q.target.id);
    }

    if (activeMode === 'time-attack') {
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        advanceQuestion(nextScore, nextMaxStreak, nextAnswered, false);
      }, 420);
    }
  };

  const handleNext = () => {
    if (!questions) return;
    const q = questions[currentIdx];
    const wrong = selectedId !== null && selectedId !== q.correctId;
    advanceQuestion(score, maxStreak, answeredCount, wrong);
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    setShareStatus(null);
    const catLabel =
      categoryFilter === 'all' ? '' : ` · ${categoryLabels[categoryFilter]}`;
    const countryLabel =
      countryFilter === 'all'
        ? t('quiz.allCountriesShort')
        : `${COUNTRY_META[countryFilter].flag} ${countryName(countryFilter)}`;
    const forceLabel =
      (forceFilter === 'all' ? countryLabel : FORCE_MAP[forceFilter].name) + catLabel;
    const result = await shareOrDownloadQuizCard({
      mode: activeMode,
      score,
      total: activeMode === 'sudden-death' || activeMode === 'time-attack' ? answeredCount : (questions?.length ?? 10),
      maxStreak,
      userRankTitle: rankStatus.current.title,
      forceLabel,
      lang,
      isFounderAdmin,
      founderBadgeLabel: t('profile.founderBadge'),
    });
    setSharing(false);
    if (result === 'shared') {
      setShareStatus(t('common.shareReady'));
    } else if (result === 'downloaded') {
      setShareStatus(t('quiz.imageSaved'));
    } else {
      setShareStatus(t('common.shareError'));
    }
  };

  const handleChallengeFriend = async () => {
    const modeCard = MODE_CARD_KEYS.find((m) => m.id === activeMode);
    const modeTitle = modeCard ? t(modeCard.titleKey) : 'Quiz PostosPT';
    const isEndless = activeMode === 'sudden-death' || activeMode === 'time-attack';
    const scoreText = isEndless ? `${score}` : `${score}/${questions?.length ?? 10}`;
    const scopeText =
      forceFilter !== 'all'
        ? FORCE_MAP[forceFilter].shortName
        : countryFilter !== 'all'
          ? `${COUNTRY_META[countryFilter].flag} ${countryName(countryFilter)}`
          : t('quiz.allCountriesShort');
    const quizUrl = `${APP_OFFICIAL_ORIGIN}/?tab=quiz`;
    const message = t('quiz.challengeMsg', {
      score: scoreText,
      mode: modeTitle,
      scope: scopeText,
      url: quizUrl,
    });
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      const input = document.createElement('textarea');
      input.value = message;
      input.setAttribute('readonly', 'true');
      input.className = 'sr-only';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setChallengeCopied(true);
    setShareStatus(t('quiz.challengeToast'));
    window.setTimeout(() => setChallengeCopied(false), 3000);
  };

  if (showFlashcards) {
    return (
      <FlashcardsView
        initialForce={forceFilter}
        initialCategory={categoryFilter}
        onBack={() => setShowFlashcards(false)}
        onMarkKnown={onMarkFlashcardKnown}
        onMarkReview={onRecordMistake}
      />
    );
  }

  if (activeMiniGame === 'memory') {
    return (
      <MemoryMatchGame
        pool={availablePool}
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'order') {
    return (
      <RankOrderGame
        pool={availablePool}
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'battle') {
    return (
      <RankBattleGame
        pool={availablePool}
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'force-guess') {
    return (
      <ForceGuessGame
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'true-false') {
    return (
      <TrueFalseGame
        pool={availablePool}
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'who-am-i') {
    return (
      <WhoAmIGame
        pool={availablePool}
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'bingo') {
    return (
      <AcronymBingoGame
        feedbackPrefs={feedbackPrefs}
        onBack={() => setActiveMiniGame(null)}
      />
    );
  }

  if (activeMiniGame === 'tetris') {
    return (
      <Suspense fallback={null}>
        <TetrisTaticoGame
          feedbackPrefs={feedbackPrefs}
          onBack={() => setActiveMiniGame(null)}
        />
      </Suspense>
    );
  }

  if (activeMiniGame === 'pinball') {
    return (
      <Suspense fallback={null}>
        <PinballTaticoGame
          feedbackPrefs={feedbackPrefs}
          onBack={() => setActiveMiniGame(null)}
        />
      </Suspense>
    );
  }

  if (!questions) {
    return (
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-5">
        {/* Daily Challenge Card */}
        <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
                <CalendarCheck2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--md-on-surface)]">
                  {t('quiz.dailyTitle')}
                </h2>
                <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                  {t('quiz.dailySub', { prompt: dailyChallenge.promptLabel })}
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 px-3 py-1.5 text-xs font-mono tabular-nums text-[var(--md-on-surface)]">
              <Flame className={`w-3.5 h-3.5 ${activeDailyStreak > 0 ? 'text-amber-400' : 'text-[var(--md-on-surface-variant)]'}`} />
              <span>{activeDailyStreak} {activeDailyStreak === 1 ? t('quiz.day') : t('quiz.days')}</span>
            </div>
          </div>

          {dailyCompleted ? (
            <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center justify-center shrink-0">
                <RankInsignia spec={dailyChallenge.target.insignia} size="sm" />
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-bold inline-flex items-center gap-1.5 ${progress.dailyLastCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {progress.dailyLastCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      {t('quiz.dailyWin')}
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      {t('quiz.dailyLose')}
                    </>
                  )}
                </div>
                <p className="text-xs text-[var(--md-on-surface)] mt-1 leading-relaxed">
                  {dailyChallenge.explanation}
                </p>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] mt-1">
                  {t('quiz.dailyComeBack', {
                    best: progress.dailyBestStreak,
                    unit: progress.dailyBestStreak === 1 ? t('quiz.day') : t('quiz.days'),
                  })}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="rounded-2xl bg-[var(--md-surface-container-low)] px-6 py-4 flex items-center justify-center shrink-0">
                <RankInsignia spec={dailyChallenge.target.insignia} size="md" />
              </div>
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {dailyChallenge.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleDailyAnswer(opt.id)}
                    className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/50 text-xs font-semibold text-[var(--md-on-surface)] text-left transition-colors cursor-pointer"
                  >
                    {opt.shortName || opt.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-6 sm:p-7 flex flex-col gap-5">
          <div>
            <div className="text-xs text-[var(--md-on-surface-variant)]">
              {t('quiz.eyebrow')}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] mt-1.5 text-balance">
              {t('quiz.title')}
            </h1>
            <p className="text-sm text-[var(--md-on-surface-variant)] mt-2 leading-relaxed">
              {t('quiz.subtitle')}
            </p>
          </div>

          {/* Mode Grid */}
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              {t('quiz.modeLabel')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MODE_CARD_KEYS.map((item) => {
                const active = selectedMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedMode(item.id)}
                    className={`p-4 rounded-2xl text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]'
                        : 'bg-[var(--md-surface-container-low)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{t(item.titleKey)}</span>
                      <span className="text-[11px] font-mono tabular-nums opacity-80 shrink-0">
                        {t(item.tagKey)}
                      </span>
                    </div>
                    <div className="text-xs opacity-85 mt-1 leading-relaxed">{t(item.descKey)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Country Filter (PT / BR / ES) */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
              {t('quiz.countryLabel')}
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
              <button
                type="button"
                aria-pressed={countryFilter === 'all'}
                onClick={() => setCountryFilter('all')}
                className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  countryFilter === 'all'
                    ? 'bg-[#f2cc4d] text-[#162433] border-[#f2cc4d]'
                    : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {t('quiz.allCountriesShort')}
              </button>
              {COUNTRY_ORDER.map((code) => {
                const meta = COUNTRY_META[code];
                const active = countryFilter === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCountryFilter(code);
                      if (forceFilter !== 'all' && FORCE_MAP[forceFilter].country !== code) {
                        setForceFilter('all');
                      }
                    }}
                    className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? meta.forceActiveClass
                        : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                    }`}
                  >
                    {meta.flag} {countryName(code)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Force & Category Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="quiz-force"
                className="text-xs font-semibold text-[var(--md-on-surface-variant)]"
              >
                {t('quiz.forceLabel')}
              </label>
              <select
                id="quiz-force"
                value={forceFilter}
                onChange={(e) => setForceFilter(e.target.value as 'all' | ForceId)}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <option value="all">
                  {countryFilter === 'all'
                    ? t('quiz.allForcesOption')
                    : t('quiz.allFromCountry', {
                        flag: COUNTRY_META[countryFilter].flag,
                        country: countryName(countryFilter),
                      })}
                </option>
                {(countryFilter === 'all' ? COUNTRY_ORDER : [countryFilter]).map((code) => {
                  const meta = COUNTRY_META[code];
                  return (
                    <optgroup key={code} label={`${meta.flag} ${countryName(code)}`}>
                      {FORCES_BY_COUNTRY[code].map((f) => (
                        <option key={f.id} value={f.id}>
                          {meta.flag} {f.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="quiz-category"
                className="text-xs font-semibold text-[var(--md-on-surface-variant)]"
              >
                {t('quiz.categoryLabel')}
              </label>
              <select
                id="quiz-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | RankCategory)}
                className="w-full min-h-[48px] px-4 rounded-2xl bg-[var(--md-surface-container-high)] text-sm text-[var(--md-on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]"
              >
                <option value="all">{t('quiz.allCategories', { count: availablePool.length })}</option>
                <option value="oficiais">{categoryLabels.oficiais}</option>
                <option value="sargentos">{categoryLabels.sargentos}</option>
                <option value="pracas">{categoryLabels.pracas}</option>
              </select>
            </div>
          </div>

          {eligibleCount === 0 && (
            <p className="text-xs text-amber-400 -mt-2">
              {t('quiz.notEnough')}
            </p>
          )}

          <button
            type="button"
            disabled={eligibleCount === 0}
            onClick={() => startQuiz(selectedMode)}
            className="w-full min-h-[52px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold transition-transform active:scale-[0.99] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            {t('quiz.start', {
              mode: t(MODE_CARD_KEYS.find((m) => m.id === selectedMode)!.titleKey),
            })}
            {eligibleCount > 0 ? ` ${t('quiz.ranksCount', { count: eligibleCount })}` : ''}
          </button>

          {/* Secondary study actions: Flashcards + Review Weak Points + Favorites */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[var(--md-outline-variant)]">
            <button
              type="button"
              onClick={() => setShowFlashcards(true)}
              className="min-h-[46px] px-3.5 rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Layers className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              <span>{t('quiz.flashcards')}</span>
            </button>

            <button
              type="button"
              disabled={progress.favorites.length === 0}
              onClick={() => startQuiz('favorites')}
              className="min-h-[46px] px-3.5 rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-45 text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <Bookmark className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              <span>
                {progress.favorites.length > 0
                  ? t('quiz.favoritesCount', { count: progress.favorites.length })
                  : t('quiz.noFavorites')}
              </span>
            </button>

            <button
              type="button"
              disabled={weakCount === 0}
              onClick={() => startQuiz('review-weak')}
              className="min-h-[46px] px-3.5 rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-45 text-xs font-semibold text-[var(--md-on-surface)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                {weakCount > 0 ? t('quiz.weakCount', { count: weakCount }) : t('quiz.noWeak')}
              </span>
            </button>
          </div>
        </section>

        {/* Fun Mini-Games Section */}
        <MiniGamesSection onSelectGame={setActiveMiniGame} />

        {/* Local Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('quiz.statClassic')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {Math.max(progress.bestScoreInsignia, progress.bestScoreEquivalence)}/10
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('quiz.statSuperior')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreSuperior}/10
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('quiz.statSudden')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestSuddenDeath}
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 text-center">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('quiz.statTime')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestTimeAttack}
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 text-center col-span-2 sm:col-span-1">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">{t('quiz.statAccuracy')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {accuracy}%
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const isEndless = activeMode === 'sudden-death' || activeMode === 'time-attack';
    const pct = questions.length > 0 ? Math.round((score / (isEndless ? Math.max(answeredCount, 1) : questions.length)) * 100) : 0;
    const personalBest =
      activeMode === 'insignia'
        ? `${progress.bestScoreInsignia}/10`
        : activeMode === 'equivalence'
          ? `${progress.bestScoreEquivalence}/10`
          : activeMode === 'superior'
            ? `${progress.bestScoreSuperior}/10`
            : activeMode === 'sudden-death'
              ? String(progress.bestSuddenDeath)
              : activeMode === 'time-attack'
                ? String(progress.bestTimeAttack)
                : `${score}/${questions.length}`;

    return (
      <div className="max-w-xl mx-auto w-full rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-7 sm:p-8 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[var(--md-on-surface)]">
            {activeMode === 'time-attack'
              ? t('quiz.finishedTime')
              : activeMode === 'sudden-death'
                ? t('quiz.finishedSudden')
                : t('quiz.finishedRound')}
          </h2>
          <p className="text-sm text-[var(--md-on-surface-variant)] mt-1">
            {activeMode === 'time-attack'
              ? t('quiz.scoreTime', { score, answered: answeredCount })
              : activeMode === 'sudden-death'
                ? t('quiz.scoreSudden', { score })
                : t('quiz.scoreClassic', { score, total: questions.length, pct })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-4">
            <div className="text-xs text-[var(--md-on-surface-variant)]">{t('quiz.bestStreak')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {maxStreak}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] p-4">
            <div className="text-xs text-[var(--md-on-surface-variant)]">{t('quiz.modeBest')}</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {personalBest}
            </div>
          </div>
        </div>

        {/* Share & Challenge Friend buttons */}
        <div className="flex flex-col sm:flex-row gap-2.5 w-full">
          <button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 min-h-[50px] rounded-2xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] border border-[var(--md-primary)]/40 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Share2 className="w-4 h-4" />
            {sharing ? t('common.generatingCard') : t('common.shareStories')}
          </button>

          <button
            type="button"
            onClick={() => void handleChallengeFriend()}
            className="flex-1 min-h-[50px] rounded-2xl bg-[#d4af5a]/18 border border-[#d4af5a]/55 text-[#f2cc4d] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#d4af5a]/28 cursor-pointer transition-colors"
          >
            {challengeCopied ? (
              <>
                <Check className="w-4 h-4" />
                {t('quiz.challengeCopied')}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {t('quiz.challengeFriend')}
              </>
            )}
          </button>
        </div>
        {shareStatus && (
          <p className="text-xs font-medium text-[var(--md-primary)] -mt-2">{shareStatus}</p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 w-full pt-1">
          <button
            type="button"
            onClick={() => startQuiz(activeMode)}
            className="flex-1 min-h-[48px] rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {t('quiz.playAgain')}
          </button>
          <button
            type="button"
            onClick={() => setQuestions(null)}
            className="flex-1 min-h-[48px] rounded-2xl bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] text-sm font-semibold cursor-pointer"
          >
            {t('quiz.changeMode')}
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const qText = formatQuestionText(q, t);
  const progressPct =
    activeMode === 'time-attack'
      ? (timeLeft / TIME_ATTACK_SECONDS) * 100
      : ((currentIdx + (selectedId ? 1 : 0)) / questions.length) * 100;
  const targetForce = FORCE_MAP[q.target.forceId];
  const targetForceShort = targetForce.shortName;

  return (
    <div className="max-w-2xl mx-auto w-full flex flex-col gap-5">
      {/* Progress Header */}
      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
        <span className="inline-flex items-center gap-1.5">
          {activeMode === 'time-attack' ? (
            <>
              <Timer className={`w-4 h-4 ${timeLeft <= 10 ? 'text-rose-500' : 'text-[var(--md-primary)]'}`} />
              <strong className={timeLeft <= 10 ? 'text-rose-500' : 'text-[var(--md-on-surface)]'}>
                {timeLeft}s
              </strong>
            </>
          ) : activeMode === 'sudden-death' ? (
            <>
              <Flame className="w-4 h-4 text-amber-500" />
              <span>{t('quiz.suddenLabel', { n: currentIdx + 1 })}</span>
            </>
          ) : (
            <span>
              {t('quiz.questionNum', { n: currentIdx + 1, total: questions.length })}
            </span>
          )}
        </span>
        <span className="inline-flex items-center gap-2">
          <span>
            {t('quiz.points')} <strong className="text-[var(--md-on-surface)]">{score}</strong>
            {streak > 1 ? t('quiz.streak', { n: streak }) : ''}
          </span>
          <button
            type="button"
            onClick={() =>
              onChangeFeedbackPrefs({
                ...feedbackPrefs,
                soundEnabled: !feedbackPrefs.soundEnabled,
              })
            }
            aria-label={feedbackPrefs.soundEnabled ? t('quiz.muteAria') : t('quiz.unmuteAria')}
            className="w-8 h-8 rounded-full bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] flex items-center justify-center text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer"
          >
            {feedbackPrefs.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[var(--md-primary)]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
          </button>
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-[var(--md-surface-container-high)] overflow-hidden">
        <div
          className={`h-full transition-transform duration-300 origin-left ${
            activeMode === 'time-attack' && timeLeft <= 10
              ? 'bg-rose-500'
              : 'bg-[var(--md-primary)]'
          }`}
          style={{ transform: `scaleX(${Math.max(0.02, progressPct / 100)})` }}
        />
      </div>

      {/* Question Card */}
      <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 sm:p-7 flex flex-col gap-6">
        {q.isDuel ? (
          <>
            <div className="text-center text-xs font-medium text-[var(--md-on-surface-variant)]">
              {qText.promptLabel}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {q.options.map((opt) => {
                const isChosen = selectedId === opt.id;
                const isRight = opt.id === q.correctId;
                const optForce = FORCE_MAP[opt.forceId];
                const optForceShort = optForce.shortName;
                let cardClasses =
                  'bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 text-[var(--md-on-surface)]';
                if (selectedId !== null) {
                  if (isRight) {
                    cardClasses =
                      'bg-emerald-600/18 border border-emerald-500 text-emerald-200 ring-1 ring-emerald-500';
                  } else if (isChosen && !isRight) {
                    cardClasses =
                      'bg-rose-600/18 border border-rose-500 text-rose-200 ring-1 ring-rose-500';
                  } else {
                    cardClasses =
                      'bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/40 opacity-60 text-[var(--md-on-surface)]';
                  }
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={selectedId !== null}
                    onClick={() => handleAnswer(opt.id)}
                    className={`rounded-3xl p-4 sm:p-5 flex flex-col items-center gap-3 text-center transition-colors cursor-pointer disabled:cursor-default ${cardClasses}`}
                  >
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${COUNTRY_META[optForce.country].badgeClass}`}
                    >
                      {COUNTRY_META[optForce.country].flag} {optForceShort}
                    </span>
                    <RankInsignia spec={opt.insignia} size="md" />
                    {selectedId !== null ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <span className="text-xs sm:text-sm font-bold leading-snug">
                          {opt.shortName || opt.name}
                        </span>
                        <span className="text-[10px] font-mono opacity-80">
                          {opt.natoCode || localizeSubCategory(opt.subCategory, lang)}
                        </span>
                        <span className="mt-1">
                          {isRight ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : isChosen ? (
                            <XCircle className="w-5 h-5 text-rose-400" />
                          ) : null}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--md-on-surface-variant)]">
                        {t('quiz.chooseThis')}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center text-center gap-4">
              <div className="text-xs font-medium text-[var(--md-on-surface-variant)]">
                {qText.promptLabel}
              </div>

              <div className="rounded-3xl bg-[var(--md-surface-container-low)] px-10 py-6 flex flex-col items-center gap-2">
                <RankInsignia spec={q.target.insignia} size="lg" />
                {activeMode === 'equivalence' && (
                  <div className="mt-1">
                    <div className="text-base font-bold text-[var(--md-on-surface)]">
                      {q.target.shortName || q.target.name}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] inline-flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ${COUNTRY_META[targetForce.country].badgeClass}`}
                      >
                        {COUNTRY_META[targetForce.country].flag} {COUNTRY_META[targetForce.country].code}
                      </span>
                      <span>
                        {targetForceShort}
                        {q.target.natoCode ? ` · ${q.target.natoCode}` : ''}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt) => {
                const isChosen = selectedId === opt.id;
                const isRight = opt.id === q.correctId;
                let stateClasses =
                  'bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)]';
                if (selectedId !== null) {
                  if (isRight) {
                    stateClasses =
                      'bg-emerald-600/20 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-500';
                  } else if (isChosen && !isRight) {
                    stateClasses =
                      'bg-rose-600/20 text-rose-800 dark:text-rose-200 ring-2 ring-rose-500';
                  } else {
                    stateClasses =
                      'bg-[var(--md-surface-container-low)] opacity-55 text-[var(--md-on-surface)]';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={selectedId !== null}
                    onClick={() => handleAnswer(opt.id)}
                    className={`min-h-[56px] px-4 py-3 rounded-2xl text-left text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${stateClasses}`}
                  >
                    <span className="leading-snug">{opt.shortName || opt.name}</span>
                    {selectedId !== null && isRight && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                    {selectedId !== null && isChosen && !isRight && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Explanation + Next (hidden during snappy Time Attack auto-advance) */}
        {selectedId !== null && activeMode !== 'time-attack' && (
          <div className="rounded-2xl bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-xs leading-relaxed">
              <strong className="font-semibold">
                {selectedId === q.correctId ? t('quiz.correct') : t('quiz.almost')}
              </strong>
              {qText.explanation}
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeMode === 'sudden-death' && selectedId !== q.correctId
                ? t('quiz.viewResult')
                : currentIdx + 1 >= questions.length
                  ? t('quiz.viewResult')
                  : t('quiz.next')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
