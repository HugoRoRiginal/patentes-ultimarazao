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
  ES: {
    code: 'ES',
    name: 'Espanha',
    flag: '🇪🇸',
    badgeClass: 'bg-rose-500/20 text-rose-200 border border-rose-400/45',
    chipBorderClass: 'border-rose-400/45',
  },
  US: {
    code: 'US',
    name: 'Estados Unidos',
    flag: '🇺🇸',
    badgeClass: 'bg-sky-500/20 text-sky-200 border border-sky-400/45',
    chipBorderClass: 'border-sky-400/45',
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
  {
    id: 'policia-judiciaria',
    country: 'PT',
    name: 'Polícia Judiciária',
    shortName: 'PJ',
    acronym: 'PJ',
    nature: 'Segurança Civil',
    accentHex: '#2B5B84',
    badgeBgHex: '#18324A',
    categoryLabels: {
      oficiais: 'Direção / Coord.',
      sargentos: 'Inspetor-Chefe',
      pracas: 'Inspetores',
    },
    description:
      'Corpo superior de polícia criminal de Portugal, dedicado à investigação de criminalidade grave, organizada, económico-financeira e terrorismo.',
    statuteNote: 'Carreira especial de investigação criminal · Equivalência funcional aproximada.',
  },
  {
    id: 'policia-maritima',
    country: 'PT',
    name: 'Polícia Marítima',
    shortName: 'Pol. Marítima',
    acronym: 'PM',
    nature: 'Segurança Militar',
    accentHex: '#1B5E7A',
    badgeBgHex: '#0F3647',
    categoryLabels: {
      oficiais: 'Comando / Inspetores',
      sargentos: 'Chefias',
      pracas: 'Agentes',
    },
    description:
      'Força policial integrada na Autoridade Marítima Nacional, responsável pela vigilância, policiamento e segurança da orla costeira, rios e espaços marítimos sob jurisdição portuguesa.',
    statuteNote: 'Autoridade Marítima Nacional · Escala hierárquica própria.',
  },
  {
    id: 'marinha-br',
    country: 'BR',
    name: 'Marinha do Brasil (Fuzileiros / GRUMEC)',
    shortName: 'Marinha BR',
    acronym: 'MB',
    nature: 'Militar',
    accentHex: '#1C4E78',
    badgeBgHex: '#0F2A44',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Subof./Sargentos',
      pracas: 'Cabos/Marinheiros',
    },
    description:
      'Força naval do Brasil, que integra o Corpo de Fuzileiros Navais e o Grupamento de Mergulhadores de Combate (GRUMEC), referência em operações anfíbias e especiais.',
    statuteNote: 'Brasil · Estatuto dos Militares (Lei n.º 6.880/1980).',
  },
  {
    id: 'fab-br',
    country: 'BR',
    name: 'Força Aérea Brasileira (PARA-SAR)',
    shortName: 'FAB (BR)',
    acronym: 'FAB',
    nature: 'Militar',
    accentHex: '#35608C',
    badgeBgHex: '#1D354F',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Subof./Sargentos',
      pracas: 'Cabos/Soldados',
    },
    description:
      'Ramo aéreo das Forças Armadas Brasileiras, integrando o Esquadrão Aeroterrestre de Salvamento (PARA-SAR) para missões de busca, resgate e operações especiais.',
    statuteNote: 'Brasil · Estatuto dos Militares (Lei n.º 6.880/1980).',
  },
  {
    id: 'guardia-civil-es',
    country: 'ES',
    name: 'Guardia Civil (Espanha)',
    shortName: 'Guardia Civil',
    acronym: 'GC',
    nature: 'Segurança Militar',
    accentHex: '#2F6846',
    badgeBgHex: '#1B3D29',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Suboficiais',
      pracas: 'Cabos/Guardias',
    },
    description:
      'Corpo de segurança espanhol de natureza militar — congénere direto da GNR portuguesa. Inclui unidades de elite como a UEI (Unidad Especial de Intervención).',
    statuteNote: 'Espanha · Instituto armado de naturaleza militar.',
  },
  {
    id: 'policia-nacional-es',
    country: 'ES',
    name: 'Policía Nacional — GEO (Espanha)',
    shortName: 'Pol. Nacional',
    acronym: 'CNP',
    nature: 'Segurança Civil',
    accentHex: '#214A82',
    badgeBgHex: '#142A4A',
    categoryLabels: {
      oficiais: 'Escala Superior / Exec.',
      sargentos: 'Subinspeção',
      pracas: 'Escala Básica',
    },
    description:
      'Força de segurança civil urbana de Espanha — equivalente direta à PSP. Inclui o célebre GEO (Grupo Especial de Operaciones), congénere do GOE.',
    statuteNote: 'Espanha · Cuerpo Nacional de Policía (natureza civil).',
  },
  {
    id: 'ejercito-tierra-es',
    country: 'ES',
    name: 'Ejército de Tierra (Espanha)',
    shortName: 'Ejército ES',
    acronym: 'ET',
    nature: 'Militar',
    accentHex: '#8C3535',
    badgeBgHex: '#4A1D1D',
    categoryLabels: {
      oficiais: 'Oficiais',
      sargentos: 'Suboficiais',
      pracas: 'Tropa',
    },
    description:
      'Ramo terrestre das Forças Armadas Espanholas, que inclui a Legião Espanhola e o Mando de Operaciones Especiales (MOE). Escala alinhada com os códigos OTAN (OF/OR).',
    statuteNote: 'Espanha · Fuerzas Armadas · Escala OTAN OF-10 a OR-1.',
  },
  {
    id: 'us-army',
    country: 'US',
    name: 'U.S. Army (Exército EUA)',
    shortName: 'U.S. Army',
    acronym: 'USA',
    nature: 'Militar',
    accentHex: '#4A5D3B',
    badgeBgHex: '#2A3621',
    categoryLabels: {
      oficiais: 'Officers',
      sargentos: 'NCOs (Sgt)',
      pracas: 'Enlisted',
    },
    description:
      'Ramo terrestre das Forças Armadas dos Estados Unidos, integrando unidades de elite como Rangers, Green Berets e Delta Force. Estrutura alinhada com os escalões O/E e códigos OTAN.',
    statuteNote: 'EUA · U.S. Armed Forces · Escalas O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
  },
  {
    id: 'us-navy',
    country: 'US',
    name: 'U.S. Navy (Marinha / SEALs)',
    shortName: 'U.S. Navy',
    acronym: 'USN',
    nature: 'Militar',
    accentHex: '#1C3D6E',
    badgeBgHex: '#0D1F3B',
    categoryLabels: {
      oficiais: 'Officers',
      sargentos: 'Petty / Chief',
      pracas: 'Seamen',
    },
    description:
      'Força naval dos Estados Unidos, incluindo a Naval Special Warfare (Navy SEALs). Oficiais usam designações navais e galões dourados de manga/platina.',
    statuteNote: 'EUA · U.S. Armed Forces · Escalas O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
  },
  {
    id: 'us-air-force',
    country: 'US',
    name: 'U.S. Air Force (Força Aérea EUA)',
    shortName: 'U.S. Air Force',
    acronym: 'USAF',
    nature: 'Militar',
    accentHex: '#345E8A',
    badgeBgHex: '#192F47',
    categoryLabels: {
      oficiais: 'Officers',
      sargentos: 'NCOs / SNCOs',
      pracas: 'Airmen',
    },
    description:
      'Ramo aéreo das Forças Armadas dos Estados Unidos, incluindo Pararescue (PJs) e Combat Controllers. Oficiais partilham designações com o Army; praças usam a carreira de Airmen.',
    statuteNote: 'EUA · U.S. Armed Forces · Escalas O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
  },
  {
    id: 'us-marines',
    country: 'US',
    name: 'U.S. Marine Corps (Fuzileiros EUA)',
    shortName: 'U.S. Marines',
    acronym: 'USMC',
    nature: 'Militar',
    accentHex: '#7A2424',
    badgeBgHex: '#381212',
    categoryLabels: {
      oficiais: 'Officers',
      sargentos: 'NCOs / SNCOs',
      pracas: 'Enlisted',
    },
    description:
      'Corpo de Fuzileiros Navais dos Estados Unidos (MARSOC / Force Recon), força anfíbia de resposta rápida integrada no Department of the Navy. Conhecidos pelo lema Semper Fidelis.',
    statuteNote: 'EUA · U.S. Armed Forces · Escalas O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
  },
];

export const PT_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'PT');
export const BR_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'BR');
export const ES_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'ES');
export const US_FORCES: ForceInfo[] = FORCES.filter((f) => f.country === 'US');

export const FORCE_MAP: Record<ForceId, ForceInfo> = FORCES.reduce(
  (acc, force) => {
    acc[force.id] = force;
    return acc;
  },
  {} as Record<ForceId, ForceInfo>
);
