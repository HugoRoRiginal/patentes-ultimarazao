export type ForceId =
  | 'exercito'
  | 'marinha'
  | 'forca-aerea'
  | 'psp'
  | 'gnr'
  | 'bombeiros-sapadores'
  | 'protecao-civil'
  | 'policia-judiciaria'
  | 'policia-maritima'
  | 'exercito-brasileiro'
  | 'bope-br'
  | 'marinha-br'
  | 'fab-br'
  | 'guardia-civil-es'
  | 'policia-nacional-es'
  | 'ejercito-tierra-es'
  | 'us-army'
  | 'us-navy'
  | 'us-air-force'
  | 'us-marines';

export type RankCategory = 'oficiais' | 'sargentos' | 'pracas';

export type ForceCountry = 'PT' | 'BR' | 'ES' | 'US';

export type ForceNature =
  | 'Militar'
  | 'Segurança Militar'
  | 'Segurança Civil'
  | 'Emergência e Proteção Civil';

export interface ForceInfo {
  id: ForceId;
  country: ForceCountry;
  name: string;
  shortName: string;
  acronym: string;
  nature: ForceNature;
  accentHex: string;
  badgeBgHex: string;
  categoryLabels: Record<RankCategory, string>;
  description: string;
  statuteNote: string;
}

export type InsigniaStyle =
  | 'star'          // Estrelas (Generais / Oficiais PSP)
  | 'bar-gold'      // Galões dourados / amarelos
  | 'bar-silver'    // Galões prateados / brancos
  | 'navy-curl'     // Galões Marinha com nó (laço) dourado
  | 'chevron'       // Divisas em V (Sargentos / Praças / Guardas)
  | 'chevron-up'    // Divisas apontadas para cima (exército / GNR / FAP)
  | 'diamond'       // Losangos / estrelas de chefia
  | 'command';      // Barras duplas de comando (Bombeiros / Proteção Civil)

export interface InsigniaSpec {
  bg: string;
  trim: string;
  metal: string;
  secondaryMetal?: string;
  style: InsigniaStyle;
  bars?: number;
  thickBars?: number;
  stars?: number;
  chevrons?: number;
  hasLeaf?: boolean;      // Palma / folha de louro para generais/oficiais superiores
  hasWings?: boolean;     // Asas estilizadas (Força Aérea)
  hasAnchor?: boolean;    // Âncora estilizada (Marinha)
  hasCross?: boolean;     // Estrela / escudo estilizado (PSP / GNR)
  hasHelmet?: boolean;    // Insígnia bombeiros estilizada
  hasTriangle?: boolean;  // Triângulo Proteção Civil
  hasSkull?: boolean;     // Emblema estilizado BOPE (Caveira)
}

export interface Rank {
  id: string;
  forceId: ForceId;
  name: string;
  shortName?: string;
  category: RankCategory;
  subCategory: string;
  /**
   * Escala hierárquica unificada (1 = base, 100 = topo) usada apenas para
   * alinhamento visual e comparativo entre ramos militares e civis.
   */
  tier: number;
  natoCode?: string;
  roleSummary: string;
  description: string;
  note?: string;
  insignia: InsigniaSpec;
}

export type AppTab =
  | 'explore'
  | 'compare'
  | 'quiz'
  | 'tools'
  | 'polls'
  | 'profile'
  | 'community'
  | 'tutorial'
  | 'about';

export type QuizMode =
  | 'insignia'
  | 'equivalence'
  | 'superior'
  | 'sudden-death'
  | 'time-attack'
  | 'review-weak'
  | 'favorites';

export interface UserProgress {
  favorites: string[];
  bestScoreInsignia: number;
  bestScoreEquivalence: number;
  bestScoreSuperior: number;
  bestStreak: number;
  bestSuddenDeath: number;
  bestTimeAttack: number;
  totalQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  missedCounts: Record<string, number>;
  flashcardsReviewed: number;
  dailyStreak: number;
  dailyBestStreak: number;
  dailyLastDate: string | null;
  dailyLastCorrect: boolean | null;
}
