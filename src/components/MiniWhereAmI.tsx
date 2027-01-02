import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const WhereAmITool = lazy(() =>
  import('./tools/WhereAmITool').then((m) => ({ default: m.WhereAmITool }))
);

interface MiniWhereAmIProps {
  onOpenRadar: () => void;
}

export const MiniWhereAmI: React.FC<MiniWhereAmIProps> = ({ onOpenRadar }) => {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);

  const label = lang === 'en' ? 'Where am I?' : lang === 'es' ? '¿Dónde estoy?' : 'Onde estou?';
  const shortLabel = 'GPS';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        title={label}
        className="pointer-events-auto inline-flex items-center gap-1 px-2 h-[26px] hover:bg-[var(--md-surface-container-high)]/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--md-primary)]"
      >
        <MapPin className="w-3.5 h-3.5 text-[var(--md-primary)] shrink-0" />
        <span className="hidden sm:inline font-mono text-[10.5px] font-bold text-[var(--md-on-surface)] leading-none">
          {shortLabel}
        </span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[var(--md-surface)] backdrop-blur-xl border border-[var(--md-outline-variant)] shadow-2xl p-4 sm:p-5 flex flex-col gap-3 text-[var(--md-on-surface)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/50 pb-2.5">
                <div className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#f2cc4d]">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar"
                  className="p-1.5 rounded-xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <Suspense
                fallback={
                  <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-6 text-center text-xs text-[var(--md-on-surface-variant)] animate-pulse">
                    {lang === 'en' ? 'Loading GPS...' : lang === 'es' ? 'Cargando GPS...' : 'A carregar GPS...'}
                  </div>
                }
              >
                <WhereAmITool
                  compact
                  onOpenRadar={() => {
                    setOpen(false);
                    onOpenRadar();
                  }}
                />
              </Suspense>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
