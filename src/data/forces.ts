import type { ForceId, ForceInfo } from '../types/ranks';

export const FORCES: ForceInfo[] = [
  {
    id: 'exercito',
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
    id: 'bombeiros-voluntarios',
    name: 'Bombeiros Voluntários',
    shortName: 'Voluntários',
    acronym: 'BV',
    nature: 'Emergência e Proteção Civil',
    accentHex: '#9E2A2B',
    badgeBgHex: '#451213',
    categoryLabels: {
      oficiais: 'Comando',
      sargentos: 'Chefias',
      pracas: 'Bombeiros',
    },
    description:
      'Corpos mistos e voluntários integrados em Associações Humanitárias sob enquadramento operacional da ANEPC, organizados do Bombeiro de 3.ª Classe até ao Comandante.',
    statuteNote: 'Regime jurídico dos corpos de bombeiros · Alinhamento visual aproximado.',
  },
  {
    id: 'protecao-civil',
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
];

export const FORCE_MAP: Record<ForceId, ForceInfo> = FORCES.reduce(
  (acc, force) => {
    acc[force.id] = force;
    return acc;
  },
  {} as Record<ForceId, ForceInfo>
);
