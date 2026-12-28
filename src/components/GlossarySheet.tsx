import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { COUNTRY_META, COUNTRY_ORDER, FORCES, FORCES_BY_COUNTRY } from '../data/forces';
import {
  NATO_OF_GLOSSARY,
  NATO_OR_GLOSSARY,
  PROTOCOL_GUIDE_SECTIONS,
} from '../data/protocol';
import { SPECIAL_UNITS } from '../data/specialUnits';
import { useI18n } from '../i18n/I18nContext';
import { useSwipeDownDismiss } from '../hooks/useGestures';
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
  gesturesEnabled?: boolean;
  hapticsEnabled?: boolean;
}

export const GlossarySheet: React.FC<GlossarySheetProps> = ({
  open,
  onClose,
  gesturesEnabled = true,
  hapticsEnabled = true,
}) => {
  const { t, lang, countryName, natureLabel } = useI18n();
  const [tab, setTab] = useState<'of' | 'or' | 'forces' | 'units' | 'protocol'>('of');
  const { dragOffsetY, isDragging, dragHandlers } = useSwipeDownDismiss({
    onDismiss: onClose,
    enabled: open && gesturesEnabled,
    hapticsEnabled,
  });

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
        className={`w-full max-w-2xl max-h-[86dvh] rounded-t-3xl lg:rounded-3xl bg-[var(--md-surface-container)] text-[var(--md-on-surface)] border border-[var(--md-outline-variant)] shadow-2xl flex flex-col overflow-hidden ${
          isDragging ? '' : 'transition-transform duration-200 ease-out'
        }`}
        style={
          dragOffsetY > 0
            ? { transform: `translate3d(0, ${dragOffsetY}px, 0)` }
            : undefined
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div
          {...dragHandlers}
          className="lg:hidden pt-3 pb-1 flex justify-center shrink-0 touch-none cursor-grab active:cursor-grabbing"
        >
          <div className="w-10 h-1.5 rounded-full bg-[var(--md-outline)] opacity-55" />
        </div>
        <div
          {...dragHandlers}
          className="px-5 py-3.5 lg:py-4 border-b border-[var(--md-outline-variant)] flex items-center justify-between gap-3 shrink-0 touch-none lg:touch-auto"
        >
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
              {COUNTRY_ORDER.map((code) => {
                const meta = COUNTRY_META[code];
                const forcesList = FORCES_BY_COUNTRY[code];
                return (
                  <div key={code} className="flex flex-col gap-2">
                    <div className={`text-[11px] font-bold uppercase tracking-wider px-1 ${meta.headingClass}`}>
                      {meta.flag} {countryName(code)} ({forcesList.length} {t('common.structures')})
                    </div>
                    {forcesList.map((f) => (
                      <div
                        key={f.id}
                        className={`rounded-2xl border p-3.5 flex items-start gap-3 ${meta.cardClass}`}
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
                          <div className={`text-[11px] font-medium mt-0.5 ${meta.headingClass}`}>
                            {natureLabel(f.nature)}
                          </div>
                          <div className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                            {localizeForce(f.id, lang, f).description}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'units' && (
            <div className="flex flex-col gap-4">
              <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
                {t('glossary.unitsIntro')}
              </p>

              {COUNTRY_ORDER.map((code) => {
                const items = SPECIAL_UNITS.filter((u) => u.country === code);
                if (items.length === 0) return null;
                const meta = COUNTRY_META[code];
                return (
                  <div key={code} className="flex flex-col gap-2">
                    <div className={`text-[11px] font-bold uppercase tracking-wider px-1 ${meta.headingClass}`}>
                      {meta.flag} {countryName(code)} ({items.length})
                    </div>
                    {items.map((unit) => {
                      const tr = lang === 'pt' ? null : SPECIAL_UNIT_TRANSLATIONS[unit.id]?.[lang];
                      return (
                        <article
                          key={unit.id}
                          className={`rounded-2xl border p-3.5 flex items-start gap-3 ${meta.cardClass}`}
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
                            <div className={`text-[11px] font-medium mt-0.5 ${meta.headingClass}`}>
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
