export interface BeretGuideItem {
  id: string;
  colorName: string;
  beretHex: string;
  rimHex: string;
  badgeHex: string;
  force: string;
  unit: string;
  meaning: string;
}

export interface CourseSpecialtyItem {
  id: string;
  acronym: string;
  name: string;
  force: string;
  motto: string;
  accentHex: string;
  summary: string;
}

export const BERET_GUIDE: BeretGuideItem[] = [
  {
    id: 'verde-seco',
    colorName: 'Verde Seco (Célula Paraquedista)',
    beretHex: '#4f6d3f',
    rimHex: '#25311e',
    badgeHex: '#d4af5a',
    force: 'Exército Português',
    unit: 'Tropas Paraquedistas',
    meaning: 'Histórica boina verde usada pelas tropas aerotransportadas portuguesas desde 1956.',
  },
  {
    id: 'vermelha-comandos',
    colorName: 'Vermelha',
    beretHex: '#9d1f24',
    rimHex: '#261214',
    badgeHex: '#d4af5a',
    force: 'Exército Português',
    unit: 'Comandos',
    meaning: 'Símbolo de coragem, entrega e combate intenso conquistado na exigente prova de curso.',
  },
  {
    id: 'verde-musgo-oe',
    colorName: 'Verde Musgo',
    beretHex: '#355237',
    rimHex: '#1b271c',
    badgeHex: '#d4af5a',
    force: 'Exército Português',
    unit: 'Operações Especiais (CTOE)',
    meaning: 'Usada pelos Rangers de Lamego, representando discrição, precisão e guerra não convencional.',
  },
  {
    id: 'azul-ferrete-fuzileiros',
    colorName: 'Azul Ferrete (Azul Escuro)',
    beretHex: '#142a4a',
    rimHex: '#0a1628',
    badgeHex: '#f2cc4d',
    force: 'Marinha Portuguesa',
    unit: 'Corpo de Fuzileiros',
    meaning: 'Identifica a tropa de assalto anfíbio da Marinha, herdeira dos Terços da Armada.',
  },
  {
    id: 'castanha-exercito',
    colorName: 'Castanha',
    beretHex: '#5c432b',
    rimHex: '#241a11',
    badgeHex: '#d4af5a',
    force: 'Exército Português',
    unit: 'Unidades Gerais do Exército',
    meaning: 'Boina de uso geral na maioria das armas e serviços terrestres.',
  },
  {
    id: 'preta-tatica',
    colorName: 'Preta',
    beretHex: '#1f252c',
    rimHex: '#0f1216',
    badgeHex: '#d4af5a',
    force: 'Exército · PSP · GNR',
    unit: 'Cavalaria / Blindados · UEP · UI',
    meaning: 'Tradição das tropas blindadas e de forças táticas de intervenção policial.',
  },
  {
    id: 'azul-fap',
    colorName: 'Azul Aéreo',
    beretHex: '#2a5685',
    rimHex: '#142942',
    badgeHex: '#e5eef7',
    force: 'Força Aérea Portuguesa',
    unit: 'Polícia Aérea / Base',
    meaning: 'Identifica a segurança e proteção de força nos aeródromos e bases aéreas.',
  },
  {
    id: 'azul-onu',
    colorName: 'Azul Celeste',
    beretHex: '#4b9cd3',
    rimHex: '#225073',
    badgeHex: '#ffffff',
    force: 'ONU / Missões FND',
    unit: 'Capacetes Azuis',
    meaning: 'Usada por contingentes em missões de manutenção de paz das Nações Unidas.',
  },
];

export const COURSES_GUIDE: CourseSpecialtyItem[] = [
  {
    id: 'cmd',
    acronym: 'CMD',
    name: 'Curso de Comandos',
    force: 'Exército',
    motto: '«Audaces Fortuna Juvat» (A sorte protege os audazes)',
    accentHex: '#9d1f24',
    summary: 'Focado em combate próximo, assaltos de alta intensidade e resistência psicológica extrema.',
  },
  {
    id: 'para',
    acronym: 'PQ',
    name: 'Curso de Paraquedismo Militar',
    force: 'Exército',
    motto: '«Que nunca por vencidos se conheçam»',
    accentHex: '#4f6d3f',
    summary: 'Infiltração aerotransportada por salto automático ou abertura manual (HALO/HAHO).',
  },
  {
    id: 'fz',
    acronym: 'FZ',
    name: 'Curso de Fuzileiros',
    force: 'Marinha',
    motto: '«Fuzileiros uma vez, Fuzileiros para sempre»',
    accentHex: '#1f4e8c',
    summary: 'Operações anfíbias, desembarques, abordagem de navios e combate litoral.',
  },
  {
    id: 'oe',
    acronym: 'OE',
    name: 'Operações Especiais (Rangers)',
    force: 'Exército · CTOE',
    motto: '«Que os muitos por poucos não temam»',
    accentHex: '#355237',
    summary: 'Reconhecimento especial, ação direta e missões estratégicas em território hostil.',
  },
  {
    id: 'goe',
    acronym: 'GOE',
    name: 'Grupo de Operações Especiais',
    force: 'PSP · UEP',
    motto: '«Força, Precisão e Coragem» (lema de tributo)',
    accentHex: '#2f65a3',
    summary: 'Intervenção tática urbana, libertação de reféns e resposta ao terrorismo.',
  },
  {
    id: 'gioe',
    acronym: 'GIOE',
    name: 'Operações Especiais GNR',
    force: 'GNR · UI',
    motto: '«Pela Lei e pela Grei»',
    accentHex: '#2d6a43',
    summary: 'Resgate, negociação de crises e intervenções de extremo risco em todo o território.',
  },
  {
    id: 'cino',
    acronym: 'K9',
    name: 'Cinotecnia (Binómios)',
    force: 'PSP · GNR · FA',
    motto: 'Parceria tática e faro insubstituível',
    accentHex: '#8d6e3f',
    summary: 'Deteção de explosivos, estupefacientes, busca de pessoas e intervenção policial.',
  },
  {
    id: 'eod',
    acronym: 'EOD',
    name: 'Inativação de Engenhos Explosivos',
    force: 'PSP · GNR · FA',
    motto: 'Calma fria, rigor técnico absoluto',
    accentHex: '#b45309',
    summary: 'Deteção, neutralização e eliminação segura de explosivos e armadilhas.',
  },
  {
    id: 'sniper',
    acronym: 'AT',
    name: 'Atirador Especial / Precisão',
    force: 'FA · PSP · GNR',
    motto: 'Um tiro, máxima responsabilidade',
    accentHex: '#4b5563',
    summary: 'Observação a longa distância, proteção de equipas e neutralização seletiva.',
  },
];
