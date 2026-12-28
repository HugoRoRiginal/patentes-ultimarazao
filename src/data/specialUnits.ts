import type { ForceCountry } from '../types/ranks';

export interface SpecialUnitItem {
  id: string;
  acronym: string;
  name: string;
  country: ForceCountry;
  parentForce: string;
  mottoOrRole: string;
  mission: string;
  badgeBgHex: string;
}

export const SPECIAL_UNITS: SpecialUnitItem[] = [
  // Portugal
  {
    id: 'pt-goe',
    acronym: 'GOE',
    name: 'Grupo de Operações Especiais',
    country: 'PT',
    parentForce: 'PSP · Unidade Especial de Polícia',
    mottoOrRole: 'Contrapressão, antiterrorismo e resgate',
    mission:
      'Unidade de elite da PSP especializada em situações de alto risco, tomada de reféns, contraterrorismo e intervenções táticas complexas em território nacional.',
    badgeBgHex: '#122B4D',
  },
  {
    id: 'pt-ctoe',
    acronym: 'CTOE',
    name: 'Centro de Tropas de Operações Especiais',
    country: 'PT',
    parentForce: 'Exército Português',
    mottoOrRole: 'Rangers · Guerra não convencional',
    mission:
      'Herdeiro dos Rangers de Lamego, executa reconhecimento especial, ação direta e missões de alta complexidade em cenários nacionais e NATO.',
    badgeBgHex: '#2E3D29',
  },
  {
    id: 'pt-dae',
    acronym: 'DAE',
    name: 'Destacamento de Ações Especiais',
    country: 'PT',
    parentForce: 'Marinha Portuguesa · Fuzileiros',
    mottoOrRole: 'Operações navais e anfíbias especiais',
    mission:
      'Unidade de operações especiais da Marinha focada em abordagem de navios, reconhecimento marítimo, demolições subaquáticas e resgate no mar.',
    badgeBgHex: '#102A49',
  },
  {
    id: 'pt-comandos',
    acronym: 'CMD',
    name: 'Regimento de Comandos',
    country: 'PT',
    parentForce: 'Exército Português',
    mottoOrRole: 'Audaces Fortuna Juvat',
    mission:
      'Força de intervenção rápida do Exército, treinada para combate próximo, assaltos de alta intensidade e operações aerotransportadas.',
    badgeBgHex: '#441717',
  },
  {
    id: 'pt-gioe',
    acronym: 'GIOE',
    name: 'Grupo de Intervenção de Operações Especiais',
    country: 'PT',
    parentForce: 'GNR · Unidade de Intervenção',
    mottoOrRole: 'Intervenção tática e contraterrorismo',
    mission:
      'Subunidade de operações especiais da GNR dedicada a cenários de violência extrema, negociação de crises, resgate e apoio em operações especiais.',
    badgeBgHex: '#1D3928',
  },
  {
    id: 'pt-notp',
    acronym: 'NOTP',
    name: 'Núcleo de Operações Táticas de Projeção',
    country: 'PT',
    parentForce: 'Força Aérea Portuguesa',
    mottoOrRole: 'Proteção de força e busca tática',
    mission:
      'Unidade da Polícia Aérea vocacionada para proteção de meios aéreos, segurança de bases avançadas e apoio a missões de projeção internacional.',
    badgeBgHex: '#26384B',
  },
  // Brasil
  {
    id: 'br-bope',
    acronym: 'BOPE',
    name: 'Batalhão de Operações Policiais Especiais',
    country: 'BR',
    parentForce: 'PMERJ · Rio de Janeiro',
    mottoOrRole: 'Faca na Caveira',
    mission:
      'Tropa de elite urbana da Polícia Militar do Estado do Rio de Janeiro, especializada em resgate de reféns, incursões de alto risco e neutralização de ameaças graves.',
    badgeBgHex: '#16191D',
  },
  {
    id: 'br-bfe',
    acronym: 'COTE',
    name: 'Comando de Operações Especiais (FE / Comandos)',
    country: 'BR',
    parentForce: 'Exército Brasileiro',
    mottoOrRole: 'Operações especiais e guerra na selva',
    mission:
      'Congrega Batalhões de Forças Especiais e Comandos do Exército Brasileiro, atuando em reconhecimento profundo, contraterrorismo e operações em selva.',
    badgeBgHex: '#213D18',
  },
  {
    id: 'br-grumec',
    acronym: 'GRUMEC',
    name: 'Grupamento de Mergulhadores de Combate',
    country: 'BR',
    parentForce: 'Marinha do Brasil',
    mottoOrRole: 'Infiltração marítima e combate anfíbio',
    mission:
      'Unidade de elite naval da Marinha do Brasil, especializada em retomada de plataformas, sabotagem, mergulho de combate e operações em rios e mares.',
    badgeBgHex: '#0F2A44',
  },
  {
    id: 'br-parasar',
    acronym: 'PARA-SAR',
    name: 'Esquadrão Aeroterrestre de Salvamento',
    country: 'BR',
    parentForce: 'Força Aérea Brasileira',
    mottoOrRole: 'Para que outros possam viver',
    mission:
      'Especializado em busca e salvamento em combate (CSAR), resgate de tripulações, infiltração aeroterrestre e apoio a missões de operações especiais.',
    badgeBgHex: '#1D354F',
  },
  // Espanha
  {
    id: 'es-geo',
    acronym: 'GEO',
    name: 'Grupo Especial de Operaciones',
    country: 'ES',
    parentForce: 'Policía Nacional de España',
    mottoOrRole: 'Contraterrorismo e resgate de reféns',
    mission:
      'Unidade tática de topo da Policía Nacional espanhola, incumbida de resgate de reféns, proteção de embaixadas e operações contra terrorismo e crime organizado.',
    badgeBgHex: '#142A4A',
  },
  {
    id: 'es-uei',
    acronym: 'UEI',
    name: 'Unidad Especial de Intervención',
    country: 'ES',
    parentForce: 'Guardia Civil de España',
    mottoOrRole: 'Intervenção especial e crises graves',
    mission:
      'Força de intervenção rápida da Guardia Civil preparada para sequestros, assaltos armados, operações marítimas e proteção de infraestruturas críticas.',
    badgeBgHex: '#1B3D29',
  },
  {
    id: 'es-moe',
    acronym: 'MOE',
    name: 'Mando de Operaciones Especiales',
    country: 'ES',
    parentForce: 'Ejército de Tierra de España',
    mottoOrRole: 'Guerrilleros · Ação direta e reconhecimento',
    mission:
      'Comando conjunto das operações especiais do Ejército de Tierra (base em Alicante), com capacidade para missões estratégicas em qualquer teatro de operações.',
    badgeBgHex: '#4A1D1D',
  },
  // Estados Unidos
  {
    id: 'us-seals',
    acronym: 'SEAL',
    name: 'U.S. Navy SEALs',
    country: 'US',
    parentForce: 'U.S. Navy · Naval Special Warfare',
    mottoOrRole: 'The Only Easy Day Was Yesterday',
    mission:
      'Força de operações especiais da Marinha dos EUA (Sea, Air, and Land), referência mundial em contraterrorismo marítimo, reconhecimento especial e ação direta.',
    badgeBgHex: '#0D1F3B',
  },
  {
    id: 'us-green-berets',
    acronym: 'SF',
    name: 'U.S. Army Special Forces (Green Berets)',
    country: 'US',
    parentForce: 'U.S. Army · USASOC',
    mottoOrRole: 'De Oppresso Liber',
    mission:
      'Forças especiais do Exército dos EUA dedicadas a guerra não convencional, defesa interna estrangeira, reconhecimento profundo e ação direta.',
    badgeBgHex: '#2A3621',
  },
  {
    id: 'us-rangers',
    acronym: '75th',
    name: '75th Ranger Regiment',
    country: 'US',
    parentForce: 'U.S. Army · USASOC',
    mottoOrRole: 'Rangers Lead the Way',
    mission:
      'Regimento de infantaria leve de operações especiais do Exército dos EUA, focado em assaltos diretos, tomada de aeródromos e intervenção rápida global.',
    badgeBgHex: '#2A3621',
  },
  {
    id: 'us-marsoc',
    acronym: 'MARSOC',
    name: 'Marine Raiders (MARSOC)',
    country: 'US',
    parentForce: 'U.S. Marine Corps · SOCOM',
    mottoOrRole: 'Sempre Fidelis · Sempre Fortis',
    mission:
      'Comando de operações especiais do Corpo de Fuzileiros Navais dos EUA, focado em missões anfíbias complexas, reconhecimento especial e ação direta.',
    badgeBgHex: '#381212',
  },
  // Novos reforços PT / BR / ES / US
  {
    id: 'pt-gisp',
    acronym: 'GISP',
    name: 'Grupo de Intervenção e Segurança Prisional',
    country: 'PT',
    parentForce: 'Corpo da Guarda Prisional (DGRSP)',
    mottoOrRole: 'Intervenção tática e escoltas de alta segurança',
    mission:
      'Unidade tática de elite da Guarda Prisional portuguesa, responsável por motins, buscas de alto risco e escoltas de reclusos particularmente perigosos.',
    badgeBgHex: '#182B3A',
  },
  {
    id: 'br-cot',
    acronym: 'COT',
    name: 'Comando de Operações Táticas',
    country: 'BR',
    parentForce: 'Polícia Federal do Brasil',
    mottoOrRole: 'Contraterrorismo e operações de alto risco',
    mission:
      'Unidade especial de referência da Polícia Federal brasileira para resgate de reféns, repressão ao terrorismo e operações de extrema complexidade.',
    badgeBgHex: '#142236',
  },
  {
    id: 'br-grr',
    acronym: 'GRR',
    name: 'Grupo de Resposta Rápida',
    country: 'BR',
    parentForce: 'Polícia Rodoviária Federal (PRF)',
    mottoOrRole: 'Prontidão tática federal e fronteiras',
    mission:
      'Força tática de elite da PRF para intervenção rápida em rodovias federais, combate ao crime organizado armado e apoio a grandes operações.',
    badgeBgHex: '#17273C',
  },
  {
    id: 'es-fgne',
    acronym: 'FGNE',
    name: 'Fuerza de Guerra Naval Especial',
    country: 'ES',
    parentForce: 'Armada Española · Infantería de Marina',
    mottoOrRole: 'Serenitas in Bello',
    mission:
      'Unidade de operações especiais navais de Espanha, vocacionada para abordagem marítima, reconhecimento anfíbio e ação direta no litoral.',
    badgeBgHex: '#0F223B',
  },
  {
    id: 'es-ezapac',
    acronym: 'EZAPAC',
    name: 'Escuadrón de Zapadores Paracaidistas',
    country: 'ES',
    parentForce: 'Ejército del Aire y del Espacio',
    mottoOrRole: 'Sólo merece vivir quien por un noble ideal está dispuesto a morir',
    mission:
      'Unidade especial aeroterrestre do ramo aéreo espanhol, especializada em resgate em combate (CSAR), controlo aéreo avançado (JTAC) e infiltração.',
    badgeBgHex: '#1A2E44',
  },
  {
    id: 'us-msrt',
    acronym: 'MSRT',
    name: 'Maritime Security Response Team',
    country: 'US',
    parentForce: 'U.S. Coast Guard',
    mottoOrRole: 'Contraterrorismo marítimo e resgate',
    mission:
      'Equipa tática de resposta rápida da Guarda Costeira dos EUA preparada para abordagens não cooperativas, ameaças terroristas e resgate no mar.',
    badgeBgHex: '#0D3044',
  },
  // Reino Unido
  {
    id: 'gb-sas',
    acronym: 'SAS',
    name: 'Special Air Service (22 SAS)',
    country: 'GB',
    parentForce: 'British Army · UKSF',
    mottoOrRole: 'Who Dares Wins',
    mission:
      'Uma das mais célebres unidades de forças especiais do mundo, dedicada a reconhecimento estratégico, ação direta e contraterrorismo.',
    badgeBgHex: '#2E251C',
  },
  {
    id: 'gb-sbs',
    acronym: 'SBS',
    name: 'Special Boat Service',
    country: 'GB',
    parentForce: 'Royal Navy · UKSF',
    mottoOrRole: 'By Strength and Guile',
    mission:
      'Equivalente naval britânico dos Navy SEALs, especializado em operações especiais marítimas, mergulho de combate e reconhecimento costeiro.',
    badgeBgHex: '#0C1A2F',
  },
  // França
  {
    id: 'fr-gign',
    acronym: 'GIGN',
    name: 'Groupe d’Intervention de la Gendarmerie',
    country: 'FR',
    parentForce: 'Gendarmerie Nationale',
    mottoOrRole: 'S’engager pour la vie',
    mission:
      'Referência mundial em resolução de crises, resgate de reféns e contraterrorismo da Gendarmerie francesa.',
    badgeBgHex: '#0F2238',
  },
  {
    id: 'fr-2rep',
    acronym: '2e REP',
    name: '2e Régiment Étranger de Parachutistes',
    country: 'FR',
    parentForce: 'Armée de Terre · Légion Étrangère',
    mottoOrRole: 'More Majorum',
    mission:
      'Regimento paraquedista de elite da Legião Estrangeira Francesa, preparado para projeção rápida em qualquer ambiente operacional.',
    badgeBgHex: '#252F20',
  },
  {
    id: 'fr-raid-unit',
    acronym: 'RAID',
    name: 'RAID — Police Nationale',
    country: 'FR',
    parentForce: 'Police Nationale de France',
    mottoOrRole: 'Servir sans faillir',
    mission:
      'Unidade tática de elite da Polícia Nacional francesa para tomada de reféns, ameaças terroristas e crime organizado grave.',
    badgeBgHex: '#14243A',
  },
  // Itália
  {
    id: 'it-gis',
    acronym: 'GIS',
    name: 'Gruppo di Intervento Speciale',
    country: 'IT',
    parentForce: 'Arma dei Carabinieri',
    mottoOrRole: 'In Omnia Paratus',
    mission:
      'Unidade antiterrorista e de forças especiais dos Carabinieri italianos, atuando tanto em território nacional como em teatros internacionais.',
    badgeBgHex: '#101626',
  },
  {
    id: 'it-col-moschin',
    acronym: '9° Rgt',
    name: '9.º Reggimento «Col Moschin»',
    country: 'IT',
    parentForce: 'Esercito Italiano · COMFOSE',
    mottoOrRole: 'Della Folgore l’impeto',
    mission:
      'Principal unidade de incursão e forças especiais do Exército Italiano, especializada em guerra não convencional e ação direta.',
    badgeBgHex: '#273021',
  },
  // Alemanha
  {
    id: 'de-ksk',
    acronym: 'KSK',
    name: 'Kommando Spezialkräfte',
    country: 'DE',
    parentForce: 'Bundeswehr · Heer',
    mottoOrRole: 'Facit Omnia Voluntas',
    mission:
      'Comando de forças especiais da Alemanha para resgate de cidadãos no estrangeiro, reconhecimento profundo e combate ao terrorismo.',
    badgeBgHex: '#262A20',
  },
  {
    id: 'de-gsg9-unit',
    acronym: 'GSG 9',
    name: 'GSG 9 der Bundespolizei',
    country: 'DE',
    parentForce: 'Bundespolizei (Alemanha)',
    mottoOrRole: 'Antiterrorismo e resgate de reféns',
    mission:
      'Unidade tática federal alemã criada em 1972, referência internacional em operações marítimas, aéreas e terrestres de alta perigosidade.',
    badgeBgHex: '#16212C',
  },
];
