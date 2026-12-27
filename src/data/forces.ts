import type { ForceCountry, ForceId, ForceInfo } from '../types/ranks';

export const COUNTRY_META: Record<
  ForceCountry,
  {
    code: ForceCountry;
    name: string;
    flag: string;
    badgeClass: string;
    chipBorderClass: string;
  }
> = {
  PT: {
    code: 'PT',
    name: 'Portugal',
    flag: '🇵🇹',
    badgeClass: 'bg-[#d4af5a]/18 text-[#f2cc4d] border border-[#d4af5a]/40',
    chipBorderClass: 'border-[#d4af5a]/35',
  },
  BR: {
    code: 'BR',
    name: 'Brasil',
    flag: '🇧🇷',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45',
    chipBorderClass: 'border-emerald-400/45',
  },
};

export const FORCES: ForceInfo[] = [
  {
    id: 'exercito',
    country: 'PT',
    name: 'Exército Português',
    shortName: 'Exército',
    acronym: 'EP',
    nature: 'Militar',
    accentHex: '#4A6B46',
    badgeBgHex: '#2C3E2A',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Sargentos',
      pracas: 'Praças',
    },
    description:
      'Ramo terrestre das Forças Armadas Portuguesas, estruturado nas categorias de Oficiais, Sargentos e Praças com correspondência direta aos códigos OTAN (OF/OR).',
    statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
  },
  {
    id: 'marinha',
    country: 'PT',
    name: 'Marinha Portuguesa',
    shortName: 'Marinha',
    acronym: 'MP',
    nature: 'Militar',
    accentHex: '#1D4E89',
    badgeBgHex: '#102A49',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Sargentos',
      pracas: 'Praças',
    },
    description:
      'Ramo naval das Forças Armadas. Os postos de Oficiais usam designações navais próprias e galões dourados com o tradicional laço (nó) da Armada.',
    statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
  },
  {
    id: 'forca-aerea',
    country: 'PT',
    name: 'Força Aérea Portuguesa',
    shortName: 'Força Aérea',
    acronym: 'FAP',
    nature: 'Militar',
    accentHex: '#3B6E9C',
    badgeBgHex: '#1D3349',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Sargentos',
      pracas: 'Praças',
    },
    description:
      'Ramo aéreo das Forças Armadas. Partilha a nomenclatura base com o Exército, distinguindo-se pela base cinzento-azulada e divisas com perfil alado.',
    statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
  },
  {
    id: 'psp',
    country: 'PT',
    name: 'Polícia de Segurança Pública',
    shortName: 'PSP',
    acronym: 'PSP',
    nature: 'Segurança Civil',
    accentHex: '#1E5AA8',
    badgeBgHex: '#122C50',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Chefes',
      pracas: 'Agentes',
    },
    description:
      'Força de segurança de natureza civil com competência urbana. Organiza-se nas carreiras de Oficiais de Polícia, Chefes de Polícia e Agentes de Polícia.',
    statuteNote: 'Natureza civil · Equivalências protocolares aproximadas face às Forças Armadas.',
  },
  {
    id: 'gnr',
    country: 'PT',
    name: 'Guarda Nacional Republicana',
    shortName: 'GNR',
    acronym: 'GNR',
    nature: 'Segurança Militar',
    accentHex: '#2F6F4E',
    badgeBgHex: '#193B29',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Sargentos',
      pracas: 'Guardas',
    },
    description:
      'Força de segurança de natureza militar. Segue a hierarquia militar tradicional adaptada à missão policial, com as categorias de Oficiais, Sargentos e Guardas.',
    statuteNote: 'Estatuto Militar da GNR · Estrutura equivalente ao Exército.',
  },
  {
    id: 'bombeiros-sapadores',
    country: 'PT',
    name: 'Bombeiros Sapadores e Profissionais',
    shortName: 'Sapadores',
    acronym: 'BS',
    nature: 'Emergência e Proteção Civil',
    accentHex: '#B9382C',
    badgeBgHex: '#4E1814',
    categoryLabels: {
      oficiais: 'Comando',
      sargentos: 'Chefias',
      pracas: 'Sapadores',
    },
    description:
      'Corpos profissionais de administração local (Sapadores e Municipais), com carreira técnica linear de Sapador, Subchefe e Chefe, além dos cargos de Comando de Regimento/Batalhão.',
    statuteNote: 'Carreira técnica civil (DL n.º 106/2002) · Alinhamento visual aproximado.',
  },
  {
    id: 'protecao-civil',
    country: 'PT',
    name: 'Proteção Civil (ANEPC)',
    shortName: 'Proteção Civil',
    acronym: 'ANEPC',
    nature: 'Emergência e Proteção Civil',
    accentHex: '#C96A1B',
    badgeBgHex: '#4D290B',
    categoryLabels: {
      oficiais: 'Comando Operacional',
      sargentos: 'Coordenação / Chefia',
      pracas: 'Operacionais FEPC',
    },
    description:
      'Autoridade Nacional de Emergência e Proteção Civil, responsável pela coordenação nacional, regional e sub-regional de operações de socorro e pela Força Especial de Proteção Civil.',
    statuteNote: 'Estrutura de comando operacional (SCOS) · Não equivale a patente militar.',
  },
  {
    id: 'exercito-brasileiro',
    country: 'BR',
    name: 'Exército Brasileiro (Forças Especiais)',
    shortName: 'Exército BR',
    acronym: 'EB',
    nature: 'Militar',
    accentHex: '#437A30',
    badgeBgHex: '#213D18',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Subten./Sargentos',
      pracas: 'Cabos/Soldados',
    },
    description:
      'Ramo terrestre das Forças Armadas do Brasil, incluindo as tropas de elite (Comando de Operações Especiais / Forças Especiais e Comandos). Organiza-se segundo o Estatuto dos Militares brasileiro.',
    statuteNote: 'Brasil · Estatuto dos Militares (Lei n.º 6.880/1980).',
  },
  {
    id: 'bope-br',
    country: 'BR',
    name: 'BOPE — Operações Especiais (Brasil)',
    shortName: 'BOPE (BR)',
    acronym: 'BOPE',
    nature: 'Segurança Militar',
    accentHex: '#4B525A',
    badgeBgHex: '#16191D',
    categoryLabels: {
      oficiais: 'Oficiais PM',
      sargentos: 'Subten./Sargentos',
      pracas: 'Praças PM',
    },
    description:
      'Batalhão de Operações Policiais Especiais da Polícia Militar do Rio de Janeiro (PMERJ). Tropa especial de referência no Brasil, conhecida pela farda preta e insígnia da Caveira, seguindo a hierarquia militar da PM.',
    statuteNote: 'Brasil · Hierarquia da Polícia Militar (PMERJ).',
  },
];

export const PT_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'PT');
export const BR_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'BR');

export const FORCE_MAP: Record<ForceId, ForceInfo> = FORCES.reduce(
  (acc, force) => {
    acc[force.id] = force;
    return acc;
  },
  {} as Record<ForceId, ForceInfo>
);
