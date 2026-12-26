import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  GitCompareArrows,
  Moon,
  Shield,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type {
  AppTab,
  ForceId,
  QuizMode,
  Rank,
  ThemeSettings,
  UserProgress,
} from './types/ranks';
import { applyMilitaryTheme } from './utils/theme';
import { ExploreView } from './components/ExploreView';
import { CompareView } from './components/CompareView';
import { QuizView } from './components/QuizView';
import { ProfileView } from './components/ProfileView';
import { RankDetailSheet } from './components/RankDetailSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

const STORAGE_THEME_KEY = 'postospt:theme';
const STORAGE_PROGRESS_KEY = 'postospt:progress';

const DEFAULT_THEME: ThemeSettings = {
  mode: 'dark',
};

const DEFAULT_PROGRESS: UserProgress = {
  favorites: [],
  bestScoreInsignia: 0,
  bestScoreEquivalence: 0,
  bestStreak: 0,
  totalQuizzes: 0,
  totalCorrect: 0,
  totalAnswered: 0,
};

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  pageTitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explore', label: 'Patentes', pageTitle: 'PostosPT', icon: Shield },
  { id: 'compare', label: 'Comparar', pageTitle: 'Comparar Forças', icon: GitCompareArrows },
  { id: 'quiz', label: 'Quiz', pageTitle: 'Quiz de Treino', icon: Award },
  { id: 'profile', label: 'Perfil', pageTitle: 'Guardados e Perfil', icon: SlidersHorizontal },
];

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'explore';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param === 'explore' || param === 'compare' || param === 'quiz' || param === 'profile') {
    return param;
  }
  return 'explore';
}

function loadTheme(): ThemeSettings {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  try {
    const raw = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemeSettings>;
    const mode = parsed.mode === 'light' || parsed.mode === 'dark' ? parsed.mode : DEFAULT_THEME.mode;
    return { mode };
  } catch {
    return DEFAULT_THEME;
  }
}

function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites.filter((item): item is string => typeof item === 'string')
        : [],
      bestScoreInsignia:
        typeof parsed.bestScoreInsignia === 'number' ? parsed.bestScoreInsignia : 0,
      bestScoreEquivalence:
        typeof parsed.bestScoreEquivalence === 'number' ? parsed.bestScoreEquivalence : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      totalQuizzes: typeof parsed.totalQuizzes === 'number' ? parsed.totalQuizzes : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(getInitialTab);
  const [selectedForce, setSelectedForce] = useState<ForceId>('exercito');
  const [openRank, setOpenRank] = useState<Rank | null>(null);
  const [theme, setTheme] = useState<ThemeSettings>(loadTheme);
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    applyMilitaryTheme(theme);
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(theme));
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleSelectTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const handleToggleThemeMode = useCallback(() => {
    setTheme((prev) => ({
      ...prev,
      mode: prev.mode === 'dark' ? 'light' : 'dark',
    }));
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
        bestStreak: Math.max(prev.bestStreak, payload.maxStreak),
        totalQuizzes: prev.totalQuizzes + 1,
        totalCorrect: prev.totalCorrect + payload.score,
        totalAnswered: prev.totalAnswered + payload.total,
      }));
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const currentNavItem = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--md-surface)] text-[var(--md-on-surface)]">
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

          <nav aria-label="Navegação principal" className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--md-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {item.label}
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

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleThemeMode}
              aria-label={theme.mode === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              className="h-10 w-10 rounded-full flex items-center justify-center bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] hover:bg-[var(--md-secondary-container)] transition-colors cursor-pointer"
            >
              {theme.mode === 'dark' ? (
                <Sun className="w-4.5 h-4.5" />
              ) : (
                <Moon className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[var(--md-outline-variant)] bg-[var(--md-surface)]/95 backdrop-blur-md">
        <div
          className="h-14 px-4 flex items-center justify-between gap-3"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <span className="text-base font-bold tracking-tight text-[var(--md-on-surface)] truncate">
            {currentNavItem.pageTitle}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={handleToggleThemeMode}
              aria-label={theme.mode === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              className="h-11 w-11 rounded-full flex items-center justify-center text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] transition-colors cursor-pointer"
            >
              {theme.mode === 'dark' ? (
                <Sun className="w-4.5 h-4.5" />
              ) : (
                <Moon className="w-4.5 h-4.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      <OfflineIndicator />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 lg:pb-12">
        {activeTab === 'explore' && (
          <ExploreView
            selectedForce={selectedForce}
            onSelectForce={setSelectedForce}
            favorites={progress.favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenRank={setOpenRank}
          />
        )}

        {activeTab === 'compare' && <CompareView onOpenRank={setOpenRank} />}

        {activeTab === 'quiz' && (
          <QuizView progress={progress} onRecordResult={handleRecordQuizResult} />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            theme={theme}
            onChangeTheme={setTheme}
            progress={progress}
            onOpenRank={setOpenRank}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegação inferior"
        className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)]/96 backdrop-blur-md"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="grid grid-cols-4 min-h-[60px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="flex flex-col items-center justify-center gap-1 py-1.5 min-h-[58px] cursor-pointer"
              >
                <span
                  className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span
                  className={`text-[11px] font-medium leading-none whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--md-on-surface)] font-semibold'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {item.label}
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
    </div>
  );
}
