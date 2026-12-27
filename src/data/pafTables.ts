export type PafForce = 'exercito' | 'marinha' | 'forca-aerea' | 'gnr' | 'psp';
export type PafSex = 'M' | 'F';
export type PafAgeGroup = 'u24' | '25-29' | '30-34' | '35-39' | '40-44' | '45+';

export interface PafForceMeta {
  id: PafForce;
  name: string;
  shortName: string;
  runLabel: string;
  runDistanceM: number;
  note: string;
}

export const PAF_FORCES: PafForceMeta[] = [
  {
    id: 'exercito',
    name: 'Exército Português',
    shortName: 'Exército',
    runLabel: 'Corrida 2 400 m',
    runDistanceM: 2400,
    note: 'Valores indicativos baseados nas provas periódicas / ingresso.',
  },
  {
    id: 'marinha',
    name: 'Marinha Portuguesa',
    shortName: 'Marinha',
    runLabel: 'Corrida 2 400 m',
    runDistanceM: 2400,
    note: 'Provas de ingresso incluem ainda prova de natação em concurso.',
  },
  {
    id: 'forca-aerea',
    name: 'Força Aérea Portuguesa',
    shortName: 'Força Aérea',
    runLabel: 'Corrida 2 400 m',
    runDistanceM: 2400,
    note: 'Referência indicativa para aptidão física geral.',
  },
  {
    id: 'gnr',
    name: 'Guarda Nacional Republicana',
    shortName: 'GNR',
    runLabel: 'Corrida 2 400 m',
    runDistanceM: 2400,
    note: 'Em concurso oficial existem provas adicionais (salto, pórtico, etc.).',
  },
  {
    id: 'psp',
    name: 'Polícia de Segurança Pública',
    shortName: 'PSP',
    runLabel: 'Corrida 2 400 m',
    runDistanceM: 2400,
    note: 'Em concurso oficial aplicam-se também provas de salto e resistência.',
  },
];

export const PAF_AGE_GROUPS: Array<{ id: PafAgeGroup; label: string; factor: number }> = [
  { id: 'u24', label: 'Até 24 anos', factor: 1.0 },
  { id: '25-29', label: '25–29 anos', factor: 0.94 },
  { id: '30-34', label: '30–34 anos', factor: 0.88 },
  { id: '35-39', label: '35–39 anos', factor: 0.82 },
  { id: '40-44', label: '40–44 anos', factor: 0.76 },
  { id: '45+', label: '45+ anos', factor: 0.7 },
];

export interface PafEvaluation {
  event: string;
  inputLabel: string;
  minLabel: string;
  score: number; // 0-20
  pass: boolean;
}

export interface PafResult {
  overallPass: boolean;
  averageScore: number;
  events: PafEvaluation[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/**
 * Evaluates indicative physical fitness performance using public reference baselines
 * adjusted by force, sex, and age bracket. Official notices/Diário da República always prevail.
 */
export function evaluatePaf(input: {
  force: PafForce;
  sex: PafSex;
  ageGroup: PafAgeGroup;
  runSeconds: number;
  pushups: number;
  situps: number;
}): PafResult {
  const ageFactor = PAF_AGE_GROUPS.find((a) => a.id === input.ageGroup)?.factor ?? 1.0;

  // Base minimums (male, <=24, 2400m run in seconds, pushups, situps)
  const base =
    input.force === 'psp' || input.force === 'gnr'
      ? { runPass: 720, runMax: 560, pushPass: 25, pushMax: 52, sitPass: 30, sitMax: 60 }
      : input.force === 'marinha'
        ? { runPass: 710, runMax: 550, pushPass: 26, pushMax: 55, sitPass: 32, sitMax: 62 }
        : { runPass: 720, runMax: 555, pushPass: 24, pushMax: 52, sitPass: 30, sitMax: 60 };

  const sexPushFactor = input.sex === 'F' ? 0.62 : 1.0;
  const sexSitFactor = input.sex === 'F' ? 0.85 : 1.0;
  const sexRunAdd = input.sex === 'F' ? 120 : 0;
  const ageRunAdd = (1 - ageFactor) * 320;

  const runPassSec = Math.round(base.runPass + sexRunAdd + ageRunAdd);
  const runMaxSec = Math.round(base.runMax + sexRunAdd + ageRunAdd * 0.75);
  const pushPass = Math.max(8, Math.round(base.pushPass * sexPushFactor * ageFactor));
  const pushMax = Math.max(pushPass + 12, Math.round(base.pushMax * sexPushFactor * ageFactor));
  const sitPass = Math.max(12, Math.round(base.sitPass * sexSitFactor * ageFactor));
  const sitMax = Math.max(sitPass + 14, Math.round(base.sitMax * sexSitFactor * ageFactor));

  const scoreRun =
    input.runSeconds <= 0
      ? 0
      : input.runSeconds <= runMaxSec
        ? 20
        : input.runSeconds <= runPassSec
          ? 10 + ((runPassSec - input.runSeconds) / Math.max(1, runPassSec - runMaxSec)) * 10
          : clamp(10 - ((input.runSeconds - runPassSec) / 180) * 10, 0, 9.9);

  const scorePush =
    input.pushups >= pushMax
      ? 20
      : input.pushups >= pushPass
        ? 10 + ((input.pushups - pushPass) / Math.max(1, pushMax - pushPass)) * 10
        : clamp((input.pushups / Math.max(1, pushPass)) * 10, 0, 9.9);

  const scoreSit =
    input.situps >= sitMax
      ? 20
      : input.situps >= sitPass
        ? 10 + ((input.situps - sitPass) / Math.max(1, sitMax - sitPass)) * 10
        : clamp((input.situps / Math.max(1, sitPass)) * 10, 0, 9.9);

  const events: PafEvaluation[] = [
    {
      event: 'Corrida 2 400 m',
      inputLabel: input.runSeconds > 0 ? formatSeconds(input.runSeconds) : '—',
      minLabel: `≤ ${formatSeconds(runPassSec)}`,
      score: Math.round(scoreRun * 10) / 10,
      pass: input.runSeconds > 0 && input.runSeconds <= runPassSec,
    },
    {
      event: 'Extensões de braços (Flexões)',
      inputLabel: `${input.pushups}`,
      minLabel: `≥ ${pushPass}`,
      score: Math.round(scorePush * 10) / 10,
      pass: input.pushups >= pushPass,
    },
    {
      event: 'Abdominais (1 min / série)',
      inputLabel: `${input.situps}`,
      minLabel: `≥ ${sitPass}`,
      score: Math.round(scoreSit * 10) / 10,
      pass: input.situps >= sitPass,
    },
  ];

  const avg = Math.round(((scoreRun + scorePush + scoreSit) / 3) * 10) / 10;
  return {
    overallPass: events.every((e) => e.pass),
    averageScore: avg,
    events,
  };
}
