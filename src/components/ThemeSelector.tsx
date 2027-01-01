import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Check,
  Crosshair,
  Layers,
  Moon,
  Mountain,
  Paintbrush,
  PartyPopper,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Trees,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  loadColorScheme,
  loadThemeMode,
  setColorScheme,
  setThemeMode,
  subscribeColorScheme,
  subscribeThemeMode,
  type AppColorScheme,
  type AppThemeMode,
} from '../utils/theme';

interface ColorSchemeToggleProps {
  buttonClassName?: string;
}

export const ColorSchemeToggle: React.FC<ColorSchemeToggleProps> = ({ buttonClassName }) => {
  const { lang } = useI18n();
  const [scheme, setScheme] = useState<AppColorScheme>(loadColorScheme);

  useEffect(() => subscribeColorScheme(setScheme), []);

  const isLight = scheme === 'light';
  const nextScheme: AppColorScheme = isLight ? 'dark' : 'light';
  const label = isLight
    ? lang === 'en'
      ? 'Switch to Dark mode'
      : lang === 'es'
        ? 'Cambiar a modo Oscuro'
        : 'Mudar para modo Escuro'
    : lang === 'en'
      ? 'Switch to Light mode'
      : lang === 'es'
        ? 'Cambiar a modo Claro'
        : 'Mudar para modo Claro';

  return (
    <button
      type="button"
      onClick={() => {
        setColorScheme(nextScheme);
        setScheme(nextScheme);
      }}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
      className={`tap-snappy inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] border ${
        buttonClassName || 'border-[var(--md-outline-variant)]/70'
      } transition-colors cursor-pointer shrink-0`}
    >
      {isLight ? (
        <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
      ) : (
        <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
      )}
    </button>
  );
};

interface ThemeSelectorProps {
  buttonClassName?: string;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({ buttonClassName }) => {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AppThemeMode>(loadThemeMode);
  const [scheme, setScheme] = useState<AppColorScheme>(loadColorScheme);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => subscribeThemeMode(setMode), []);
  useEffect(() => subscribeColorScheme(setScheme), []);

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
    lang === 'en' ? 'Theme (10)' : lang === 'es' ? 'Tema (10)' : 'Tema (10)';
  const darkLabel = lang === 'en' ? 'Dark' : lang === 'es' ? 'Oscuro' : 'Escuro';
  const lightLabel = lang === 'en' ? 'Light' : lang === 'es' ? 'Claro' : 'Claro';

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
      icon: <Moon className="w-3.5 h-3.5 text-[#74b4ed] shrink-0" />,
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
      icon: <PartyPopper className="w-3.5 h-3.5 text-[#D89A1C] shrink-0" />,
    },
    {
      id: 'camo',
      label:
        lang === 'en'
          ? 'Woodland'
          : lang === 'es'
            ? 'Bosque'
            : 'Camuflado',
      icon: <Trees className="w-3.5 h-3.5 text-[#6D9B52] shrink-0" />,
    },
    {
      id: 'desert',
      label:
        lang === 'en'
          ? 'Desert'
          : lang === 'es'
            ? 'Desierto'
            : 'Deserto',
      icon: <Mountain className="w-3.5 h-3.5 text-[#B5894A] shrink-0" />,
    },
    {
      id: 'nightops',
      label:
        lang === 'en'
          ? 'Night Ops'
          : lang === 'es'
            ? 'Nocturno GOE'
            : 'Noite GOE',
      icon: <Crosshair className="w-3.5 h-3.5 text-[#34A879] shrink-0" />,
    },
    {
      id: 'naval',
      label:
        lang === 'en'
          ? 'Maritime'
          : lang === 'es'
            ? 'Naval'
            : 'Naval',
      icon: <Anchor className="w-3.5 h-3.5 text-[#499EB8] shrink-0" />,
    },
    {
      id: 'arctic',
      label:
        lang === 'en'
          ? 'Arctic'
          : lang === 'es'
            ? 'Ártico'
            : 'Ártico',
      icon: <Snowflake className="w-3.5 h-3.5 text-[#69A4D4] shrink-0" />,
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

  const handleScheme = (next: AppColorScheme) => {
    setColorScheme(next);
    setScheme(next);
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
        className={`tap-snappy inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--md-surface-container-high)] text-[var(--md-on-surface)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] border ${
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
          className="absolute right-0 mt-2 w-52 max-h-[78dvh] overflow-y-auto rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] shadow-2xl p-1.5 z-50"
        >
          {/* Escuro / Claro polarity switch inside menu as well */}
          <div className="grid grid-cols-2 gap-1 p-0.5 mb-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60">
            <button
              type="button"
              onClick={() => handleScheme('dark')}
              aria-pressed={scheme === 'dark'}
              className={`min-h-[30px] rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                scheme === 'dark'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Moon className="w-3 h-3 shrink-0" />
              <span>{darkLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => handleScheme('light')}
              aria-pressed={scheme === 'light'}
              className={`min-h-[30px] rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                scheme === 'light'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Sun className="w-3 h-3 shrink-0" />
              <span>{lightLabel}</span>
            </button>
          </div>

          <div className="px-2.5 pt-0.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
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
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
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
