import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
} from 'lucide-react';
import {
  SkullAwardIcon,
  SkullCompareIcon,
  SkullHistoryIcon,
  SkullInfoIcon,
  SkullOperatorIcon,
  SkullPhoneIcon,
  SkullPollsIcon,
  SkullShieldIcon,
  SkullToolsIcon,
} from './icons/TacticalSkullIcons';
import { useI18n } from '../i18n/I18nContext';

const DEMO_TABS = [
  { id: 'explore', pt: 'Patentes', en: 'Ranks', es: 'Rangos', icon: SkullShieldIcon },
  { id: 'compare', pt: 'Comparar', en: 'Compare', es: 'Comparar', icon: SkullCompareIcon },
  { id: 'quiz', pt: 'Quiz', en: 'Quiz', es: 'Quiz', icon: SkullAwardIcon },
  { id: 'tools', pt: 'Ferramentas', en: 'Tools', es: 'Herram.', icon: SkullToolsIcon },
  { id: 'profile', pt: 'Perfil', en: 'Profile', es: 'Perfil', icon: SkullOperatorIcon },
  { id: 'polls', pt: 'Sondagens', en: 'Polls', es: 'Encuestas', icon: SkullPollsIcon },
  { id: 'tutorial', pt: 'Tutorial', en: 'Tutorial', es: 'Tutorial', icon: SkullPhoneIcon },
  { id: 'community', pt: 'Novidades', en: 'News', es: 'Novedades', icon: SkullHistoryIcon },
  { id: 'about', pt: 'Sobre', en: 'About', es: 'Acerca', icon: SkullInfoIcon },
] as const;

export const NavSwipeTutorialCard: React.FC = () => {
  const { lang } = useI18n();
  const [shifted, setShifted] = useState(false);

  const copy =
    lang === 'en'
      ? {
          eyebrow: 'Quick navigation tip',
          title: 'The bottom bar scrolls sideways',
          body: 'On phones, swipe the bottom menu left and right to reach Tools, Profile, Polls, Tutorial, News, and About.',
          prevBtn: 'Swipe left',
          nextBtn: 'Swipe right',
          hint: 'Look for the gold arrows on the edges of the bar.',
        }
      : lang === 'es'
        ? {
            eyebrow: 'Consejo rápido de navegación',
            title: 'La barra inferior se desliza hacia los lados',
            body: 'En el móvil, desliza el menú inferior a la izquierda y a la derecha para acceder a Herramientas, Perfil, Encuestas, Tutorial, Novedades y Acerca de.',
            prevBtn: 'Ir a la izquierda',
            nextBtn: 'Ir a la derecha',
            hint: 'Fíjate en las flechas doradas en los bordes de la barra.',
          }
        : {
            eyebrow: 'Dica rápida de navegação',
            title: 'A barra de baixo desliza para o lado',
            body: 'No telemóvel, passa o dedo na barra inferior para a esquerda e para a direita para ver todas as abas: Ferramentas, Perfil, Sondagens, Tutorial, Novidades e Sobre.',
            prevBtn: 'Ver início',
            nextBtn: 'Ver fim',
            hint: 'Repara nas setinhas douradas nos cantos da barra.',
          };

  return (
    <section className="rounded-2xl border border-[#d4af5a]/40 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/15 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
          <MoveHorizontal className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#f2cc4d]">
            {copy.eyebrow}
          </div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)] mt-0.5">
            {copy.title}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
            {copy.body}
          </p>
        </div>
      </div>

      {/* Interactive Miniature of the Mobile Bottom Navigation Bar */}
      <div className="rounded-2xl bg-[#101c28] border border-[#5b9bd5]/35 p-3.5 flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)]">
          {/* Animated left/right edge fade arrows */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 w-9 z-10 flex items-center justify-start pl-1 bg-gradient-to-r from-[#172838] via-[#172838]/85 to-transparent transition-opacity ${
              shifted ? 'opacity-100' : 'opacity-40'
            }`}
          >
            <ChevronLeft className="w-4 h-4 text-[#f2cc4d]" />
          </div>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 w-9 z-10 flex items-center justify-end pr-1 bg-gradient-to-l from-[#172838] via-[#172838]/85 to-transparent transition-opacity ${
              shifted ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <ChevronRight className="w-4 h-4 text-[#f2cc4d]" />
          </div>

          <div
            className={`flex items-center px-3 py-2.5 transition-transform duration-500 ease-out ${
              shifted ? '-translate-x-[44%]' : 'translate-x-0'
            }`}
          >
            {DEMO_TABS.map((item, idx) => {
              const Icon = item.icon;
              const isHighlighted = (!shifted && idx === 0) || (shifted && idx === DEMO_TABS.length - 1);
              return (
                <div
                  key={item.id}
                  className="flex flex-col items-center justify-center gap-1 min-w-[68px] shrink-0 px-1.5"
                >
                  <span
                    className={`w-7 h-5 rounded-full flex items-center justify-center ${
                      isHighlighted
                        ? 'bg-[var(--md-primary-container)] text-[#f2cc4d] ring-1 ring-[#f2cc4d]/60'
                        : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={`text-[9px] font-medium whitespace-nowrap ${
                      isHighlighted ? 'text-[var(--md-on-surface)] font-bold' : 'text-[var(--md-on-surface-variant)]'
                    }`}
                  >
                    {item[lang]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShifted(false)}
              className={`min-h-[34px] px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer border transition-colors ${
                !shifted
                  ? 'bg-[#d4af5a]/20 border-[#f2cc4d]/70 text-[#f2cc4d]'
                  : 'bg-[var(--md-surface-container)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {copy.prevBtn}
            </button>
            <button
              type="button"
              onClick={() => setShifted(true)}
              className={`min-h-[34px] px-3 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer border transition-colors ${
                shifted
                  ? 'bg-[#d4af5a]/20 border-[#f2cc4d]/70 text-[#f2cc4d]'
                  : 'bg-[var(--md-surface-container)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              {copy.nextBtn}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="text-[10.5px] text-[#e5c86b]">
            {copy.hint}
          </span>
        </div>
      </div>
    </section>
  );
};
