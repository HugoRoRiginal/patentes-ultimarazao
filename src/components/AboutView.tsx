import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GitCompareArrows,
  History,
  Medal,
  Shield,
  Smartphone,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { COUNTRY_META, COUNTRY_ORDER, FORCES, FORCES_BY_COUNTRY } from '../data/forces';
import { RANKS } from '../data/ranks';
import { APP_VERSION } from '../data/changelog';
import {
  APP_OFFICIAL_URL,
  COMMUNITY_LINKS,
} from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import {
  fetchFacebookCommunityConfig,
  formatFollowersCount,
  getInitialFacebookConfig,
  subscribeFacebookConfig,
} from '../services/facebookCommunity';
import { AboutLegalSections } from './AboutLegalSections';
import { CollapsibleCard } from './CollapsibleCard';
import { useI18n } from '../i18n/I18nContext';
import { localizeCommunitySubtitle } from '../i18n/contentTranslations';
import type { TranslationKey } from '../i18n/translations';

interface AboutViewProps {
  onNavigate: (tab: AppTab) => void;
  onOpenGlossary: () => void;
  onOpenTour?: () => void;
}

const APP_PILLARS: Array<{
  id: string;
  titleKey?: TranslationKey;
  descKey?: TranslationKey;
  actionKey?: TranslationKey;
  customTitle?: Record<'pt' | 'en' | 'es', string>;
  customDesc?: Record<'pt' | 'en' | 'es', string>;
  customAction?: Record<'pt' | 'en' | 'es', string>;
  icon: React.ComponentType<{ className?: string }>;
  tab: AppTab;
}> = [
  {
    id: 'explore',
    titleKey: 'about.pillar.explore.title',
    descKey: 'about.pillar.explore.desc',
    icon: Shield,
    tab: 'explore',
    actionKey: 'about.pillar.explore.action',
  },
  {
    id: 'compare',
    titleKey: 'about.pillar.compare.title',
    descKey: 'about.pillar.compare.desc',
    icon: GitCompareArrows,
    tab: 'compare',
    actionKey: 'about.pillar.compare.action',
  },
  {
    id: 'quiz',
    titleKey: 'about.pillar.quiz.title',
    descKey: 'about.pillar.quiz.desc',
    icon: Award,
    tab: 'quiz',
    actionKey: 'about.pillar.quiz.action',
  },
  {
    id: 'tools',
    icon: Wrench,
    tab: 'tools',
    customTitle: {
      pt: 'Ferramentas e GPS Tático',
      en: 'Tools & Tactical GPS',
      es: 'Herramientas y GPS Táctico',
    },
    customDesc: {
      pt: '11 ferramentas organizadas por categoria: Onde Estou?, Radar GPS, Calculadora PAF, Kit Terreno, Ótica (MOA/MIL), Barretes, Siglas, Boinas & Cursos, Toques & Bandeira, Concursos e Checklist.',
      en: '11 organized tools: Where Am I?, GPS Radar, Fitness (PAF), Field Kit, Optics (MOA/MIL), Ribbon Rack, Acronyms, Berets & Courses, Calls & Flag, Exams and Checklist.',
      es: '11 herramientas organizadas: ¿Dónde Estoy?, Radar GPS, PAF, Kit de Campo, Óptica (MOA/MIL), Pasadores, Siglas, Boinas y Cursos, Toques y Bandera, Oposiciones y Checklist.',
    },
    customAction: {
      pt: 'Abrir Ferramentas',
      en: 'Open Tools',
      es: 'Abrir Herramientas',
    },
  },
  {
    id: 'social',
    icon: Users,
    tab: 'polls',
    customTitle: {
      pt: 'Comunidade: Sondagens, Chat, Facebook e Pack',
      en: 'Community: Polls, Chat, Facebook & Pack',
      es: 'Comunidad: Encuestas, Chat, Facebook y Pack',
    },
    customDesc: {
      pt: 'Participa em sondagens ao vivo, conversa no Chat da Comunidade, acompanha o feed oficial facebook.com/maybeagoe com avisos offline e descarrega GIFs, stickers e fundos no Pack.',
      en: 'Vote in live polls, chat with the community, follow the official facebook.com/maybeagoe feed with offline notices, and download GIFs, stickers and wallpapers from the Pack.',
      es: 'Vota en encuestas en vivo, habla en el Chat, sigue el feed oficial facebook.com/maybeagoe con avisos offline y descarga GIFs, stickers y fondos en el Pack.',
    },
    customAction: {
      pt: 'Abrir Comunidade',
      en: 'Open Community',
      es: 'Abrir Comunidad',
    },
  },
  {
    id: 'profile',
    titleKey: 'about.pillar.profile.title',
    descKey: 'about.pillar.profile.desc',
    icon: Medal,
    tab: 'profile',
    actionKey: 'about.pillar.profile.action',
  },
  {
    id: 'community',
    titleKey: 'about.pillar.community.title',
    descKey: 'about.pillar.community.desc',
    icon: History,
    tab: 'community',
    actionKey: 'about.pillar.community.action',
  },
  {
    id: 'tutorial',
    titleKey: 'about.pillar.tutorial.title',
    descKey: 'about.pillar.tutorial.desc',
    icon: Smartphone,
    tab: 'tutorial',
    actionKey: 'about.pillar.tutorial.action',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({
  onNavigate,
  onOpenGlossary,
  onOpenTour,
}) => {
  const { t, lang, countryName, natureLabel } = useI18n();
  const [linkCopied, setLinkCopied] = useState(false);
  const [fbConfig, setFbConfig] = useState(getInitialFacebookConfig);
  const goeLink = COMMUNITY_LINKS.find((item) => item.id === 'goe');

  useEffect(() => {
    const unsub = subscribeFacebookConfig(setFbConfig);
    void fetchFacebookCommunityConfig().then(setFbConfig);
    return unsub;
  }, []);

  const handleCopyAppLink = async () => {
    const appUrl = APP_OFFICIAL_URL;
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
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-3.5">
      {/* Independent Project Disclaimer (minimizable, at the very top) */}
      <AboutLegalSections mode="disclaimer-only" />

      {/* Compact Hero / Purpose Section */}
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{t('about.eyebrow')}</span>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#d4af5a]/15 text-[#f2cc4d] border border-[#d4af5a]/30">
            v{APP_VERSION}
          </span>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--md-on-surface)] text-balance">
          {t('about.title')}
        </h1>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3 text-center">
            <div className="text-lg sm:text-xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {RANKS.length}
            </div>
            <div className="text-[10.5px] text-[var(--md-on-surface-variant)] mt-0.5">{t('about.statRanks')}</div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3 text-center">
            <div className="text-lg sm:text-xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {FORCES.length}
            </div>
            <div className="text-[10.5px] text-[var(--md-on-surface-variant)] mt-0.5">
              {t('about.statForces')}
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3 text-center">
            <div className="text-lg sm:text-xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              100%
            </div>
            <div className="text-[10.5px] text-[var(--md-on-surface-variant)] mt-0.5">{t('about.statOffline')}</div>
          </div>
        </div>

        <CollapsibleCard
          compact
          title={lang === 'en' ? 'Read project description' : lang === 'es' ? 'Leer descripción del proyecto' : 'Ler descrição do projeto'}
          className="!rounded-2xl !bg-[var(--md-surface-container-low)]"
        >
          <p className="text-xs sm:text-sm text-[var(--md-on-surface)]/90 leading-relaxed">
            {t('about.body')}
          </p>
        </CollapsibleCard>

        {onOpenTour && (
          <button
            type="button"
            onClick={onOpenTour}
            className="self-start min-h-[38px] px-4 rounded-xl bg-[var(--md-surface-container-high)] hover:brightness-110 border border-[#74b4ed]/45 text-xs font-bold text-[#f5d04e] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {lang === 'en'
                ? 'Replay app tour'
                : lang === 'es'
                  ? 'Ver recorrido de la app'
                  : 'Rever Tour da App'}
            </span>
          </button>
        )}
      </section>

      {/* G.O.E: Última Razão PT — Collapsible Tribute Card */}
      <CollapsibleCard
        className="!rounded-2xl !border-[#d4af5a]/35"
        icon={
          <div className="w-9 h-9 rounded-xl bg-[#d4af5a]/15 border border-[#d4af5a]/40 text-[#f2cc4d] flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
        }
        title={t('about.goeTitle')}
        badge={
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#d4af5a]/15 border border-[#d4af5a]/35 text-[#f2cc4d] tabular-nums">
            {formatFollowersCount(fbConfig.followersCount, lang)}
          </span>
        }
        subtitle={t('about.goeBadge')}
        headerRight={
          goeLink?.url ? (
            <a
              href={goeLink.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void recordCommunityLinkClick('goe')}
              className="min-h-[34px] px-3 py-1 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 hover:bg-[#d4af5a]/28 text-[11px] font-bold text-[#f2cc4d] inline-flex items-center gap-1 transition-colors"
            >
              <span className="hidden sm:inline">{t('about.goeCta')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : undefined
        }
      >
        <div className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 p-3.5 flex flex-col gap-2">
          <p className="text-sm font-bold text-[#f2cc4d]">{t('about.goeMotto')}</p>
          <p className="text-xs text-[var(--md-on-surface)]/90 leading-relaxed">{t('about.goeBio')}</p>
          <p className="text-xs italic text-[var(--md-on-surface-variant)]">{t('about.goeNote')}</p>
        </div>
      </CollapsibleCard>

      {/* Social Links & Community — Collapsible */}
      <CollapsibleCard
        icon={
          <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
        }
        title={t('about.socialTitle')}
        subtitle={t('about.socialSub')}
        badge={
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] tabular-nums">
            {COMMUNITY_LINKS.filter((item) => item.url && item.id !== 'goe').length}
          </span>
        }
        bodyClassName="flex flex-col gap-3.5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyAppLink()}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 hover:bg-[#d4af5a]/28 text-xs font-bold text-[#f2cc4d] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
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
          <a
            href={APP_OFFICIAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/70 font-mono text-[11px] font-semibold text-[var(--md-on-surface)] hover:text-[#f2cc4d] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>{APP_OFFICIAL_URL}</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {COMMUNITY_LINKS.filter((item) => item.id !== 'goe').map((item) =>
            item.url ? (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(item.id)}
                className="p-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate mt-0.5">
                    {localizeCommunitySubtitle(item.id, lang, item.subtitle)}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              </a>
            ) : null
          )}
        </div>
      </CollapsibleCard>

      {/* Calculators Guidance, Privacy Policy & Analytics Toggle */}
      <AboutLegalSections mode="rest" />

      {/* What the app does — Collapsible */}
      <CollapsibleCard
        icon={
          <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
        }
        title={t('about.featuresTitle')}
        badge={
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] tabular-nums">
            {APP_PILLARS.length}
          </span>
        }
        bodyClassName="flex flex-col gap-3"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onOpenGlossary}
            className="min-h-[34px] px-3 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t('about.glossaryProtocolBtn')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {APP_PILLARS.map((item) => {
            const Icon = item.icon;
            const titleText = item.customTitle ? item.customTitle[lang] : t(item.titleKey!);
            const descText = item.customDesc ? item.customDesc[lang] : t(item.descKey!);
            const actionText = item.customAction ? item.customAction[lang] : t(item.actionKey!);
            return (
              <article
                key={item.id}
                className="rounded-xl border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)]">{titleText}</h3>
                </div>
                <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed flex-1">
                  {descText}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="self-start text-xs font-semibold text-[#f2cc4d] hover:underline cursor-pointer"
                >
                  {actionText} →
                </button>
              </article>
            );
          })}
        </div>
      </CollapsibleCard>

      {/* Included Forces — Collapsible section AND nested collapsible countries */}
      <CollapsibleCard
        icon={
          <div className="w-9 h-9 rounded-xl bg-[#d4af5a]/15 border border-[#d4af5a]/35 text-[#f2cc4d] flex items-center justify-center">
            <Shield className="w-4 h-4" />
          </div>
        }
        title={t('about.forcesTitle', { count: FORCES.length })}
        subtitle={t('about.forcesSub')}
        badge={
          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#d4af5a]/15 border border-[#d4af5a]/35 text-[#f2cc4d] tabular-nums">
            {FORCES.length}
          </span>
        }
        bodyClassName="flex flex-col gap-2.5"
      >
        {COUNTRY_ORDER.map((code) => {
          const meta = COUNTRY_META[code];
          const forcesList = FORCES_BY_COUNTRY[code];
          return (
            <CollapsibleCard
              key={code}
              compact
              title={`${meta.flag} ${countryName(code)}`}
              badge={
                <span className={`font-mono text-[10px] font-bold ${meta.headingClass}`}>
                  {forcesList.length} {t('common.structures')}
                </span>
              }
              className={`!rounded-xl ${meta.panelBgClass} ${meta.panelBorderClass}`}
              chevronClassName={meta.headingClass}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {forcesList.map((force) => (
                  <div
                    key={force.id}
                    className={`rounded-xl border p-2.5 flex items-center gap-3 ${meta.cardClass}`}
                  >
                    <span
                      className="font-mono text-[11px] font-bold px-2 py-1 rounded-lg text-white shrink-0 min-w-[50px] text-center"
                      style={{ backgroundColor: force.badgeBgHex }}
                    >
                      {force.acronym}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                        {force.name}
                      </div>
                      <div className={`text-[11px] truncate ${meta.countClass}`}>
                        {natureLabel(force.nature)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleCard>
          );
        })}
      </CollapsibleCard>
    </div>
  );
};
