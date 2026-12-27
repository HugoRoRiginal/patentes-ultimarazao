import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { BR_FORCES, ES_FORCES, FORCES, PT_FORCES, US_FORCES } from '../data/forces';
import {
  NATO_OF_GLOSSARY,
  NATO_OR_GLOSSARY,
  PROTOCOL_GUIDE_SECTIONS,
} from '../data/protocol';
import { SPECIAL_UNITS } from '../data/specialUnits';
import { useI18n } from '../i18n/I18nContext';
import {
  localizeForce,
  NATO_OF_TRANSLATIONS,
  NATO_OR_TRANSLATIONS,
  PROTOCOL_TRANSLATIONS,
  SPECIAL_UNIT_TRANSLATIONS,
} from '../i18n/contentTranslations';

interface GlossarySheetProps {
  open: boolean;
  onClose: () => void;
}

export const GlossarySheet: React.FC<GlossarySheetProps> = ({ open, onClose }) => {
  const { t, lang, countryName, natureLabel } = useI18n();
  const [tab, setTab] = useState<'of' | 'or' | 'forces' | 'units' | 'protocol'>('of');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/60 backdrop-blur-[2px] p-0 lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="glossary-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86dvh] rounded-t-3xl lg:rounded-3xl bg-[var(--md-surface-container)] text-[var(--md-on-surface)] border border-[var(--md-outline-variant)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[var(--md-outline-variant)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[var(--md-primary)]" />
            <div>
              <h2 id="glossary-title" className="text-base font-bold">
                {t('glossary.title')}
              </h2>
              <p className="text-[11px] text-[var(--md-on-surface-variant)]">
                {t('glossary.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('glossary.closeAria')}
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-4 shrink-0">
          <div className="inline-flex p-1 rounded-2xl bg-[var(--md-surface-container-low)] w-full overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'of', label: 'OF' },
                { id: 'or', label: 'OR' },
                { id: 'forces', label: t('glossary.tabForces', { count: FORCES.length }) },
                { id: 'units', label: t('glossary.tabUnits') },
                { id: 'protocol', label: t('glossary.tabProtocol') },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-2.5">
          {tab === 'of' && (
            <>
              <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed pb-1">
                {t('glossary.ofIntro')}
              </p>
              {NATO_OF_GLOSSARY.map((item) => {
                const tr = lang === 'pt' ? null : NATO_OF_TRANSLATIONS[item.code]?.[lang];
                return (
                <div
                  key={item.code}
                  className="rounded-2xl bg-[var(--md-surface-container-low)] p-3.5 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] shrink-0">
                    {item.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                      {tr?.label ?? item.label}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                      {tr?.description ?? item.description}
                    </div>
                  </div>
                </div>
                );
              })}
            </>
          )}

          {tab === 'or' && (
            <>
              <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed pb-1">
                {t('glossary.orIntro')}
              </p>
              {NATO_OR_GLOSSARY.map((item) => {
                const tr = lang === 'pt' ? null : NATO_OR_TRANSLATIONS[item.code]?.[lang];
                return (
                <div
                  key={item.code}
                  className="rounded-2xl bg-[var(--md-surface-container-low)] p-3.5 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)] shrink-0">
                    {item.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                      {tr?.label ?? item.label}
                    </div>
                    <div className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                      {tr?.description ?? item.description}
                    </div>
                  </div>
                </div>
                );
              })}
              <p className="text-[11px] text-[var(--md-on-surface-variant)] pt-1 leading-relaxed">
                {t('glossary.orNote')}
              </p>
            </>
          )}

          {tab === 'forces' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#f2cc4d] px-1">
                  🇵🇹 {countryName('PT')} ({PT_FORCES.length} {t('common.structures')})
                </div>
                {PT_FORCES.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[#d4af5a]/20 p-3.5 flex items-start gap-3"
                  >
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: f.badgeBgHex }}
                    >
                      {f.acronym}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                        {f.name}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--md-primary)] mt-0.5">
                        {natureLabel(f.nature)}
                      </div>
                      <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                        {localizeForce(f.id, lang, f).description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 px-1">
                  🇧🇷 {countryName('BR')} ({BR_FORCES.length} {t('common.structures')})
                </div>
                {BR_FORCES.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl bg-[#1f3123] border border-emerald-400/35 p-3.5 flex items-start gap-3"
                  >
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: f.badgeBgHex }}
                    >
                      {f.acronym}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                        {f.name}
                      </div>
                      <div className="text-[11px] font-medium text-emerald-300 mt-0.5">
                        {natureLabel(f.nature)}
                      </div>
                      <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                        {localizeForce(f.id, lang, f).description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300 px-1">
                  🇪🇸 {countryName('ES')} ({ES_FORCES.length} {t('common.structures')})
                </div>
                {ES_FORCES.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl bg-[#321d20] border border-rose-400/35 p-3.5 flex items-start gap-3"
                  >
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: f.badgeBgHex }}
                    >
                      {f.acronym}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                        {f.name}
                      </div>
                      <div className="text-[11px] font-medium text-rose-300 mt-0.5">
                        {natureLabel(f.nature)}
                      </div>
                      <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                        {localizeForce(f.id, lang, f).description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-sky-300 px-1">
                  🇺🇸 {countryName('US')} ({US_FORCES.length} {t('common.structures')})
                </div>
                {US_FORCES.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-2xl bg-[#18293b] border border-sky-400/35 p-3.5 flex items-start gap-3"
                  >
                    <span
                      className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg text-white shrink-0"
                      style={{ backgroundColor: f.badgeBgHex }}
                    >
                      {f.acronym}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--md-on-surface)]">
                        {f.name}
                      </div>
                      <div className="text-[11px] font-medium text-sky-300 mt-0.5">
                        {natureLabel(f.nature)}
                      </div>
                      <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                        {localizeForce(f.id, lang, f).description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'units' && (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
                {t('glossary.unitsIntro')}
              </p>

              {(
                [
                  {
                    code: 'PT' as const,
                    title: `🇵🇹 ${countryName('PT')}`,
                    headingClass: 'text-[#f2cc4d]',
                    cardClass: 'bg-[var(--md-surface-container-low)] border-[#d4af5a]/25',
                    roleClass: 'text-[#f2cc4d]',
                  },
                  {
                    code: 'BR' as const,
                    title: `🇧🇷 ${countryName('BR')}`,
                    headingClass: 'text-emerald-300',
                    cardClass: 'bg-[#1f3123] border-emerald-400/35',
                    roleClass: 'text-emerald-300',
                  },
                  {
                    code: 'ES' as const,
                    title: `🇪🇸 ${countryName('ES')}`,
                    headingClass: 'text-rose-300',
                    cardClass: 'bg-[#321d20] border-rose-400/35',
                    roleClass: 'text-rose-300',
                  },
                  {
                    code: 'US' as const,
                    title: `🇺🇸 ${countryName('US')}`,
                    headingClass: 'text-sky-300',
                    cardClass: 'bg-[#18293b] border-sky-400/35',
                    roleClass: 'text-sky-300',
                  },
                ]
              ).map((group) => {
                const items = SPECIAL_UNITS.filter((u) => u.country === group.code);
                return (
                  <div key={group.code} className="flex flex-col gap-2">
                    <div className={`text-[11px] font-bold uppercase tracking-wider px-1 ${group.headingClass}`}>
                      {group.title} ({items.length})
                    </div>
                    {items.map((unit) => {
                      const tr = lang === 'pt' ? null : SPECIAL_UNIT_TRANSLATIONS[unit.id]?.[lang];
                      return (
                      <article
                        key={unit.id}
                        className={`rounded-2xl border p-3.5 flex items-start gap-3 ${group.cardClass}`}
                      >
                        <span
                          className="font-mono text-[11px] font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[68px] text-center"
                          style={{ backgroundColor: unit.badgeBgHex }}
                        >
                          {unit.acronym}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--md-on-surface)]">
                            {unit.name}
                          </div>
                          <div className={`text-[11px] font-medium mt-0.5 ${group.roleClass}`}>
                            {unit.parentForce} · {tr?.mottoOrRole ?? unit.mottoOrRole}
                          </div>
                          <p className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                            {tr?.mission ?? unit.mission}
                          </p>
                        </div>
                      </article>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'protocol' && (
            <div className="flex flex-col gap-3">
              {PROTOCOL_GUIDE_SECTIONS.map((section) => {
                const tr = lang === 'pt' ? null : PROTOCOL_TRANSLATIONS[section.id]?.[lang];
                const title = tr?.title ?? section.title;
                const summary = tr?.summary ?? section.summary;
                const points = tr?.points ?? section.points;
                return (
                <article
                  key={section.id}
                  className="rounded-2xl bg-[var(--md-surface-container-low)] p-4 flex flex-col gap-2"
                >
                  <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
                    {title}
                  </h3>
                  <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
                    {summary}
                  </p>
                  <ul className="flex flex-col gap-1.5 pt-1">
                    {points.map((pt) => (
                      <li
                        key={pt}
                        className="text-xs text-[var(--md-on-surface)] leading-relaxed flex items-start gap-2"
                      >
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[var(--md-primary)] shrink-0 mt-1.5"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
                );
              })}
              <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1">
                {t('glossary.protocolNote')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
