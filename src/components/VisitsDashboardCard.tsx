import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Globe2,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import {
  fetchVisitStats,
  getVisitStatsState,
  subscribeVisitStats,
  type VisitStatsSnapshot,
} from '../services/visitTracker';

const CHART_WIDTH = 420;
const CHART_HEIGHT = 172;
const PAD_LEFT = 34;
const PAD_RIGHT = 14;
const PAD_TOP = 16;
const PAD_BOTTOM = 26;

function computeAxisTop(maxValue: number): number {
  if (maxValue <= 10) return 10;
  if (maxValue <= 50) return 50;
  if (maxValue <= 100) return 100;
  if (maxValue <= 200) return 200;
  const step = Math.pow(10, Math.floor(Math.log10(maxValue)));
  const normalized = Math.ceil(maxValue / (step / 2)) * (step / 2);
  return Math.max(normalized, maxValue);
}

export const VisitsDashboardCard: React.FC = () => {
  const [stats, setStats] = useState<VisitStatsSnapshot>(getVisitStatsState);
  const [selectedIndex, setSelectedIndex] = useState<number>(6);

  useEffect(() => {
    const unsub = subscribeVisitStats(setStats);
    if (getVisitStatsState().status === 'loading') {
      void fetchVisitStats();
    }
    return unsub;
  }, []);

  const chartGeometry = useMemo(() => {
    const series = stats.dailySeries;
    const rawMax = series.reduce((m, d) => (d.visits > m ? d.visits : m), 0);
    const axisTop = computeAxisTop(rawMax);
    const axisMid = Math.round(axisTop / 2);
    const plotWidth = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
    const count = Math.max(series.length - 1, 1);

    const points = series.map((day, idx) => {
      const x = PAD_LEFT + (plotWidth * idx) / count;
      const ratio = axisTop > 0 ? day.visits / axisTop : 0;
      const y = PAD_TOP + plotHeight - ratio * plotHeight;
      return { ...day, x, y, idx };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const baselineY = PAD_TOP + plotHeight;
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`
        : '';

    return {
      points,
      linePath,
      areaPath,
      axisTop,
      axisMid,
      baselineY,
      midY: PAD_TOP + plotHeight / 2,
      topY: PAD_TOP,
    };
  }, [stats.dailySeries]);

  const activePoint =
    chartGeometry.points[selectedIndex] ??
    chartGeometry.points[chartGeometry.points.length - 1] ??
    null;

  const syncedTime = stats.updatedAt
    ? stats.updatedAt.toLocaleTimeString('pt-PT', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const firstDayLabel = stats.dailySeries[0]?.shortLabel ?? '';
  const lastDayLabel =
    stats.dailySeries[stats.dailySeries.length - 1]?.shortLabel ?? '';

  return (
    <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-5 sm:p-6 shadow-md flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
              Estatísticas de Visitas
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Últimos 7 dias · atualiza automaticamente com cada nova visita à aplicação.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchVisitStats()}
          disabled={stats.isRefreshing}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f2cc4d] ${stats.isRefreshing ? 'animate-spin' : ''}`}
          />
          {stats.isRefreshing ? 'A atualizar...' : 'Atualizar'}
        </button>
      </div>

      {/* Sync status line */}
      <div className="flex flex-wrap items-center gap-2 text-xs -mt-2">
        {stats.status === 'ready' && (
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Sincronizado{syncedTime ? ` · ${syncedTime}` : ''}
            {stats.liveVisitsTotal7d > 0
              ? ` · +${stats.liveVisitsTotal7d} ${stats.liveVisitsTotal7d === 1 ? 'visita ao vivo' : 'visitas ao vivo'}`
              : ''}
          </span>
        )}
        {stats.status === 'loading' && (
          <span className="text-[var(--md-on-surface-variant)]">
            A carregar estatísticas...
          </span>
        )}
        {stats.status === 'offline' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            Sem internet (a mostrar últimos dados guardados)
          </span>
        )}
        {stats.status === 'error' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Não foi possível sincronizar agora (a mostrar base guardada).
          </span>
        )}
      </div>

      {/* 4 KPI Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Visitas */}
        <div className="rounded-2xl border border-[#d4af5a]/35 bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            Visitas
          </span>
          <div className="flex items-baseline">
            <span className="inline-block font-mono text-2xl sm:text-3xl font-extrabold tabular-nums text-[#162433] bg-[#f2cc4d] px-2.5 py-0.5 rounded-lg leading-tight">
              {stats.totalVisits7d.toLocaleString('pt-PT')}
            </span>
          </div>
          <span className="text-[11px] text-[var(--md-on-surface-variant)]">
            Nos últimos 7 dias
          </span>
        </div>

        {/* Erros */}
        <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            Erros
          </span>
          <span className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--md-on-surface)] leading-tight py-0.5">
            {stats.totalErrors7d.toLocaleString('pt-PT')}
          </span>
          <span className="text-[11px] text-[var(--md-on-surface-variant)]">
            {stats.totalErrors7d === 0
              ? 'Sem falhas registadas'
              : 'Falhas nos últimos 7 dias'}
          </span>
        </div>

        {/* Dia mais forte */}
        <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            Dia mais forte
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-[var(--md-on-surface)] leading-tight py-1 capitalize">
            {stats.busiestDay ? stats.busiestDay.shortLabel : '—'}
          </span>
          <span className="text-[11px] text-[var(--md-on-surface-variant)] font-mono tabular-nums">
            {stats.busiestDay
              ? `${stats.busiestDay.visits.toLocaleString('pt-PT')} ${stats.busiestDay.visits === 1 ? 'visita' : 'visitas'}`
              : 'Sem dados ainda'}
          </span>
        </div>

        {/* Países */}
        <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[var(--md-on-surface-variant)]">
            Países
          </span>
          <span className="font-mono text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--md-on-surface)] leading-tight py-0.5">
            {stats.countriesCount}
          </span>
          <span className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
            {stats.topCountry
              ? `Maioria: ${stats.topCountry.flag} ${stats.topCountry.name}`
              : 'A aguardar visitas'}
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Visits by day area/line chart */}
        <div className="lg:col-span-2 rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[var(--md-on-surface)]">
              Visitas por dia
            </span>
            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
              {activePoint
                ? `${activePoint.fullLabel}: ${activePoint.visits.toLocaleString('pt-PT')} ${activePoint.visits === 1 ? 'visita' : 'visitas'}`
                : 'Últimos 7 dias'}
            </span>
          </div>

          <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <svg
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="w-full h-auto min-w-[290px] block select-none"
              role="img"
              aria-label="Gráfico de visitas nos últimos 7 dias"
            >
              <defs>
                <linearGradient id="postosptVisitsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f2cc4d" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#f2cc4d" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal gridlines */}
              <line
                x1={PAD_LEFT}
                y1={chartGeometry.topY}
                x2={CHART_WIDTH - PAD_RIGHT}
                y2={chartGeometry.topY}
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="1"
              />
              <line
                x1={PAD_LEFT}
                y1={chartGeometry.midY}
                x2={CHART_WIDTH - PAD_RIGHT}
                y2={chartGeometry.midY}
                stroke="rgba(255,255,255,0.09)"
                strokeWidth="1"
              />
              <line
                x1={PAD_LEFT}
                y1={chartGeometry.baselineY}
                x2={CHART_WIDTH - PAD_RIGHT}
                y2={chartGeometry.baselineY}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1"
              />

              {/* Y-axis labels */}
              <text
                x={PAD_LEFT - 6}
                y={chartGeometry.topY + 4}
                textAnchor="end"
                fontSize="10"
                fill="rgba(232,235,224,0.65)"
              >
                {chartGeometry.axisTop}
              </text>
              <text
                x={PAD_LEFT - 6}
                y={chartGeometry.midY + 4}
                textAnchor="end"
                fontSize="10"
                fill="rgba(232,235,224,0.65)"
              >
                {chartGeometry.axisMid}
              </text>
              <text
                x={PAD_LEFT - 6}
                y={chartGeometry.baselineY + 4}
                textAnchor="end"
                fontSize="10"
                fill="rgba(232,235,224,0.65)"
              >
                0
              </text>

              {/* Area + line */}
              {chartGeometry.areaPath && (
                <path
                  d={chartGeometry.areaPath}
                  fill="url(#postosptVisitsFill)"
                />
              )}
              {chartGeometry.linePath && (
                <path
                  d={chartGeometry.linePath}
                  fill="none"
                  stroke="#f2cc4d"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}

              {/* Interactive day points */}
              {chartGeometry.points.map((p) => {
                const isSelected = activePoint?.dateKey === p.dateKey;
                const isLast = p.idx === chartGeometry.points.length - 1;
                return (
                  <g
                    key={p.dateKey}
                    className="cursor-pointer"
                    onMouseEnter={() => setSelectedIndex(p.idx)}
                    onClick={() => setSelectedIndex(p.idx)}
                  >
                    <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                    {(isSelected || isLast || p.visits > 0) && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isSelected ? 5 : isLast ? 4 : 3}
                        fill={isSelected ? '#f2cc4d' : '#1a2d3f'}
                        stroke="#f2cc4d"
                        strokeWidth={isSelected ? 2 : 1.75}
                      />
                    )}
                    <text
                      x={p.x}
                      y={CHART_HEIGHT - 6}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={isSelected ? 700 : 500}
                      fill={
                        isSelected
                          ? '#f2cc4d'
                          : 'rgba(232,235,224,0.72)'
                      }
                    >
                      {p.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Errors by day + Top countries */}
        <div className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-[var(--md-on-surface)]">
                Erros por dia
              </span>
              <span className="text-[11px] text-[var(--md-on-surface-variant)]">
                7 dias
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5" role="list" aria-label="Erros por dia">
              {stats.dailySeries.map((day) => {
                const hasErrors = day.errors > 0;
                return (
                  <div
                    key={day.dateKey}
                    role="listitem"
                    title={`${day.fullLabel}: ${day.errors} erros`}
                    className={`h-11 rounded-lg border flex items-center justify-center font-mono text-[10px] font-bold ${
                      hasErrors
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                        : 'bg-[var(--md-surface-container)] border-[var(--md-outline-variant)]/70 text-[var(--md-on-surface-variant)]/70'
                    }`}
                  >
                    {hasErrors ? day.errors : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[var(--md-on-surface-variant)]">
              <span>{firstDayLabel}</span>
              <span>{lastDayLabel}</span>
            </div>

            <div
              className={`flex items-center gap-1.5 text-xs font-medium ${
                stats.totalErrors7d === 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {stats.totalErrors7d === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Sem erros até agora</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{stats.totalErrors7d} erros nos últimos 7 dias</span>
                </>
              )}
            </div>
          </div>

          {stats.countriesList.length > 0 && (
            <div className="pt-3 border-t border-[var(--md-outline-variant)]/50 flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                <Globe2 className="w-3.5 h-3.5 text-[#e5c86b]" />
                <span>Origem estimada</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {stats.countriesList.slice(0, 3).map((c) => (
                  <div
                    key={c.code}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[var(--md-on-surface)] truncate">
                      {c.flag} {c.name}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[#e5c86b] shrink-0">
                      {c.visits.toLocaleString('pt-PT')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Transparent methodology footnote */}
      <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1 border-t border-[var(--md-outline-variant)]/40">
        Inclui a base histórica do relatório inicial (26–27 dez · 196 visitas, Portugal) somada às novas visitas registadas ao vivo na base de dados (1 visita anónima por sessão ao abrir o link). O país é estimado localmente pelo fuso horário/idioma, sem recolher IP nem dados pessoais.
      </p>
    </section>
  );
};
