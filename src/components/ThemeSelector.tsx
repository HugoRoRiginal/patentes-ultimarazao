import React, { useEffect, useRef, useState } from 'react';
import { Check, Layers, Moon, Paintbrush, PartyPopper, Skull, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  loadThemeMode,
  setThemeMode,
  subscribeThemeMode,
  type AppThemeMode,
} from '../utils/theme';

interface ThemeSelectorProps {
  buttonClassName?: string;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ buttonClassName }) => {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AppThemeMode>(loadThemeMode);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => subscribeThemeMode(setMode), []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const ariaLabel =
    lang === 'en' ? 'Change theme' : lang === 'es' ? 'Cambiar tema' : 'Mudar tema';
  const menuHeading =
    lang === 'en' ? 'Theme' : lang === 'es' ? 'Tema' : 'Tema';

  const options: { id: AppThemeMode; label: string; icon: React.ReactNode }[] = [
    {
      id: 'glass',
      label: 'Glass',
      icon: <Sparkles className="w-3.5 h-3.5 text-[var(--md-primary)] shrink-0" />,
    },
    {
      id: 'dark-glass',
      label:
        lang === 'en'
          ? 'Dark Glass'
          : lang === 'es'
            ? 'Glass Oscuro'
            : 'Glass Escuro',
      icon: <Moon className="w-3.5 h-3.5 text-[#90CAF9] shrink-0" />,
    },
    {
      id: 'skull',
      label:
        lang === 'en'
          ? 'Skull Ops'
          : lang === 'es'
            ? 'Calavera'
            : 'Caveira',
      icon: <Skull className="w-3.5 h-3.5 text-[#EF6444] shrink-0" />,
    },
    {
      id: 'newyear',
      label:
        lang === 'en'
          ? 'New Year'
          : lang === 'es'
            ? 'Año Nuevo'
            : 'Fim de Ano',
      icon: <PartyPopper className="w-3.5 h-3.5 text-[#FFD466] shrink-0" />,
    },
    {
      id: 'classic',
      label:
        lang === 'en' ? 'Classic' : lang === 'es' ? 'Clásico' : 'Clássico',
      icon: <Layers className="w-3.5 h-3.5 text-[var(--md-on-surface-variant)] shrink-0" />,
    },
  ];

  const handleSelect = (nextMode: AppThemeMode) => {
    setThemeMode(nextMode);
    setMode(nextMode);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={ariaLabel}
        title={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] border ${
          buttonClassName || 'border-[var(--md-outline-variant)]/70'
        } transition-colors cursor-pointer`}
      >
        <Paintbrush className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
      </button>

      {open && (
        <div
          role="menu"
          data-lang-menu=""
          aria-label={menuHeading}
          className="absolute right-0 mt-2 w-44 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] shadow-2xl p-1.5 z-50"
        >
          <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
            {menuHeading}
          </div>

          {options.map((opt, idx) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => handleSelect(opt.id)}
                className={`w-full min-h-[38px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  idx > 0 ? 'mt-0.5' : ''
                } ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : 'text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  {opt.icon}
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[var(--md-primary)] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
