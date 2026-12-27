import type { UserProgress } from '../types/ranks';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

export function getAchievements(progress: UserProgress): Achievement[] {
  const bestClassic = Math.max(progress.bestScoreInsignia, progress.bestScoreEquivalence);
  const dailyRecord = Math.max(progress.dailyBestStreak, progress.dailyStreak);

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
      id: 'collector-10',
      title: 'Colecionador',
      description: 'Guarda 10 ou mais postos nos Favoritos.',
      unlocked: progress.favorites.length >= 10,
      progressLabel: `${Math.min(progress.favorites.length, 10)}/10`,
    },
    {
      id: 'veteran-100',
      title: 'Veterano',
      description: 'Acumula 100 respostas certas no Quiz.',
      unlocked: progress.totalCorrect >= 100,
      progressLabel: `${Math.min(progress.totalCorrect, 100)}/100`,
    },
  ];
}
