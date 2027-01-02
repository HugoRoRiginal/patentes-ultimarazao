import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ChevronRight, Layers, X } from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { useI18n } from '../i18n/I18nContext';
import {
  SkullAwardIcon,
  SkullBrandIcon,
  SkullHistoryIcon,
  SkullInfoIcon,
  SkullShieldIcon,
  SkullToolsIcon,
} from './icons/TacticalSkullIcons';
import { shouldOpenOnboardingOnLoad } from './OnboardingTourModal';

export const NAV_5TABS_NOTICE_KEY = 'postospt:nav-5tabs-notice-v2';

export function shouldOpenNavUpdateNotice(): boolean {
  if (typeof window === 'undefined') return false;
  if (shouldOpenOnboardingOnLoad()) return false;
  try {
    return window.localStorage.getItem(NAV_5TABS_NOTICE_KEY) !== '1';
  } catch {
    return false;
  }
}

export function markNavUpdateNoticeDone(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NAV_5TABS_NOTICE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

interface MappingRow {
  targetTab: AppTab;
  icon: React.ComponentType<{ className?: string }>;
  newLabel: string;
  oldParts: string;
  accent: string;
  unchanged?: boolean;
}

interface NavUpdateNoticeModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: AppTab) => void;
}

export const NavUpdateNoticeModal: React.FC<NavUpdateNoticeModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const { lang } = useI18n();

  const handleClose = () => {
    markNavUpdateNoticeDone();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markNavUpdateNoticeDone();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const copy =
    lang === 'en'
      ? {
          badge: 'Updated Menu · 9 → 5 Tabs',
          title: 'We simplified the tab bar',
          summary:
            'Nothing was removed! To eliminate horizontal scrolling on phones, the 9 old tabs are now neatly grouped into 5 main tabs:',
          tipLabel: 'How to switch inside a tab',
          tipText: 'Tap the buttons at the top of each section to switch sub-pages:',
          demoA: 'Ranks',
          demoB: 'Compare',
          cta: 'Got it, continue',
          closeAria: 'Close update notice',
          rows: [
            {
              targetTab: 'explore',
              icon: SkullShieldIcon,
              newLabel: 'Ranks',
              oldParts: 'Ranks + Compare',
              accent: '#74b4ed',
            },
            {
              targetTab: 'quiz',
              icon: SkullAwardIcon,
              newLabel: 'Quiz',
              oldParts: 'Quiz & Flashcards',
              accent: '#f5d04e',
              unchanged: true,
            },
            {
              targetTab: 'tools',
              icon: SkullToolsIcon,
              newLabel: 'Tools',
              oldParts: 'Where Am I?, Radar GPS + 9 offline tools (11 total)',
              accent: '#34d399',
              unchanged: true,
            },
            {
              targetTab: 'polls',
              icon: SkullHistoryIcon,
              newLabel: 'Community',
              oldParts: 'Polls · Chat · Facebook · Pack · Updates',
              accent: '#74b4ed',
            },
            {
              targetTab: 'about',
              icon: SkullInfoIcon,
              newLabel: 'More',
              oldParts: 'About + Profile + Install App',
              accent: '#f5d04e',
            },
          ] as MappingRow[],
          sameTag: 'Same',
          tapHint: 'Tap any row to jump straight there.',
        }
      : lang === 'es'
        ? {
            badge: 'Menú Actualizado · 9 → 5 Pestañas',
            title: 'Simplificamos la barra de pestañas',
            summary:
              '¡No se eliminó nada! Para evitar el scroll lateral en el móvil, agrupamos las 9 pestañas anteriores en 5 principales:',
            tipLabel: 'Cómo cambiar dentro de una pestaña',
            tipText: 'Pulsa los botones en la parte superior de cada sección:',
            demoA: 'Rangos',
            demoB: 'Comparar',
            cta: 'Entendido, continuar',
            closeAria: 'Cerrar aviso de actualización',
            rows: [
              {
                targetTab: 'explore',
                icon: SkullShieldIcon,
                newLabel: 'Rangos',
                oldParts: 'Rangos + Comparar',
                accent: '#74b4ed',
              },
              {
                targetTab: 'quiz',
                icon: SkullAwardIcon,
                newLabel: 'Quiz',
                oldParts: 'Quiz y Flashcards',
                accent: '#f5d04e',
                unchanged: true,
              },
              {
                targetTab: 'tools',
                icon: SkullToolsIcon,
                newLabel: 'Herramientas',
                oldParts: '¿Dónde Estoy?, Radar GPS + 9 offline (11 total)',
                accent: '#34d399',
                unchanged: true,
              },
              {
                targetTab: 'polls',
                icon: SkullHistoryIcon,
                newLabel: 'Comunidad',
                oldParts: 'Encuestas · Chat · Facebook · Pack · Novedades',
                accent: '#74b4ed',
              },
              {
                targetTab: 'about',
                icon: SkullInfoIcon,
                newLabel: 'Más',
                oldParts: 'Acerca de + Perfil + Instalar App',
                accent: '#f5d04e',
              },
            ] as MappingRow[],
            sameTag: 'Igual',
            tapHint: 'Toca cualquier fila para ir directamente.',
          }
        : {
            badge: 'Novo Menu · 9 → 5 Abas',
            title: 'Simplificámos a barra de abas',
            summary:
              'Não desapareceu nada! Para acabar com o scroll lateral no telemóvel, agrupámos as 9 abas antigas em 5 abas principais:',
            tipLabel: 'Como alternar dentro de cada aba',
            tipText: 'Basta tocar nos botões no topo da secção para mudar:',
            demoA: 'Patentes',
            demoB: 'Comparar',
            cta: 'Percebi, continuar',
            closeAria: 'Fechar aviso de atualização',
            rows: [
              {
                targetTab: 'explore',
                icon: SkullShieldIcon,
                newLabel: 'Patentes',
                oldParts: 'Patentes + Comparar',
                accent: '#74b4ed',
              },
              {
                targetTab: 'quiz',
                icon: SkullAwardIcon,
                newLabel: 'Quiz',
                oldParts: 'Quiz e Flashcards',
                accent: '#f5d04e',
                unchanged: true,
              },
              {
                targetTab: 'tools',
                icon: SkullToolsIcon,
                newLabel: 'Ferramentas',
                oldParts: 'Onde Estou?, Radar GPS + 9 offline (11 total)',
                accent: '#34d399',
                unchanged: true,
              },
              {
                targetTab: 'polls',
                icon: SkullHistoryIcon,
                newLabel: 'Comunidade',
                oldParts: 'Sondagens · Chat · Facebook · Pack · Novidades',
                accent: '#74b4ed',
              },
              {
                targetTab: 'about',
                icon: SkullInfoIcon,
                newLabel: 'Mais',
                oldParts: 'Sobre + Perfil + Instalar App',
                accent: '#f5d04e',
              },
            ] as MappingRow[],
            sameTag: 'Igual',
            tapHint: 'Toca em qualquer linha para abrir logo essa secção.',
          };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nav-update-notice-title"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface)] backdrop-blur-xl text-[var(--md-on-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top gold accent bar */}
        <div className="h-1.5 w-full bg-[var(--md-primary)]" />

        {/* Header */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--md-primary)]">
            <SkullBrandIcon className="w-4 h-4 shrink-0" />
            <span>PostosPT</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--md-surface-container-low)] border border-[var(--md-primary)]/40 text-[10.5px] font-bold text-[var(--md-primary)]">
              <Layers className="w-3 h-3" />
              {copy.badge}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.closeAria}
            className="p-1.5 rounded-xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-2.5 overflow-y-auto flex flex-col gap-3">
          <div>
            <h2
              id="nav-update-notice-title"
              className="text-base sm:text-lg font-bold text-white leading-snug"
            >
              {copy.title}
            </h2>
            <p className="mt-1 text-xs sm:text-[13px] text-[#e4eef7] leading-relaxed">
              {copy.summary}
            </p>
          </div>

          {/* 5-tab mapping list */}
          <div className="flex flex-col gap-1.5">
            {copy.rows.map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.newLabel}
                  type="button"
                  onClick={() => {
                    markNavUpdateNoticeDone();
                    onNavigate(row.targetTab);
                    onClose();
                  }}
                  className="w-full text-left rounded-2xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)]/60 px-3 py-2.5 flex items-center gap-3 transition-colors cursor-pointer group"
                >
                  <span
                    className="w-9 h-9 rounded-xl bg-[var(--md-surface)] border flex items-center justify-center shrink-0"
                    style={{ borderColor: `${row.accent}66`, color: row.accent }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-white">
                        {row.newLabel}
                      </span>
                      {row.unchanged && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#34d399]/15 text-[#6ee7b7] border border-[#34d399]/35">
                          {copy.sameTag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#d2e3f3] flex items-center gap-1 truncate">
                      <ArrowRight className="w-3 h-3 text-[#f5d04e] shrink-0" />
                      <span className="truncate">{row.oldParts}</span>
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#74b4ed]/70 group-hover:text-white shrink-0" />
                </button>
              );
            })}
          </div>

          {/* Visual example of sub-tab switcher */}
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 p-3 flex flex-col gap-2">
            <div className="text-[11px] font-bold text-[var(--md-primary)] uppercase tracking-wider">
              {copy.tipLabel}
            </div>
            <p className="text-[11.5px] text-[var(--md-on-surface)]/90 leading-snug">{copy.tipText}</p>
            <div className="inline-flex self-start p-1 rounded-xl bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/60 gap-1">
              <span className="px-3 py-1 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-[11px] font-bold">
                {copy.demoA}
              </span>
              <span className="px-3 py-1 rounded-lg text-[var(--md-on-surface-variant)] text-[11px] font-bold">
                {copy.demoB}
              </span>
            </div>
            <p className="text-[10.5px] text-[var(--md-on-surface-variant)]">{copy.tapHint}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 pb-4 pt-2.5 border-t border-[var(--md-outline-variant)]/40">
          <button
            type="button"
            onClick={handleClose}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[var(--md-primary)] hover:brightness-105 text-[var(--md-on-primary)] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copy.cta}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
