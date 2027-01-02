import type { UserProgress } from '../types/ranks';
import { FORCE_MAP } from './forces';
import { RANKS } from './ranks';
import { countMiniGameRecords } from '../components/games/miniGameStorage';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

const RANK_COUNTRY_MAP = new Map<string, string>(
  RANKS.map((r) => [r.id, FORCE_MAP[r.forceId]?.country ?? ''])
);

export function getAchievements(progress: UserProgress): Achievement[] {
  const bestClassic = Math.max(progress.bestScoreInsignia, progress.bestScoreEquivalence);
  const dailyRecord = Math.max(progress.dailyBestStreak, progress.dailyStreak);
  const arcadeRecords = countMiniGameRecords();
  const favCountries = new Set<string>();
  for (const id of progress.favorites) {
    const c = RANK_COUNTRY_MAP.get(id);
    if (c) favCountries.add(c);
  }
  const favCountryCount = favCountries.size;

  return [
    {
      id: 'first-quiz',
      title: 'Batismo de Fogo',
      description: 'Conclui a tua primeira ronda de Quiz.',
      unlocked: progress.totalQuizzes >= 1,
      progressLabel: `${Math.min(progress.totalQuizzes, 1)}/1 ronda`,
    },
    {
      id: 'streak-10',
      title: 'Pontaria Certeira',
      description: 'Acerta 10 perguntas seguidas no Quiz.',
      unlocked: progress.bestStreak >= 10,
      progressLabel: `${Math.min(progress.bestStreak, 10)}/10 seguidas`,
    },
    {
      id: 'perfect-round',
      title: 'Nota Máxima',
      description: 'Faz 10/10 em Insígnias ou Equivalências.',
      unlocked: bestClassic >= 10,
      progressLabel: `${Math.min(bestClassic, 10)}/10`,
    },
    {
      id: 'superior-master',
      title: 'Olho de Comando',
      description: 'Faz 8/10 ou mais em «Qual é o superior?».',
      unlocked: progress.bestScoreSuperior >= 8,
      progressLabel: `${Math.min(progress.bestScoreSuperior, 8)}/8`,
    },
    {
      id: 'sudden-15',
      title: 'Sobrevivente',
      description: 'Atinge 15 acertos seguidos na Morte Súbita.',
      unlocked: progress.bestSuddenDeath >= 15,
      progressLabel: `${Math.min(progress.bestSuddenDeath, 15)}/15`,
    },
    {
      id: 'time-12',
      title: 'Relâmpago',
      description: 'Acerta 12 patentes em 60 segundos.',
      unlocked: progress.bestTimeAttack >= 12,
      progressLabel: `${Math.min(progress.bestTimeAttack, 12)}/12`,
    },
    {
      id: 'daily-7',
      title: 'Disciplina Diária',
      description: 'Mantém 7 dias seguidos no Desafio do dia.',
      unlocked: dailyRecord >= 7,
      progressLabel: `${Math.min(dailyRecord, 7)}/7 dias`,
    },
    {
      id: 'daily-30',
      title: 'Compromisso Total',
      description: 'Mantém 30 dias seguidos no Desafio do dia.',
      unlocked: dailyRecord >= 30,
      progressLabel: `${Math.min(dailyRecord, 30)}/30 dias`,
    },
    {
      id: 'collector-10',
      title: 'Colecionador',
      description: 'Guarda 10 ou mais postos nos Favoritos.',
      unlocked: progress.favorites.length >= 10,
      progressLabel: `${Math.min(progress.favorites.length, 10)}/10`,
    },
    {
      id: 'world-collector',
      title: 'Explorador Global',
      description: 'Guarda favoritos de 5 países diferentes.',
      unlocked: favCountryCount >= 5,
      progressLabel: `${Math.min(favCountryCount, 5)}/5 países`,
    },
    {
      id: 'arcade-starter',
      title: 'Estreia Arcade',
      description: 'Estabelece recorde em 3 mini-jogos diferentes.',
      unlocked: arcadeRecords >= 3,
      progressLabel: `${Math.min(arcadeRecords, 3)}/3 jogos`,
    },
    {
      id: 'arcade-master',
      title: 'Mestre Arcade',
      description: 'Estabelece recorde nos 9 mini-jogos da app.',
      unlocked: arcadeRecords >= 9,
      progressLabel: `${Math.min(arcadeRecords, 9)}/9 jogos`,
    },
    {
      id: 'veteran-100',
      title: 'Veterano',
      description: 'Acumula 100 respostas certas no Quiz.',
      unlocked: progress.totalCorrect >= 100,
      progressLabel: `${Math.min(progress.totalCorrect, 100)}/100`,
    },
    {
      id: 'general-250',
      title: 'Alto Comando',
      description: 'Acumula 250 respostas certas no Quiz.',
      unlocked: progress.totalCorrect >= 250,
      progressLabel: `${Math.min(progress.totalCorrect, 250)}/250`,
    },
  ];
}
