import type { Rank } from '../types/ranks';

/**
 * Forma de tratamento protocolar / habitual em Portugal.
 * Em contexto civil, "Sr." / "Sr.ª" seguido do posto é sempre correto e respeitoso.
 */
export function getFormOfAddress(rank: Rank): string {
  const n = rank.name.toLowerCase();
  const base = rank.shortName || rank.name;

  // Militares: Forças Armadas & GNR
  if (
    rank.forceId === 'exercito' ||
    rank.forceId === 'forca-aerea' ||
    rank.forceId === 'gnr'
  ) {
    if (n.includes('marechal')) return 'Sr. Marechal / Excelência';
    if (n.includes('general')) return 'Meu General / Sr. General';
    if (n.includes('tenente-coronel')) return 'Meu Coronel / Sr. Tenente-Coronel';
    if (n.includes('coronel')) return 'Meu Coronel / Sr. Coronel';
    if (n.includes('major')) return 'Meu Major / Sr. Major';
    if (n.includes('capitão')) return 'Meu Capitão / Sr. Capitão';
    if (n.includes('tenente')) return 'Meu Tenente / Sr. Tenente';
    if (n.includes('alferes')) return 'Meu Alferes / Sr. Alferes';
    if (n.includes('aspirante')) return 'Sr. Aspirante';
    if (n.includes('sargento')) return 'Sr. Sargento';
    if (n.includes('furriel')) return 'Sr. Furriel';
    if (n.includes('guarda')) return 'Sr. Guarda';
    if (n.includes('cabo')) return 'Sr. Cabo';
    if (n.includes('soldado')) return 'Soldado';
  }

  if (rank.forceId === 'marinha') {
    if (n.includes('almirante')) return 'Sr. Almirante / Excelência';
    if (n.includes('comodoro')) return 'Sr. Comodoro';
    if (n.includes('capitão-de-mar-e-guerra') || n.includes('capitão-de-fragata') || n.includes('capitão-tenente')) {
      return 'Sr. Comandante';
    }
    if (n.includes('tenente')) return 'Sr. Tenente';
    if (n.includes('guarda-marinha') || n.includes('subtenente')) return 'Sr. Oficial';
    if (n.includes('sargento')) return 'Sr. Sargento';
    if (n.includes('cabo')) return 'Sr. Cabo';
    if (n.includes('marinheiro')) return 'Sr. Marinheiro';
    if (n.includes('grumete')) return 'Grumete';
  }

  if (rank.forceId === 'psp') {
    if (n.includes('superintendente')) return 'Sr. Superintendente';
    if (n.includes('intendente')) return 'Sr. Intendente';
    if (n.includes('subintendente')) return 'Sr. Subintendente';
    if (n.includes('comissário')) return 'Sr. Comissário';
    if (n.includes('subcomissário')) return 'Sr. Subcomissário';
    if (n.includes('chefe')) return 'Sr. Chefe';
    if (n.includes('agente')) return 'Sr. Agente';
  }

  if (rank.forceId === 'bombeiros-sapadores') {
    if (n.includes('comandante') || n.includes('adjunto')) return 'Sr. Comandante';
    if (n.includes('oficial bombeiro')) return 'Sr. Oficial';
    if (n.includes('chefe') || n.includes('subchefe')) return 'Sr. Chefe';
    if (n.includes('sapador')) return 'Sr. Sapador';
    if (n.includes('bombeiro')) return 'Sr. Bombeiro';
  }

  if (rank.forceId === 'protecao-civil') {
    if (n.includes('comandante')) return 'Sr. Comandante';
    if (n.includes('chefe') || n.includes('subchefe')) return 'Sr. Chefe';
    return 'Sr. Operacional';
  }

  if (rank.forceId === 'exercito-brasileiro') {
    if (n.includes('marechal')) return 'Sr. Marechal / Excelência';
    if (n.includes('general')) return 'General / Sr. General';
    if (n.includes('coronel')) return 'Coronel / Sr. Coronel';
    if (n.includes('major')) return 'Major / Sr. Major';
    if (n.includes('capitão')) return 'Capitão / Sr. Capitão';
    if (n.includes('tenente') && !n.includes('subtenente')) return 'Tenente / Sr. Tenente';
    if (n.includes('aspirante')) return 'Aspirante / Sr. Aspirante';
    if (n.includes('subtenente')) return 'Subtenente / Sr. Subtenente';
    if (n.includes('sargento')) return 'Sargento / Sr. Sargento';
    if (n.includes('cabo')) return 'Cabo / Sr. Cabo';
    return 'Soldado';
  }

  if (rank.forceId === 'bope-br') {
    if (n.includes('coronel')) return 'Coronel / Comandante';
    if (n.includes('major')) return 'Major / Sr. Major';
    if (n.includes('capitão')) return 'Capitão / Sr. Capitão';
    if (n.includes('tenente') && !n.includes('subtenente')) return 'Tenente / Sr. Tenente';
    if (n.includes('aspirante')) return 'Aspirante';
    if (n.includes('subtenente')) return 'Subtenente';
    if (n.includes('sargento')) return 'Sargento';
    if (n.includes('cabo')) return 'Cabo';
    return 'Soldado PM';
  }

  if (rank.forceId === 'policia-judiciaria') {
    if (n.includes('diretor')) return 'Sr. Diretor';
    if (n.includes('coordenador')) return 'Sr. Coordenador';
    if (n.includes('inspetor-chefe')) return 'Sr. Inspetor-Chefe';
    if (n.includes('inspetor')) return 'Sr. Inspetor';
  }

  if (rank.forceId === 'policia-maritima') {
    if (n.includes('comandante')) return 'Sr. Comandante';
    if (n.includes('inspetor')) return 'Sr. Inspetor';
    if (n.includes('chefe')) return 'Sr. Chefe';
    if (n.includes('agente')) return 'Sr. Agente';
  }

  if (rank.forceId === 'marinha-br') {
    if (n.includes('almirante')) return 'Almirante / Sr. Almirante';
    if (n.includes('capitão-de-mar-e-guerra') || n.includes('capitão-de-fragata') || n.includes('capitão-de-corveta') || n.includes('capitão-tenente')) {
      return 'Comandante / Sr. Comandante';
    }
    if (n.includes('tenente')) return 'Tenente / Sr. Tenente';
    if (n.includes('guarda-marinha')) return 'Guarda-Marinha';
    if (n.includes('suboficial')) return 'Suboficial';
    if (n.includes('sargento')) return 'Sargento';
    if (n.includes('cabo')) return 'Cabo';
    return 'Marinheiro / Soldado FN';
  }

  if (rank.forceId === 'fab-br') {
    if (n.includes('marechal')) return 'Sr. Marechal / Excelência';
    if (n.includes('brigadeiro')) return 'Brigadeiro / Sr. Brigadeiro';
    if (n.includes('coronel')) return 'Coronel / Sr. Coronel';
    if (n.includes('major')) return 'Major / Sr. Major';
    if (n.includes('capitão')) return 'Capitão / Sr. Capitão';
    if (n.includes('tenente')) return 'Tenente / Sr. Tenente';
    if (n.includes('aspirante')) return 'Aspirante';
    if (n.includes('suboficial')) return 'Suboficial';
    if (n.includes('sargento')) return 'Sargento';
    if (n.includes('cabo')) return 'Cabo';
    return 'Soldado';
  }

  if (rank.forceId === 'guardia-civil-es' || rank.forceId === 'ejercito-tierra-es') {
    if (n.includes('capitán general')) return 'Majestad / Mi Capitán General';
    if (n.includes('general')) return 'Mi General / Sr. General';
    if (n.includes('coronel')) return 'Mi Coronel / Sr. Coronel';
    if (n.includes('comandante')) return 'Mi Comandante / Sr. Comandante';
    if (n.includes('capitán')) return 'Mi Capitán / Sr. Capitán';
    if (n.includes('teniente') && !n.includes('subteniente')) return 'Mi Teniente / Sr. Tenente';
    if (n.includes('alférez')) return 'Mi Alférez / Sr. Alférez';
    if (n.includes('suboficial') || n.includes('subteniente') || n.includes('brigada')) return `Sr. ${base}`;
    if (n.includes('sargento')) return 'Mi Sargento / Sr. Sargento';
    if (n.includes('cabo')) return 'Sr. Cabo';
    if (n.includes('guardia')) return 'Guardia / Sr. Guardia';
    return 'Soldado';
  }

  if (rank.forceId === 'policia-nacional-es') {
    if (n.includes('comisario')) return 'Sr. Comisario';
    if (n.includes('inspector')) return 'Sr. Inspector';
    if (n.includes('oficial')) return 'Sr. Oficial';
    return 'Sr. Policía / Agente';
  }

  if (
    rank.forceId === 'us-army' ||
    rank.forceId === 'us-air-force' ||
    rank.forceId === 'us-marines'
  ) {
    if (n.includes('general')) return 'Sir / Ma’am · General';
    if (n.includes('colonel')) return 'Sir / Ma’am · Colonel';
    if (n.includes('major') && !n.includes('sergeant major')) return 'Sir / Ma’am · Major';
    if (n.includes('captain')) return 'Sir / Ma’am · Captain';
    if (n.includes('lieutenant')) return 'Sir / Ma’am · Lieutenant';
    if (n.includes('sergeant major')) return 'Sergeant Major';
    if (n.includes('first sergeant')) return 'First Sergeant';
    if (n.includes('gunnery sergeant')) return 'Gunny / Gunnery Sergeant';
    if (n.includes('sergeant')) return 'Sergeant';
    if (n.includes('corporal')) return 'Corporal';
    if (n.includes('specialist')) return 'Specialist';
    if (n.includes('airman')) return 'Airman';
    return 'Private';
  }

  if (rank.forceId === 'us-navy' || rank.forceId === 'us-coast-guard') {
    if (n.includes('admiral')) return 'Sir / Ma’am · Admiral';
    if (n.includes('captain')) return 'Sir / Ma’am · Captain';
    if (n.includes('commander')) return 'Sir / Ma’am · Commander';
    if (n.includes('warrant')) return 'Sir / Ma’am · Warrant / Gunner';
    if (n.includes('lieutenant') || n.includes('ensign')) return 'Sir / Ma’am · Lieutenant / Ensign';
    if (n.includes('master chief')) return 'Master Chief';
    if (n.includes('senior chief')) return 'Senior Chief';
    if (n.includes('chief petty')) return 'Chief';
    if (n.includes('petty officer')) return `Petty Officer / ${base}`;
    return 'Seaman';
  }

  if (rank.forceId === 'guarda-prisional') {
    if (n.includes('comissário')) return 'Sr. Comissário';
    if (n.includes('chefe')) return 'Sr. Chefe';
    return 'Sr. Guarda';
  }

  if (rank.forceId === 'bombeiros-voluntarios') {
    if (n.includes('comandante') || n.includes('adjunto')) return 'Sr. Comandante';
    if (n.includes('oficial')) return 'Sr. Oficial';
    if (n.includes('chefe')) return 'Sr. Chefe';
    return 'Sr. Bombeiro';
  }

  if (rank.forceId === 'policia-federal-br' || rank.forceId === 'prf-br') {
    if (n.includes('diretor')) return 'Sr. Diretor-Geral';
    if (n.includes('superintendente')) return 'Sr. Superintendente';
    if (n.includes('delegado')) return 'Dr. / Sr. Delegado';
    if (n.includes('perito')) return 'Sr. Perito';
    if (n.includes('escrivão')) return 'Sr. Escrivão';
    return 'Sr. Policial / Agente';
  }

  if (rank.forceId === 'bombeiros-militar-br') {
    if (n.includes('coronel')) return 'Coronel / Comandante';
    if (n.includes('major')) return 'Major / Sr. Major';
    if (n.includes('capitão')) return 'Capitão / Sr. Capitão';
    if (n.includes('tenente') && !n.includes('subtenente')) return 'Tenente';
    if (n.includes('subtenente')) return 'Subtenente';
    if (n.includes('sargento')) return 'Sargento';
    if (n.includes('cabo')) return 'Cabo';
    return 'Soldado BM';
  }

  if (rank.forceId === 'armada-es' || rank.forceId === 'aire-es') {
    if (n.includes('capitán general')) return 'Majestad / Mi Capitán General';
    if (n.includes('almirante')) return 'Mi Almirante / Sr. Almirante';
    if (n.includes('general')) return 'Mi General / Sr. General';
    if (n.includes('capitán de navío') || n.includes('capitán de fragata') || n.includes('capitán de corbeta')) {
      return 'Mi Comandante / Sr. Comandante';
    }
    if (n.includes('coronel')) return 'Mi Coronel / Sr. Coronel';
    if (n.includes('comandante')) return 'Mi Comandante / Sr. Comandante';
    if (n.includes('capitán') || n.includes('teniente de navío')) return 'Mi Capitán / Sr. Teniente';
    if (n.includes('teniente') || n.includes('alférez')) return 'Mi Teniente / Sr. Oficial';
    if (n.includes('sargento')) return 'Mi Sargento';
    if (n.includes('cabo')) return 'Sr. Cabo';
    return rank.forceId === 'armada-es' ? 'Marinero / Soldado' : 'Soldado';
  }

  if (rank.forceId === 'uk-army' || rank.forceId === 'uk-navy' || rank.forceId === 'uk-raf') {
    if (n.includes('warrant')) return 'Sir / Ma’am · Sergeant Major / WO';
    if (n.includes('sergeant') || n.includes('petty')) return base;
    if (n.includes('corporal') || n.includes('leading')) return base;
    if (n.includes('private') || n.includes('able') || n.includes('aviator')) return base;
    return `Sir / Ma’am · ${base}`;
  }

  if (rank.forceId === 'fr-army' || rank.forceId === 'fr-gendarmerie' || rank.forceId === 'fr-raid') {
    if (n.includes('général') || n.includes('maréchal')) return 'Mon Général / M. le Général';
    if (n.includes('colonel')) return 'Mon Colonel';
    if (n.includes('commandant') || n.includes('chef d’escadron')) return 'Mon Commandant';
    if (n.includes('capitaine')) return 'Mon Capitaine';
    if (n.includes('lieutenant')) return 'Mon Lieutenant';
    if (n.includes('commissaire')) return 'M. le Commissaire';
    if (n.includes('adjudant') || n.includes('major')) return base;
    return base;
  }

  if (rank.forceId === 'it-carabinieri' || rank.forceId === 'it-esercito') {
    if (n.includes('generale')) return 'Signor Generale';
    if (n.includes('colonnello')) return 'Signor Colonnello';
    if (n.includes('maggiore')) return 'Signor Maggiore';
    if (n.includes('capitano')) return 'Signor Capitano';
    if (n.includes('tenente')) return 'Signor Tenente';
    return `Signor ${base}`;
  }

  if (rank.forceId === 'de-bundeswehr' || rank.forceId === 'de-gsg9') {
    return `Herr / Frau ${base}`;
  }

  if (rank.forceId === 'ao-faa' || rank.forceId === 'cv-fa' || rank.forceId === 'mz-fadm') {
    if (n.includes('general') || n.includes('brigadeiro')) return 'Sr. General / Excelência';
    if (n.includes('coronel')) return 'Meu Coronel / Sr. Coronel';
    if (n.includes('major')) return 'Meu Major / Sr. Major';
    if (n.includes('capitão')) return 'Meu Capitão / Sr. Capitão';
    if (n.includes('tenente') && !n.includes('subtenente')) return 'Meu Tenente / Sr. Tenente';
    if (n.includes('alferes') || n.includes('subtenente')) return `Sr. ${base}`;
    if (n.includes('sargento')) return 'Sr. Sargento';
    if (n.includes('cabo')) return 'Sr. Cabo';
    return 'Soldado';
  }

  return `Sr. ${base}`;
}

export interface NatoGlossaryEntry {
  code: string;
  label: string;
  description: string;
}

export const NATO_OF_GLOSSARY: NatoGlossaryEntry[] = [
  { code: 'OF-10', label: 'Marechal / Almirante da Armada', description: 'Dignidade honorífica máxima das Forças Armadas.' },
  { code: 'OF-9', label: 'General / Almirante', description: 'Topo da carreira ativa (ex.: Chefias de Estado-Maior).' },
  { code: 'OF-8', label: 'Tenente-General / Vice-Almirante', description: 'Oficiais generais de 3 estrelas.' },
  { code: 'OF-7', label: 'Major-General / Contra-Almirante', description: 'Oficiais generais de 2 estrelas.' },
  { code: 'OF-6', label: 'Brigadeiro-General / Comodoro', description: 'Primeiro posto de oficial general (1 estrela).' },
  { code: 'OF-5', label: 'Coronel / Capitão-de-Mar-e-Guerra', description: 'Comando de regimento, base aérea ou grande unidade.' },
  { code: 'OF-4', label: 'Tenente-Coronel / Capitão-de-Fragata', description: 'Comando de batalhão, esquadra ou fragata.' },
  { code: 'OF-3', label: 'Major / Capitão-Tenente', description: 'Oficial superior; apoio de estado-maior e comando intermédio.' },
  { code: 'OF-2', label: 'Capitão / Primeiro-Tenente', description: 'Comando de companhia, esquadrilha ou unidade equivalente.' },
  { code: 'OF-1', label: 'Tenente / Alferes', description: 'Oficiais subalternos; comando de pelotão ou secção.' },
];

export const NATO_OR_GLOSSARY: NatoGlossaryEntry[] = [
  { code: 'OR-9', label: 'Sargento-Mor', description: 'Topo da carreira de Sargentos; assessor do comando.' },
  { code: 'OR-8', label: 'Sargento-Chefe', description: 'Sargento sénior em funções de coordenação e gestão.' },
  { code: 'OR-7', label: 'Sargento-Ajudante', description: 'Intermédio superior entre sargentos.' },
  { code: 'OR-6', label: 'Primeiro-Sargento', description: 'Adjunto de companhia ou chefia técnica especializada.' },
  { code: 'OR-5', label: 'Segundo-Sargento', description: 'Comando de secção ou equipa operacional.' },
  { code: 'OR-4', label: 'Furriel / Cabo-Mor', description: 'Transição entre praças e sargentos / liderança de esquadra.' },
  { code: 'OR-3', label: 'Cabo-Adjunto / Cabo', description: 'Liderança direta de pequenos grupos.' },
  { code: 'OR-2', label: 'Soldado / Marinheiro / Guarda', description: 'Operacional qualificado na base.' },
  { code: 'OR-1', label: 'Recruta / Grumete', description: 'Entrada e formação inicial nas fileiras.' },
];

export type ColorFilterId = 'all' | 'olive' | 'navy' | 'air' | 'red' | 'black';

export const INSIGNIA_COLOR_FILTERS: Array<{
  id: ColorFilterId;
  label: string;
  swatch: string;
  matches: (bg: string) => boolean;
}> = [
  { id: 'all', label: 'Qualquer cor', swatch: 'linear-gradient(135deg,#2E3D29,#122B4D,#441717)', matches: () => true },
  { id: 'olive', label: 'Verde-oliva', swatch: '#2E3D29', matches: (bg) => ['#2E3D29', '#1D3928', '#2C4720', '#1B3D29'].includes(bg.toUpperCase()) },
  { id: 'navy', label: 'Azul-escuro', swatch: '#122B4D', matches: (bg) => ['#0E2038', '#122B4D', '#1B2D47', '#18324A', '#0F3647', '#0F2A44', '#142A4A'].includes(bg.toUpperCase()) },
  { id: 'air', label: 'Cinzento-azul', swatch: '#26384B', matches: (bg) => ['#26384B', '#1D354F'].includes(bg.toUpperCase()) },
  { id: 'red', label: 'Vermelho / Bordô', swatch: '#441717', matches: (bg) => ['#441717', '#3E1B1F', '#4A1D1D'].includes(bg.toUpperCase()) },
  { id: 'black', label: 'Preto (BOPE)', swatch: '#16191D', matches: (bg) => bg.toUpperCase() === '#16191D' },
];

export const INSIGNIA_STYLE_FILTERS: Array<{ id: 'all' | Rank['insignia']['style']; label: string }> = [
  { id: 'all', label: 'Qualquer elemento' },
  { id: 'star', label: 'Estrelas' },
  { id: 'bar-gold', label: 'Galões dourados' },
  { id: 'bar-silver', label: 'Galões prateados' },
  { id: 'navy-curl', label: 'Galões c/ laço (Marinha)' },
  { id: 'command', label: 'Barras de comando' },
  { id: 'diamond', label: 'Losango' },
  { id: 'chevron-up', label: 'Divisas p/ cima (∧)' },
  { id: 'chevron', label: 'Divisas p/ baixo (∨)' },
];

export type EmblemFilterId = 'all' | 'anchor' | 'wings' | 'helmet' | 'triangle' | 'cross' | 'leaf' | 'skull';

export const INSIGNIA_EMBLEM_FILTERS: Array<{ id: EmblemFilterId; label: string }> = [
  { id: 'all', label: 'Qualquer símbolo' },
  { id: 'anchor', label: 'Âncora' },
  { id: 'wings', label: 'Asas' },
  { id: 'helmet', label: 'Capacete' },
  { id: 'triangle', label: 'Triângulo (ANEPC)' },
  { id: 'cross', label: 'Escudo / Estrela' },
  { id: 'leaf', label: 'Palma / Louro' },
  { id: 'skull', label: 'Caveira (BOPE)' },
];

export interface ProtocolGuideSection {
  id: string;
  title: string;
  summary: string;
  points: string[];
}

export const PROTOCOL_GUIDE_SECTIONS: ProtocolGuideSection[] = [
  {
    id: 'tratamento',
    title: 'Formas de tratamento',
    summary:
      'A forma habitual muda entre forças militares, policiais e civis. Em contexto civil, «Sr. / Sr.ª» seguido do posto é sempre correto.',
    points: [
      'Exército, Força Aérea e GNR: oficiais usam tradicionalmente «Meu + Posto» (ex.: Meu Capitão, Meu Coronel) entre militares; «Sr. Sargento», «Sr. Cabo» e «Sr. Guarda» nos restantes casos.',
      'Marinha: oficiais superiores e capitães usam «Sr. Comandante»; almirantes usam «Sr. Almirante / Excelência».',
      'PSP: tratamento civil-policial — «Sr. Agente», «Sr. Chefe», «Sr. Comissário», «Sr. Superintendente».',
      'Bombeiros Sapadores e Proteção Civil: «Sr. Bombeiro / Sapador», «Sr. Chefe» e «Sr. Comandante».',
    ],
  },
  {
    id: 'precedencia',
    title: 'Precedência geral entre forças',
    summary:
      'Ordem protocolar de referência em contexto cerimonial e institucional (em operações no terreno manda quem detém o comando designado).',
    points: [
      '1. Forças Armadas: Marinha → Exército → Força Aérea (ordem histórica de antiguidade em cerimónias oficiais).',
      '2. Forças de Segurança: GNR (força de natureza militar) e PSP (força civil), segundo o protocolo de cada evento.',
      '3. Emergência e Proteção Civil: Bombeiros Sapadores e estrutura de comando da Proteção Civil (ANEPC / SCOS).',
      'Em teatro de operações civis (incêndios, cheias, acidentes), a coordenação segue o Sistema Integrado de Operações de Proteção e Socorro (SIOPS).',
    ],
  },
  {
    id: 'continencia',
    title: 'Continência e postura básica',
    summary:
      'Sinal de respeito e disciplina militar. Aplica-se a militares fardados e com cobertura de cabeça.',
    points: [
      'Quem inicia: sempre o militar de posto inferior (ou mais moderno no mesmo posto) dirige a continência ao superior.',
      'Resposta: o superior retribui de imediato, baixando a mão depois de o subordinado terminar ou ao passar por ele.',
      'Hino Nacional e Bandeira: posição de sentido e continência quando fardado; em trajes civis, postura direita e descoberto.',
      'Nota: cidadãos civis não precisam de fazer continência militar — um cumprimento verbal educado é o adequado.',
    ],
  },
];

