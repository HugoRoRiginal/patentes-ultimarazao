import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import {
  applyAppUpdate,
  getUpdateState,
  subscribeUpdateState,
  type UpdateCheckState,
} from '../services/pwaUpdate';
import { useI18n } from '../i18n/I18nContext';

export const UpdateToast: React.FC = () => {
  const { t } = useI18n();
  const [updateState, setUpdateState] = useState<UpdateCheckState>(getUpdateState);
  const [dismissed, setDismissed] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => subscribeUpdateState(setUpdateState), []);

  if (updateState.status !== 'update-ready' || dismissed) {
    return null;
  }

  const handleApply = async () => {
    setIsApplying(true);
    await applyAppUpdate();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-md z-40 bottom-[74px] lg:bottom-6 pointer-events-auto"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="rounded-2xl border border-[#f2cc4d]/65 bg-[#1a2e40]/96 backdrop-blur-md shadow-2xl p-3.5 sm:p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/50 text-[#f2cc4d] flex items-center justify-center shrink-0">
          {isApplying ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Download className="w-5 h-5" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-bold text-[#f2cc4d] leading-tight">
            {t('update.title')}
          </div>
          <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug mt-0.5">
            {t('update.body')}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isApplying}
            onClick={() => void handleApply()}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#f2cc4d] text-[#162433] text-xs font-bold hover:brightness-105 disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {isApplying ? t('update.updating') : t('update.action')}
          </button>
          <button
            type="button"
            aria-label={t('update.dismissAria')}
            onClick={() => setDismissed(true)}
            className="p-1.5 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
