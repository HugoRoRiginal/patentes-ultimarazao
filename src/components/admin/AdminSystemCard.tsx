import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  HardDrive,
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
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminSystemCardProps {
  dbStatus: 'ready' | 'loading' | 'offline' | 'error';
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const AdminSystemCard: React.FC<AdminSystemCardProps> = ({ dbStatus }) => {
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
              ? 'Ready'
              : lang === 'es'
                ? 'Lista'
                : 'Operacional';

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
        ? 'Network, sync, offline cache and quick update controls.'
        : lang === 'es'
          ? 'Red, sincronización, caché offline y controles de actualización.'
          : 'Estado da ligação, sincronização, cache offline e controlos rápidos.',
    network: lang === 'en' ? 'Network' : lang === 'es' ? 'Red' : 'Ligação',
    database: lang === 'en' ? 'Data sync' : lang === 'es' ? 'Sincronización' : 'Base de dados',
    version: lang === 'en' ? 'App version' : lang === 'es' ? 'Versión' : 'Versão / PWA',
    mode: lang === 'en' ? 'Mode' : lang === 'es' ? 'Modo' : 'Execução',
    installed: lang === 'en' ? 'Installed App' : lang === 'es' ? 'App instalada' : 'App instalada',
    browser: lang === 'en' ? 'Browser' : lang === 'es' ? 'Navegador' : 'Navegador',
    cache: lang === 'en' ? 'Offline cache' : lang === 'es' ? 'Caché offline' : 'Cache offline',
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
      defaultOpen={false}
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

        <div className="sm:col-span-2 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 text-[var(--md-on-surface-variant)]">
            <HardDrive className="w-4 h-4 text-[#74b4ed]" />
            <span>{copy.cache}</span>
          </span>
          <span className="font-mono font-bold text-[var(--md-on-surface)] tabular-nums">
            {cacheCount !== null ? `${cacheCount} caches` : '—'}
            {storageUsage ? ` · ${storageUsage}` : ''}
          </span>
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
