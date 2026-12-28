import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  HelpCircle,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { InstallCounterCard } from './InstallCounterCard';
import { useI18n } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';
import { TUTORIAL_MOCKUP_COPY } from '../i18n/contentTranslations';
import { CollapsibleCard } from './CollapsibleCard';
import { NavSwipeTutorialCard } from './NavSwipeTutorialCard';

type Platform = 'android' | 'ios';
type MockupCopy = (typeof TUTORIAL_MOCKUP_COPY)['pt'];

interface TutorialStep {
  titleKey: TranslationKey;
  bodyKey: TranslationKey;
  tipKey?: TranslationKey;
  visual: React.ReactNode;
}

function getInitialPlatform(): Platform {
  return 'android';
}

function buildAndroidSteps(m: MockupCopy): TutorialStep[] {
  return [
  {
    titleKey: 'tut.and1.title',
    bodyKey: 'tut.and1.body',
    tipKey: 'tut.and1.tip',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="px-3 py-2 bg-[#182939] border-b border-white/10 flex items-center justify-between text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="truncate font-medium">{m.inAppBrowser}</span>
          <span className="w-7 h-7 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <MoreVertical className="w-4 h-4" />
          </span>
        </div>
        <div className="p-3 flex flex-col gap-1.5 text-left">
          <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
            {m.copyLink}
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center justify-between">
            <span>{m.openInChrome}</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.and2.title',
    bodyKey: 'tut.and2.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="px-3 py-2 bg-[#182939] border-b border-white/10 flex items-center justify-between text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/30 text-[var(--md-on-surface)]">
            postospt
          </span>
          <span className="w-7 h-7 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <MoreVertical className="w-4 h-4" />
          </span>
        </div>
        <div className="p-3 flex flex-col gap-2 text-left">
          <div className="px-2.5 py-2 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center gap-2">
            <Download className="w-4 h-4 shrink-0" />
            <span>{m.installApp}</span>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
            {m.orTapTopBtn}
          </div>
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.and3.title',
    bodyKey: 'tut.and3.body',
    visual: (
      <div className="w-full max-w-[280px] flex flex-col gap-2.5 text-left">
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/50 px-3.5 py-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-emerald-300">{m.installApp}</div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              {m.fullscreenOffline}
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-rose-500/12 border border-rose-500/40 px-3.5 py-3 flex items-start gap-2.5 opacity-90">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-rose-300">{m.addShortcut}</div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              {m.avoidShortcut}
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.and4.title',
    bodyKey: 'tut.and4.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-[var(--md-primary-container)] border border-[#d4af5a]/50 flex items-center justify-center shadow-md">
          <Smartphone className="w-8 h-8 text-[#f2cc4d]" />
        </div>
        <div className="text-sm font-bold text-[var(--md-on-surface)]">PostosPT</div>
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{m.autoUpdates}</span>
        </div>
      </div>
    ),
  },
  ];
}

function buildIosSteps(m: MockupCopy): TutorialStep[] {
  return [
  {
    titleKey: 'tut.ios1.title',
    bodyKey: 'tut.ios1.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-14 h-14 rounded-2xl bg-[#d4af5a]/20 border border-[#d4af5a]/50 flex items-center justify-center">
          <Compass className="w-7 h-7 text-[#f2cc4d]" />
        </div>
        <div className="text-xs font-bold text-[#f2cc4d]">Facebook / Chrome → Safari</div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] text-center">
          {m.useSafariHint}
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.ios2.title',
    bodyKey: 'tut.ios2.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="p-5 text-center text-[11px] text-[var(--md-on-surface-variant)]">
          {m.safariBottomBar}
        </div>
        <div className="px-4 py-2.5 bg-[#182939] border-t border-white/10 flex items-center justify-around">
          <ChevronLeft className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
          <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
          <span className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center">
            <Share className="w-5 h-5" />
          </span>
          <PlusSquare className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.ios3.title',
    bodyKey: 'tut.ios3.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] p-3 flex flex-col gap-2 text-left shadow-lg">
        <div className="px-3 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
          {m.copy}
        </div>
        <div className="px-3 py-2.5 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center justify-between gap-2">
          <span>{m.addHomeScreen}</span>
          <PlusSquare className="w-4 h-4 shrink-0" />
        </div>
        <div className="px-3 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
          {m.addBookmark}
        </div>
      </div>
    ),
  },
  {
    titleKey: 'tut.ios4.title',
    bodyKey: 'tut.ios4.body',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#111d28] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-[var(--md-primary-container)] border border-[#d4af5a]/50 flex items-center justify-center shadow-md">
          <Smartphone className="w-8 h-8 text-[#f2cc4d]" />
        </div>
        <div className="text-sm font-bold text-[var(--md-on-surface)]">PostosPT</div>
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{m.autoUpdates}</span>
        </div>
      </div>
    ),
  },
  ];
}

const APP_QUICK_TIPS: Array<{
  icon: React.ComponentType<{ className?: string }>;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}> = [
  { icon: Eye, titleKey: 'tut.tip1.title', descKey: 'tut.tip1.desc' },
  { icon: CalendarCheck2, titleKey: 'tut.tip2.title', descKey: 'tut.tip2.desc' },
  { icon: ShieldCheck, titleKey: 'tut.tip3.title', descKey: 'tut.tip3.desc' },
];

const FAQ_ITEMS: Array<{ qKey: TranslationKey; aKey: TranslationKey }> = [
  { qKey: 'tut.faq1.q', aKey: 'tut.faq1.a' },
  { qKey: 'tut.faq2.q', aKey: 'tut.faq2.a' },
  { qKey: 'tut.faq3.q', aKey: 'tut.faq3.a' },
];

interface InstallTutorialViewProps {
  onOpenExplore?: () => void;
  onOpenTour?: () => void;
}

export const InstallTutorialView: React.FC<InstallTutorialViewProps> = ({
  onOpenExplore,
  onOpenTour,
}) => {
  const { t, lang } = useI18n();
  const [platform, setPlatform] = useState<Platform>(getInitialPlatform);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const mockup = TUTORIAL_MOCKUP_COPY[lang];
  const exploreLabel =
    lang === 'en' ? 'Explore Ranks' : lang === 'es' ? 'Explorar Rangos' : 'Explorar Patentes';
  const steps = platform === 'android' ? buildAndroidSteps(mockup) : buildIosSteps(mockup);

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-[var(--md-on-surface)]">
                {t('tut.title')}
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                {t('tut.subtitle')}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <PWAInstallButton variant="sidebar" className="!w-full sm:!w-auto" />
          </div>
        </div>

        {/* Platform Switch + Quick Explore Shortcut */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] w-full sm:max-w-md">
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                platform === 'android'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {t('tut.androidTab')}
            </button>
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                platform === 'ios'
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {t('tut.iosTab')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenTour && (
              <button
                type="button"
                onClick={onOpenTour}
                className="min-h-[44px] px-4 rounded-2xl border border-[#74b4ed]/50 bg-[var(--md-surface-container-high)] hover:brightness-110 text-[#f5f9fe] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#f5d04e] shrink-0" />
                <span>
                  {lang === 'en' ? 'App tour' : lang === 'es' ? 'Tour de la app' : 'Tour da App'}
                </span>
              </button>
            )}
            {onOpenExplore && (
              <button
                type="button"
                onClick={onOpenExplore}
                className="min-h-[44px] px-4 rounded-2xl border border-[#f2cc4d]/60 bg-[#f2cc4d]/12 hover:bg-[#f2cc4d]/20 text-[#f2cc4d] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <span>{exploreLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </div>

        <InstallCounterCard compact />
      </section>

      {/* Important Warning Banner (minimizable) */}
      <CollapsibleCard
        compact
        className="!border-amber-500/40 !bg-[var(--md-secondary-container)]/75"
        icon={<AlertTriangle className="w-4 h-4 text-amber-400" />}
        title={t('tut.importantLabel')}
        chevronClassName="text-amber-300"
      >
        <p className="text-xs leading-relaxed text-[var(--md-on-secondary-container)]">
          {t('tut.importantBody')}
        </p>
      </CollapsibleCard>

      {/* Visual Step-by-Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step, idx) => (
          <article
            key={`${platform}-${idx}`}
            className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/50 font-mono text-xs font-bold tabular-nums text-[#f2cc4d] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <h2 className="text-sm font-bold text-[#f2cc4d]">{t(step.titleKey)}</h2>
            </div>

            <div className="w-full min-h-[168px] rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex items-center justify-center">
              {step.visual}
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-[var(--md-on-surface)] leading-relaxed">
                {t(step.bodyKey)}
              </p>
              {step.tipKey && (
                <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
                  {t(step.tipKey)}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Bottom Navigation Bar Horizontal Swipe Tutorial */}
      <NavSwipeTutorialCard />

      {/* Automatic Updates Note (minimizable) */}
      <CollapsibleCard
        compact
        icon={<RefreshCw className="w-4 h-4 text-[var(--md-primary)]" />}
        title={t('tut.autoLabel')}
      >
        <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
          {t('tut.autoBody')}
        </p>
      </CollapsibleCard>

      {/* Quick Start: How to Use the App (minimizable) */}
      <CollapsibleCard
        title={t('tut.tipsTitle')}
        subtitle={t('tut.tipsSub')}
        badge={
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] tabular-nums">
            {APP_QUICK_TIPS.length}
          </span>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {APP_QUICK_TIPS.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.titleKey}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col gap-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[var(--md-on-surface-variant)]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
                  {t(tip.titleKey)}
                </h3>
                <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
                  {t(tip.descKey)}
                </p>
              </div>
            );
          })}
        </div>
      </CollapsibleCard>

      {/* Common Problems FAQ (minimizable) */}
      <CollapsibleCard
        icon={<HelpCircle className="w-5 h-5 text-[#f2cc4d]" />}
        title={t('tut.faqTitle')}
        subtitle={t('tut.faqSub')}
        badge={
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] tabular-nums">
            {FAQ_ITEMS.length}
          </span>
        }
      >
        <div className="flex flex-col gap-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.qKey}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--md-surface-container-high)]/60 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[var(--md-on-surface)]">
                    {t(item.qKey)}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#f2cc4d] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-3.5 text-xs text-[var(--md-on-surface-variant)] leading-relaxed border-t border-[var(--md-outline-variant)]/40 pt-2.5">
                    {t(item.aKey)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleCard>
    </div>
  );
};
