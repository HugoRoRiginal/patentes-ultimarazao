import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  GitCompareArrows,
  History,
  Info,
  Shield,
  SlidersHorizontal,
  Smartphone,
  Wrench,
} from 'lucide-react';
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
import { ToolsView } from './components/ToolsView';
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
import { LanguageSelector } from './components/LanguageSelector';
import { MiniCompass } from './components/MiniCompass';
import { useI18n } from './i18n/I18nContext';
import type { TranslationKey } from './i18n/translations';
import { getYesterdayDateKey } from './utils/dailyChallenge';
import {
  loadFeedbackPrefs,
  saveFeedbackPrefs,
  type FeedbackPrefs,
} from './utils/feedback';
import { initInstallTracking } from './services/installTracker';
import { initVisitTracking } from './services/visitTracker';
import { getUpdateState, subscribeUpdateState } from './services/pwaUpdate';

const STORAGE_PROGRESS_KEY = 'postospt:progress';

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
  { id: 'explore', labelKey: 'nav.explore', titleKey: 'nav.exploreTitle', icon: Shield },
  { id: 'compare', labelKey: 'nav.compare', titleKey: 'nav.compareTitle', icon: GitCompareArrows },
  { id: 'quiz', labelKey: 'nav.quiz', titleKey: 'nav.quizTitle', icon: Award },
  { id: 'tools', labelKey: 'nav.tools', titleKey: 'nav.toolsTitle', icon: Wrench },
  { id: 'profile', labelKey: 'nav.profile', titleKey: 'nav.profileTitle', icon: SlidersHorizontal },
  { id: 'polls', labelKey: 'nav.polls', titleKey: 'nav.pollsTitle', icon: BarChart3 },
  { id: 'tutorial', labelKey: 'nav.tutorial', titleKey: 'nav.tutorialTitle', icon: Smartphone },
  { id: 'community', labelKey: 'nav.community', titleKey: 'nav.communityTitle', icon: History },
  { id: 'about', labelKey: 'nav.about', titleKey: 'nav.aboutTitle', icon: Info },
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
  return 'explore';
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
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [selectedForce, setSelectedForce] = useState<ForceId>('exercito');
  const [openRank, setOpenRank] = useState<Rank | null>(null);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);
  const [feedbackPrefs, setFeedbackPrefs] = useState<FeedbackPrefs>(loadFeedbackPrefs);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [hasUpdateReady, setHasUpdateReady] = useState(
    () => getUpdateState().status === 'update-ready'
  );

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
          className="w-full h-full object-cover object-center opacity-20"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, transparent 0%, rgba(30, 52, 72, 0.72) 60%, var(--md-surface) 100%)',
          }}
        />
      </div>

      {/* Desktop Top Header (3 balanced zones) */}
      <header className="hidden lg:block sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface)]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleSelectTab('explore')}
            className="text-lg font-bold tracking-tight text-[var(--md-on-surface)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            PostosPT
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
          className="h-14 px-4 flex items-center justify-between gap-2.5"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <span className="text-base font-bold tracking-tight text-[var(--md-on-surface)] truncate">
            {t(currentNavItem.titleKey)}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <LanguageSelector variant="compact" />
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </header>

      <OfflineIndicator />
      <MiniCompass />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-14 sm:pt-14 pb-24 lg:pb-12">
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

        {activeTab === 'tools' && <ToolsView />}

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

        {activeTab === 'tutorial' && <InstallTutorialView />}

        {activeTab === 'about' && (
          <AboutView
            onNavigate={handleSelectTab}
            onOpenGlossary={() => setGlossaryOpen(true)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t('nav.bottomAria')}
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)]/96 backdrop-blur-md"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-h-[60px] px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-1 py-1.5 min-h-[58px] min-w-[68px] flex-1 shrink-0 px-2.5 cursor-pointer"
              >
                <span
                  className={`relative w-8 h-6 rounded-full flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  <Icon className="w-[16px] h-[16px]" />
                  {item.id === 'community' && hasUpdateReady && (
                    <span
                      aria-label={t('nav.updateReadyAria')}
                      className="absolute -top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#f2cc4d] ring-2 ring-[var(--md-surface-container-low)]"
                    />
                  )}
                </span>
                <span
                  className={`text-[9px] font-medium leading-none tracking-tighter whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--md-on-surface)] font-semibold'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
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
    </div>
  );
}
