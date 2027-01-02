import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCopy,
  Database,
  ExternalLink,
  HardDrive,
  Info,
  RefreshCw,
  Settings,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  applyAppUpdate,
  checkForAppUpdate,
  getUpdateState,
  subscribeUpdateState,
  type UpdateCheckState,
} from '../../services/pwaUpdate';
import { isRunningInstalled } from '../../services/installTracker';
import { APP_VERSION } from '../../data/changelog';
import { APP_OFFICIAL_DOMAIN } from '../../data/community';
import firebaseConfig from '../../../firebase-applet-config.json';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminSystemCardProps {
  dbStatus: 'ready' | 'loading' | 'offline' | 'error';
  defaultOpen?: boolean;
}

const PROJECT_ID = firebaseConfig.projectId;
const DB_ID = firebaseConfig.firestoreDatabaseId || '(default)';
const SHORT_DB_ID =
  DB_ID.length > 26 ? `${DB_ID.slice(0, 18)}…${DB_ID.slice(-6)}` : DB_ID;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const AdminSystemCard: React.FC<AdminSystemCardProps> = ({
  dbStatus,
  defaultOpen = false,
}) => {
  const { lang } = useI18n();
  const [online, setOnline] = useState(
    () => (typeof navigator !== 'undefined' ? navigator.onLine : true)
  );
  const [updateState, setUpdateState] = useState<UpdateCheckState>(getUpdateState);
  const [cacheCount, setCacheCount] = useState<number | null>(null);
  const [storageUsage, setStorageUsage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearedMsg, setClearedMsg] = useState(false);
  const [copiedDiag, setCopiedDiag] = useState(false);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const unsubUpdate = subscribeUpdateState(setUpdateState);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      unsubUpdate();
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadStorage = async () => {
      try {
        if ('caches' in window) {
          const keys = await window.caches.keys();
          if (active) setCacheCount(keys.length);
        }
        if (navigator.storage?.estimate) {
          const est = await navigator.storage.estimate();
          if (active && typeof est.usage === 'number') {
            setStorageUsage(formatBytes(est.usage));
          }
        }
      } catch {
        // Ignore browser restrictions
      }
    };
    void loadStorage();
    return () => {
      active = false;
    };
  }, [clearedMsg]);

  const handleClearCache = async () => {
    setClearing(true);
    try {
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((key) => window.caches.delete(key)));
      }
      setConfirmClear(false);
      setClearedMsg(true);
      setCacheCount(0);
      window.setTimeout(() => setClearedMsg(false), 4500);
    } finally {
      setClearing(false);
    }
  };

  const standalone = isRunningInstalled();

  const handleCopyDiagnostics = async () => {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'n/a';
    const lines = [
      `PostosPT Diagnostics — v${APP_VERSION}`,
      `Domain: ${APP_OFFICIAL_DOMAIN}`,
      `Online: ${online ? 'yes' : 'no'}`,
      `Firestore status: ${dbStatus}`,
      `Firebase Project: ${PROJECT_ID}`,
      `Firestore DB: ${DB_ID}`,
      `Mode: ${standalone ? 'PWA Installed' : 'Browser'}`,
      `SW update state: ${updateState.status}`,
      `Caches: ${cacheCount ?? 'n/a'} (${storageUsage ?? 'n/a'})`,
      `Catalog: 796 ranks · 61 structures · 15 countries · 11 themes · 9 games`,
      `Browser: ${ua}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedDiag(true);
      window.setTimeout(() => setCopiedDiag(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const updateLabel =
    updateState.status === 'update-ready'
      ? lang === 'en'
        ? 'Update ready'
        : lang === 'es'
          ? 'Actualización lista'
          : 'Atualização pronta'
      : updateState.status === 'checking' || updateState.status === 'downloading'
        ? lang === 'en'
          ? 'Checking...'
          : lang === 'es'
            ? 'Comprobando...'
            : 'A verificar...'
        : updateState.status === 'offline'
          ? 'Offline'
          : updateState.status === 'up-to-date'
            ? lang === 'en'
              ? 'Up to date'
              : lang === 'es'
                ? 'Actualizada'
                : 'Atualizada'
            : lang === 'en'
              ? `v${APP_VERSION} Ready`
              : lang === 'es'
                ? `v${APP_VERSION} Lista`
                : `v${APP_VERSION} Operacional`;

  const dbLabel =
    dbStatus === 'ready'
      ? lang === 'en'
        ? 'Synced'
        : lang === 'es'
          ? 'Sincronizada'
          : 'Sincronizada'
      : dbStatus === 'offline'
        ? 'Offline'
        : dbStatus === 'error'
          ? lang === 'en'
            ? 'Error'
            : 'Erro'
          : lang === 'en'
            ? 'Checking...'
            : 'A verificar...';

  const copy = {
    title:
      lang === 'en'
        ? 'App status & maintenance'
        : lang === 'es'
          ? 'Estado y mantenimiento'
          : 'Estado e manutenção da App',
    subtitle:
      lang === 'en'
        ? 'Network, sync, Firebase project info, offline cache and quick update controls.'
        : lang === 'es'
          ? 'Red, sincronización, proyecto Firebase, caché offline y actualizaciones.'
          : 'Ligação, sincronização, projeto Firebase, cache offline e diagnóstico.',
    network: lang === 'en' ? 'Network' : lang === 'es' ? 'Red' : 'Ligação',
    database: lang === 'en' ? 'Data sync' : lang === 'es' ? 'Sincronización' : 'Base de dados',
    version: lang === 'en' ? 'App version' : lang === 'es' ? 'Versión' : 'Versão / PWA',
    mode: lang === 'en' ? 'Mode' : lang === 'es' ? 'Modo' : 'Execução',
    installed: lang === 'en' ? 'Installed App' : lang === 'es' ? 'App instalada' : 'App instalada',
    browser: lang === 'en' ? 'Browser' : lang === 'es' ? 'Navegador' : 'Navegador',
    cache: lang === 'en' ? 'Offline cache' : lang === 'es' ? 'Caché offline' : 'Cache offline',
    project: lang === 'en' ? 'Firebase project' : lang === 'es' ? 'Proyecto Firebase' : 'Projeto Firebase',
    catalog: lang === 'en' ? 'Content catalog' : lang === 'es' ? 'Catálogo' : 'Catálogo da app',
    catalogVal:
      lang === 'en'
        ? '796 ranks · 61 forces · 15 countries · 11 themes · 9 games'
        : lang === 'es'
          ? '796 rangos · 61 cuerpos · 15 países · 11 temas · 9 juegos'
          : '796 patentes · 61 forças · 15 países · 11 temas · 9 jogos',
    checkUpdate:
      lang === 'en'
        ? 'Check updates'
        : lang === 'es'
          ? 'Buscar actualizaciones'
          : 'Procurar atualização',
    applyUpdate:
      lang === 'en'
        ? 'Apply update'
        : lang === 'es'
          ? 'Aplicar actualización'
          : 'Aplicar atualização',
    copyDiag:
      lang === 'en'
        ? 'Copy diagnostics'
        : lang === 'es'
          ? 'Copiar diagnóstico'
          : 'Copiar diagnóstico',
    copiedDiag:
      lang === 'en' ? 'Copied!' : lang === 'es' ? '¡Copiado!' : 'Copiado!',
    clearCache:
      lang === 'en'
        ? 'Clear offline cache'
        : lang === 'es'
          ? 'Limpiar caché offline'
          : 'Limpar cache offline',
    confirmClear:
      lang === 'en' ? 'Confirm clear' : lang === 'es' ? 'Confirmar limpieza' : 'Confirmar limpeza',
    cancel: lang === 'en' ? 'Cancel' : lang === 'es' ? 'Cancelar' : 'Cancelar',
    cleared:
      lang === 'en'
        ? 'Offline cache cleared. Reload to fetch fresh files.'
        : lang === 'es'
          ? 'Caché offline limpiada. Recarga para bajar archivos nuevos.'
          : 'Cache offline limpa. Recarrega a app para obter os ficheiros mais recentes.',
    console: lang === 'en' ? 'Open Console' : lang === 'es' ? 'Abrir Consola' : 'Abrir Consola',
  };

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#74b4ed]/30 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <Settings className="w-4 h-4" />
        </div>
      }
      title={copy.title}
      subtitle={copy.subtitle}
      badge={
        <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#f5d04e]">
          v{APP_VERSION}
        </span>
      }
      defaultOpen={defaultOpen}
      bodyClassName="flex flex-col gap-3.5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            {online ? (
              <Wifi className="w-4 h-4 text-emerald-300" />
            ) : (
              <WifiOff className="w-4 h-4 text-rose-300" />
            )}
            <span>{copy.network}</span>
          </span>
          <span className={`font-bold ${online ? 'text-emerald-300' : 'text-rose-300'}`}>
            {online ? 'Online' : 'Offline'}
          </span>
        </div>

        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            <Database className="w-4 h-4 text-[#74b4ed]" />
            <span>{copy.database}</span>
          </span>
          <span
            className={`font-bold ${
              dbStatus === 'ready'
                ? 'text-emerald-300'
                : dbStatus === 'error'
                  ? 'text-rose-300'
                  : 'text-[#f5d04e]'
            }`}
          >
            {dbLabel}
          </span>
        </div>

        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            <RefreshCw className="w-4 h-4 text-[#f5d04e]" />
            <span>{copy.version}</span>
          </span>
          <span
            className={`font-bold ${
              updateState.status === 'update-ready' ? 'text-[#f5d04e]' : 'text-[var(--md-on-surface)]'
            }`}
          >
            {updateLabel}
          </span>
        </div>

        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            <Smartphone className="w-4 h-4 text-[#74b4ed]" />
            <span>{copy.mode}</span>
          </span>
          <span className="font-bold text-[var(--md-on-surface)]">
            {standalone ? copy.installed : copy.browser}
          </span>
        </div>

        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            <HardDrive className="w-4 h-4 text-[#74b4ed]" />
            <span>{copy.cache}</span>
          </span>
          <span className="font-mono font-bold text-[var(--md-on-surface)] tabular-nums">
            {cacheCount !== null ? `${cacheCount} caches` : '—'}
            {storageUsage ? ` · ${storageUsage}` : ''}
          </span>
        </div>

        <div
          className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
          title={DB_ID}
        >
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)] shrink-0">
            <Info className="w-4 h-4 text-[#f5d04e]" />
            <span>{copy.project}</span>
          </span>
          <span className="font-mono text-[11px] font-bold text-[#74b4ed] truncate">
            {PROJECT_ID}
          </span>
        </div>

        <div className="sm:col-span-2 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--md-on-surface-variant)]">{copy.catalog}</span>
          <span className="font-semibold text-[var(--md-on-surface)]">
            {copy.catalogVal}
          </span>
        </div>

        <div className="sm:col-span-2 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-[var(--md-on-surface-variant)] font-mono truncate" title={DB_ID}>
            DB: {SHORT_DB_ID}
          </span>
          <a
            href={`https://console.firebase.google.com/project/${PROJECT_ID}/firestore/databases/${encodeURIComponent(DB_ID)}/data`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#74b4ed] hover:underline shrink-0"
          >
            <span>{copy.console}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {updateState.status === 'update-ready' ? (
          <button
            type="button"
            onClick={() => void applyAppUpdate()}
            className="min-h-[38px] px-3.5 rounded-xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{copy.applyUpdate}</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={updateState.status === 'checking' || updateState.status === 'downloading'}
            onClick={() => void checkForAppUpdate()}
            className="min-h-[38px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] disabled:opacity-60 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#f5d04e] ${
                updateState.status === 'checking' ? 'animate-spin' : ''
              }`}
            />
            <span>{copy.checkUpdate}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => void handleCopyDiagnostics()}
          className="min-h-[38px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {copiedDiag ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <ClipboardCopy className="w-3.5 h-3.5 text-[#74b4ed]" />
          )}
          <span>{copiedDiag ? copy.copiedDiag : copy.copyDiag}</span>
        </button>

        {confirmClear ? (
          <>
            <button
              type="button"
              disabled={clearing}
              onClick={() => void handleClearCache()}
              className="min-h-[38px] px-3.5 rounded-xl bg-rose-500/85 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
            >
              {copy.confirmClear}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[38px] px-3 rounded-xl border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface-variant)] cursor-pointer"
            >
              {copy.cancel}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="min-h-[38px] px-3.5 rounded-xl border border-rose-400/35 text-xs font-semibold text-rose-200 hover:bg-rose-500/15 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{copy.clearCache}</span>
          </button>
        )}
      </div>

      {clearedMsg && (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{copy.cleared}</span>
        </div>
      )}
    </CollapsibleCard>
  );
};
