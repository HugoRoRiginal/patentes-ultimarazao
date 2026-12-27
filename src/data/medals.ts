export interface MedalItem {
  id: string;
  order: number;
  name: string;
  shortName: string;
  category: 'ordem' | 'valor' | 'merito' | 'comportamento' | 'campanha' | 'seguranca';
  description: string;
  /** Vertical ribbon stripes defined as [colorHex, relativeWidth] */
  stripes: Array<[string, number]>;
  rosetteHex?: string;
}

/**
 * Representative Portuguese military & security decorations sorted by general
 * order of precedence for ceremonial ribbon racks (left-to-right, top-to-bottom).
 */
export const PORTUGUESE_MEDALS: MedalItem[] = [
  {
    id: 'torre-espada',
    order: 1,
    name: 'Ordem Militar da Torre e Espada',
    shortName: 'Torre e Espada',
    category: 'ordem',
    description: 'Mais alta ordem honorífica portuguesa por valor, lealdade e mérito.',
    stripes: [['#1e4c9a', 1]],
    rosetteHex: '#d4af5a',
  },
  {
    id: 'valor-militar',
    order: 2,
    name: 'Medalha de Valor Militar',
    shortName: 'Valor Militar',
    category: 'valor',
    description: 'Premia atos de heroísmo ou abnegação excecional em campanha ou missão.',
    stripes: [
      ['#1a57a0', 3],
      ['#f5f5f5', 1],
      ['#1a57a0', 3],
    ],
  },
  {
    id: 'cruz-guerra',
    order: 3,
    name: 'Medalha da Cruz de Guerra',
    shortName: 'Cruz de Guerra',
    category: 'valor',
    description: 'Condecoração por atos de bravura em teatro de operações de guerra.',
    stripes: [
      ['#c92a2a', 2],
      ['#1f7a3e', 1],
      ['#c92a2a', 1],
      ['#1f7a3e', 1],
      ['#c92a2a', 1],
      ['#1f7a3e', 1],
      ['#c92a2a', 2],
    ],
  },
  {
    id: 'servicos-distintos',
    order: 4,
    name: 'Medalha de Serviços Distintos',
    shortName: 'Serviços Distintos',
    category: 'merito',
    description: 'Distingue feitos relevantes ou serviços extraordinários prestados às Forças Armadas.',
    stripes: [
      ['#d62828', 2],
      ['#ffffff', 1],
      ['#d62828', 2],
    ],
  },
  {
    id: 'defesa-nacional',
    order: 5,
    name: 'Medalha da Defesa Nacional',
    shortName: 'Defesa Nacional',
    category: 'merito',
    description: 'Reconhece serviços de elevado valor para a Defesa Nacional (1.ª a 4.ª Classe).',
    stripes: [
      ['#1b6a38', 2],
      ['#f2cc4d', 0.6],
      ['#c92a2a', 2],
      ['#f2cc4d', 0.6],
      ['#1b6a38', 2],
    ],
  },
  {
    id: 'cruz-sao-jorge',
    order: 6,
    name: 'Medalha da Cruz de São Jorge',
    shortName: 'Cruz de S. Jorge',
    category: 'merito',
    description: 'Atribuída pelo EMGFA por contributos relevantes no âmbito conjunto.',
    stripes: [
      ['#f4f4f4', 2],
      ['#c92a2a', 1.4],
      ['#f4f4f4', 2],
    ],
  },
  {
    id: 'd-afonso-henriques',
    order: 7,
    name: 'Medalha D. Afonso Henriques (Mérito do Exército)',
    shortName: 'D. Afonso Henriques',
    category: 'merito',
    description: 'Mérito militar no âmbito do Exército Português.',
    stripes: [
      ['#2d5a27', 2],
      ['#e9ecef', 0.7],
      ['#2d5a27', 1],
      ['#e9ecef', 0.7],
      ['#2d5a27', 2],
    ],
  },
  {
    id: 'cruz-naval',
    order: 8,
    name: 'Medalha da Cruz Naval',
    shortName: 'Cruz Naval',
    category: 'merito',
    description: 'Mérito naval na Marinha Portuguesa.',
    stripes: [
      ['#12315b', 2],
      ['#d4af5a', 0.6],
      ['#12315b', 1.4],
      ['#d4af5a', 0.6],
      ['#12315b', 2],
    ],
  },
  {
    id: 'merito-aeronautico',
    order: 9,
    name: 'Medalha de Mérito Aeronáutico',
    shortName: 'Mérito Aeronáutico',
    category: 'merito',
    description: 'Mérito no âmbito da Força Aérea Portuguesa.',
    stripes: [
      ['#2f5d8a', 2],
      ['#f2cc4d', 0.7],
      ['#2f5d8a', 1.4],
      ['#f2cc4d', 0.7],
      ['#2f5d8a', 2],
    ],
  },
  {
    id: 'merito-gnr',
    order: 10,
    name: 'Medalha de Mérito de Segurança Pública (GNR)',
    shortName: 'Mérito GNR',
    category: 'seguranca',
    description: 'Distingue serviços relevantes e exemplar atuação na Guarda Nacional Republicana.',
    stripes: [
      ['#1d5c32', 2],
      ['#c92a2a', 0.8],
      ['#f2cc4d', 0.6],
      ['#c92a2a', 0.8],
      ['#1d5c32', 2],
    ],
  },
  {
    id: 'merito-psp',
    order: 11,
    name: 'Medalha de Mérito Policial (PSP)',
    shortName: 'Mérito PSP',
    category: 'seguranca',
    description: 'Reconhece desempenho relevante, zelo e dedicação na Polícia de Segurança Pública.',
    stripes: [
      ['#1f4370', 2],
      ['#f4f4f4', 0.6],
      ['#c92a2a', 1],
      ['#f4f4f4', 0.6],
      ['#1f4370', 2],
    ],
  },
  {
    id: 'comp-ouro',
    order: 12,
    name: 'Medalha de Comportamento Exemplar — Ouro',
    shortName: 'Comp. Exemp. Ouro',
    category: 'comportamento',
    description: 'Premia 15 anos de serviço efetivo com comportamento militar exemplar.',
    stripes: [
      ['#1f3a60', 1.2],
      ['#d4af5a', 1],
      ['#1f3a60', 0.6],
      ['#d4af5a', 1],
      ['#1f3a60', 0.6],
      ['#d4af5a', 1],
      ['#1f3a60', 1.2],
    ],
    rosetteHex: '#d4af5a',
  },
  {
    id: 'comp-prata',
    order: 13,
    name: 'Medalha de Comportamento Exemplar — Prata',
    shortName: 'Comp. Exemp. Prata',
    category: 'comportamento',
    description: 'Premia 6 anos de serviço efetivo com comportamento militar exemplar.',
    stripes: [
      ['#1f3a60', 1.4],
      ['#ced4da', 1],
      ['#1f3a60', 0.8],
      ['#ced4da', 1],
      ['#1f3a60', 1.4],
    ],
  },
  {
    id: 'comp-cobre',
    order: 14,
    name: 'Medalha de Comportamento Exemplar — Cobre',
    shortName: 'Comp. Exemp. Cobre',
    category: 'comportamento',
    description: 'Premia 3 anos de serviço efetivo com comportamento exemplar.',
    stripes: [
      ['#1f3a60', 2],
      ['#b87333', 1.4],
      ['#1f3a60', 2],
    ],
  },
  {
    id: 'comemorativa-campanhas',
    order: 15,
    name: 'Medalha Comemorativa de Campanhas / Missões',
    shortName: 'Campanhas / FND',
    category: 'campanha',
    description: 'Participação em missões militares no estrangeiro (Forças Nacionais Destacadas).',
    stripes: [
      ['#c92a2a', 1.2],
      ['#f2cc4d', 0.5],
      ['#1f7a3e', 1.4],
      ['#f2cc4d', 0.5],
      ['#c92a2a', 1.2],
    ],
  },
  {
    id: 'nato-mission',
    order: 16,
    name: 'Medalha de Serviço OTAN (NATO)',
    shortName: 'OTAN / NATO',
    category: 'campanha',
    description: 'Participação em operações internacionais sob comando da Aliança Atlântica.',
    stripes: [
      ['#004990', 2],
      ['#ffffff', 0.4],
      ['#004990', 0.8],
      ['#ffffff', 0.4],
      ['#004990', 2],
    ],
  },
];

export const MEDAL_CATEGORY_LABELS: Record<MedalItem['category'], string> = {
  ordem: 'Ordens Honoríficas',
  valor: 'Valor e Bravura',
  merito: 'Mérito Militar',
  seguranca: 'Segurança Pública',
  comportamento: 'Comportamento Exemplar',
  campanha: 'Campanhas e Missões',
};
