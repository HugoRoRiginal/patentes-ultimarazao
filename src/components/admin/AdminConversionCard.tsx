import React from 'react';
import { Award, TrendingUp } from 'lucide-react';
import type { InstallStatsSnapshot } from '../../services/installTracker';
import type { VisitStatsSnapshot } from '../../services/visitTracker';
import type { LinkClicksSnapshot } from '../../services/linkClickTracker';
import { AIRSOFT_EXTERNAL_LINK, COMMUNITY_LINKS } from '../../data/community';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminConversionCardProps {
  installState: InstallStatsSnapshot;
  visitState: VisitStatsSnapshot;
  linkState: LinkClicksSnapshot;
}

export const AdminConversionCard: React.FC<AdminConversionCardProps> = ({
  installState,
  visitState,
  linkState,
}) => {
  const { lang, locale } = useI18n();

  const totalVisits7d = visitState.totalVisits7d;
  const installs = installState.count;
  const conversion7d =
    installs !== null && totalVisits7d > 0
      ? Math.min(100, (installs / totalVisits7d) * 100)
      : null;

  const totalCountryVisits = visitState.countriesList.reduce(
    (sum, c) => sum + c.visits,
    0
  );
  const topCountries = [...visitState.countriesList]
    .filter((c) => c.visits > 0)
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 6);

  const trackedItems: Array<{ id: keyof LinkClicksSnapshot['counts']; label: string }> = [
    ...COMMUNITY_LINKS.map((item) => ({ id: item.id, label: item.label })),
    { id: 'airsoft', label: `${AIRSOFT_EXTERNAL_LINK.name} (${AIRSOFT_EXTERNAL_LINK.tag[lang]})` },
  ];

  const linkRows = trackedItems
    .map((item) => {
      const clicks = linkState.counts[item.id] ?? 0;
      const sharePct =
        linkState.totalClicks > 0 ? (clicks / linkState.totalClicks) * 100 : 0;
      const ctrPct = totalVisits7d > 0 ? (clicks / totalVisits7d) * 100 : 0;
      return { item, clicks, sharePct, ctrPct };
    })
    .sort((a, b) => b.clicks - a.clicks);

  const bestDay = visitState.busiestDay;
  const fmtPct = (v: number) => `${v.toFixed(1).replace('.', lang === 'en' ? '.' : ',')}%`;

  const copy = {
    title:
      lang === 'en'
        ? 'Conversion by source'
        : lang === 'es'
          ? 'Conversión por origen'
          : 'Conversão e desempenho por origem',
    subtitle:
      lang === 'en'
        ? 'Top visitor countries, peak day and best-performing community links.'
        : lang === 'es'
          ? 'Países principales, día pico y rendimiento de los enlaces.'
          : 'Países com mais visitas, dia de maior movimento e links com melhor desempenho.',
    globalConv:
      lang === 'en'
        ? 'Global install conversion'
        : lang === 'es'
          ? 'Conversión global de instalación'
          : 'Taxa global de instalação',
    globalConvNote:
      lang === 'en'
        ? 'Calculated as total anonymous installs ÷ visits in the last 7 days. Installs do not store country to protect user privacy.'
        : lang === 'es'
          ? 'Calculado como instalaciones anónimas totales ÷ visitas de los últimos 7 días. Las instalaciones no guardan país por privacidad.'
          : 'Calculado por instalações anónimas totais ÷ visitas nos últimos 7 dias. As instalações não guardam país para proteger a privacidade.',
    peakDay: lang === 'en' ? 'Peak day' : lang === 'es' ? 'Día pico' : 'Dia de pico',
    countriesTitle:
      lang === 'en'
        ? 'Share of visits by country'
        : lang === 'es'
          ? 'Cuota de visitas por país'
          : 'Quota de visitas por país',
    linksTitle:
      lang === 'en'
        ? 'Community links performance'
        : lang === 'es'
          ? 'Rendimiento de enlaces'
          : 'Desempenho dos links da comunidade',
    ctrLabel:
      lang === 'en'
        ? 'of 7d visits'
        : lang === 'es'
          ? 'de visitas 7d'
          : 'das visitas',
    shareLabel: lang === 'en' ? 'share' : lang === 'es' ? 'cuota' : 'dos cliques',
    best: lang === 'en' ? 'Top' : lang === 'es' ? 'Top' : 'Líder',
    noData:
      lang === 'en' ? 'No data available yet.' : lang === 'es' ? 'Sin datos todavía.' : 'Ainda sem dados.',
  };

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#74b4ed]/30 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <TrendingUp className="w-4 h-4" />
        </div>
      }
      title={copy.title}
      subtitle={copy.subtitle}
      badge={
        conversion7d !== null ? (
          <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#f5d04e]">
            {fmtPct(conversion7d)}
          </span>
        ) : undefined
      }
      bodyClassName="flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3.5">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {copy.globalConv}
          </div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#f5d04e]">
            {conversion7d !== null ? fmtPct(conversion7d) : '—'}
          </div>
          <p className="mt-1 text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
            {copy.globalConvNote}
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3.5 flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
              {copy.peakDay}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--md-on-surface)]">
              {bestDay && bestDay.visits > 0 ? bestDay.fullLabel : '—'}
            </div>
          </div>
          {bestDay && bestDay.visits > 0 && (
            <div className="mt-2 text-xs text-[#74b4ed] font-semibold tabular-nums">
              {bestDay.visits.toLocaleString(locale)}{' '}
              {lang === 'en' ? 'visits' : 'visitas'}
              {bestDay.errors > 0
                ? ` · ${bestDay.errors} ${lang === 'en' ? 'errors' : 'erros'}`
                : ''}
            </div>
          )}
        </div>
      </div>

      {/* Countries share */}
      <div className="flex flex-col gap-2">
        <h3 className="text-xs font-bold text-[var(--md-on-surface)]">
          {copy.countriesTitle}
        </h3>
        {topCountries.length === 0 ? (
          <p className="text-xs text-[var(--md-on-surface-variant)]">{copy.noData}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {topCountries.map((country, idx) => {
              const pct =
                totalCountryVisits > 0
                  ? (country.visits / totalCountryVisits) * 100
                  : 0;
              return (
                <div key={country.code} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface)] font-medium min-w-0 truncate">
                      <span>{country.flag}</span>
                      <span className="truncate">{country.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[var(--md-on-surface-variant)] shrink-0">
                      <strong className="text-[var(--md-on-surface)]">
                        {country.visits.toLocaleString(locale)}
                      </strong>{' '}
                      ({fmtPct(pct)})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--md-surface-container-low)] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        idx === 0 ? 'bg-[#f5d04e]' : 'bg-[#74b4ed]'
                      }`}
                      style={{ width: `${Math.max(2, Math.min(100, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Community links performance */}
      <div className="flex flex-col gap-2 pt-2 border-t border-[var(--md-outline-variant)]">
        <h3 className="text-xs font-bold text-[var(--md-on-surface)]">
          {copy.linksTitle}
        </h3>
        <div className="flex flex-col gap-2">
          {linkRows.map((row, idx) => {
            const isLeader = idx === 0 && row.clicks > 0;
            return (
              <div
                key={row.item.id}
                className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex items-center gap-2">
                  {isLeader && (
                    <Award className="w-4 h-4 text-[#f5d04e] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--md-on-surface)] truncate flex items-center gap-1.5">
                      <span className="truncate">{row.item.label}</span>
                      {isLeader && (
                        <span className="text-[10px] font-bold text-[#f5d04e] shrink-0">
                          {copy.best}
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-[var(--md-on-surface-variant)] tabular-nums">
                      {fmtPct(row.sharePct)} {copy.shareLabel}
                      {totalVisits7d > 0
                        ? ` · ${fmtPct(row.ctrPct)} ${copy.ctrLabel}`
                        : ''}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                    isLeader ? 'text-[#f5d04e]' : 'text-[var(--md-on-surface)]'
                  }`}
                >
                  {row.clicks.toLocaleString(locale)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </CollapsibleCard>
  );
};
