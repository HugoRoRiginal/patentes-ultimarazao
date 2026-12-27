import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  History,
  Info,
  ListChecks,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import {
  APP_VERSION,
  CHANGELOG_ENTRIES,
  FEATURE_DIRECTORY,
} from '../data/changelog';
import {
  applyAppUpdate,
  checkForAppUpdate,
  getUpdateState,
  subscribeUpdateState,
  type UpdateCheckState,
} from '../services/pwaUpdate';

export const CommunityView: React.FC = () => {
  const [changelogTab, setChangelogTab] = useState<'history' | 'all'>('history');
  const [updateState, setUpdateState] = useState<UpdateCheckState>(getUpdateState);

  useEffect(() => subscribeUpdateState(setUpdateState), []);

  const isChecking =
    updateState.status === 'checking' || updateState.status === 'downloading';

  const checkedTime = updateState.lastCheckedAt
    ? updateState.lastCheckedAt.toLocaleTimeString('pt-PT', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const renderUpdateStatus = () => {
    switch (updateState.status) {
      case 'checking':
        return {
          icon: <RefreshCw className="w-4 h-4 text-[var(--md-primary)] animate-spin shrink-0" />,
          text: 'A procurar atualizações...',
          tone: 'text-[var(--md-on-surface)]',
        };
      case 'downloading':
        return {
          icon: <Download className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: 'Nova versão encontrada. A preparar atualização...',
          tone: 'text-[var(--md-primary)]',
        };
      case 'update-ready':
        return {
          icon: <Download className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: 'Nova versão pronta a aplicar. Toca em «Atualizar agora».',
          tone: 'text-[var(--md-primary)] font-semibold',
        };
      case 'up-to-date':
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-[var(--md-primary)] shrink-0" />,
          text: `Já tens a versão mais recente (v${APP_VERSION})${checkedTime ? ` · verificado às ${checkedTime}` : ''}.`,
          tone: 'text-[var(--md-on-surface)]',
        };
      case 'offline':
        return {
          icon: <WifiOff className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: 'Sem ligação à internet. Liga-te para verificar atualizações.',
          tone: 'text-[var(--md-on-surface-variant)]',
        };
      case 'unavailable':
        return {
          icon: <Info className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: 'Verificação disponível na versão publicada ou instalada no dispositivo.',
          tone: 'text-[var(--md-on-surface-variant)]',
        };
      case 'error':
        return {
          icon: <AlertCircle className="w-4 h-4 text-[var(--md-error)] shrink-0" />,
          text: 'Não foi possível verificar atualizações agora. Tenta novamente.',
          tone: 'text-[var(--md-error)]',
        };
      default:
        return {
          icon: <RefreshCw className="w-4 h-4 text-[var(--md-on-surface-variant)] shrink-0" />,
          text: 'As atualizações também se instalam automaticamente quando há uma nova versão.',
          tone: 'text-[var(--md-on-surface-variant)]',
        };
    }
  };

  const statusInfo = renderUpdateStatus();

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Dedicated Changelog & Feature Directory */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
            <div>
              <h1 className="text-lg font-bold text-[var(--md-on-surface)]">
                Changelog & Opções da App
              </h1>
              <p className="text-[11px] font-mono tabular-nums text-[var(--md-on-surface-variant)]">
                Versão atual: v{APP_VERSION}
              </p>
            </div>
          </div>

          <div className="inline-flex p-1 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setChangelogTab('history')}
              className={`flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                changelogTab === 'history'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Novidades
            </button>
            <button
              type="button"
              onClick={() => setChangelogTab('all')}
              className={`flex-1 sm:flex-initial min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                changelogTab === 'all'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              Todas as opções
            </button>
          </div>
        </div>

        {/* Manual App Update Checker */}
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            {statusInfo.icon}
            <p className={`text-xs leading-relaxed ${statusInfo.tone}`}>
              {statusInfo.text}
            </p>
          </div>

          {updateState.status === 'update-ready' ? (
            <button
              type="button"
              onClick={() => void applyAppUpdate()}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-opacity"
            >
              <Download className="w-3.5 h-3.5" />
              Atualizar agora
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void checkForAppUpdate()}
              disabled={isChecking}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 disabled:cursor-wait inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--md-primary)] ${isChecking ? 'animate-spin' : ''}`} />
              {isChecking ? 'A verificar...' : 'Procurar atualizações'}
            </button>
          )}
        </div>

        {/* New App Icon Reinstall Tip */}
        <div className="rounded-2xl bg-[#d4af5a]/10 border border-[#d4af5a]/40 p-3.5 sm:p-4 flex items-center gap-3.5">
          <img
            src="/pwa-192x192.png"
            alt="Novo ícone do PostosPT"
            className="w-12 h-12 rounded-xl border border-[#d4af5a]/50 shrink-0 shadow-sm object-cover"
          />
          <div className="min-w-0 text-xs leading-relaxed">
            <div className="font-bold text-[#f2cc4d]">
              Ainda vês o ícone antigo no ecrã inicial?
            </div>
            <p className="text-[#e5c86b] mt-0.5">
              Para aparecer o novo ícone oficial em Azul-aço com escudo dourado, desinstala a
              aplicação do telemóvel e volta a instalá-la (os teus favoritos e recordes ficam
              guardados se exportares o código no Perfil).
            </p>
          </div>
        </div>

        {changelogTab === 'history' ? (
          <div className="flex flex-col gap-3">
            {CHANGELOG_ENTRIES.map((entry) => (
              <article
                key={entry.version}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#d4af5a]/25 p-4 sm:p-5 flex flex-col gap-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#f2cc4d]">
                    v{entry.version}
                  </span>
                  <span className="text-xs font-medium text-[#e5c86b]">
                    {entry.dateLabel}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#f2cc4d]">
                  {entry.title}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#e5c86b] leading-relaxed list-disc pl-4 marker:text-[#f2cc4d]">
                  {entry.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FEATURE_DIRECTORY.map((group) => (
              <section
                key={group.section}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#d4af5a]/20 p-4 flex flex-col gap-2"
              >
                <h3 className="text-sm font-bold text-[#f2cc4d]">
                  {group.section}
                </h3>
                <ul className="space-y-1.5 text-xs text-[#e5c86b] leading-relaxed list-disc pl-4 marker:text-[#f2cc4d]">
                  {group.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
