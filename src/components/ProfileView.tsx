import React from 'react';
import { Bookmark, ChevronRight, Moon, RotateCcw, Sun } from 'lucide-react';
import type { Rank, ThemeSettings, UserProgress } from '../types/ranks';
import { FORCE_MAP } from '../data/forces';
import { RANKS } from '../data/ranks';
import { RankInsignia } from './RankInsignia';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  theme: ThemeSettings;
  onChangeTheme: (next: ThemeSettings) => void;
  progress: UserProgress;
  onOpenRank: (rank: Rank) => void;
  onResetProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  theme,
  onChangeTheme,
  progress,
  onOpenRank,
  onResetProgress,
}) => {
  const favoriteRanks = RANKS.filter((r) => progress.favorites.includes(r.id));
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Military Appearance & App Install */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[var(--md-on-surface)]">
              Aparência Militar
            </h1>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
              Tema institucional em verde-oliva e dourado metálico. Escolhe o contraste para dia ou noite.
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)]">
            <button
              type="button"
              onClick={() => onChangeTheme({ mode: 'dark' })}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                theme.mode === 'dark'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Escuro
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme({ mode: 'light' })}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                theme.mode === 'light'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Claro
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--md-outline-variant)] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[var(--md-on-surface-variant)]">
            Instala o PostosPT no ecrã inicial do Android para consulta rápida sem internet.
          </div>
          <div className="w-full sm:w-auto">
            <PWAInstallButton variant="sidebar" className="!w-full sm:!w-auto" />
          </div>
        </div>
      </section>

      {/* Saved Favorites */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[var(--md-primary)]" />
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              Postos guardados
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--md-on-surface-variant)]">
            {favoriteRanks.length}
          </span>
        </div>

        {favoriteRanks.length === 0 ? (
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-6 text-center text-xs text-[var(--md-on-surface-variant)]">
            Ainda não guardaste nenhum posto. Toca no ícone de marcador em qualquer patente para a rever aqui.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {favoriteRanks.map((rank) => {
              const force = FORCE_MAP[rank.forceId];
              return (
                <button
                  key={rank.id}
                  type="button"
                  onClick={() => onOpenRank(rank)}
                  className="w-full min-h-[64px] p-3 rounded-xl border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <RankInsignia spec={rank.insignia} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                      {rank.shortName || rank.name}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] truncate">
                      {force.shortName}
                      {rank.natoCode ? ` · ${rank.natoCode}` : ''}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Progress & Reset */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">Progresso no dispositivo</h2>
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-xs font-medium text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Repor dados locais
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Rondas</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.totalQuizzes}
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Acerto</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Insígnias</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreInsignia}/10
            </div>
          </div>
          <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
            <div className="text-[11px] text-[var(--md-on-surface-variant)]">Equivalências</div>
            <div className="text-xl font-mono font-bold tabular-nums text-[var(--md-on-surface)] mt-1">
              {progress.bestScoreEquivalence}/10
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
