import React, { useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { getTodayOrNextEphemeris } from '../data/ephemeris';
import { useI18n } from '../i18n/I18nContext';

const MONTH_ABBR: Record<'pt' | 'en' | 'es', string[]> = {
  pt: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
  en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  es: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
};

export const EphemerisCard: React.FC = () => {
  const { lang } = useI18n();
  const [open, setOpen] = useState(false);
  const { entry, isToday, daysUntil } = getTodayOrNextEphemeris();
  const monthLabel = MONTH_ABBR[lang][entry.month - 1] ?? String(entry.month);

  const eyebrow = isToday
    ? lang === 'en'
      ? 'Today in history'
      : lang === 'es'
        ? 'Hoy en la historia'
        : 'Neste dia na história'
    : lang === 'en'
      ? `Upcoming · ${daysUntil}d`
      : lang === 'es'
        ? `Próxima · ${daysUntil}d`
        : `Efeméride · em ${daysUntil}d`;

  return (
    <section
      aria-label={eyebrow}
      className="rounded-2xl border border-[#d4af5a]/25 bg-[var(--md-surface-container)] overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 sm:px-4 flex items-center gap-3 text-left cursor-pointer hover:bg-[var(--md-surface-container-high)]/60 transition-colors"
      >
        <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/15 border border-[#d4af5a]/40 flex flex-col items-center justify-center shrink-0 text-[#f2cc4d]">
          <span className="font-mono text-xs font-bold leading-none tabular-nums">
            {String(entry.day).padStart(2, '0')}
          </span>
          <span className="text-[8.5px] font-bold tracking-wider mt-0.5 leading-none">
            {monthLabel}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#f2cc4d]">
            <CalendarDays className="w-3 h-3 shrink-0" />
            <span className="truncate">{eyebrow}</span>
            <span className="text-[var(--md-on-surface-variant)] font-mono normal-case shrink-0">
              · {entry.force}
              {entry.year ? ` (${entry.year})` : ''}
            </span>
          </div>
          <h3 className={`text-xs sm:text-sm font-bold text-[var(--md-on-surface)] mt-0.5 leading-snug ${open ? '' : 'truncate'}`}>
            {entry.title}
          </h3>
        </div>

        <ChevronDown
          className={`w-4 h-4 text-[#f2cc4d] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="px-4 pb-3.5 pt-2 border-t border-[var(--md-outline-variant)]/40">
          <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
            {entry.summary}
          </p>
        </div>
      )}
    </section>
  );
};
