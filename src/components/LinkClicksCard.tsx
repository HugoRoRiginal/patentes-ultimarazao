import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Gamepad2,
  Github,
  MessageCircle,
  MousePointerClick,
  Music2,
  RefreshCw,
  Users,
  WifiOff,
} from 'lucide-react';
import { COMMUNITY_LINKS, type CommunityLinkItem } from '../data/community';
import {
  fetchLinkClicks,
  getLinkClicksState,
  subscribeLinkClicks,
  type LinkClicksSnapshot,
} from '../services/linkClickTracker';

const LINK_ICONS: Record<
  CommunityLinkItem['id'],
  React.ComponentType<{ className?: string }>
> = {
  goe: Users,
  quartel: MessageCircle,
  tiktok: Music2,
  discord: Gamepad2,
  github: Github,
};

export const LinkClicksCard: React.FC = () => {
  const [state, setState] = useState<LinkClicksSnapshot>(getLinkClicksState);

  useEffect(() => {
    const unsub = subscribeLinkClicks(setState);
    void fetchLinkClicks();
    return unsub;
  }, []);

  const rows = [...COMMUNITY_LINKS]
    .map((item) => ({
      item,
      clicks: state.counts[item.id] ?? 0,
    }))
    .sort((a, b) => b.clicks - a.clicks);

  const maxClicks = rows.reduce((m, r) => (r.clicks > m ? r.clicks : m), 0);

  return (
    <section className="rounded-3xl border border-[#d4af5a]/25 bg-[var(--md-surface-container)] p-5 sm:p-6 shadow-md flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <MousePointerClick className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
              Cliques nos links da comunidade
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Total acumulado de cliques em cada rede social e comunidade dentro da app.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchLinkClicks()}
          disabled={state.isRefreshing}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-[#f2cc4d] ${state.isRefreshing ? 'animate-spin' : ''}`}
          />
          {state.isRefreshing ? 'A atualizar...' : 'Atualizar'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold tabular-nums text-[#f2cc4d]">
          {state.totalClicks.toLocaleString('pt-PT')}{' '}
          {state.totalClicks === 1 ? 'clique total' : 'cliques totais'}
        </span>
        {state.status === 'ready' && (
          <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            Sincronizado
          </span>
        )}
        {state.status === 'offline' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-on-surface-variant)]">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            Offline
          </span>
        )}
        {state.status === 'error' && (
          <span className="inline-flex items-center gap-1.5 text-[var(--md-error)]">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            Erro ao sincronizar
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {rows.map(({ item, clicks }) => {
          const Icon = LINK_ICONS[item.id];
          const pct =
            maxClicks > 0 ? Math.max(4, Math.round((clicks / maxClicks) * 100)) : 0;
          const sharePct =
            state.totalClicks > 0
              ? Math.round((clicks / state.totalClicks) * 100)
              : 0;

          return (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 flex items-center justify-between gap-3"
            >
              {clicks > 0 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-[#5b9bd5]/18 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              )}

              <div className="relative flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[var(--md-primary-container)] text-[#f2cc4d] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                    {item.subtitle}
                  </div>
                </div>
              </div>

              <div className="relative text-right shrink-0 pl-2">
                <div className="font-mono text-sm font-bold tabular-nums text-[#f2cc4d]">
                  {clicks.toLocaleString('pt-PT')}
                </div>
                <div className="font-mono text-[10px] tabular-nums text-[var(--md-on-surface-variant)]">
                  {state.totalClicks > 0 ? `${sharePct}%` : '0%'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1 border-t border-[var(--md-outline-variant)]/40">
        Conta cliques anónimos nos botões de Facebook, Messenger, TikTok, Discord (Base Gaming) e GitHub na capa inicial (Patentes) e na aba Sobre.
      </p>
    </section>
  );
};
