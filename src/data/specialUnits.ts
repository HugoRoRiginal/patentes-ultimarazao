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
];
