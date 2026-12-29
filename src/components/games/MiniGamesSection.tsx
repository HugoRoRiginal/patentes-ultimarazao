import React from 'react';
import {
  ArrowUpDown,
  Flag,
  Gamepad2,
  Grid3X3,
  HelpCircle,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { readMiniGameBest, type MiniGameId } from './miniGameStorage';
import { useI18n } from '../../i18n/I18nContext';
import type { AppLanguage } from '../../i18n/translations';

interface MiniGamesSectionProps {
  onSelectGame: (gameId: MiniGameId) => void;
}

const GAMES: Array<{
  id: MiniGameId;
  icon: React.ComponentType<{ className?: string }>;
  title: Record<AppLanguage, string>;
  desc: Record<AppLanguage, string>;
  bestSuffix: Record<AppLanguage, string>;
}> = [
  {
    id: 'memory',
    icon: Sparkles,
    title: {
      pt: 'Memória de Insígnias',
      en: 'Insignia Memory',
      es: 'Memoria de Insignias',
    },
    desc: {
      pt: 'Encontra os 6 pares entre insígnia e nome.',
      en: 'Match 6 pairs of insignia and rank name.',
      es: 'Encuentra las 6 parejas de insignia y rango.',
    },
    bestSuffix: { pt: 'jogadas', en: 'moves', es: 'intentos' },
  },
  {
    id: 'order',
    icon: ArrowUpDown,
    title: {
      pt: 'Ordenar Hierarquia',
      en: 'Hierarchy Order',
      es: 'Ordenar Jerarquía',
    },
    desc: {
      pt: 'Toca em 5 postos do mais baixo ao mais alto.',
      en: 'Tap 5 ranks from lowest to highest.',
      es: 'Toca 5 rangos del más bajo al más alto.',
    },
    bestSuffix: { pt: 'seguidas', en: 'streak', es: 'seguidas' },
  },
  {
    id: 'battle',
    icon: Swords,
    title: {
      pt: 'Batalha de Patentes',
      en: 'Rank Battle',
      es: 'Batalla de Rangos',
    },
    desc: {
      pt: '3 vidas: quem manda mais ou é empate?',
      en: '3 lives: who outranks whom or tie?',
      es: '3 vidas: ¿quién manda más o empate?',
    },
    bestSuffix: { pt: 'vitórias', en: 'wins', es: 'victorias' },
  },
  {
    id: 'force-guess',
    icon: Flag,
    title: {
      pt: 'Adivinha a Força',
      en: 'Guess the Force',
      es: 'Adivina la Fuerza',
    },
    desc: {
      pt: 'Só com a insígnia: descobre a força e o país.',
      en: 'From insignia alone: spot the force & country.',
      es: 'Solo con la insignia: descubre fuerza y país.',
    },
    bestSuffix: { pt: '/10', en: '/10', es: '/10' },
  },
  {
    id: 'true-false',
    icon: Zap,
    title: {
      pt: 'Verdadeiro ou Falso',
      en: 'Quick True / False',
      es: 'Verdadero o Falso',
    },
    desc: {
      pt: '10s por carta e 3 vidas: corresponde ao posto?',
      en: '10s per card & 3 lives: does it match?',
      es: '10s por carta y 3 vidas: ¿coincide?',
    },
    bestSuffix: { pt: 'pts', en: 'pts', es: 'pts' },
  },
  {
    id: 'who-am-i',
    icon: HelpCircle,
    title: {
      pt: 'Quem Sou Eu?',
      en: 'Who Am I?',
      es: '¿Quién Soy?',
    },
    desc: {
      pt: 'Descobre o posto em até 3 pistas (30/20/10 pts).',
      en: 'Guess the rank in up to 3 clues (30/20/10 pts).',
      es: 'Adivina el rango en 3 pistas (30/20/10 pts).',
    },
    bestSuffix: { pt: 'pts', en: 'pts', es: 'pts' },
  },
  {
    id: 'bingo',
    icon: Grid3X3,
    title: {
      pt: 'Bingo de Siglas e Boinas',
      en: 'Acronyms & Berets Bingo',
      es: 'Bingo de Siglas y Boinas',
    },
    desc: {
      pt: 'Cartão 3×3 com pistas reais para fazer linha!',
      en: '3×3 card with real clues to hit Bingo!',
      es: '¡Cartón 3×3 con pistas reales para cantar Bingo!',
    },
    bestSuffix: { pt: 'bingos', en: 'bingos', es: 'bingos' },
  },
];

export const MiniGamesSection: React.FC<MiniGamesSectionProps> = ({
  onSelectGame,
}) => {
  const { lang } = useI18n();

  const headerCopy = {
    title:
      lang === 'en'
        ? 'Fun Mini-Games'
        : lang === 'es'
          ? 'Minijuegos divertidos'
          : 'Minijogos divertidos',
    subtitle:
      lang === 'en'
        ? 'Quick offline games using your selected country or force filter.'
        : lang === 'es'
          ? 'Juegos rápidos offline usando tu filtro de país o fuerza.'
          : 'Jogos rápidos 100% offline — usam o filtro de país/força escolhido acima.',
  };

  return (
    <section className="rounded-3xl bg-[var(--md-surface-container)] border border-[#74b4ed]/35 p-5 sm:p-6 flex flex-col gap-3.5">
      <div className="flex items-start gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-[#f5d04e]/18 border border-[#f5d04e]/40 text-[#f5d04e] flex items-center justify-center shrink-0">
          <Gamepad2 className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-[var(--md-on-surface)]">
            {headerCopy.title}
          </h2>
          <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
            {headerCopy.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {GAMES.map((game) => {
          const Icon = game.icon;
          const best = readMiniGameBest(game.id);
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onSelectGame(game.id)}
              className="group min-h-[78px] rounded-2xl border border-[var(--md-outline-variant)]/80 bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] hover:border-[#f5d04e]/55 p-3.5 flex items-start gap-3 text-left transition-all active:scale-[0.99] cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[#f5d04e] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {game.title[lang]}
                  </span>
                  {best !== null && (
                    <span className="font-mono text-[10px] font-bold text-[#f5d04e] inline-flex items-center gap-1 shrink-0 tabular-nums">
                      <Trophy className="w-3 h-3" />
                      {best}
                      {game.id === 'force-guess' ? game.bestSuffix[lang] : ''}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5 leading-snug">
                  {game.desc[lang]}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
