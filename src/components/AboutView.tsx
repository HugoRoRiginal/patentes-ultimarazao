import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GitCompareArrows,
  History,
  Info,
  Medal,
  Shield,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { BR_FORCES, ES_FORCES, FORCES, PT_FORCES, US_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { APP_VERSION } from '../data/changelog';
import { COMMUNITY_LINKS } from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import { InstallCounterCard } from './InstallCounterCard';
import { AboutLegalSections } from './AboutLegalSections';
import { useI18n } from '../i18n/I18nContext';
import { localizeCommunitySubtitle } from '../i18n/contentTranslations';
import type { TranslationKey } from '../i18n/translations';

interface AboutViewProps {
  onNavigate: (tab: AppTab) => void;
  onOpenGlossary: () => void;
}

const APP_PILLARS: Array<{
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  tab: AppTab;
  actionKey: TranslationKey;
}> = [
  {
    titleKey: 'about.pillar.explore.title',
    descKey: 'about.pillar.explore.desc',
    icon: Shield,
    tab: 'explore',
    actionKey: 'about.pillar.explore.action',
  },
  {
    titleKey: 'about.pillar.compare.title',
    descKey: 'about.pillar.compare.desc',
    icon: GitCompareArrows,
    tab: 'compare',
    actionKey: 'about.pillar.compare.action',
  },
  {
    titleKey: 'about.pillar.quiz.title',
    descKey: 'about.pillar.quiz.desc',
    icon: Award,
    tab: 'quiz',
    actionKey: 'about.pillar.quiz.action',
  },
  {
    titleKey: 'about.pillar.profile.title',
    descKey: 'about.pillar.profile.desc',
    icon: Medal,
    tab: 'profile',
    actionKey: 'about.pillar.profile.action',
  },
  {
    titleKey: 'about.pillar.community.title',
    descKey: 'about.pillar.community.desc',
    icon: History,
    tab: 'community',
    actionKey: 'about.pillar.community.action',
  },
  {
    titleKey: 'about.pillar.tutorial.title',
    descKey: 'about.pillar.tutorial.desc',
    icon: Smartphone,
    tab: 'tutorial',
    actionKey: 'about.pillar.tutorial.action',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate, onOpenGlossary }) => {
  const { t, lang, countryName, natureLabel } = useI18n();
  const [linkCopied, setLinkCopied] = useState(false);
  const goeLink = COMMUNITY_LINKS.find((item) => item.id === 'goe');

  const handleCopyAppLink = async () => {
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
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

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Hero / Purpose Section */}
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{t('about.eyebrow')}</span>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#d4af5a]/15 text-[#f2cc4d] border border-[#d4af5a]/30">
            v{APP_VERSION}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] text-balance">
            {t('about.title')}
          </h1>
          <p className="text-sm text-[var(--md-on-surface)]/90 mt-3 leading-relaxed">
            {t('about.body')}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {RANKS.length}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">{t('about.statRanks')}</div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {FORCES.length}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              {t('about.statForces')}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              100%
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">{t('about.statOffline')}</div>
          </div>
        </div>
      </section>

      {/* G.O.E: Última Razão PT — Page Tribute Card */}
      <section className="rounded-3xl border border-[#d4af5a]/35 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#d4af5a]/15 border border-[#d4af5a]/40 text-[#f2cc4d] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)]">
                  {t('about.goeTitle')}
                </h2>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#d4af5a]/15 border border-[#d4af5a]/35 text-[#f2cc4d] tabular-nums">
                  {t('about.goeFollowers')}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#e5c86b] mt-1">
                {t('about.goeBadge')}
              </p>
            </div>
          </div>

          {goeLink?.url && (
            <a
              href={goeLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void recordCommunityLinkClick('goe')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 hover:bg-[#d4af5a]/28 text-xs font-bold text-[#f2cc4d] inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              {t('about.goeCta')}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 p-4 flex flex-col gap-2">
          <p className="text-sm font-bold text-[#f2cc4d]">
            {t('about.goeMotto')}
          </p>
          <p className="text-xs sm:text-sm text-[var(--md-on-surface)]/90 leading-relaxed">
            {t('about.goeBio')}
          </p>
          <p className="text-xs italic text-[var(--md-on-surface-variant)]">
            {t('about.goeNote')}
          </p>
        </div>
      </section>

      {/* Social Links & Community (moved from Novidades) */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--md-on-surface)]">
                {t('about.socialTitle')}
              </h2>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                {t('about.socialSub')}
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
                  {t('about.linkCopied')}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {t('about.copyLink')}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenGlossary}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              {t('about.natoGlossary')}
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
                onClick={() => void recordCommunityLinkClick(item.id)}
                className="p-4 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-[var(--md-on-surface-variant)] truncate mt-0.5">
                    {localizeCommunitySubtitle(item.id, lang, item.subtitle)}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              </a>
            ) : null
          )}
        </div>
      </section>

      {/* Independent Project Disclaimer, Calculators Guidance & Privacy Policy */}
      <AboutLegalSections />

      {/* Live Anonymous Install Counter (moved from Novidades) */}
      <InstallCounterCard />

      {/* What the app does */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            {t('about.featuresTitle')}
          </h2>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t('about.glossaryProtocolBtn')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {APP_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.titleKey}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--md-on-surface)]">{t(item.titleKey)}</h3>
                </div>
                <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed flex-1">
                  {t(item.descKey)}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="self-start text-xs font-semibold text-[#f2cc4d] hover:underline cursor-pointer"
                >
                  {t(item.actionKey)} →
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Included Forces */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            {t('about.forcesTitle', { count: FORCES.length })}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
            {t('about.forcesSub')}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#f2cc4d]">
              🇵🇹 {countryName('PT')} ({PT_FORCES.length} {t('common.structures')})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PT_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[var(--md-surface-container-low)] border border-[#d4af5a]/20 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                      {natureLabel(force.nature)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              🇧🇷 {countryName('BR')} ({BR_FORCES.length} {t('common.structures')})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BR_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[#1f3123] border border-emerald-400/35 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-emerald-200/80 truncate">
                      {natureLabel(force.nature)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              🇪🇸 {countryName('ES')} ({ES_FORCES.length} {t('common.structures')})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ES_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[#321d20] border border-rose-400/35 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-rose-200/80 truncate">
                      {natureLabel(force.nature)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
              🇺🇸 {countryName('US')} ({US_FORCES.length} {t('common.structures')})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {US_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[#18293b] border border-sky-400/35 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-sky-200/80 truncate">
                      {natureLabel(force.nature)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
