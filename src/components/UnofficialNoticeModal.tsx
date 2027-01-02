import React, { useEffect, useState } from 'react';
import { Info, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';
import { LEGAL_COPY } from './AboutLegalSections';

const SESSION_KEY = 'postospt:notice-dismissed-session';
const HIDE_FOREVER_KEY = 'postospt:notice-hide-forever';

const MODAL_COPY: Record<
  AppLanguage,
  {
    confirm: string;
    dontShowAgain: string;
    closeAria: string;
  }
> = {
  pt: {
    confirm: 'Li e compreendi',
    dontShowAgain: 'Não voltar a mostrar neste dispositivo',
    closeAria: 'Fechar aviso',
  },
  en: {
    confirm: 'I understand',
    dontShowAgain: 'Do not show again on this device',
    closeAria: 'Close notice',
  },
  es: {
    confirm: 'He leído y comprendo',
    dontShowAgain: 'No volver a mostrar en este dispositivo',
    closeAria: 'Cerrar aviso',
  },
};

function shouldShowOnLoad(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(HIDE_FOREVER_KEY) === '1') return false;
    if (window.sessionStorage.getItem(SESSION_KEY) === '1') return false;
  } catch {
    return true;
  }
  return true;
}

interface UnofficialNoticeModalProps {
  suppressed?: boolean;
}

export const UnofficialNoticeModal: React.FC<UnofficialNoticeModalProps> = ({
  suppressed = false,
}) => {
  const { lang } = useI18n();
  const legal = LEGAL_COPY[lang];
  const m = MODAL_COPY[lang];

  const [open, setOpen] = useState<boolean>(shouldShowOnLoad);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleClose = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
      if (dontShowAgain) {
        window.localStorage.setItem(HIDE_FOREVER_KEY, '1');
      }
    } catch {
      // Ignore storage errors
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open || suppressed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open || suppressed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unofficial-notice-title"
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface)] backdrop-blur-xl text-[var(--md-on-surface)] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label={m.closeAria}
          className="absolute top-3.5 right-3.5 p-1.5 rounded-xl text-[var(--md-on-surface-variant)] hover:text-white hover:bg-[var(--md-surface-container-high)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-start gap-3 pr-7">
          <span className="w-9 h-9 rounded-xl bg-[#f2cc4d]/15 border border-[#f2cc4d]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </span>
          <h2
            id="unofficial-notice-title"
            className="text-base sm:text-lg font-bold text-[#f0f5fa] leading-snug pt-1"
          >
            {legal.disclaimerTitle}
          </h2>
        </div>

        <div className="text-xs sm:text-sm leading-relaxed text-[#d7e4f0] flex flex-col gap-2.5">
          <p>{legal.disclaimerP1}</p>
          <p>{legal.disclaimerP2}</p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[#c3d4e4] cursor-pointer select-none pt-1">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={(e) => setDontShowAgain(e.target.checked)}
            className="w-4 h-4 rounded accent-[#f2cc4d] cursor-pointer"
          />
          <span>{m.dontShowAgain}</span>
        </label>

        <button
          type="button"
          onClick={handleClose}
          className="w-full min-h-[44px] rounded-2xl bg-[#f2cc4d] hover:bg-[#f7d86e] text-[#1d3954] text-sm font-bold transition-colors cursor-pointer"
        >
          {m.confirm}
        </button>
      </div>
    </div>
  );
};
