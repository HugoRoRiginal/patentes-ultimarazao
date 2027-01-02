import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ShieldCheck } from 'lucide-react';
import {
  SkullAwardIcon,
  SkullBrandIcon,
  SkullHistoryIcon,
  SkullInfoIcon,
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
import {
  applyMilitaryTheme,
  loadThemeMode,
  subscribeThemeMode,
  type AppThemeMode,
} from './utils/theme';
import skullThemeBg from './assets/images/skull_tactical_art_1798582553686.webp';
import newyearFireworksBg from './assets/images/newyear_fireworks_art_1798582701649.webp';
import themeCamoBg from './assets/images/theme_camo_woodland_1798832386395.webp';
import themeDesertBg from './assets/images/theme_desert_multicam_1798832388123.webp';
import themeNightOpsBg from './assets/images/theme_nightops_nvg_1798832386859.webp';
import themeNavalBg from './assets/images/theme_naval_maritime_1798832797795.webp';
import themeArcticBg from './assets/images/theme_arctic_tactical_1798832798433.webp';
import { ExploreView } from './components/ExploreView';
import type { ToolSectionId } from './components/ToolsView';

const loadCompareView = () => import('./components/CompareView');
const loadQuizView = () => import('./components/QuizView');
const loadToolsView = () => import('./components/ToolsView');
const loadProfileView = () => import('./components/ProfileView');
const loadCommunityView = () => import('./components/CommunityView');
const loadInstallTutorialView = () => import('./components/InstallTutorialView');
const loadAboutView = () => import('./components/AboutView');
const loadPollsView = () => import('./components/PollsView');
const loadCommunityChatView = () => import('./components/CommunityChatView');
const loadFacebookFeedView = () => import('./components/FacebookFeedView');
const loadCommunityPackTool = () => import('./components/tools/CommunityPackTool');
const loadRankDetailSheet = () => import('./components/RankDetailSheet');
const loadGlossarySheet = () => import('./components/GlossarySheet');

const NewYearFireworksCanvas = lazy(() =>
  import('./components/NewYearFireworksCanvas').then((m) => ({
    default: m.NewYearFireworksCanvas,
  }))
);
const NewYearCountdownBanner = lazy(() =>
  import('./components/NewYearCountdownBanner').then((m) => ({
    default: m.NewYearCountdownBanner,
  }))
);
const SniperEffectsCanvas = lazy(() =>
  import('./components/SniperEffectsCanvas').then((m) => ({
    default: m.SniperEffectsCanvas,
  }))
);
const ThemeEffectsCanvas = lazy(() =>
  import('./components/ThemeEffectsCanvas').then((m) => ({
    default: m.ThemeEffectsCanvas,
  }))
);
const CompareView = lazy(() =>
  loadCompareView().then((m) => ({ default: m.CompareView }))
);
const QuizView = lazy(() =>
  loadQuizView().then((m) => ({ default: m.QuizView }))
);
const ToolsView = lazy(() =>
  loadToolsView().then((m) => ({ default: m.ToolsView }))
);
const ProfileView = lazy(() =>
  loadProfileView().then((m) => ({ default: m.ProfileView }))
);
const CommunityView = lazy(() =>
  loadCommunityView().then((m) => ({ default: m.CommunityView }))
);
const InstallTutorialView = lazy(() =>
  loadInstallTutorialView().then((m) => ({
    default: m.InstallTutorialView,
  }))
);
const AboutView = lazy(() =>
  loadAboutView().then((m) => ({ default: m.AboutView }))
);
const PollsView = lazy(() =>
  loadPollsView().then((m) => ({ default: m.PollsView }))
);
const CommunityChatView = lazy(() =>
  loadCommunityChatView().then((m) => ({ default: m.CommunityChatView }))
);
const FacebookFeedView = lazy(() =>
  loadFacebookFeedView().then((m) => ({ default: m.FacebookFeedView }))
);
const CommunityPackTool = lazy(() =>
  loadCommunityPackTool().then((m) => ({ default: m.CommunityPackTool }))
);
const AdminView = lazy(() =>
  import('./components/AdminView').then((m) => ({ default: m.AdminView }))
);
const RankDetailSheet = lazy(() =>
  loadRankDetailSheet().then((m) => ({ default: m.RankDetailSheet }))
);
const GlossarySheet = lazy(() =>
  loadGlossarySheet().then((m) => ({ default: m.GlossarySheet }))
);

const ViewFallback: React.FC = () => (
  <div className="rounded-2xl border border-[var(--md-outline-variant)]/50 bg-[var(--md-surface-container)]/60 p-6 animate-pulse">
    <div className="h-5 w-40 rounded-lg bg-[var(--md-surface-container-high)]/70 mb-4" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div className="h-24 rounded-xl bg-[var(--md-surface-container-low)]/70" />
      <div className="h-24 rounded-xl bg-[var(--md-surface-container-low)]/70" />
      <div className="h-24 rounded-xl bg-[var(--md-surface-container-low)]/70 hidden lg:block" />
    </div>
  </div>
);
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { UpdateToast } from './components/UpdateToast';
import { GlassNoticeToast } from './components/GlassNoticeToast';
import { UnofficialNoticeModal } from './components/UnofficialNoticeModal';
import {
  OnboardingTourModal,
  shouldOpenOnboardingOnLoad,
} from './components/OnboardingTourModal';
import {
  NavUpdateNoticeModal,
  markNavUpdateNoticeDone,
  shouldOpenNavUpdateNotice,
} from './components/NavUpdateNoticeModal';
import { LanguageSelector } from './components/LanguageSelector';
import { ThemeSelector } from './components/ThemeSelector';
import { MiniCompass } from './components/MiniCompass';
import { MiniStepCounter } from './components/MiniStepCounter';
import { MiniWeatherClock } from './components/MiniWeatherClock';
import { MiniWhereAmI } from './components/MiniWhereAmI';
import { useI18n } from './i18n/I18nContext';
import type { TranslationKey } from './i18n/translations';
import { getYesterdayDateKey } from './utils/dailyChallenge';
import {
  TabSkullPulse,
  type SkullPulseOrigin,
  type TabTransitionDirection,
} from './components/TabSkullPulse';
import {
  loadFeedbackPrefs,
  saveFeedbackPrefs,
  triggerGestureTick,
  type FeedbackPrefs,
} from './utils/feedback';
import { initInstallTracking, isRunningInstalled } from './services/installTracker';
import { initVisitTracking } from './services/visitTracker';
import { getUpdateState, subscribeUpdateState } from './services/pwaUpdate';
import {
  isUserPollAdmin,
  signOutPollAdmin,
  subscribePollAuth,
} from './services/polls';
import { useSwipeTabNavigation } from './hooks/useGestures';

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

type PrimaryTab = 'explore' | 'quiz' | 'tools' | 'community' | 'about';

const NAV_ITEMS: Array<{
  id: PrimaryTab;
  labelKey: TranslationKey;
  titleKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explore', labelKey: 'nav.explore', titleKey: 'nav.exploreTitle', icon: SkullShieldIcon },
  { id: 'quiz', labelKey: 'nav.quiz', titleKey: 'nav.quizTitle', icon: SkullAwardIcon },
  { id: 'tools', labelKey: 'nav.tools', titleKey: 'nav.toolsTitle', icon: SkullToolsIcon },
  { id: 'community', labelKey: 'nav.community', titleKey: 'nav.pollsTitle', icon: SkullHistoryIcon },
  { id: 'about', labelKey: 'nav.about', titleKey: 'nav.aboutTitle', icon: SkullInfoIcon },
];

function tabToPrimary(tab: AppTab): PrimaryTab {
  if (tab === 'compare') return 'explore';
  if (tab === 'tools') return 'tools';
  if (tab === 'polls' || tab === 'chat' || tab === 'feed' || tab === 'pack' || tab === 'community') return 'community';
  if (tab === 'profile' || tab === 'tutorial' || tab === 'about' || tab === 'admin') {
    return 'about';
  }
  return tab;
}

const PRIMARY_TAB_ORDER: PrimaryTab[] = ['explore', 'quiz', 'tools', 'community', 'about'];

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'explore';
  const params = new URLSearchParams(window.location.search);
  const param = params.get('tab');
  const toolParam = params.get('tool');
  if (toolParam === 'pack') return 'pack';
  if (
    param === 'explore' ||
    param === 'compare' ||
    param === 'quiz' ||
    param === 'tools' ||
    param === 'polls' ||
    param === 'chat' ||
    param === 'feed' ||
    param === 'pack' ||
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
  const [navUpdateOpen, setNavUpdateOpen] = useState<boolean>(shouldOpenNavUpdateNotice);
  const [hasUpdateReady, setHasUpdateReady] = useState(
    () => getUpdateState().status === 'update-ready'
  );
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const isAdmin = isUserPollAdmin(adminUser);

  const [themeMode, setThemeModeState] = useState<AppThemeMode>(loadThemeMode);

  useEffect(() => {
    applyMilitaryTheme();
    try {
      window.localStorage.removeItem('postospt:theme');
    } catch {
      // Ignore storage errors
    }
    return subscribeThemeMode(setThemeModeState);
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

  useEffect(() => subscribePollAuth(setAdminUser), []);

  // Eager background preload of all lazy tabs & sheets for instant 0ms switching
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      void loadCompareView();
      void loadQuizView();
      void loadToolsView();
      void loadRankDetailSheet();
    }, 120);
    const t2 = window.setTimeout(() => {
      void loadPollsView();
      void loadCommunityChatView();
      void loadFacebookFeedView();
      void loadCommunityPackTool();
      void loadCommunityView();
      void loadAboutView();
      void loadProfileView();
      void loadInstallTutorialView();
      void loadGlossarySheet();
    }, 340);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const [tabPulse, setTabPulse] = useState<{ key: number; origin: SkullPulseOrigin | null }>({
    key: 0,
    origin: null,
  });
  const activeTabRef = useRef(activeTab);
  const hapticsRef = useRef(feedbackPrefs.hapticsEnabled);
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  useEffect(() => {
    hapticsRef.current = feedbackPrefs.hapticsEnabled;
  }, [feedbackPrefs.hapticsEnabled]);

  const [tabDirection, setTabDirection] = useState<TabTransitionDirection>('sub');

  const handleSelectTab = useCallback((tab: AppTab, origin?: SkullPulseOrigin | null) => {
    const prevTab = activeTabRef.current;
    if (prevTab !== tab) {
      const prevIdx = PRIMARY_TAB_ORDER.indexOf(tabToPrimary(prevTab));
      const nextIdx = PRIMARY_TAB_ORDER.indexOf(tabToPrimary(tab));
      const dir: TabTransitionDirection =
        nextIdx > prevIdx ? 'right' : nextIdx < prevIdx ? 'left' : 'sub';
      setTabDirection(dir);
      setTabPulse((prev) => ({ key: prev.key + 1, origin: origin ?? null }));
      triggerGestureTick(hapticsRef.current);
    }
    activeTabRef.current = tab;
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const getClickOrigin = useCallback((e: React.MouseEvent<HTMLElement>): SkullPulseOrigin => {
    if (e.clientX > 0 || e.clientY > 0) {
      return { x: e.clientX, y: e.clientY };
    }
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, []);

  useEffect(() => {
    if (!isAdmin && activeTab === 'admin') {
      setActiveTab('about');
    }
  }, [isAdmin, activeTab]);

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

  const { swipeDir, swipeHandlers } = useSwipeTabNavigation({
    activeTab,
    onSelectTab: handleSelectTab,
    enabled:
      feedbackPrefs.gesturesEnabled &&
      !openRank &&
      !glossaryOpen &&
      !onboardingOpen &&
      !navUpdateOpen,
    hapticsEnabled: feedbackPrefs.hapticsEnabled,
  });

  const currentNavItem = NAV_ITEMS.find((n) => n.id === tabToPrimary(activeTab)) ?? NAV_ITEMS[0];
  const mobileHeaderTitle =
    activeTab === 'compare'
      ? t('nav.compare')
      : activeTab === 'profile'
        ? t('nav.profile')
        : activeTab === 'community'
          ? t('nav.community')
          : activeTab === 'tutorial'
            ? lang === 'en'
              ? 'Install App'
              : 'Instalar App'
            : activeTab === 'polls'
              ? lang === 'en'
                ? 'Polls'
                : lang === 'es'
                  ? 'Encuestas'
                  : 'Sondagens'
              : activeTab === 'chat'
                ? 'Chat'
                : activeTab === 'feed'
                  ? 'Facebook'
                  : activeTab === 'pack'
                    ? 'Pack'
                    : activeTab === 'admin'
                      ? 'Admin'
                      : t(currentNavItem.titleKey);

  return (
    <div className="relative isolate min-h-dvh flex flex-col bg-transparent text-[var(--md-on-surface)]">
      {/* Global atmospheric backdrop */}
      <div
        aria-hidden="true"
        data-app-backdrop-wrap=""
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      >
        {themeMode === 'sniper' ? (
          <div className="absolute inset-0 overflow-hidden bg-[#060E09]">
            <div className="sniper-stage">
              <img
                src="/assets/sniper_wallpaper.webp"
                alt=""
                decoding="async"
                fetchPriority="high"
                data-app-backdrop="sniper"
                className="w-full h-full object-cover select-none"
              />
              <div aria-hidden="true" className="sniper-lens-halo" />
              <div aria-hidden="true" className="sniper-scope-glint" />
            </div>
            <div aria-hidden="true" className="sniper-shimmer-band" />
            <div aria-hidden="true" className="sniper-hud-corners" />
            <div aria-hidden="true" className="sniper-pt-accent" />
          </div>
        ) : themeMode === 'skull' ? (
          <img
            src={skullThemeBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="skull"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'newyear' ? (
          <img
            src={newyearFireworksBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="newyear"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'camo' ? (
          <img
            src={themeCamoBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="camo"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'desert' ? (
          <img
            src={themeDesertBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="desert"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'nightops' ? (
          <img
            src={themeNightOpsBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="nightops"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'naval' ? (
          <img
            src={themeNavalBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="naval"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : themeMode === 'arctic' ? (
          <img
            src={themeArcticBg}
            alt=""
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            data-app-backdrop="arctic"
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : (
          <img
            src="/assets/aistudio/photo_2026-12-26_18-30-23_00d8798b.jpg"
            alt=""
            decoding="async"
            fetchPriority="high"
            data-app-backdrop="default"
            className="w-full h-full object-cover object-center opacity-70 transition-opacity duration-500"
          />
        )}
        <div
          data-app-vignette=""
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(38, 73, 107, 0.06) 0%, rgba(38, 73, 107, 0.24) 55%, rgba(29, 57, 84, 0.56) 100%)',
          }}
        />
        {themeMode === 'newyear' ? (
          <Suspense fallback={null}>
            <NewYearFireworksCanvas />
          </Suspense>
        ) : themeMode === 'sniper' ? (
          <Suspense fallback={null}>
            <SniperEffectsCanvas />
          </Suspense>
        ) : (
          <Suspense fallback={null}>
            <ThemeEffectsCanvas mode={themeMode} />
          </Suspense>
        )}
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

      {/* Sticky Header + Tactical Pill Wrapper (prevents safe-area clipping on iOS/Android) */}
      <div className="sticky top-0 z-30">
        {/* Desktop Top Header (3 balanced zones) */}
        <header className="hidden lg:block border-b border-[var(--md-outline-variant)]/85 bg-[var(--md-surface)] backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.34)]">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={(e) => handleSelectTab('explore', getClickOrigin(e))}
            className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[var(--md-on-surface)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SkullBrandIcon className="w-6 h-6 text-[var(--md-primary)]" />
            <span>PostosPT</span>
          </button>

          <nav aria-label={t('nav.mainAria')} className="flex items-center gap-5 xl:gap-6">
            {NAV_ITEMS.map((item) => {
              const primaryActive = tabToPrimary(activeTab);
              const isActive = primaryActive === item.id;
              const navLabel =
                item.id === 'community'
                  ? lang === 'en'
                    ? 'Community'
                    : lang === 'es'
                      ? 'Comunidad'
                      : 'Comunidade'
                  : item.id === 'about'
                    ? lang === 'en'
                      ? 'More'
                      : lang === 'es'
                        ? 'Más'
                        : 'Mais'
                    : t(item.labelKey);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) =>
                    handleSelectTab(item.id === 'community' ? 'polls' : item.id, getClickOrigin(e))
                  }
                  aria-current={isActive ? 'page' : undefined}
                  className={`tap-snappy relative py-2 text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[var(--md-primary)] font-semibold'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {navLabel}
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
                      className="absolute -inset-x-1 -bottom-[15px] h-0.5 rounded-full bg-gradient-to-r from-transparent via-[var(--md-primary)] to-transparent shadow-[0_0_12px_rgba(245,208,78,0.68)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeSelector />
            <LanguageSelector variant="compact" />
            <PWAInstallButton variant="compact" />
          </div>
        </div>
      </header>

        {/* Mobile Compact Header */}
        <header
          className="lg:hidden border-b border-[var(--md-outline-variant)] bg-[var(--md-surface)] backdrop-blur-lg shadow-[0_4px_18px_rgba(0,0,0,0.32)]"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
        <div className="px-3 sm:px-4 pt-2 pb-1.5 flex flex-col gap-1">
          <div
            data-skull-badge=""
            className="w-full flex items-center justify-center gap-1.5 sm:gap-2"
          >
            <SkullBrandIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold tracking-[0.06em] text-[var(--md-primary)] leading-none text-center uppercase whitespace-nowrap">
              Grupo Operações Especiais
            </span>
            <SkullBrandIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
          </div>
          <div className="min-h-[40px] flex items-center justify-between gap-2">
            <span className="text-sm font-bold tracking-tight text-[var(--md-on-surface)] truncate min-w-0">
              {mobileHeaderTitle}
            </span>
            <div className="flex items-center justify-end gap-1.5 shrink-0">
              <ThemeSelector buttonClassName="border-[#ee4f3d]" />
              <LanguageSelector variant="compact" />
              <PWAInstallButton variant="compact" />
            </div>
          </div>
        </div>
      </header>

        <div className="relative py-1.5 sm:py-2 flex justify-center items-center z-20 pointer-events-none">
          <div
            data-tactical-pill=""
            className="relative pointer-events-auto inline-flex items-center rounded-full bg-[var(--md-surface)] border border-[var(--md-outline-variant)] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-lg divide-x divide-[var(--md-outline-variant)]/40 overflow-visible"
          >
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
      </div>

      <OfflineIndicator />

      {/* Main Content */}
      <main
        {...swipeHandlers}
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-28 lg:pb-12 ${
          swipeDir === 'left'
            ? 'animate-swipe-left'
            : swipeDir === 'right'
              ? 'animate-swipe-right'
              : ''
        }`}
      >
        {themeMode === 'newyear' && (
          <Suspense fallback={null}>
            <NewYearCountdownBanner lang={lang} />
          </Suspense>
        )}
        {/* Sub-tab switchers for consolidated primary tabs */}
        {(activeTab === 'explore' || activeTab === 'compare') && (
          <div className="mb-5 flex justify-center sm:justify-start">
            <div
              role="tablist"
              className="inline-flex p-1 rounded-2xl bg-[var(--md-surface)] backdrop-blur-xl border border-[var(--md-outline-variant)]/85 shadow-[0_8px_24px_rgba(0,0,0,0.28)] gap-1"
            >
              {(
                [
                  { id: 'explore' as const, label: t('nav.explore') },
                  { id: 'compare' as const, label: t('nav.compare') },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === sub.id}
                  onClick={(e) => handleSelectTab(sub.id, getClickOrigin(e))}
                  className={`tap-snappy min-h-[38px] px-4 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                    activeTab === sub.id
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_4px_14px_rgba(245,208,78,0.28)] ring-1 ring-[var(--md-primary)]/40'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]/70'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'polls' || activeTab === 'chat' || activeTab === 'feed' || activeTab === 'pack' || activeTab === 'community') && (
          <div className="mb-5 flex justify-center sm:justify-start">
            <div
              role="tablist"
              className="inline-flex max-w-full overflow-x-auto no-scrollbar p-1 rounded-2xl bg-[var(--md-surface)] backdrop-blur-xl border border-[var(--md-outline-variant)]/85 shadow-[0_8px_24px_rgba(0,0,0,0.28)] gap-1"
            >
              {(
                [
                  {
                    id: 'polls' as const,
                    label: lang === 'en' ? 'Polls' : lang === 'es' ? 'Encuestas' : 'Sondagens',
                  },
                  {
                    id: 'chat' as const,
                    label: 'Chat',
                  },
                  {
                    id: 'feed' as const,
                    label: 'Facebook',
                  },
                  {
                    id: 'pack' as const,
                    label: 'Pack',
                  },
                  {
                    id: 'community' as const,
                    label: t('nav.community'),
                    dot: hasUpdateReady,
                  },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === sub.id}
                  onClick={(e) => handleSelectTab(sub.id, getClickOrigin(e))}
                  className={`tap-snappy min-h-[38px] px-4 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === sub.id
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_4px_14px_rgba(245,208,78,0.28)] ring-1 ring-[var(--md-primary)]/40'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]/70'
                  }`}
                >
                  <span>{sub.label}</span>
                  {'dot' in sub && sub.dot && (
                    <span className="w-2 h-2 rounded-full bg-[#f5d04e] shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {(activeTab === 'about' ||
          activeTab === 'profile' ||
          activeTab === 'tutorial' ||
          (isAdmin && activeTab === 'admin')) && (
          <div className="mb-5 flex justify-center sm:justify-start">
            <div
              role="tablist"
              className="inline-flex max-w-full overflow-x-auto no-scrollbar p-1 rounded-2xl bg-[var(--md-surface)] backdrop-blur-xl border border-[var(--md-outline-variant)]/85 shadow-[0_8px_24px_rgba(0,0,0,0.28)] gap-1"
            >
              {(
                [
                  { id: 'about' as const, label: t('nav.about') },
                  { id: 'profile' as const, label: t('nav.profile') },
                  {
                    id: 'tutorial' as const,
                    label: lang === 'en' ? 'Install App' : 'Instalar App',
                  },
                  ...(isAdmin
                    ? [{ id: 'admin' as const, label: 'Admin', isAdminTab: true }]
                    : []),
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === sub.id}
                  onClick={(e) => handleSelectTab(sub.id, getClickOrigin(e))}
                  className={`tap-snappy min-h-[38px] px-3.5 sm:px-4 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === sub.id
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)] shadow-[0_4px_14px_rgba(245,208,78,0.28)] ring-1 ring-[var(--md-primary)]/40'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]/70'
                  }`}
                >
                  {'isAdminTab' in sub && sub.isAdminTab && (
                    <ShieldCheck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        activeTab === sub.id
                          ? 'text-[var(--md-on-primary)]'
                          : 'text-[#f5d04e]'
                      }`}
                    />
                  )}
                  <span>{sub.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div
          key={activeTab}
          className={
            tabDirection === 'right'
              ? 'tab-enter-right'
              : tabDirection === 'left'
                ? 'tab-enter-left'
                : 'tab-enter-sub'
          }
        >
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

        <Suspense fallback={<ViewFallback />}>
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
            />
          )}

          {activeTab === 'polls' && (
            <PollsView
              onOpenAdmin={isAdmin ? () => handleSelectTab('admin') : undefined}
            />
          )}

          {activeTab === 'chat' && <CommunityChatView />}

          {activeTab === 'feed' && (
            <FacebookFeedView
              onOpenAdmin={isAdmin ? () => handleSelectTab('admin') : undefined}
            />
          )}

          {activeTab === 'pack' && <CommunityPackTool progress={progress} />}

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
            />
          )}

          {activeTab === 'about' && (
            <AboutView
              onNavigate={handleSelectTab}
              onOpenGlossary={() => setGlossaryOpen(true)}
              onOpenTour={() => setOnboardingOpen(true)}
            />
          )}

          {isAdmin && adminUser && activeTab === 'admin' && (
            <AdminView
              user={adminUser}
              onSignOut={() => void signOutPollAdmin()}
              onOpenPolls={() => handleSelectTab('polls')}
              onNavigate={handleSelectTab}
            />
          )}
        </Suspense>
        </div>
      </main>

      {/* Mobile Floating Glass Dock — 5 primary tabs, zero horizontal scroll */}
      <nav
        aria-label={t('nav.bottomAria')}
        className="lg:hidden fixed inset-x-3 z-30 rounded-[26px] border border-[var(--md-outline-variant)]/90 bg-[var(--md-surface)] backdrop-blur-2xl shadow-[0_16px_38px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,255,255,0.16)] overflow-hidden"
        style={{ bottom: 'max(10px, env(safe-area-inset-bottom, 0px))' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
        <div className="grid grid-cols-5 min-h-[62px] px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = tabToPrimary(activeTab) === item.id;
            const mobileLabel =
              item.id === 'community'
                ? lang === 'en'
                  ? 'Community'
                  : lang === 'es'
                    ? 'Comunidad'
                    : 'Comunidade'
                : item.id === 'about'
                  ? lang === 'en'
                    ? 'More'
                    : lang === 'es'
                      ? 'Más'
                      : 'Mais'
                  : item.id === 'tools'
                    ? lang === 'en'
                      ? 'Tools'
                      : lang === 'es'
                        ? 'Herram.'
                        : 'Ferram.'
                    : t(item.labelKey);
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => handleSelectTab(item.id === 'community' ? 'polls' : item.id, getClickOrigin(e))}
                aria-current={isActive ? 'page' : undefined}
                className="tap-snappy flex flex-col items-center justify-center gap-0.5 py-1.5 min-h-[60px] min-w-0 cursor-pointer"
              >
                <span
                  key={isActive ? `${item.id}-${tabPulse.key}` : item.id}
                  className={`relative w-11 h-7 rounded-full flex items-center justify-center transition-transform duration-150 ${
                    isActive
                      ? 'nav-icon-pop bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]/45 shadow-[0_4px_12px_rgba(15,23,42,0.16)]'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  <Icon className="w-[20px] h-[20px]" />
                  {item.id === 'community' && hasUpdateReady && (
                    <span
                      aria-label={t('nav.updateReadyAria')}
                      className="absolute -top-0.5 right-0.5 w-2 h-2 rounded-full bg-[var(--md-primary)] ring-2 ring-[var(--md-surface)]"
                    />
                  )}
                </span>
                <span
                  className={`text-[10px] leading-none tracking-tight whitespace-nowrap truncate max-w-full ${
                    isActive
                      ? 'text-[var(--md-primary)] font-bold'
                      : 'text-[var(--md-on-surface-variant)] font-medium'
                  }`}
                >
                  {mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Rank Detail Sheet (Mobile bottom sheet / Desktop side drawer) */}
      <Suspense fallback={null}>
        {openRank && (
          <RankDetailSheet
            rank={openRank}
            isFavorite={progress.favorites.includes(openRank.id)}
            onClose={() => setOpenRank(null)}
            onToggleFavorite={handleToggleFavorite}
            onSelectRank={setOpenRank}
            gesturesEnabled={feedbackPrefs.gesturesEnabled}
            hapticsEnabled={feedbackPrefs.hapticsEnabled}
          />
        )}

        {glossaryOpen && (
          <GlossarySheet
            open={glossaryOpen}
            onClose={() => setGlossaryOpen(false)}
            gesturesEnabled={feedbackPrefs.gesturesEnabled}
            hapticsEnabled={feedbackPrefs.hapticsEnabled}
          />
        )}
      </Suspense>
      <UpdateToast />
      <OnboardingTourModal
        open={onboardingOpen}
        onClose={() => {
          markNavUpdateNoticeDone();
          try {
            window.sessionStorage.setItem('postospt:notice-dismissed-session', '1');
          } catch {
            // ignore storage errors
          }
          setOnboardingOpen(false);
        }}
        onNavigate={(tab, tool) => {
          markNavUpdateNoticeDone();
          if (tool) {
            setRequestedTool({ id: tool, nonce: Date.now() });
          }
          handleSelectTab(tab);
        }}
      />
      <NavUpdateNoticeModal
        open={navUpdateOpen && !onboardingOpen}
        onClose={() => {
          try {
            window.sessionStorage.setItem('postospt:notice-dismissed-session', '1');
          } catch {
            // ignore storage errors
          }
          setNavUpdateOpen(false);
        }}
        onNavigate={(tab) => {
          handleSelectTab(tab);
        }}
      />
      <UnofficialNoticeModal
        suppressed={onboardingOpen || navUpdateOpen}
      />
      <GlassNoticeToast
        lang={lang}
        suppressed={onboardingOpen || navUpdateOpen}
      />
      <TabSkullPulse
        pulseKey={tabPulse.key}
        origin={tabPulse.origin}
        themeMode={themeMode}
        direction={tabDirection}
        isSkullTheme={themeMode === 'skull'}
      />
    </div>
  );
}
