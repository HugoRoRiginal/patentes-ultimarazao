import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { RANKS } from '../data/ranks';
import { useI18n } from '../i18n/I18nContext';

const DISMISS_KEY = 'postospt:install-banner-dismissed';

interface InstallHeroBannerProps {
  onOpenTutorial: () => void;
}

export const InstallHeroBanner: React.FC<InstallHeroBannerProps> = ({ onOpenTutorial }) => {
  const { t } = useI18n();
  const { isInstallable, isStandalone, isIOS, isInAppBrowser, inAppName, installApp } =
    usePWAInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [copied, setCopied] = useState(false);

  if (isStandalone || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleCopyLink = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : '';
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', 'true');
      textarea.className = 'sr-only';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const title = isInAppBrowser && inAppName
    ? t('banner.titleInApp', { name: inAppName })
    : t('banner.titleDefault');

  return (
    <section
      aria-label={t('banner.aria')}
      className="relative rounded-2xl border border-[#d4af5a]/45 bg-[#1c3042]/95 p-4 shadow-md flex flex-col gap-3"
    >
      <div className="flex items-start gap-3 pr-7">
        <img
          src="/pwa-192x192.png"
          alt="PostosPT"
          className="w-11 h-11 rounded-xl border border-[#d4af5a]/45 shrink-0 object-cover"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[#f2cc4d] leading-snug">{title}</h2>
          <p className="text-xs text-[#e5e9df] mt-1 leading-relaxed">
            {isInAppBrowser ? (
              <>
                {t('banner.bodyInApp1')}{' '}
                <MoreVertical className="w-3.5 h-3.5 inline text-[#f2cc4d] -mt-0.5" />{' '}
                {t('banner.bodyInApp2')}{' '}
                <strong className="text-white">
                  {isIOS ? t('pwa.openSafari') : t('pwa.openChrome')}
                </strong>
                . {t('banner.bodyInApp3')}
              </>
            ) : isInstallable ? (
              <>{t('banner.bodyInstallable', { count: RANKS.length })}</>
            ) : isIOS ? (
              <>
                {t('banner.bodyIOS1')}{' '}
                <Share className="w-3.5 h-3.5 inline text-[#f2cc4d] -mt-0.5" />{' '}
                <strong className="text-white">{t('banner.bodyIOS2')}</strong> →{' '}
                <strong className="text-white">{t('banner.bodyIOS3')}</strong>{' '}
                {t('banner.bodyIOS4')}
              </>
            ) : (
              <>
                {t('banner.bodyAndroid1')}{' '}
                <MoreVertical className="w-3.5 h-3.5 inline text-[#f2cc4d] -mt-0.5" /> →{' '}
                <strong className="text-white">{t('banner.bodyAndroid2')}</strong>{' '}
                {t('banner.bodyAndroid3')}
              </>
            )}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label={t('banner.dismissAria')}
        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-[#c7cec1] hover:bg-white/10 hover:text-white cursor-pointer transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-wrap items-center gap-2">
        {isInstallable && !isInAppBrowser && (
          <button
            type="button"
            onClick={() => void installApp()}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#d4af5a] text-[#162433] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-105 cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            {t('pwa.installAndroid')}
          </button>
        )}

        {isInAppBrowser && (
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#d4af5a] text-[#162433] text-xs font-bold inline-flex items-center gap-1.5 hover:brightness-105 cursor-pointer transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                {t('banner.linkCopied')}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {t('banner.copyLinkFor', { browser: isIOS ? 'Safari' : 'Chrome' })}
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenTutorial}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/8 border border-[#d4af5a]/35 text-xs font-semibold text-[#f2cc4d] hover:bg-white/12 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {isInAppBrowser ? (
            <ExternalLink className="w-3.5 h-3.5" />
          ) : (
            <Smartphone className="w-3.5 h-3.5" />
          )}
          {t('banner.stepByStep')}
        </button>
      </div>
    </section>
  );
};
