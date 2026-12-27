import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n/I18nContext';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'compact';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
  className = '',
}) => {
  const { t } = useI18n();
  const { isInstallable, isStandalone, isIOS, isInAppBrowser, inAppName, installApp } =
    usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await installApp();
    } else {
      setShowInstructions(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] hover:brightness-105 transition cursor-pointer ${className}`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="truncate">{t('pwa.installAndroid')}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label={t('pwa.installAria')}
          className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full text-xs font-semibold bg-[var(--md-surface-container-high)] text-[var(--md-primary)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{t('pwa.installShort')}</span>
        </button>
      )}

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
          onClick={() => setShowInstructions(false)}
        >
          <div
            className="w-full max-w-sm bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] rounded-3xl p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="PostosPT"
                  className="w-10 h-10 rounded-xl shrink-0"
                />
                <div>
                  <h3
                    id="install-modal-title"
                    className="text-sm font-semibold text-[var(--md-on-surface)]"
                  >
                    {t('pwa.modalTitle')}
                  </h3>
                  <p className="text-xs text-[var(--md-on-surface-variant)]">
                    {isIOS ? t('pwa.modalSubIOS') : t('pwa.modalSubAndroid')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={t('pwa.closeInstructionsAria')}
                onClick={() => setShowInstructions(false)}
                className="p-2 rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInAppBrowser && (
              <div className="rounded-xl bg-[#d4af5a]/14 border border-[#d4af5a]/45 p-3 text-xs text-[#f2cc4d] leading-relaxed">
                {t('pwa.inAppNoticeStart')} <strong>{inAppName}</strong>. {t('pwa.inAppNoticeMid')}{' '}
                <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5" /> {t('pwa.inAppNoticeEnd')}{' '}
                <strong>{isIOS ? t('pwa.openSafari') : t('pwa.openChrome')}</strong>{' '}
                {t('pwa.beforeInstall')}
              </div>
            )}

            {isIOS ? (
              <ol className="text-xs text-[var(--md-on-surface-variant)] space-y-2.5 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">1.</span>
                  <span>
                    {t('pwa.ios1')}{' '}
                    <Share className="w-3.5 h-3.5 inline mx-0.5 text-[var(--md-primary)]" />{' '}
                    {t('pwa.ios1b')}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">2.</span>
                  <span>
                    {t('pwa.ios2')}{' '}
                    <strong className="text-[var(--md-on-surface)]">{t('pwa.ios2b')}</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">3.</span>
                  <span>
                    {t('pwa.ios3')}{' '}
                    <strong className="text-[var(--md-on-surface)]">{t('pwa.ios3b')}</strong>{' '}
                    {t('pwa.ios3c')}
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-[var(--md-on-surface-variant)] space-y-2.5 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">1.</span>
                  <span>
                    {t('pwa.and1')}{' '}
                    <MoreVertical className="w-3.5 h-3.5 inline mx-0.5 text-[var(--md-primary)]" />{' '}
                    {t('pwa.and1b')}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">2.</span>
                  <span>
                    {t('pwa.and2')}{' '}
                    <strong className="text-[var(--md-on-surface)]">{t('pwa.and2b')}</strong>{' '}
                    {t('pwa.and2c')}{' '}
                    <strong className="text-[var(--md-on-surface)]">{t('pwa.and2d')}</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">3.</span>
                  <span>{t('pwa.and3')}</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="w-full py-3 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:brightness-105 transition cursor-pointer"
            >
              {t('pwa.gotIt')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
