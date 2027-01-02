import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  ClipboardCopy,
  Compass,
  Database,
  ExternalLink,
  Facebook,
  Link2,
  MessageSquare,
  Package,
  Shield,
  Users,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';
import type { AppTab } from '../../types/ranks';
import type { InstallStatsSnapshot } from '../../services/installTracker';
import type { VisitStatsSnapshot } from '../../services/visitTracker';
import type { LinkClicksSnapshot } from '../../services/linkClickTracker';
import type { PollView } from '../../services/polls';
import type { AdminGpsRoomSummary } from '../../services/adminRooms';
import { APP_OFFICIAL_URL } from '../../data/community';
import { APP_VERSION } from '../../data/changelog';
import firebaseConfig from '../../../firebase-applet-config.json';
import { useI18n } from '../../i18n/I18nContext';

interface AdminQuickActionsCardProps {
  installState: InstallStatsSnapshot;
  visitState: VisitStatsSnapshot;
  linkState: LinkClicksSnapshot;
  polls: PollView[];
  rooms: AdminGpsRoomSummary[];
  facebookFollowers: number;
  onNavigate?: (tab: AppTab) => void;
}

const PROJECT_ID = firebaseConfig.projectId;
const DB_ID = firebaseConfig.firestoreDatabaseId || '(default)';

export const AdminQuickActionsCard: React.FC<AdminQuickActionsCardProps> = ({
  installState,
  visitState,
  linkState,
  polls,
  rooms,
  facebookFollowers,
  onNavigate,
}) => {
  const { lang, locale } = useI18n();
  const [copiedAction, setCopiedAction] = useState<'url' | 'report' | null>(null);

  const openPolls = polls.filter((p) => p.status === 'open').length;
  const openRooms = rooms.filter((r) => r.status === 'open').length;
  const totalRoomMembers = rooms.reduce((sum, r) => sum + (r.memberCount ?? 0), 0);
  const todayVisits =
    visitState.dailySeries.length > 0
      ? visitState.dailySeries[visitState.dailySeries.length - 1].visits
      : 0;
  const conversionPct =
    installState.count !== null && visitState.totalVisits7d > 0
      ? Math.min(100, (installState.count / visitState.totalVisits7d) * 100).toFixed(1)
      : '—';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(APP_OFFICIAL_URL);
      setCopiedAction('url');
      window.setTimeout(() => setCopiedAction(null), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyReport = async () => {
    const now = new Intl.DateTimeFormat(locale, {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date());

    const lines = [
      `PostosPT v${APP_VERSION} — Resumo Admin (${now})`,
      `• Domínio: ${APP_OFFICIAL_URL}`,
      `• Visitas (7 dias): ${visitState.totalVisits7d.toLocaleString(locale)} (Hoje: ${todayVisits.toLocaleString(locale)})`,
      `• Instalações: ${installState.count !== null ? installState.count.toLocaleString(locale) : '—'} (Conversão 7d: ${conversionPct}%)`,
      `• Cliques comunidade: ${linkState.totalClicks.toLocaleString(locale)}`,
      `• Seguidores Facebook G.O.E: ${facebookFollowers.toLocaleString(locale)}`,
      `• Sondagens abertas: ${openPolls}/${polls.length}`,
      `• Salas GPS ativas: ${openRooms}/${rooms.length} (${totalRoomMembers} membros)`,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedAction('report');
      window.setTimeout(() => setCopiedAction(null), 2400);
    } catch {
      // ignore clipboard errors
    }
  };

  const shortcuts: Array<{
    id: string;
    tab: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    {
      id: 'polls',
      tab: 'polls',
      label: lang === 'en' ? 'Polls' : lang === 'es' ? 'Encuestas' : 'Sondagens',
      icon: BarChart3,
    },
    {
      id: 'chat',
      tab: 'chat',
      label: 'Chat',
      icon: MessageSquare,
    },
    {
      id: 'feed',
      tab: 'feed',
      label: 'Facebook',
      icon: Facebook,
    },
    {
      id: 'pack',
      tab: 'pack',
      label: 'Pack',
      icon: Package,
    },
    {
      id: 'tools',
      tab: 'tools',
      label: lang === 'en' ? 'Tools' : lang === 'es' ? 'Herramientas' : 'Ferramentas',
      icon: Wrench,
    },
    {
      id: 'explore',
      tab: 'explore',
      label: lang === 'en' ? 'Ranks' : lang === 'es' ? 'Rangos' : 'Patentes',
      icon: Compass,
    },
  ];

  const consoleLinks = [
    {
      id: 'overview',
      label: lang === 'en' ? 'Firebase Overview' : 'Consola Firebase',
      href: `https://console.firebase.google.com/project/${PROJECT_ID}/overview`,
      icon: Shield,
    },
    {
      id: 'firestore',
      label: 'Firestore Data',
      href: `https://console.firebase.google.com/project/${PROJECT_ID}/firestore/databases/${encodeURIComponent(DB_ID)}/data`,
      icon: Database,
    },
    {
      id: 'auth',
      label: lang === 'en' ? 'Users / Auth' : 'Contas / Auth',
      href: `https://console.firebase.google.com/project/${PROJECT_ID}/authentication/users`,
      icon: Users,
    },
    {
      id: 'billing',
      label: lang === 'en' ? 'Billing & Budgets' : 'Faturação / Limites',
      href: `https://console.cloud.google.com/billing?project=${PROJECT_ID}`,
      icon: Wallet,
    },
  ];

  const copy = {
    title:
      lang === 'en'
        ? 'Quick actions & Console'
        : lang === 'es'
          ? 'Atajos rápidos y Consola'
          : 'Atalhos rápidos e Consola',
    subtitle:
      lang === 'en'
        ? 'Jump straight to key tabs, share a quick report or open Firebase management.'
        : lang === 'es'
          ? 'Accede rápido a pestañas clave, copia un resumen o abre Firebase.'
          : 'Salta direto para as secções principais, copia relatórios ou abre a gestão Firebase.',
    copyUrl:
      lang === 'en'
        ? 'Copy official link'
        : lang === 'es'
          ? 'Copiar enlace oficial'
          : 'Copiar link oficial',
    copiedUrl:
      lang === 'en' ? 'Link copied!' : lang === 'es' ? '¡Enlace copiado!' : 'Link copiado!',
    copyReport:
      lang === 'en'
        ? 'Copy quick report'
        : lang === 'es'
          ? 'Copiar resumen rápido'
          : 'Copiar relatório rápido',
    copiedReport:
      lang === 'en' ? 'Report copied!' : lang === 'es' ? '¡Resumen copiado!' : 'Relatório copiado!',
    shortcutsTitle:
      lang === 'en' ? 'App shortcuts' : lang === 'es' ? 'Accesos en la app' : 'Atalhos na app',
    consoleTitle:
      lang === 'en' ? 'Direct console links' : lang === 'es' ? 'Enlaces de consola' : 'Gestão externa (Firebase / Cloud)',
  };

  return (
    <section className="rounded-3xl border border-[#74b4ed]/30 bg-[var(--md-surface-container)] p-5 flex flex-col gap-4 shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/35 text-[#f5d04e] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              {copy.title}
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* 1-Click Copy Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopyUrl()}
          className="min-h-[38px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {copiedAction === 'url' ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <Link2 className="w-3.5 h-3.5 text-[#74b4ed]" />
          )}
          <span>{copiedAction === 'url' ? copy.copiedUrl : copy.copyUrl}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopyReport()}
          className="min-h-[38px] px-3.5 rounded-xl bg-[#f5d04e]/15 border border-[#f5d04e]/40 text-xs font-bold text-[#f5d04e] hover:bg-[#f5d04e]/25 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {copiedAction === 'report' ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <ClipboardCopy className="w-3.5 h-3.5" />
          )}
          <span>{copiedAction === 'report' ? copy.copiedReport : copy.copyReport}</span>
        </button>
      </div>

      {/* In-App Shortcuts */}
      {onNavigate && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {copy.shortcutsTitle}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {shortcuts.map(({ id, tab, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(tab)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:border-[#74b4ed]/50 hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Icon className="w-3.5 h-3.5 text-[#74b4ed] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Firebase & Google Cloud Console Links */}
      <div className="flex flex-col gap-2 pt-1 border-t border-[var(--md-outline-variant)]/50">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="font-semibold">{copy.consoleTitle}</span>
          <span className="font-mono text-[10px] text-[#74b4ed]">{PROJECT_ID}</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {consoleLinks.map(({ id, label, href, icon: Icon }) => (
            <a
              key={id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/80 text-xs font-semibold text-[var(--md-on-surface)] hover:border-[#f5d04e]/50 hover:bg-[var(--md-surface-container-high)] inline-flex items-center justify-between gap-2 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Icon className="w-3.5 h-3.5 text-[#f5d04e] shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              <ExternalLink className="w-3 h-3 text-[var(--md-on-surface-variant)] shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
