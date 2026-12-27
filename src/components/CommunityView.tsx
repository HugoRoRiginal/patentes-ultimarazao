import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  History,
  Info,
  ListChecks,
  RefreshCw,
  Users,
  WifiOff,
} from 'lucide-react';
import { COMMUNITY_LINKS } from '../data/community';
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
import { InstallCounterCard } from './InstallCounterCard';

interface CommunityViewProps {
  onOpenGlossary: () => void;
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  onOpenGlossary,
}) => {
  const [changelogTab, setChangelogTab] = useState<'history' | 'all'>('history');
  const [updateState, setUpdateState] = useState<UpdateCheckState>(getUpdateState);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => subscribeUpdateState(setUpdateState), []);

  const handleCopyAppLink = async () => {
    const appUrl =
      typeof window !== 'undefined' ? window.location.origin : '';
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
    } catch {
      const input = document.createElement('textarea');
      input.value = appUrl;
      input.setAttribute('readonly', 'true');
      input.className = 'sr-only';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2500);
  };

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
      {/* Social Links & Community Hero */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--md-on-surface)]">
                Redes Sociais & Comunidade
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                Acompanha as novidades do projeto, entra no canal da comunidade ou consulta o glossário.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyAppLink()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 hover:bg-[#d4af5a]/28 text-xs font-bold text-[#f2cc4d] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Link copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar link da app
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenGlossary}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              Glossário OTAN
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COMMUNITY_LINKS.map((item) =>
            item.url ? (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-[var(--md-on-surface-variant)] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              </a>
            ) : null
          )}
        </div>
      </section>

      {/* Independent Project Disclaimer */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-secondary-container)]/75 text-[var(--md-on-secondary-container)] p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[var(--md-primary)] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <h2 className="text-sm font-bold text-[var(--md-on-surface)] mb-1">
            Projeto independente e não oficial
          </h2>
          <p>
            O <strong>PostosPT</strong> é uma iniciativa educativa e informativa criada por entusiastas, sem qualquer afiliação, patrocínio, ligação ou representação oficial do Exército Português, Marinha, Força Aérea, PSP, GNR, Bombeiros ou Proteção Civil (ANEPC). Todas as insígnias e equivalências apresentadas têm caráter meramente ilustrativo e de consulta.
          </p>
        </div>
      </section>

      {/* Live Anonymous Install Counter */}
      <InstallCounterCard />

      {/* Dedicated Changelog & Feature Directory */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-[var(--md-primary)] shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-[var(--md-on-surface)]">
                Changelog & Opções da App
              </h2>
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
