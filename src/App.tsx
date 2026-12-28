import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  SkullAwardIcon,
  SkullBrandIcon,
  SkullCompareIcon,
  SkullHistoryIcon,
  SkullInfoIcon,
  SkullOperatorIcon,
  SkullPhoneIcon,
  SkullPollsIcon,
  SkullShieldIcon,
  SkullToolsIcon,
} from './components/icons/TacticalSkullIcons';
import type {
  AppTab,
  ForceId,
  QuizMode,
  Rank,
  UserProgress,
} from './types/ranks';
import { applyMilitaryTheme } from './utils/theme';
import { ExploreView } from './components/ExploreView';
import { CompareView } from './components/CompareView';
import { QuizView } from './components/QuizView';
import { ToolsView, type ToolSectionId } from './components/ToolsView';
import { ProfileView } from './components/ProfileView';
import { CommunityView } from './components/CommunityView';
import { InstallTutorialView } from './components/InstallTutorialView';
import { AboutView } from './components/AboutView';
import { PollsView } from './components/PollsView';
import { RankDetailSheet } from './components/RankDetailSheet';
import { GlossarySheet } from './components/GlossarySheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { UpdateToast } from './components/UpdateToast';
import { UnofficialNoticeModal } from './components/UnofficialNoticeModal';
import {
  OnboardingTourModal,
  shouldOpenOnboardingOnLoad,
} from './components/OnboardingTourModal';
import { LanguageSelector } from './components/LanguageSelector';
import { MiniCompass } from './components/MiniCompass';
import { MiniStepCounter } from './components/MiniStepCounter';
import { MiniWeatherClock } from './components/MiniWeatherClock';
import { MiniWhereAmI } from './components/MiniWhereAmI';
import { MobileNavSwipeHint } from './components/MobileNavSwipeHint';
import { useI18n } from './i18n/I18nContext';
import type { TranslationKey } from './i18n/translations';
import { getYesterdayDateKey } from './utils/dailyChallenge';
import {
  loadFeedbackPrefs,
  saveFeedbackPrefs,
  type FeedbackPrefs,
} from './utils/feedback';
import { initInstallTracking, isRunningInstalled } from './services/installTracker';
import { initVisitTracking } from './services/visitTracker';
import { getUpdateState, subscribeUpdateState } from './services/pwaUpdate';

const STORAGE_PROGRESS_KEY = 'postospt:progress';
const STORAGE_NAV_SWIPE_KEY = 'postospt:nav-swipe-hint-done';

const DEFAULT_PROGRESS: UserProgress = {
  favorites: [],
  bestScoreInsignia: 0,
  bestScoreEquivalence: 0,
  bestScoreSuperior: 0,
  bestStreak: 0,
  bestSuddenDeath: 0,
  bestTimeAttack: 0,
  totalQuizzes: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  missedCounts: {},
  flashcardsReviewed: 0,
  dailyStreak: 0,
  dailyBestStreak: 0,
  dailyLastDate: null,
  dailyLastCorrect: null,
};

const NAV_ITEMS: Array<{
  id: AppTab;
  labelKey: TranslationKey;
  titleKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explore', labelKey: 'nav.explore', titleKey: 'nav.exploreTitle', icon: SkullShieldIcon },
  { id: 'compare', labelKey: 'nav.compare', titleKey: 'nav.compareTitle', icon: SkullCompareIcon },
  { id: 'quiz', labelKey: 'nav.quiz', titleKey: 'nav.quizTitle', icon: SkullAwardIcon },
  { id: 'tools', labelKey: 'nav.tools', titleKey: 'nav.toolsTitle', icon: SkullToolsIcon },
  { id: 'profile', labelKey: 'nav.profile', titleKey: 'nav.profileTitle', icon: SkullOperatorIcon },
  { id: 'polls', labelKey: 'nav.polls', titleKey: 'nav.pollsTitle', icon: SkullPollsIcon },
  { id: 'tutorial', labelKey: 'nav.tutorial', titleKey: 'nav.tutorialTitle', icon: SkullPhoneIcon },
  { id: 'community', labelKey: 'nav.community', titleKey: 'nav.communityTitle', icon: SkullHistoryIcon },
  { id: 'about', labelKey: 'nav.about', titleKey: 'nav.aboutTitle', icon: SkullInfoIcon },
];

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'explore';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (
    param === 'explore' ||
    param === 'compare' ||
    param === 'quiz' ||
    param === 'tools' ||
    param === 'polls' ||
    param === 'profile' ||
    param === 'community' ||
    param === 'tutorial' ||
    param === 'about'
  ) {
    return param;
  }
  return isRunningInstalled() ? 'explore' : 'tutorial';
}

function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const safeMissed: Record<string, number> = {};
    if (parsed.missedCounts && typeof parsed.missedCounts === 'object') {
      for (const [k, v] of Object.entries(parsed.missedCounts)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          safeMissed[k] = Math.floor(v);
        }
      }
    }
    return {
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((item): item is string => typeof item === 'string')
        : [],
      bestScoreInsignia:
        typeof parsed.bestScoreInsignia === 'number' ? parsed.bestScoreInsignia : 0,
      bestScoreEquivalence:
        typeof parsed.bestScoreEquivalence === 'number' ? parsed.bestScoreEquivalence : 0,
      bestScoreSuperior:
        typeof parsed.bestScoreSuperior === 'number' ? parsed.bestScoreSuperior : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      bestSuddenDeath:
        typeof parsed.bestSuddenDeath === 'number' ? parsed.bestSuddenDeath : 0,
      bestTimeAttack:
        typeof parsed.bestTimeAttack === 'number' ? parsed.bestTimeAttack : 0,
      totalQuizzes: typeof parsed.totalQuizzes === 'number' ? parsed.totalQuizzes : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      missedCounts: safeMissed,
      flashcardsReviewed:
        typeof parsed.flashcardsReviewed === 'number' ? parsed.flashcardsReviewed : 0,
      dailyStreak: typeof parsed.dailyStreak === 'number' ? parsed.dailyStreak : 0,
      dailyBestStreak:
        typeof parsed.dailyBestStreak === 'number' ? parsed.dailyBestStreak : 0,
      dailyLastDate:
        typeof parsed.dailyLastDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyLastDate)
          ? parsed.dailyLastDate
          : null,
      dailyLastCorrect:
        typeof parsed.dailyLastCorrect === 'boolean' ? parsed.dailyLastCorrect : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const { t, lang } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [selectedForce, setSelectedForce] = useState<ForceId>('exercito');
  const [openRank, setOpenRank] = useState<Rank | null>(null);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [feedbackPrefs, setFeedbackPrefs] = useState<FeedbackPrefs>(loadFeedbackPrefs);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [requestedTool, setRequestedTool] = useState<{ id: ToolSectionId; nonce: number } | null>(
    () => {
      if (typeof window === 'undefined') return null;
      const toolParam = new URLSearchParams(window.location.search).get('tool');
      if (toolParam === 'radar') return { id: 'radar', nonce: 1 };
      if (toolParam === 'onde') return { id: 'onde', nonce: 1 };
      return null;
    }
  );
  const [initialRoomCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return new URLSearchParams(window.location.search).get('room');
  });
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(shouldOpenOnboardingOnLoad);
  const [hasUpdateReady, setHasUpdateReady] = useState(
    () => getUpdateState().status === 'update-ready'
  );
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const [navCanScrollLeft, setNavCanScrollLeft] = useState(false);
  const [navCanScrollRight, setNavCanScrollRight] = useState(true);
  const [showNavSwipeHint, setShowNavSwipeHint] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_NAV_SWIPE_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const dismissNavSwipeHint = useCallback(() => {
    setShowNavSwipeHint(false);
    try {
      window.localStorage.setItem(STORAGE_NAV_SWIPE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateNavScrollEdges = useCallback(() => {
    const el = mobileNavRef.current;
    if (!el) return;
    setNavCanScrollLeft(el.scrollLeft > 4);
    setNavCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    if (el.scrollLeft > 16) {
      dismissNavSwipeHint();
    }
  }, [dismissNavSwipeHint]);

  useEffect(() => {
    updateNavScrollEdges();
    window.addEventListener('resize', updateNavScrollEdges);
    return () => window.removeEventListener('resize', updateNavScrollEdges);
  }, [updateNavScrollEdges]);

  useEffect(() => {
    applyMilitaryTheme();
    try {
      window.localStorage.removeItem('postospt:theme');
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    saveFeedbackPrefs(feedbackPrefs);
  }, [feedbackPrefs]);

  useEffect(() => initInstallTracking(), []);

  useEffect(() => initVisitTracking(), []);

  useEffect(
    () =>
      subscribeUpdateState((state) => {
        setHasUpdateReady(state.status === 'update-ready');
      }),
    []
  );

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleSelectTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleToggleFavorite = useCallback((rankId: string) => {
    setProgress((prev) => {
      const exists = prev.favorites.includes(rankId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== rankId)
          : [...prev.favorites, rankId],
      };
    });
  }, []);

  const handleRecordQuizResult = useCallback(
    (payload: { mode: QuizMode; score: number; maxStreak: number; total: number }) => {
      setProgress((prev) => ({
        ...prev,
        bestScoreInsignia:
          payload.mode === 'insignia'
            ? Math.max(prev.bestScoreInsignia, payload.score)
            : prev.bestScoreInsignia,
        bestScoreEquivalence:
          payload.mode === 'equivalence'
            ? Math.max(prev.bestScoreEquivalence, payload.score)
            : prev.bestScoreEquivalence,
        bestScoreSuperior:
          payload.mode === 'superior'
            ? Math.max(prev.bestScoreSuperior, payload.score)
            : prev.bestScoreSuperior,
        bestSuddenDeath:
          payload.mode === 'sudden-death'
            ? Math.max(prev.bestSuddenDeath, payload.score)
            : prev.bestSuddenDeath,
        bestTimeAttack:
          payload.mode === 'time-attack'
            ? Math.max(prev.bestTimeAttack, payload.score)
            : prev.bestTimeAttack,
        bestStreak: Math.max(prev.bestStreak, payload.maxStreak),
        totalQuizzes: prev.totalQuizzes + 1,
        totalCorrect: prev.totalCorrect + payload.score,
        totalAnswered: prev.totalAnswered + payload.total,
      }));
    },
    []
  );

  const handleRecordMistake = useCallback((rankId: string) => {
    setProgress((prev) => ({
      ...prev,
      missedCounts: {
        ...prev.missedCounts,
        [rankId]: (prev.missedCounts[rankId] ?? 0) + 1,
      },
    }));
  }, []);

  const handleRecordCorrectRank = useCallback((rankId: string) => {
    setProgress((prev) => {
      const current = prev.missedCounts[rankId];
      if (!current) return prev;
      const nextMissed = { ...prev.missedCounts };
      if (current <= 1) {
        delete nextMissed[rankId];
      } else {
        nextMissed[rankId] = current - 1;
      }
      return { ...prev, missedCounts: nextMissed };
    });
  }, []);

  const handleMarkFlashcardKnown = useCallback((rankId: string) => {
    setProgress((prev) => {
      const nextMissed = { ...prev.missedCounts };
      if (nextMissed[rankId]) {
        if (nextMissed[rankId] <= 1) {
          delete nextMissed[rankId];
        } else {
          nextMissed[rankId] -= 1;
        }
      }
      return {
        ...prev,
        missedCounts: nextMissed,
        flashcardsReviewed: prev.flashcardsReviewed + 1,
      };
    });
  }, []);

  const handleRecordDailyChallenge = useCallback(
    (payload: { dateKey: string; isCorrect: boolean; rankId: string }) => {
      const yesterdayKey = getYesterdayDateKey();
      setProgress((prev) => {
        if (prev.dailyLastDate === payload.dateKey) return prev;
        const nextDailyStreak =
          prev.dailyLastDate === yesterdayKey ? prev.dailyStreak + 1 : 1;
        const nextMissed = { ...prev.missedCounts };
        if (payload.isCorrect) {
          if (nextMissed[payload.rankId]) {
            if (nextMissed[payload.rankId] <= 1) {
              delete nextMissed[payload.rankId];
            } else {
              nextMissed[payload.rankId] -= 1;
            }
          }
        } else {
          nextMissed[payload.rankId] = (nextMissed[payload.rankId] ?? 0) + 1;
        }
        return {
          ...prev,
          dailyStreak: nextDailyStreak,
          dailyBestStreak: Math.max(prev.dailyBestStreak, nextDailyStreak),
          dailyLastDate: payload.dateKey,
          dailyLastCorrect: payload.isCorrect,
          totalCorrect: prev.totalCorrect + (payload.isCorrect ? 1 : 0),
          totalAnswered: prev.totalAnswered + 1,
          missedCounts: nextMissed,
        };
      });
    },
    []
  );

  const handleImportProgress = useCallback((next: UserProgress) => {
    setProgress(next);
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const handleChangeFeedbackPrefs = useCallback((next: FeedbackPrefs) => {
    setFeedbackPrefs(next);
  }, []);

  const currentNavItem = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="relative isolate min-h-dvh flex flex-col bg-transparent text-[var(--md-on-surface)]">
      {/* Subtle global atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      >
        <img
          src="/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-15"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, rgba(51, 95, 136, 0.25) 0%, rgba(38, 73, 107, 0.58) 58%, var(--md-surface) 100%)',
          }}
        />
      </div>

      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Desktop Top Header (3 balanced zones) */}
      <header className="hidden lg:block sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface)]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleSelectTab('explore')}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--md-on-surface)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SkullBrandIcon className="w-6 h-6 text-[#f2cc4d]" />
            <span>PostosPT</span>
          </button>

          <nav aria-label={t('nav.mainAria')} className="flex items-center gap-3 xl:gap-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--md-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {t(item.labelKey)}
                    {item.id === 'community' && hasUpdateReady && (
                      <span
                        aria-label={t('nav.updateReadyAria')}
                        className="w-2 h-2 rounded-full bg-[#f2cc4d] shrink-0"
                      />
                    )}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-0.5 rounded-full bg-[var(--md-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector variant="compact" />
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </header>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface)]/95 backdrop-blur-md">
        <div
          className="h-14 px-3 sm:px-4 flex items-center justify-between gap-2"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <span className="text-xs sm:text-sm font-bold tracking-tight text-[var(--md-on-surface)] truncate min-w-0 flex-1">
            {t(currentNavItem.titleKey)}
          </span>
          <div className="inline-flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 px-1">
            <SkullBrandIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f2cc4d] shrink-0" />
            <span className="text-[9.5px] sm:text-[11px] font-bold tracking-tight text-[#f2cc4d] leading-tight text-center uppercase max-w-[92px] sm:max-w-none sm:whitespace-nowrap">
              Grupo Operações Especiais
            </span>
            <SkullBrandIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#f2cc4d] shrink-0" />
          </div>
          <div className="flex items-center justify-end gap-1.5 shrink-0 sm:flex-1">
            <LanguageSelector variant="compact" />
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </header>

      <OfflineIndicator />
      <div className="fixed left-1/2 -translate-x-1/2 top-[calc(env(safe-area-inset-top,0px)+51px)] lg:top-[61px] z-20 pointer-events-none">
        <div className="relative inline-flex items-center rounded-full bg-[#26496b]/95 border border-[#74b4ed]/45 shadow-lg backdrop-blur-md divide-x divide-[#74b4ed]/25 overflow-visible">
          <MiniCompass />
          <MiniStepCounter />
          <MiniWeatherClock />
          <MiniWhereAmI
            onOpenRadar={() => {
              setRequestedTool({ id: 'radar', nonce: Date.now() });
              handleSelectTab('tools');
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-11 pb-24 lg:pb-12">
        {activeTab === 'explore' && (
          <ExploreView
            selectedForce={selectedForce}
            onSelectForce={setSelectedForce}
            favorites={progress.favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenRank={setOpenRank}
            onOpenGlossary={() => setGlossaryOpen(true)}
            onOpenTutorial={() => handleSelectTab('tutorial')}
          />
        )}

        {activeTab === 'compare' && <CompareView onOpenRank={setOpenRank} />}

        {activeTab === 'quiz' && (
          <QuizView
            progress={progress}
            feedbackPrefs={feedbackPrefs}
            onChangeFeedbackPrefs={handleChangeFeedbackPrefs}
            onRecordResult={handleRecordQuizResult}
            onRecordDailyChallenge={handleRecordDailyChallenge}
            onRecordMistake={handleRecordMistake}
            onRecordCorrectRank={handleRecordCorrectRank}
            onMarkFlashcardKnown={handleMarkFlashcardKnown}
          />
        )}

        {activeTab === 'tools' && (
          <ToolsView
            requestedTool={requestedTool}
            initialRoomCode={initialRoomCode}
            progress={progress}
          />
        )}

        {activeTab === 'polls' && <PollsView />}

        {activeTab === 'profile' && (
          <ProfileView
            progress={progress}
            feedbackPrefs={feedbackPrefs}
            onChangeFeedbackPrefs={handleChangeFeedbackPrefs}
            onOpenRank={setOpenRank}
            onResetProgress={handleResetProgress}
            onImportProgress={handleImportProgress}
          />
        )}

        {activeTab === 'community' && <CommunityView />}

        {activeTab === 'tutorial' && (
          <InstallTutorialView
            onOpenExplore={() => handleSelectTab('explore')}
            onOpenTour={() => setOnboardingOpen(true)}
          />
        )}

        {activeTab === 'about' && (
          <AboutView
            onNavigate={handleSelectTab}
            onOpenGlossary={() => setGlossaryOpen(true)}
            onOpenTour={() => setOnboardingOpen(true)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNavSwipeHint visible={showNavSwipeHint} onDismiss={dismissNavSwipeHint} />
      <nav
        aria-label={t('nav.bottomAria')}
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)]/96 backdrop-blur-md"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="relative">
          {navCanScrollLeft && (
            <button
              type="button"
              aria-label={lang === 'en' ? 'Scroll left' : lang === 'es' ? 'Desplazar a la izquierda' : 'Deslizar para a esquerda'}
              onClick={() => mobileNavRef.current?.scrollBy({ left: -180, behavior: 'smooth' })}
              className="absolute inset-y-0 left-0 z-10 w-8 flex items-center justify-start pl-0.5 bg-gradient-to-r from-[var(--md-surface-container-low)] via-[var(--md-surface-container-low)]/90 to-transparent text-[#f2cc4d] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 drop-shadow" />
            </button>
          )}
          {navCanScrollRight && (
            <button
              type="button"
              aria-label={lang === 'en' ? 'Scroll right' : lang === 'es' ? 'Desplazar a la derecha' : 'Deslizar para a direita'}
              onClick={() => mobileNavRef.current?.scrollBy({ left: 180, behavior: 'smooth' })}
              className="absolute inset-y-0 right-0 z-10 w-8 flex items-center justify-end pr-0.5 bg-gradient-to-l from-[var(--md-surface-container-low)] via-[var(--md-surface-container-low)]/90 to-transparent text-[#f2cc4d] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 drop-shadow" />
            </button>
          )}

          <div
            ref={mobileNavRef}
            onScroll={updateNavScrollEdges}
            className="flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-h-[66px] px-2"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const mobileLabel =
                item.id === 'polls'
                  ? lang === 'en'
                    ? 'Polls'
                    : lang === 'es'
                      ? 'Encuestas'
                      : 'Sondagens'
                  : t(item.labelKey);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex flex-col items-center justify-center gap-1 py-1.5 min-h-[64px] min-w-[72px] shrink-0 px-2.5 cursor-pointer"
                >
                  <span
                    className={`relative w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                        : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    <Icon className="w-[22px] h-[22px]" />
                    {item.id === 'community' && hasUpdateReady && (
                      <span
                        aria-label={t('nav.updateReadyAria')}
                        className="absolute -top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#f2cc4d] ring-2 ring-[var(--md-surface-container-low)]"
                      />
                    )}
                  </span>
                  <span
                    className={`text-[9.5px] font-medium leading-none tracking-tight whitespace-nowrap ${
                      isActive
                        ? 'text-[var(--md-on-surface)] font-semibold'
                        : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {mobileLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Rank Detail Sheet (Mobile bottom sheet / Desktop side drawer) */}
      <RankDetailSheet
        rank={openRank}
        isFavorite={openRank ? progress.favorites.includes(openRank.id) : false}
        onClose={() => setOpenRank(null)}
        onToggleFavorite={handleToggleFavorite}
        onSelectRank={setOpenRank}
      />

      <GlossarySheet open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <UpdateToast />
      <OnboardingTourModal
        open={onboardingOpen}
        onClose={() => {
          try {
            window.sessionStorage.setItem('postospt:notice-dismissed-session', '1');
          } catch {
            // ignore storage errors
          }
          setOnboardingOpen(false);
        }}
        onNavigate={(tab, tool) => {
          if (tool) {
            setRequestedTool({ id: tool, nonce: Date.now() });
          }
          handleSelectTab(tab);
        }}
      />
      <UnofficialNoticeModal
        suppressed={onboardingOpen}
        onOpenPack={() => {
          setRequestedTool({ id: 'pack', nonce: Date.now() });
          handleSelectTab('tools');
        }}
      />
    </div>
  );
}
