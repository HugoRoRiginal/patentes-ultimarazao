import React from 'react';
import { CalendarDays } from 'lucide-react';
import { getTodayOrNextEphemeris } from '../data/ephemeris';
import { useI18n } from '../i18n/I18nContext';

const MONTH_ABBR: Record<'pt' | 'en' | 'es', string[]> = {
  pt: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'],
  en: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  es: ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'],
};

export const EphemerisCard: React.FC = () => {
  const { lang } = useI18n();
  const { entry, isToday, daysUntil } = getTodayOrNextEphemeris();
  const monthLabel = MONTH_ABBR[lang][entry.month - 1] ?? String(entry.month);

  const eyebrow = isToday
    ? lang === 'en'
      ? 'Today in history'
      : lang === 'es'
        ? 'Hoy en la historia'
        : 'Neste dia na história'
    : lang === 'en'
      ? `Upcoming milestone · in ${daysUntil}d`
      : lang === 'es'
        ? `Próxima efeméride · en ${daysUntil}d`
        : `Próxima efeméride · em ${daysUntil}d`;

  return (
    <section
      aria-label={eyebrow}
      className="rounded-2xl border border-[#d4af5a]/25 bg-[var(--md-surface-container)] p-3.5 sm:p-4 flex items-start gap-3.5"
    >
      <div className="w-12 h-12 rounded-xl bg-[#d4af5a]/15 border border-[#d4af5a]/40 flex flex-col items-center justify-center shrink-0 text-[#f2cc4d]">
        <span className="font-mono text-sm font-bold leading-none tabular-nums">
          {String(entry.day).padStart(2, '0')}
        </span>
        <span className="text-[9.5px] font-bold tracking-wider mt-0.5 leading-none">
          {monthLabel}
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#f2cc4d]">
          <CalendarDays className="w-3.5 h-3.5 shrink-0" />
          <span>{eyebrow}</span>
          <span className="text-[var(--md-on-surface-variant)] font-mono normal-case">
            · {entry.force}
            {entry.year ? ` (${entry.year})` : ''}
          </span>
        </div>
        <h3 className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)] mt-0.5 leading-snug">
          {entry.title}
        </h3>
        <p className="text-[11px] sm:text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
          {entry.summary}
        </p>
      </div>
    </section>
  );
};
