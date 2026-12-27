export interface EphemerisEntry {
  month: number; // 1-12
  day: number; // 1-31
  year?: number;
  title: string;
  force: string;
  summary: string;
}

/**
 * Notable commemorative & historical dates for Portuguese Armed Forces and
 * Security/Emergency services. Used by the «Neste Dia» card.
 */
export const EPHEMERIS_ENTRIES: EphemerisEntry[] = [
  { month: 1, day: 6, year: 1640, title: 'História da Guarda Real / Origens da GNR', force: 'GNR', summary: 'Marcos históricos das guardas reais e de segurança interna que antecederam a GNR.' },
  { month: 3, day: 1, title: 'Dia Mundial da Proteção Civil', force: 'ANEPC / Proteção Civil', summary: 'Homenagem internacional aos profissionais e voluntários da proteção civil e socorro.' },
  { month: 4, day: 16, year: 1960, title: 'Dia do CTOE (Operações Especiais)', force: 'Exército · CTOE', summary: 'Criação do Centro de Instrução de Operações Especiais em Lamego, berço dos Rangers.' },
  { month: 4, day: 25, year: 1974, title: 'Dia da Liberdade — Revolução dos Cravos', force: 'Forças Armadas', summary: 'Movimento das Forças Armadas que restaurou a democracia em Portugal.' },
  { month: 5, day: 3, year: 1911, title: 'Dia da Guarda Nacional Republicana', force: 'GNR', summary: 'Aniversário da fundação moderna da GNR pela República Portuguesa.' },
  { month: 5, day: 20, year: 1498, title: 'Dia da Marinha Portuguesa', force: 'Marinha', summary: 'Evoca a chegada da armada de Vasco da Gama a Calecute, símbolo da vocação marítima.' },
  { month: 5, day: 22, title: 'Dia Nacional dos Bombeiros', force: 'Bombeiros', summary: 'Reconhecimento do sacrifício e dedicação dos bombeiros sapadores e voluntários.' },
  { month: 5, day: 23, year: 1956, title: 'Dia das Tropas Paraquedistas', force: 'Exército · PQ', summary: 'Aniversário da criação dos Paraquedistas portugueses (antiga BCP em Tancos).' },
  { month: 6, day: 10, title: 'Dia de Portugal, de Camões e das Comunidades', force: 'Portugal · FA', summary: 'Comemoração nacional com cerimónias militares conjuntas das três forças armadas.' },
  { month: 6, day: 29, year: 1962, title: 'Dia dos Comandos', force: 'Exército · CMD', summary: 'Evoca a criação dos primeiros grupos de Comandos em Angola.' },
  { month: 7, day: 1, year: 1952, title: 'Dia da Força Aérea Portuguesa', force: 'Força Aérea', summary: 'Criação da Força Aérea como ramo independente das Forças Armadas.' },
  { month: 7, day: 2, year: 1867, title: 'Dia da Polícia de Segurança Pública', force: 'PSP', summary: 'Criação do Corpo de Polícia Civil em Lisboa e Porto, origem histórica da PSP.' },
  { month: 10, day: 24, year: 1147, title: 'Dia do Exército Português', force: 'Exército', summary: 'Evoca a conquista de Lisboa por D. Afonso Henriques, patrono do Exército.' },
  { month: 11, day: 10, year: 1978, title: 'Aniversário da criação do GOE', force: 'PSP · GOE', summary: 'Constituição do Grupo de Operações Especiais como força de elite antiterrorista.' },
  { month: 11, day: 16, year: 1621, title: 'Dia do Corpo de Fuzileiros', force: 'Marinha · FZ', summary: 'Homenageia o Terço da Armada da Coroa de Portugal, raiz dos Fuzileiros.' },
  { month: 12, day: 1, year: 1640, title: 'Restauração da Independência', force: 'História Militar', summary: 'Data marcante da história e soberania militar de Portugal.' },
];

export function getTodayOrNextEphemeris(date = new Date()): {
  entry: EphemerisEntry;
  isToday: boolean;
  daysUntil: number;
} {
  const m = date.getMonth() + 1;
  const d = date.getDate();

  const exact = EPHEMERIS_ENTRIES.find((e) => e.month === m && e.day === d);
  if (exact) {
    return { entry: exact, isToday: true, daysUntil: 0 };
  }

  const startOfToday = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  let best: { entry: EphemerisEntry; days: number } | null = null;

  for (const entry of EPHEMERIS_ENTRIES) {
    let candidate = new Date(date.getFullYear(), entry.month - 1, entry.day).getTime();
    if (candidate < startOfToday) {
      candidate = new Date(date.getFullYear() + 1, entry.month - 1, entry.day).getTime();
    }
    const days = Math.round((candidate - startOfToday) / 86400000);
    if (!best || days < best.days) {
      best = { entry, days };
    }
  }

  return {
    entry: best?.entry ?? EPHEMERIS_ENTRIES[0],
    isToday: false,
    daysUntil: best?.days ?? 0,
  };
}
