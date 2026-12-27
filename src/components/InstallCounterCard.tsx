import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import {
  fetchInstallCount,
  getInstallStatsState,
  subscribeInstallStats,
  type InstallStatsSnapshot,
} from '../services/installTracker';

interface InstallCounterCardProps {
  compact?: boolean;
}

export const InstallCounterCard: React.FC<InstallCounterCardProps> = ({
  compact = false,
}) => {
  const [stats, setStats] = useState<InstallStatsSnapshot>(getInstallStatsState);

  useEffect(() => {
    const unsubscribe = subscribeInstallStats(setStats);
    if (getInstallStatsState().count === null && !getInstallStatsState().isRefreshing) {
      void fetchInstallCount();
    }
    return unsubscribe;
  }, []);

  const formattedCount =
    stats.count !== null ? stats.count.toLocaleString('pt-PT') : '—';

  const updatedLabel = stats.updatedAt
    ? stats.updatedAt.toLocaleDateString('pt-PT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  const handleRefresh = () => {
    void fetchInstallCount();
  };

  if (compact) {
    return (
      <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Smartphone className="w-4 h-4 text-[#f2cc4d] shrink-0" />
          <div className="text-xs text-[var(--md-on-surface-variant)] leading-snug min-w-0">
            <span className="font-mono font-bold tabular-nums text-[var(--md-on-surface)] mr-1">
              {formattedCount}
            </span>
            {stats.count === 1 ? 'dispositivo instalado' : 'dispositivos instalados'}
            {stats.status === 'offline' && ' (offline)'}
            {stats.status === 'error' && ' (erro ao atualizar)'}
          </div>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={stats.isRefreshing}
          aria-label="Atualizar contagem de instalações"
          className="p-1.5 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[#f2cc4d] hover:bg-[var(--md-surface-container-high)] disabled:opacity-50 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${stats.isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Instalações da aplicação"
      className="rounded-2xl border border-[#d4af5a]/35 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              Instalações da aplicação
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Contagem pública e anónima de dispositivos que instalaram o PostosPT (cada aparelho conta apenas uma vez).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={stats.isRefreshing}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f2cc4d] ${stats.isRefreshing ? 'animate-spin' : ''}`}
          />
          {stats.isRefreshing ? 'A atualizar...' : 'Atualizar'}
        </button>
      </div>

      <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-[#f2cc4d]">
            {formattedCount}
          </span>
          <span className="text-xs sm:text-sm font-medium text-[var(--md-on-surface-variant)]">
            {stats.count === 1 ? 'instalação registada' : 'instalações registadas'}
          </span>
        </div>

        <div className="flex flex-col sm:items-end gap-1 text-xs">
          {stats.status === 'loading' && stats.count === null && (
            <span className="text-[var(--md-on-surface-variant)]">
              A consultar o servidor...
            </span>
          )}

          {stats.status === 'ready' && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              {updatedLabel
                ? `Sincronizado · última: ${updatedLabel}`
                : 'Ligado ao contador em tempo real'}
            </span>
          )}

          {stats.status === 'offline' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              {stats.count !== null
                ? 'Sem internet (a mostrar último valor guardado)'
                : 'Sem internet para ler o contador'}
            </span>
          )}

          {stats.status === 'error' && (
            <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              Não foi possível ligar ao contador agora.
            </span>
          )}

          {stats.thisDeviceRecorded ? (
            <span className="text-[11px] text-[#e5c86b]">
              Este dispositivo já está contabilizado.
            </span>
          ) : stats.isStandalone ? (
            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
              App instalada detetada — será registada automaticamente com internet.
            </span>
          ) : (
            <span className="text-[11px] text-[var(--md-on-surface-variant)]">
              No iPhone (Safari), conta ao abrir a app instalada pelo ecrã inicial.
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
