import type { ForceId, Rank, RankCategory } from '../types/ranks';
import type { AppLanguage } from './translations';
import type { ColorFilterId, EmblemFilterId } from '../data/protocol';
import type { CommunityLinkItem } from '../data/community';
import type { ChangelogEntry, FeatureDirectoryGroup } from '../data/changelog';

type LocalizedPair<T> = { en: T; es: T };

// --- Tutorial phone mockup labels ---
export const TUTORIAL_MOCKUP_COPY: Record<
  AppLanguage,
  {
    inAppBrowser: string;
    copyLink: string;
    openInChrome: string;
    installApp: string;
    orTapTopBtn: string;
    fullscreenOffline: string;
    addShortcut: string;
    avoidShortcut: string;
    autoUpdates: string;
    useSafariHint: string;
    safariBottomBar: string;
    copy: string;
    addHomeScreen: string;
    addBookmark: string;
  }
> = {
  pt: {
    inAppBrowser: 'Facebook · Navegador interno',
    copyLink: 'Copiar ligação',
    openInChrome: 'Abrir no Chrome',
    installApp: 'Instalar aplicação',
    orTapTopBtn: 'Ou toca no botão «Instalar» no topo da app',
    fullscreenOffline: 'Ecrã inteiro · funciona sem internet',
    addShortcut: 'Adicionar ao ecrã / Criar atalho',
    avoidShortcut: 'Evita esta opção — abre só como atalho web',
    autoUpdates: 'Atualizações automáticas',
    useSafariHint: 'Usa o Safari para instalar a app no ecrã principal.',
    safariBottomBar: 'Barra inferior do Safari',
    copy: 'Copiar',
    addHomeScreen: 'Adicionar ao ecrã principal',
    addBookmark: 'Adicionar marcador',
  },
  en: {
    inAppBrowser: 'Facebook · In-app browser',
    copyLink: 'Copy link',
    openInChrome: 'Open in Chrome',
    installApp: 'Install app',
    orTapTopBtn: 'Or tap the «Install» button at the top of the app',
    fullscreenOffline: 'Full screen · works offline',
    addShortcut: 'Add to Home screen / Create shortcut',
    avoidShortcut: 'Avoid this option — opens only as a web shortcut',
    autoUpdates: 'Automatic updates',
    useSafariHint: 'Use Safari to install the app on your home screen.',
    safariBottomBar: 'Safari bottom bar',
    copy: 'Copy',
    addHomeScreen: 'Add to Home Screen',
    addBookmark: 'Add Bookmark',
  },
  es: {
    inAppBrowser: 'Facebook · Navegador interno',
    copyLink: 'Copiar enlace',
    openInChrome: 'Abrir en Chrome',
    installApp: 'Instalar aplicación',
    orTapTopBtn: 'O pulsa el botón «Instalar» en la parte superior',
    fullscreenOffline: 'Pantalla completa · funciona sin conexión',
    addShortcut: 'Añadir a pantalla / Crear acceso directo',
    avoidShortcut: 'Evita esta opción — solo crea un acceso web',
    autoUpdates: 'Actualizaciones automáticas',
    useSafariHint: 'Usa Safari para instalar la app en la pantalla de inicio.',
    safariBottomBar: 'Barra inferior de Safari',
    copy: 'Copiar',
    addHomeScreen: 'Añadir a pantalla de inicio',
    addBookmark: 'Añadir marcador',
  },
};

// --- Polls admin composer placeholders ---
export const POLL_ADMIN_COPY: Record<
  AppLanguage,
  {
    deletePollAria: string;
    questionPlaceholder: string;
    sourcePlaceholder: string;
    optionPlaceholder: (num: number) => string;
    removeOptionAria: (num: number) => string;
  }
> = {
  pt: {
    deletePollAria: 'Apagar sondagem',
    questionPlaceholder: 'Ex.: Que força queres ver adicionada a seguir?',
    sourcePlaceholder: 'Ex.: Sondagem do canal Quartel-General',
    optionPlaceholder: (n) => `Opção ${n}`,
    removeOptionAria: (n) => `Remover opção ${n}`,
  },
  en: {
    deletePollAria: 'Delete poll',
    questionPlaceholder: 'E.g., Which force would you like added next?',
    sourcePlaceholder: 'E.g., Quartel-General channel poll',
    optionPlaceholder: (n) => `Option ${n}`,
    removeOptionAria: (n) => `Remove option ${n}`,
  },
  es: {
    deletePollAria: 'Eliminar encuesta',
    questionPlaceholder: 'Ej.: ¿Qué fuerza te gustaría ver añadida después?',
    sourcePlaceholder: 'Ej.: Encuesta del canal Quartel-General',
    optionPlaceholder: (n) => `Opción ${n}`,
    removeOptionAria: (n) => `Eliminar opción ${n}`,
  },
};

// --- Rank detail sheet original-language note ---
export const RANK_DESC_LANG_NOTE: Record<AppLanguage, string | null> = {
  pt: null,
  en: 'Official titles and statutory descriptions are kept in the original language for historical accuracy.',
  es: 'Los nombres oficiales y descripciones reglamentarias se mantienen en el idioma original por rigor histórico.',
};

// --- NATO OF / OR glossary ---
export const NATO_OF_TRANSLATIONS: Record<string, LocalizedPair<{ label: string; description: string }>> = {
  'OF-10': {
    en: { label: 'Marshal / Admiral of the Fleet', description: 'Highest honorary dignity in the Armed Forces.' },
    es: { label: 'Mariscal / Almirante de la Armada', description: 'Máxima dignidad honorífica de las Fuerzas Armadas.' },
  },
  'OF-9': {
    en: { label: 'General / Admiral', description: 'Top active career rank (e.g., Chiefs of Staff).' },
    es: { label: 'General / Almirante', description: 'Tope de la carrera activa (ej.: Jefes de Estado Mayor).' },
  },
  'OF-8': {
    en: { label: 'Lieutenant General / Vice Admiral', description: 'Three-star general and flag officers.' },
    es: { label: 'Teniente General / Vicealmirante', description: 'Oficiales generales de 3 estrellas.' },
  },
  'OF-7': {
    en: { label: 'Major General / Rear Admiral', description: 'Two-star general and flag officers.' },
    es: { label: 'General de División / Contralmirante', description: 'Oficiales generales de 2 estrellas.' },
  },
  'OF-6': {
    en: { label: 'Brigadier General / Commodore', description: 'First general/flag officer rank (one star).' },
    es: { label: 'General de Brigada / Comodoro', description: 'Primer empleo de oficial general (1 estrella).' },
  },
  'OF-5': {
    en: { label: 'Colonel / Captain (Navy)', description: 'Command of a regiment, air base, or major unit.' },
    es: { label: 'Coronel / Capitán de Navío', description: 'Mando de regimiento, base aérea o gran unidad.' },
  },
  'OF-4': {
    en: { label: 'Lieutenant Colonel / Commander', description: 'Command of a battalion, squadron, or frigate.' },
    es: { label: 'Teniente Coronel / Capitán de Fragata', description: 'Mando de batallón, escuadrón o fragata.' },
  },
  'OF-3': {
    en: { label: 'Major / Lieutenant Commander', description: 'Senior officer; staff support and intermediate command.' },
    es: { label: 'Comandante / Capitán de Corbeta', description: 'Oficial superior; estado mayor y mando intermedio.' },
  },
  'OF-2': {
    en: { label: 'Captain / First Lieutenant (Navy)', description: 'Command of a company, flight, or equivalent unit.' },
    es: { label: 'Capitán / Teniente de Navío', description: 'Mando de compañía, escuadrilla o unidad equivalente.' },
  },
  'OF-1': {
    en: { label: 'Lieutenant / Second Lieutenant', description: 'Junior officers; platoon or section command.' },
    es: { label: 'Teniente / Alférez', description: 'Oficiales subalternos; mando de pelotón o sección.' },
  },
};

export const NATO_OR_TRANSLATIONS: Record<string, LocalizedPair<{ label: string; description: string }>> = {
  'OR-9': {
    en: { label: 'Sergeant Major', description: 'Top NCO rank; senior advisor to command.' },
    es: { label: 'Suboficial Mayor / Sargento Mayor', description: 'Tope de la escala de suboficiales; asesor del mando.' },
  },
  'OR-8': {
    en: { label: 'Master Sergeant / Chief NCO', description: 'Senior NCO in coordination and management roles.' },
    es: { label: 'Subteniente / Sargento Jefe', description: 'Suboficial sénior en funciones de coordinación y gestión.' },
  },
  'OR-7': {
    en: { label: 'Sergeant First Class', description: 'Senior intermediate NCO.' },
    es: { label: 'Brigada / Sargento Ayudante', description: 'Rango intermedio superior entre suboficiales.' },
  },
  'OR-6': {
    en: { label: 'Staff Sergeant / First Sergeant', description: 'Company deputy or specialized technical lead.' },
    es: { label: 'Sargento Primero', description: 'Adjunto de compañía o jefatura técnica especializada.' },
  },
  'OR-5': {
    en: { label: 'Sergeant', description: 'Section or operational team leader.' },
    es: { label: 'Sargento', description: 'Mando de sección o equipo operativo.' },
  },
  'OR-4': {
    en: { label: 'Corporal / Senior Squad Lead', description: 'Transition between enlisted and NCOs / squad leadership.' },
    es: { label: 'Cabo Mayor / Furriel', description: 'Transición entre tropa y suboficiales / liderazgo de escuadra.' },
  },
  'OR-3': {
    en: { label: 'Corporal / Lance Corporal', description: 'Direct leadership of small teams.' },
    es: { label: 'Cabo Primero / Cabo', description: 'Liderazgo directo de pequeños grupos.' },
  },
  'OR-2': {
    en: { label: 'Private / Seaman / Guard', description: 'Qualified operational member in the ranks.' },
    es: { label: 'Soldado / Marinero / Guardia', description: 'Operativo cualificado en la base.' },
  },
  'OR-1': {
    en: { label: 'Recruit / Seaman Apprentice', description: 'Entry and basic training rank.' },
    es: { label: 'Recluta / Grumete', description: 'Ingreso y formación inicial en filas.' },
  },
};

// --- Visual Identifier filters ---
export const COLOR_FILTER_LABELS: Record<ColorFilterId, LocalizedPair<string>> = {
  all: { en: 'Any color', es: 'Cualquier color' },
  olive: { en: 'Olive green', es: 'Verde oliva' },
  navy: { en: 'Dark blue', es: 'Azul oscuro' },
  air: { en: 'Blue-grey', es: 'Gris azulado' },
  red: { en: 'Red / Burgundy', es: 'Rojo / Burdeos' },
  black: { en: 'Black (BOPE)', es: 'Negro (BOPE)' },
};

export const STYLE_FILTER_LABELS: Record<'all' | Rank['insignia']['style'], LocalizedPair<string>> = {
  all: { en: 'Any element', es: 'Cualquier elemento' },
  star: { en: 'Stars', es: 'Estrellas' },
  'bar-gold': { en: 'Gold bars', es: 'Galones dorados' },
  'bar-silver': { en: 'Silver bars', es: 'Galones plateados' },
  'navy-curl': { en: 'Navy curl stripes', es: 'Galones con coca (Armada)' },
  command: { en: 'Command bars', es: 'Barras de mando' },
  diamond: { en: 'Diamond', es: 'Rombo' },
  'chevron-up': { en: 'Upward chevrons (∧)', es: 'Galones hacia arriba (∧)' },
  chevron: { en: 'Downward chevrons (∨)', es: 'Galones hacia abajo (∨)' },
};

export const EMBLEM_FILTER_LABELS: Record<EmblemFilterId, LocalizedPair<string>> = {
  all: { en: 'Any symbol', es: 'Cualquier símbolo' },
  anchor: { en: 'Anchor', es: 'Ancla' },
  wings: { en: 'Wings', es: 'Alas' },
  helmet: { en: 'Helmet', es: 'Casco' },
  triangle: { en: 'Triangle (ANEPC)', es: 'Triángulo (ANEPC)' },
  cross: { en: 'Shield / Star', es: 'Escudo / Estrella' },
  leaf: { en: 'Laurel / Palm', es: 'Laurel / Palma' },
  skull: { en: 'Skull (BOPE)', es: 'Calavera (BOPE)' },
};

// --- Protocol guide ---
export const PROTOCOL_TRANSLATIONS: Record<
  string,
  LocalizedPair<{ title: string; summary: string; points: string[] }>
> = {
  tratamento: {
    en: {
      title: 'Forms of address',
      summary: 'Traditional forms of address vary between military, police, and civil services. In civilian contexts, «Mr. / Ms.» plus the rank is always respectful.',
      points: [
        'Army, Air Force & GNR: military personnel traditionally use «Meu + Rank» (e.g., Meu Capitão, Meu Coronel) with officers; «Sr. Sargento», «Sr. Cabo», and «Sr. Guarda» otherwise.',
        'Navy: senior officers and captains use «Sr. Comandante»; admirals use «Sr. Almirante / Excelência».',
        'PSP: civil-police address — «Sr. Agente», «Sr. Chefe», «Sr. Comissário», «Sr. Superintendente».',
        'Fire Services & Civil Protection: «Sr. Bombeiro / Sapador», «Sr. Chefe», and «Sr. Comandante».',
      ],
    },
    es: {
      title: 'Formas de tratamiento',
      summary: 'La forma habitual varía entre fuerzas militares, policiales y civiles. En contexto civil, «Sr. / Sra.» seguido del empleo siempre es correcto.',
      points: [
        'Ejército, Fuerza Aérea y GNR: entre militares se usa tradicionalmente «Meu/Mi + Rango» con oficiales; «Sr. Sargento», «Sr. Cabo» y «Sr. Guardia» en el resto.',
        'Armada: oficiales superiores y capitanes usan «Sr. Comandante»; almirantes usan «Sr. Almirante / Excelencia».',
        'PSP / Policía: tratamiento civil-policial — «Sr. Agente», «Sr. Jefe», «Sr. Comisario», «Sr. Superintendente».',
        'Bomberos y Protección Civil: «Sr. Bombero / Sapador», «Sr. Jefe» y «Sr. Comandante».',
      ],
    },
  },
  precedencia: {
    en: {
      title: 'General order of precedence',
      summary: 'Reference protocol order for ceremonial and institutional contexts (in field operations, command belongs to the designated authority).',
      points: [
        '1. Armed Forces: Navy → Army → Air Force (historical order of seniority in official ceremonies).',
        '2. Security Forces: GNR (military status) and PSP (civil status), according to each event’s protocol.',
        '3. Emergency & Civil Protection: Fire Services and Civil Protection command structure (ANEPC / SCOS).',
        'In civil emergency theaters (wildfires, floods, accidents), coordination follows SIOPS.',
      ],
    },
    es: {
      title: 'Precedencia general entre fuerzas',
      summary: 'Orden protocolaria de referencia en actos ceremoniales e institucionales (en operaciones sobre el terreno manda quien ostenta el mando designado).',
      points: [
        '1. Fuerzas Armadas: Armada → Ejército → Fuerza Aérea (orden histórico de antigüedad en ceremonias oficiales).',
        '2. Fuerzas de Seguridad: GNR (naturaleza militar) y PSP (naturaleza civil), según el protocolo de cada acto.',
        '3. Emergencia y Protección Civil: Bomberos y estructura de mando de Protección Civil (ANEPC / SCOS).',
        'En emergencias civiles (incendios, inundaciones, accidentes), la coordinación sigue el sistema SIOPS.',
      ],
    },
  },
  continencia: {
    en: {
      title: 'Salute and basic bearing',
      summary: 'A sign of respect and military discipline, rendered by uniformed personnel wearing headgear.',
      points: [
        'Who initiates: the lower-ranking member (or junior in the same rank) always salutes the superior first.',
        'Response: the superior returns the salute immediately, lowering the hand after the subordinate finishes or passes.',
        'National Anthem & Flag: stand at attention and salute when in uniform; in civilian clothes, stand upright with head uncovered.',
        'Note: civilians do not need to render a military salute — a polite verbal greeting is appropriate.',
      ],
    },
    es: {
      title: 'Saludo militar y postura básica',
      summary: 'Señal de respeto y disciplina militar. Se aplica a militares uniformados y con prenda de cabeza.',
      points: [
        'Quién inicia: siempre el militar de menor empleo (o más moderno en el mismo empleo) saluda primero al superior.',
        'Respuesta: el superior devuelve el saludo de inmediato, bajando la mano cuando el subordinado finaliza o pasa.',
        'Himno Nacional y Bandera: posición de firmes y saludo con uniforme; de civil, postura erguida y descubierto.',
        'Nota: los ciudadanos civiles no necesitan hacer saludo militar — basta un saludo verbal educado.',
      ],
    },
  },
};

// --- Special Units ---
export const SPECIAL_UNIT_TRANSLATIONS: Record<
  string,
  LocalizedPair<{ mottoOrRole: string; mission: string }>
> = {
  'pt-goe': {
    en: {
      mottoOrRole: 'Counter-terrorism & hostage rescue',
      mission: 'Elite PSP tactical unit specialized in high-risk incidents, hostage rescue, counter-terrorism, and complex interventions nationwide.',
    },
    es: {
      mottoOrRole: 'Contraterrorismo y rescate de rehenes',
      mission: 'Unidad de élite de la PSP especializada en situaciones de alto riesgo, toma de rehenes, contraterrorismo e intervenciones tácticas complejas.',
    },
  },
  'pt-ctoe': {
    en: {
      mottoOrRole: 'Rangers · Unconventional warfare',
      mission: 'Heir to the Lamego Rangers, executing special reconnaissance, direct action, and high-complexity missions nationally and within NATO.',
    },
    es: {
      mottoOrRole: 'Rangers · Guerra no convencional',
      mission: 'Heredero de los Rangers de Lamego, realiza reconocimiento especial, acción directa y misiones de alta complejidad en escenarios nacionales y OTAN.',
    },
  },
  'pt-dae': {
    en: {
      mottoOrRole: 'Naval & amphibious special operations',
      mission: 'Portuguese Navy special operations unit focused on maritime boarding, coastal reconnaissance, underwater demolitions, and rescue at sea.',
    },
    es: {
      mottoOrRole: 'Operaciones navales y anfibias especiales',
      mission: 'Unidad de operaciones especiales de la Armada centrada en abordaje de buques, reconocimiento marítimo, demoliciones subacuáticas y rescate en el mar.',
    },
  },
  'pt-comandos': {
    en: {
      mottoOrRole: 'Audaces Fortuna Juvat',
      mission: 'Rapid intervention force of the Portuguese Army, trained for close-quarters combat, high-intensity assaults, and airborne operations.',
    },
    es: {
      mottoOrRole: 'Audaces Fortuna Juvat',
      mission: 'Fuerza de intervención rápida del Ejército portugués, adiestrada para combate cercano, asaltos de alta intensidad y operaciones aerotransportadas.',
    },
  },
  'pt-gioe': {
    en: {
      mottoOrRole: 'Tactical intervention & counter-terrorism',
      mission: 'GNR special operations subunit dedicated to extreme violence scenarios, crisis negotiation, rescue, and special ops support.',
    },
    es: {
      mottoOrRole: 'Intervención táctica y contraterrorismo',
      mission: 'Subunidad de operaciones especiales de la GNR dedicada a escenarios de violencia extrema, negociación de crisis y rescate.',
    },
  },
  'pt-notp': {
    en: {
      mottoOrRole: 'Force protection & tactical recovery',
      mission: 'Air Police unit tasked with protecting air assets, securing forward bases, and supporting international air projection missions.',
    },
    es: {
      mottoOrRole: 'Protección de fuerza y búsqueda táctica',
      mission: 'Unidad de la Policía Aérea dedicada a la protección de medios aéreos, seguridad de bases avanzadas y misiones internacionales.',
    },
  },
  'br-bope': {
    en: {
      mottoOrRole: 'Faca na Caveira (Knife in the Skull)',
      mission: 'Elite urban police unit of Rio de Janeiro (PMERJ), specialized in hostage rescue, high-risk raids, and neutralizing severe threats.',
    },
    es: {
      mottoOrRole: 'Faca na Caveira',
      mission: 'Unidad policial de élite urbana de Río de Janeiro (PMERJ), especializada en rescate de rehenes e incursiones de alto riesgo.',
    },
  },
  'br-bfe': {
    en: {
      mottoOrRole: 'Special operations & jungle warfare',
      mission: 'Brings together Brazilian Army Special Forces and Commando Battalions for deep reconnaissance, counter-terrorism, and jungle ops.',
    },
    es: {
      mottoOrRole: 'Operaciones especiales y guerra en selva',
      mission: 'Reúne los Batallones de Fuerzas Especiales y Comandos del Ejército brasileño en reconocimiento profundo, contraterrorismo y selva.',
    },
  },
  'br-grumec': {
    en: {
      mottoOrRole: 'Maritime infiltration & amphibious combat',
      mission: 'Brazilian Navy elite naval unit specializing in platform recapture, sabotage, combat diving, and riverine/maritime operations.',
    },
    es: {
      mottoOrRole: 'Infiltración marítima y combate anfibio',
      mission: 'Unidad naval de élite de la Marina de Brasil, especializada en buceo de combate, sabotaje y operaciones en ríos y mares.',
    },
  },
  'br-parasar': {
    en: {
      mottoOrRole: 'So that others may live',
      mission: 'Specialized in combat search and rescue (CSAR), aircrew recovery, airborne infiltration, and special operations support.',
    },
    es: {
      mottoOrRole: 'Para que otros puedan vivir',
      mission: 'Especializado en búsqueda y rescate en combate (CSAR), recuperación de tripulaciones e infiltración aerotransportada.',
    },
  },
  'es-geo': {
    en: {
      mottoOrRole: 'Counter-terrorism & hostage rescue',
      mission: 'Top tactical unit of Spain’s Policía Nacional, tasked with hostage rescue, embassy protection, and operations against terrorism and organized crime.',
    },
    es: {
      mottoOrRole: 'Contraterrorismo y rescate de rehenes',
      mission: 'Unidad táctica de élite de la Policía Nacional española, encargada de rescate de rehenes, protección de embajadas y lucha antiterrorista.',
    },
  },
  'es-uei': {
    en: {
      mottoOrRole: 'Special intervention & severe crises',
      mission: 'Rapid intervention unit of the Guardia Civil prepared for kidnappings, armed assaults, maritime ops, and critical infrastructure protection.',
    },
    es: {
      mottoOrRole: 'Intervención especial y crisis graves',
      mission: 'Fuerza de intervención rápida de la Guardia Civil preparada para secuestros, asaltos armados, operaciones marítimas e infraestructuras críticas.',
    },
  },
  'es-moe': {
    en: {
      mottoOrRole: 'Guerrilleros · Direct action & recon',
      mission: 'Joint special operations command of Spain’s Army (based in Alicante), capable of strategic missions in any theater of operations.',
    },
    es: {
      mottoOrRole: 'Guerrilleros · Acción directa y reconocimiento',
      mission: 'Mando conjunto de operaciones especiales del Ejército de Tierra (base en Alicante), con capacidad para misiones estratégicas en cualquier teatro.',
    },
  },
  'us-seals': {
    en: {
      mottoOrRole: 'The Only Easy Day Was Yesterday',
      mission: 'U.S. Navy special operations force (Sea, Air, and Land), specializing in maritime counterterrorism, special recon and direct action.',
    },
    es: {
      mottoOrRole: 'The Only Easy Day Was Yesterday',
      mission: 'Fuerza de operaciones especiales de la Armada de EE. UU. (Mar, Aire y Tierra), centrada en contraterrorismo marítimo y acción directa.',
    },
  },
  'us-green-berets': {
    en: {
      mottoOrRole: 'De Oppresso Liber',
      mission: 'U.S. Army Special Forces focused on unconventional warfare, foreign internal defense, deep reconnaissance and direct action.',
    },
    es: {
      mottoOrRole: 'De Oppresso Liber',
      mission: 'Fuerzas Especiales del Ejército de EE. UU. dedicadas a guerra no convencional, reconocimiento profundo y acción directa.',
    },
  },
  'us-rangers': {
    en: {
      mottoOrRole: 'Rangers Lead the Way',
      mission: 'Premier light infantry special operations regiment of the U.S. Army, specializing in airfield seizures and rapid direct-action raids.',
    },
    es: {
      mottoOrRole: 'Rangers Lead the Way',
      mission: 'Regimiento de infantería ligera de operaciones especiales del Ejército de EE. UU., especializado en asaltos rápidos y toma de aeródromos.',
    },
  },
  'us-marsoc': {
    en: {
      mottoOrRole: 'Semper Fidelis · Semper Fortis',
      mission: 'U.S. Marine Corps special operations command focusing on amphibious reconnaissance, counterterrorism and direct action.',
    },
    es: {
      mottoOrRole: 'Semper Fidelis · Semper Fortis',
      mission: 'Mando de operaciones especiales del Cuerpo de Marines de EE. UU., centrado en reconocimiento anfibio y acción directa.',
    },
  },
};

// --- Forces metadata ---
export const FORCE_TRANSLATIONS: Record<
  ForceId,
  LocalizedPair<{
    description: string;
    statuteNote: string;
    categoryLabels: Record<RankCategory, string>;
  }>
> = {
  exercito: {
    en: {
      description: 'Land branch of the Portuguese Armed Forces, structured in Officers, NCOs, and Enlisted with direct NATO (OF/OR) equivalence.',
      statuteNote: 'Military Statute (EMFAR) · NATO scale OF-10 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama terrestre de las Fuerzas Armadas portuguesas, estructurada en Oficiales, Suboficiales y Tropa con equivalencia directa OTAN (OF/OR).',
      statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  marinha: {
    en: {
      description: 'Naval branch of the Armed Forces. Officers hold naval titles and wear gold stripes with the traditional executive curl.',
      statuteNote: 'Military Statute (EMFAR) · NATO scale OF-10 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Ratings' },
    },
    es: {
      description: 'Rama naval de las Fuerzas Armadas. Los oficiales emplean títulos navales propios y galones dorados con la tradicional coca.',
      statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Marinería' },
    },
  },
  'forca-aerea': {
    en: {
      description: 'Air branch of the Armed Forces. Shares base rank names with the Army, distinguished by blue-grey backing and winged chevrons.',
      statuteNote: 'Military Statute (EMFAR) · NATO scale OF-10 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama aérea de las Fuerzas Armadas. Comparte la nomenclatura base con el Ejército, con base gris azulada y divisas aladas.',
      statuteNote: 'Estatuto Militar (EMFAR) · Escala OTAN OF-10 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  psp: {
    en: {
      description: 'Civil security force responsible for urban policing. Organized into Police Officers, Chiefs, and Agents.',
      statuteNote: 'Civil status · Approximate protocol equivalence with the Armed Forces.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Chiefs', pracas: 'Agents' },
    },
    es: {
      description: 'Fuerza de seguridad civil con competencia urbana. Organizada en Oficiales de Policía, Jefes y Agentes.',
      statuteNote: 'Naturaleza civil · Equivalencias protocolarias aproximadas.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Jefes', pracas: 'Agentes' },
    },
  },
  gnr: {
    en: {
      description: 'Security force of military nature. Follows the traditional military hierarchy adapted for policing, with Officers, NCOs, and Guards.',
      statuteNote: 'GNR Military Statute · Structure equivalent to the Army.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Guards' },
    },
    es: {
      description: 'Fuerza de seguridad de naturaleza militar. Sigue la jerarquía militar tradicional adaptada a la misión policial.',
      statuteNote: 'Estatuto Militar de la GNR · Equivalente al Ejército.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Guardias' },
    },
  },
  'bombeiros-sapadores': {
    en: {
      description: 'Municipal professional fire brigades with a linear technical career (Sapador, Subchefe, Chefe) plus Regiment/Battalion Command.',
      statuteNote: 'Civil technical career (DL 106/2002) · Approximate visual alignment.',
      categoryLabels: { oficiais: 'Command', sargentos: 'Supervisors', pracas: 'Firefighters' },
    },
    es: {
      description: 'Cuerpos profesionales municipales de bomberos con carrera técnica lineal y cargos de mando de regimiento o batallón.',
      statuteNote: 'Carrera técnica civil (DL 106/2002) · Alineación visual aproximada.',
      categoryLabels: { oficiais: 'Mando', sargentos: 'Jefaturas', pracas: 'Zapadores' },
    },
  },
  'protecao-civil': {
    en: {
      description: 'National Authority for Emergency and Civil Protection, coordinating national, regional, and sub-regional rescue operations and the FEPC.',
      statuteNote: 'Operational command structure (SCOS) · Distinct from military ranks.',
      categoryLabels: { oficiais: 'Operational Command', sargentos: 'Coordination / Chief', pracas: 'FEPC Operatives' },
    },
    es: {
      description: 'Autoridad Nacional de Emergencia y Protección Civil, encargada de coordinar operaciones de socorro y la Fuerza Especial (FEPC).',
      statuteNote: 'Estructura de mando operativo (SCOS) · Distinta de los rangos militares.',
      categoryLabels: { oficiais: 'Mando Operativo', sargentos: 'Coordinación', pracas: 'Operativos FEPC' },
    },
  },
  'exercito-brasileiro': {
    en: {
      description: 'Land branch of Brazil’s Armed Forces, including elite Special Forces and Commando units under the Brazilian Military Statute.',
      statuteNote: 'Brazil · Military Statute (Law 6.880/1980).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'WO / NCOs', pracas: 'Corporals / Privates' },
    },
    es: {
      description: 'Rama terrestre de las Fuerzas Armadas de Brasil, incluidas las tropas de élite (Fuerzas Especiales y Comandos).',
      statuteNote: 'Brasil · Estatuto de los Militares (Ley 6.880/1980).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Subten./Sargentos', pracas: 'Cabos/Soldados' },
    },
  },
  'bope-br': {
    en: {
      description: 'Special Police Operations Battalion of Rio de Janeiro (PMERJ). Iconic Brazilian tactical unit known for its black uniform and skull insignia.',
      statuteNote: 'Brazil · Military Police Hierarchy (PMERJ).',
      categoryLabels: { oficiais: 'PM Officers', sargentos: 'WO / NCOs', pracas: 'PM Enlisted' },
    },
    es: {
      description: 'Batallón de Operaciones Policiales Especiales de Río de Janeiro (PMERJ), célebre por su uniforme negro e insignia de la calavera.',
      statuteNote: 'Brasil · Jerarquía de la Policía Militar (PMERJ).',
      categoryLabels: { oficiais: 'Oficiales PM', sargentos: 'Subten./Sargentos', pracas: 'Tropa PM' },
    },
  },
  'policia-judiciaria': {
    en: {
      description: 'Portugal’s senior criminal investigation police, focused on serious, organized, financial crime, and counter-terrorism.',
      statuteNote: 'Special criminal investigation career · Approximate functional match.',
      categoryLabels: { oficiais: 'Direction / Coord.', sargentos: 'Chief Inspector', pracas: 'Inspectors' },
    },
    es: {
      description: 'Cuerpo superior de policía criminal de Portugal, dedicado a la investigación de delincuencia grave, organizada y terrorismo.',
      statuteNote: 'Carrera especial de investigación criminal · Equivalencia funcional aproximada.',
      categoryLabels: { oficiais: 'Dirección / Coord.', sargentos: 'Inspector Jefe', pracas: 'Inspectores' },
    },
  },
  'policia-maritima': {
    en: {
      description: 'Police force integrated in the National Maritime Authority, policing coasts, rivers, and maritime zones under Portuguese jurisdiction.',
      statuteNote: 'National Maritime Authority · Distinct rank structure.',
      categoryLabels: { oficiais: 'Command / Inspectors', sargentos: 'Supervisors', pracas: 'Agents' },
    },
    es: {
      description: 'Fuerza policial integrada en la Autoridad Marítima Nacional, responsable de la vigilancia costera, fluvial y marítima.',
      statuteNote: 'Autoridad Marítima Nacional · Escala jerárquica propia.',
      categoryLabels: { oficiais: 'Mando / Inspectores', sargentos: 'Jefaturas', pracas: 'Agentes' },
    },
  },
  'marinha-br': {
    en: {
      description: 'Brazilian Navy, including the Marine Corps and GRUMEC combat divers, a reference in amphibious and special operations.',
      statuteNote: 'Brazil · Military Statute (Law 6.880/1980).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'WO / NCOs', pracas: 'Corporals / Sailors' },
    },
    es: {
      description: 'Fuerza naval de Brasil, que integra el Cuerpo de Infantería de Marina y GRUMEC, referente en operaciones anfibias y especiales.',
      statuteNote: 'Brasil · Estatuto de los Militares (Ley 6.880/1980).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Subof./Sargentos', pracas: 'Cabos/Marineros' },
    },
  },
  'fab-br': {
    en: {
      description: 'Brazilian Air Force, including the PARA-SAR airborne rescue squadron for combat search, rescue, and special operations.',
      statuteNote: 'Brazil · Military Statute (Law 6.880/1980).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'WO / NCOs', pracas: 'Corporals / Airmen' },
    },
    es: {
      description: 'Rama aérea de las Fuerzas Armadas Brasileñas, incluyendo el escuadrón PARA-SAR de rescate y operaciones especiales.',
      statuteNote: 'Brasil · Estatuto de los Militares (Ley 6.880/1980).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Subof./Sargentos', pracas: 'Cabos/Soldados' },
    },
  },
  'guardia-civil-es': {
    en: {
      description: 'Spanish security corps of military nature — direct counterpart to Portugal’s GNR. Includes elite units like UEI.',
      statuteNote: 'Spain · Armed institute of military nature.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Corporals / Guards' },
    },
    es: {
      description: 'Cuerpo de seguridad español de naturaleza militar — homólogo directo de la GNR portuguesa. Incluye la unidad de élite UEI.',
      statuteNote: 'España · Instituto armado de naturaleza militar.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Cabos / Guardias' },
    },
  },
  'policia-nacional-es': {
    en: {
      description: 'Spain’s urban civil police force — direct equivalent to Portugal’s PSP. Includes the renowned GEO tactical unit.',
      statuteNote: 'Spain · National Police Corps (civil nature).',
      categoryLabels: { oficiais: 'Senior / Exec. Scale', sargentos: 'Sub-inspection', pracas: 'Basic Scale' },
    },
    es: {
      description: 'Fuerza de seguridad civil urbana de España — equivalente directa a la PSP. Incluye el célebre GEO (Grupo Especial de Operaciones).',
      statuteNote: 'España · Cuerpo Nacional de Policía (naturaleza civil).',
      categoryLabels: { oficiais: 'Escala Sup. / Ejec.', sargentos: 'Subinspección', pracas: 'Escala Básica' },
    },
  },
  'ejercito-tierra-es': {
    en: {
      description: 'Land branch of the Spanish Armed Forces, including the Spanish Legion and MOE. Aligned with NATO (OF/OR) codes.',
      statuteNote: 'Spain · Armed Forces · NATO scale OF-10 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama terrestre de las Fuerzas Armadas españolas, con la Legión y el Mando de Operaciones Especiales (MOE). Escala OTAN (OF/OR).',
      statuteNote: 'España · Fuerzas Armadas · Escala OTAN OF-10 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'us-army': {
    en: {
      description: 'Land service branch of the U.S. Armed Forces, including Rangers, Green Berets and Delta Force. Aligned with O/E pay grades and NATO codes.',
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / E-1–E-9 (NATO OF/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs (Sgt)', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama terrestre de las Fuerzas Armadas de EE. UU., incluyendo Rangers, Boinas Verdes y Delta Force. Escalas O/E y códigos OTAN.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales (NCO)', pracas: 'Tropa (Enlisted)' },
    },
  },
  'us-navy': {
    en: {
      description: 'Naval service branch of the United States, home to Naval Special Warfare (Navy SEALs). Distinct naval officer ranks and gold sleeve stripes.',
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / E-1–E-9 (NATO OF/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Petty / Chief', pracas: 'Seamen' },
    },
    es: {
      description: 'Armada de los Estados Unidos, hogar de los Navy SEALs. Emplea denominaciones navales propias y galones dorados.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Petty / Chief', pracas: 'Marinería' },
    },
  },
  'us-air-force': {
    en: {
      description: 'Aerial service branch of the U.S. Armed Forces, including Pararescue (PJs) and Combat Controllers.',
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / E-1–E-9 (NATO OF/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs / SNCOs', pracas: 'Airmen' },
    },
    es: {
      description: 'Rama aérea de las Fuerzas Armadas de EE. UU., incluyendo Pararescue (PJs) y Controladores de Combate.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'NCOs / SNCOs', pracas: 'Aviadores' },
    },
  },
  'us-marines': {
    en: {
      description: 'United States Marine Corps (MARSOC / Force Recon), rapid-response amphibious force within the Department of the Navy. Motto: Semper Fidelis.',
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / E-1–E-9 (NATO OF/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs / SNCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Cuerpo de Marines de EE. UU. (MARSOC / Force Recon), fuerza anfibia de respuesta rápida. Lema: Semper Fidelis.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'NCOs / SNCOs', pracas: 'Tropa' },
    },
  },
};

// --- Community links subtitles ---
export const COMMUNITY_SUBTITLE_TRANSLATIONS: Record<
  CommunityLinkItem['id'],
  LocalizedPair<string>
> = {
  goe: { en: 'Facebook · Community & updates', es: 'Facebook · Comunidad y novedades' },
  fbgrupo: { en: 'Facebook · Community group', es: 'Facebook · Grupo de la comunidad' },
  quartel: { en: 'Messenger · News & content', es: 'Messenger · Novedades y contenidos' },
  tiktok: { en: '@g.o.e.tuga · Videos about ranks', es: '@g.o.e.tuga · Vídeos sobre rangos' },
  discord: { en: 'Discord · Our Gaming base & community', es: 'Discord · Nuestra base Gaming y comunidad' },
  github: { en: 'Source code & technical feedback', es: 'Código fuente y sugerencias técnicas' },
};

// --- Achievements ---
export const ACHIEVEMENT_TRANSLATIONS: Record<
  string,
  LocalizedPair<{ title: string; description: string; unit?: string }>
> = {
  'first-quiz': {
    en: { title: 'Baptism of Fire', description: 'Complete your first Quiz round.', unit: 'round' },
    es: { title: 'Bautismo de Fuego', description: 'Completa tu primera ronda de Quiz.', unit: 'ronda' },
  },
  'streak-10': {
    en: { title: 'Sharpshooter', description: 'Get 10 questions right in a row in the Quiz.', unit: 'in a row' },
    es: { title: 'Puntería Certera', description: 'Acierta 10 preguntas seguidas en el Quiz.', unit: 'seguidas' },
  },
  'perfect-round': {
    en: { title: 'Perfect Score', description: 'Score 10/10 in Insignia or Equivalences.' },
    es: { title: 'Nota Máxima', description: 'Logra 10/10 en Insignias o Equivalencias.' },
  },
  'superior-master': {
    en: { title: 'Eye for Command', description: 'Score 8/10 or higher in «Which is higher?».' },
    es: { title: 'Ojo de Mando', description: 'Logra 8/10 o más en «¿Cuál es superior?».' },
  },
  'sudden-15': {
    en: { title: 'Survivor', description: 'Reach 15 consecutive right answers in Sudden Death.' },
    es: { title: 'Superviviente', description: 'Alcanza 15 aciertos seguidos en Muerte Súbita.' },
  },
  'time-12': {
    en: { title: 'Lightning', description: 'Identify 12 ranks in 60 seconds.' },
    es: { title: 'Relámpago', description: 'Acierta 12 rangos en 60 segundos.' },
  },
  'daily-7': {
    en: { title: 'Daily Discipline', description: 'Maintain a 7-day streak in the Daily Challenge.', unit: 'days' },
    es: { title: 'Disciplina Diaria', description: 'Mantén 7 días seguidos en el Reto diario.', unit: 'días' },
  },
  'collector-10': {
    en: { title: 'Collector', description: 'Save 10 or more ranks to Favorites.' },
    es: { title: 'Coleccionista', description: 'Guarda 10 o más rangos en Favoritos.' },
  },
  'veteran-100': {
    en: { title: 'Veteran', description: 'Reach 100 correct answers in the Quiz.' },
    es: { title: 'Veterano', description: 'Acumula 100 respuestas correctas en el Quiz.' },
  },
};

// --- Rank subCategory & note translations ---
const SUBCATEGORY_MAP: Record<string, LocalizedPair<string>> = {
  'Dignidade Honorífica': { en: 'Honorary Dignity', es: 'Dignidad Honorífica' },
  'Oficial General': { en: 'General Officer', es: 'Oficial General' },
  'Oficial Superior': { en: 'Senior Officer', es: 'Oficial Superior' },
  'Capitão': { en: 'Captain', es: 'Capitán' },
  'Oficial Subalterno': { en: 'Junior Officer', es: 'Oficial Subalterno' },
  'Em Formação': { en: 'In Training', es: 'En Formación' },
  'Sargento': { en: 'NCO / Sergeant', es: 'Suboficial / Sargento' },
  'Sargento (RC/RV)': { en: 'NCO (Contract/Volunteer)', es: 'Suboficial (RC/RV)' },
  'Praça': { en: 'Enlisted', es: 'Tropa / Marinería' },
  'Oficial Intermediário': { en: 'Intermediate Officer', es: 'Oficial Intermedio' },
  'Sargento (RC)': { en: 'NCO (Contract)', es: 'Suboficial (RC)' },
  'Direção Nacional': { en: 'National Direction', es: 'Dirección Nacional' },
  'Oficial Intermédio': { en: 'Intermediate Officer', es: 'Oficial Intermedio' },
  'Chefe de Polícia': { en: 'Police Chief', es: 'Jefe de Policía' },
  'Agente de Polícia': { en: 'Police Agent', es: 'Agente de Policía' },
  'Guarda': { en: 'Guard', es: 'Guardia' },
  'Comando Superior': { en: 'Senior Command', es: 'Mando Superior' },
  'Comando Operacional': { en: 'Operational Command', es: 'Mando Operativo' },
  'Chefia': { en: 'Supervisor', es: 'Jefatura' },
  'Subchefia': { en: 'Deputy Supervisor', es: 'Subjefatura' },
  'Execução': { en: 'Operational', es: 'Ejecución' },
  'Comando Nacional': { en: 'National Command', es: 'Mando Nacional' },
  'Comando Regional': { en: 'Regional Command', es: 'Mando Regional' },
  'Comando Sub-Regional': { en: 'Sub-Regional Command', es: 'Mando Subregional' },
  'Nível Municipal': { en: 'Municipal Level', es: 'Nivel Municipal' },
  'Força Especial': { en: 'Special Force', es: 'Fuerza Especial' },
  'Oficial General (Guerra)': { en: 'General Officer (Wartime)', es: 'Oficial General (Guerra)' },
  'Praça Especial': { en: 'Officer Candidate', es: 'Cadete / Aspirante' },
  'Praça Graduado': { en: 'Senior Enlisted', es: 'Tropa Graduada' },
  'Graduado': { en: 'Senior Enlisted', es: 'Graduado' },
  'Oficial Superior · Comando': { en: 'Senior Officer · Command', es: 'Oficial Superior · Mando' },
  'Oficial Superior · Comandante': { en: 'Senior Officer · Commander', es: 'Oficial Superior · Comandante' },
  'Direção Superior': { en: 'Senior Direction', es: 'Dirección Superior' },
  'Direção de Investigação': { en: 'Investigation Direction', es: 'Dirección de Investigación' },
  'Coordenação': { en: 'Coordination', es: 'Coordinación' },
  'Chefia Operacional': { en: 'Operational Lead', es: 'Jefatura Operativa' },
  'Investigação Criminal': { en: 'Criminal Investigation', es: 'Investigación Criminal' },
  'Formação / Estágio': { en: 'Training / Probation', es: 'Formación / Prácticas' },
  'Oficial / Inspetor': { en: 'Officer / Inspector', es: 'Oficial / Inspector' },
  'Agente': { en: 'Agent', es: 'Agente' },
  'Oficial': { en: 'Officer', es: 'Oficial' },
  'Suboficial': { en: 'NCO', es: 'Suboficial' },
  'Cabo y Guardia': { en: 'Corporal & Guard', es: 'Cabo y Guardia' },
  'Escala Superior': { en: 'Senior Scale', es: 'Escala Superior' },
  'Escala Ejecutiva': { en: 'Executive Scale', es: 'Escala Ejecutiva' },
  'Escala de Subinspección': { en: 'Sub-inspection Scale', es: 'Escala de Subinspección' },
  'Escala Básica': { en: 'Basic Scale', es: 'Escala Básica' },
  'Dignidade Suprema': { en: 'Supreme Dignity', es: 'Dignidad Suprema' },
  'Tropa': { en: 'Enlisted', es: 'Tropa' },
};

const RANK_NOTE_MAP: Record<string, LocalizedPair<string>> = {
  'Dignidade honorífica sem provimento corrente.': {
    en: 'Honorary rank with no current active appointments.',
    es: 'Dignidad honorífica sin provisión activa actual.',
  },
  'Cargo de direção superior (natureza civil).': {
    en: 'Senior leadership position (civil status).',
    es: 'Cargo de dirección superior (naturaleza civil).',
  },
  'Cargo operacional civil (ANEPC), distinto de patente militar.': {
    en: 'Civil operational role (ANEPC), distinct from a military rank.',
    es: 'Cargo operativo civil (ANEPC), distinto de un rango militar.',
  },
  'Brasil · Hierarquia EB (previsto em estado de guerra).': {
    en: 'Brazil · Army hierarchy (reserved for wartime).',
    es: 'Brasil · Jerarquía EB (previsto en estado de guerra).',
  },
  'Exército Brasileiro (EB) · 4 estrelas.': {
    en: 'Brazilian Army (EB) · 4 stars.',
    es: 'Ejército Brasileño (EB) · 4 estrellas.',
  },
  'Exército Brasileiro (EB) · 3 estrelas.': {
    en: 'Brazilian Army (EB) · 3 stars.',
    es: 'Ejército Brasileño (EB) · 3 estrellas.',
  },
  'Exército Brasileiro (EB) · 2 estrelas.': {
    en: 'Brazilian Army (EB) · 2 stars.',
    es: 'Ejército Brasileño (EB) · 2 estrellas.',
  },
  'Também presente nas Forças Especiais / Comandos do EB.': {
    en: 'Also present in Brazilian Army Special Forces / Commandos.',
    es: 'También presente en las Fuerzas Especiales / Comandos del EB.',
  },
  'No Brasil, o 1.º Batalhão de Forças Especiais é comandado por Ten-Cel.': {
    en: 'In Brazil, the 1st Special Forces Battalion is commanded by a Lt. Col.',
    es: 'En Brasil, el 1.er Batallón de Fuerzas Especiales lo manda un Teniente Coronel.',
  },
  'BOPE (PMERJ) · Farda preta e insígnia da Caveira.': {
    en: 'BOPE (PMERJ) · Black uniform and Skull insignia.',
    es: 'BOPE (PMERJ) · Uniforme negro e insignia de la calavera.',
  },
  'Tradicionalmente comanda o batalhão BOPE da PMERJ.': {
    en: 'Traditionally commands the BOPE battalion (PMERJ).',
    es: 'Tradicionalmente manda el batallón BOPE de la PMERJ.',
  },
  'Cargo de direção superior na estrutura da PJ.': {
    en: 'Senior leadership role within PJ.',
    es: 'Cargo de dirección superior en la estructura de la PJ.',
  },
  'Congénere espanhola da GNR portuguesa.': {
    en: 'Spanish counterpart to Portugal’s GNR.',
    es: 'Homóloga española de la GNR portuguesa.',
  },
  'Congénere espanhola da PSP (integra o GEO, equivalente ao GOE).': {
    en: 'Spanish counterpart to Portugal’s PSP (includes GEO, equivalent to GOE).',
    es: 'Homóloga española de la PSP (integra el GEO, equivalente al GOE).',
  },
};

export function localizeSubCategory(sub: string, lang: AppLanguage): string {
  if (lang === 'pt') return sub;
  return SUBCATEGORY_MAP[sub]?.[lang] ?? sub;
}

export function localizeRankNote(note: string, lang: AppLanguage): string {
  if (lang === 'pt') return note;
  return RANK_NOTE_MAP[note]?.[lang] ?? note;
}

export function localizeForce(
  forceId: ForceId,
  lang: AppLanguage,
  fallback: {
    description: string;
    statuteNote: string;
    categoryLabels: Record<RankCategory, string>;
  }
) {
  if (lang === 'pt') return fallback;
  return FORCE_TRANSLATIONS[forceId]?.[lang] ?? fallback;
}

export function localizeCommunitySubtitle(
  id: CommunityLinkItem['id'],
  lang: AppLanguage,
  fallback: string
): string {
  if (lang === 'pt') return fallback;
  return COMMUNITY_SUBTITLE_TRANSLATIONS[id]?.[lang] ?? fallback;
}

export function localizeColorLabel(
  id: ColorFilterId,
  lang: AppLanguage,
  fallback: string
): string {
  if (lang === 'pt') return fallback;
  return COLOR_FILTER_LABELS[id]?.[lang] ?? fallback;
}

export function localizeStyleLabel(
  id: 'all' | Rank['insignia']['style'],
  lang: AppLanguage,
  fallback: string
): string {
  if (lang === 'pt') return fallback;
  return STYLE_FILTER_LABELS[id]?.[lang] ?? fallback;
}

export function localizeEmblemLabel(
  id: EmblemFilterId,
  lang: AppLanguage,
  fallback: string
): string {
  if (lang === 'pt') return fallback;
  return EMBLEM_FILTER_LABELS[id]?.[lang] ?? fallback;
}

export function localizeChangelogEntries(
  entries: ChangelogEntry[],
  lang: AppLanguage
): ChangelogEntry[] {
  if (lang === 'pt') return entries;
  const dateLabels: Record<AppLanguage, Record<string, string>> = {
    pt: {},
    en: {
      'Versão estável': 'Stable release',
      'Versão anterior': 'Previous version',
      'Atualização atual': 'Current release',
      'Atualização anterior': 'Previous update',
      'Versão base': 'Base release',
    },
    es: {
      'Versão estável': 'Versión estable',
      'Versão anterior': 'Versión anterior',
      'Atualização atual': 'Actualización actual',
      'Atualização anterior': 'Actualización anterior',
      'Versão base': 'Versión base',
    },
  };
  const overrides: Record<string, LocalizedPair<{ title: string; highlights: string[] }>> = {
    '3.3.0': {
      en: {
        title: 'Optics (MOA/MRAD), Exam Checklist, Pack Bonus Rewards, Polls & Auto Step Sensor',
        highlights: [
          '🎯 New offline «Optics (MOA / MRAD)» tool: interactive target, angular conversion and click calculation for elevation and windage (sport shooting, airsoft and legal optics).',
          '✅ New offline «Exam Prep Checklist» in Tools for GNR, PSP and Armed Forces, with progress bar, personal reminders and local storage persistence.',
          '🏆 Community Pack expanded with 4 bonus rewards unlocked by Quiz & Daily Challenge progress: «Bravo Zulu» (10/10), «Veterano» (50 correct), «Foco 7D» (7-day streak) stickers and «Insígnia de Honra» wallpaper (25 correct).',
          '📊 Two new open community polls: next country/force to add and next GIF & Sticker phrases.',
          '👟 Step counter now starts automatically on Android (when a motion sensor is present and not manually paused), with a quick tip for iPhone added to the initial notice modal.',
          '🧭 Browser links open directly on the Android install guide with a quick «Explore Ranks» shortcut, the «Independent and Unofficial Project» notice starts expanded in About, and the G.O.E Facebook count is updated to 20,402 followers.',
          '🔗 App copy, PWA manifest and link-share previews (`index.html`) synced to 313 ranks, 20 structures and 4 countries (Portugal, Brazil, Spain and United States).',
        ],
      },
      es: {
        title: 'Óptica (MOA/MRAD), Checklist de Oposiciones, Extras del Pack, Encuestas y Pasos Automáticos',
        highlights: [
          '🎯 Nueva herramienta offline «Óptica (MOA / MRAD)»: diana interactiva, conversión angular y cálculo de clics en elevación y deriva (tiro deportivo, airsoft y ópticas legales).',
          '✅ Nueva «Checklist de Oposiciones» offline en Herramientas para GNR, PSP y Fuerzas Armadas, con barra de progreso, recordatorios personales y guardado local.',
          '🏆 Pack de la Comunidad ampliado con 4 recompensas extra desbloqueadas con el progreso del Quiz y Desafío Diario: stickers «Bravo Zulu» (10/10), «Veterano» (50 aciertos), «Foco 7D» (racha de 7 días) y fondo «Insígnia de Honra» (25 aciertos).',
          '📊 Dos nuevas encuestas comunitarias abiertas: próximo país/fuerza a añadir y próximas frases para GIFs y Stickers.',
          '👟 El contador de pasos ahora se activa automáticamente en Android (si hay sensor y no está en pausa manual), con un consejo rápido para iPhone en el aviso inicial.',
          '🧭 Los enlaces del navegador abren directamente la guía de Android con acceso rápido «Explorar Rangos», el aviso de proyecto independiente empieza expandido en Acerca de y la página G.O.E se actualiza a 20.402 seguidores.',
          '🔗 Textos de la app, manifiesto PWA y vista previa al compartir (`index.html`) sincronizados con 313 rangos, 20 estructuras y 4 países (Portugal, Brasil, España y Estados Unidos).',
        ],
      },
    },
    '3.2.0': {
      en: {
        title: 'United States (20 forces / 313 ranks), Tactical Bar, Community Pack & Minimizable UI',
        highlights: [
          '🇺🇸 United States added (+4 branches, 79 ranks): US Army, US Navy, US Air Force and US Marines — plus special units (Navy SEALs, Green Berets, Rangers and MARSOC), bringing the total to 20 structures and 313 ranks.',
          'New compact tactical top bar (visible on every tab): compass (degrees, NATO mils & manual mode), daily step counter (km & kcal), live weather (Open-Meteo with optional GPS & offline cache) and local clock.',
          'New «Community Pack» in Tools (exclusive to installed PWA): 6 original animated stickers (.gif & transparent .png) and 3 vertical wallpapers (1080×1920).',
          'Cleaner minimizable layout across the whole app: legal notices, descriptions, 20 forces (and each country), ephemeris, comparison bands, older polls, stats, profile, older versions and tutorial sections now start collapsed.',
          'Interactive mobile bottom-bar swipe tutorial, dismissible swipe tooltip, gold edge scroll arrows and compact «Polls» label on mobile.',
          'Floating unofficial-project notice modal on entry (with direct shortcut to Community Pack), anonymous statistics opt-out toggle in About and guidance notes for tools.',
          'G.O.E Facebook page follower count updated to 20,402 followers.',
        ],
      },
      es: {
        title: 'Estados Unidos (20 fuerzas / 313 rangos), Barra Táctica, Pack Comunidad y UI Minimizable',
        highlights: [
          '🇺🇸 Estados Unidos añadidos (+4 ramas, 79 rangos): US Army, US Navy, US Air Force y US Marines — con unidades especiales (Navy SEALs, Green Berets, Rangers y MARSOC), sumando 20 estructuras y 313 rangos.',
          'Nueva barra táctica compacta en la parte superior (visible en todas las pestañas): brújula (grados, mils OTAN y ajuste manual), contador de pasos diario (km y kcal), el tiempo (Open-Meteo con GPS opcional y caché offline) y reloj local.',
          'Nuevo «Pack Comunidad» en Herramientas (exclusivo de la app instalada): 6 stickers animados originales (.gif y .png transparente) y 3 fondos verticales (1080×1920).',
          'Diseño más limpio y minimizable en toda la app: aviso legal, descripción, 20 fuerzas (y cada país), efeméride, comparador, encuestas antiguas, estadísticas, perfil, novedades y tutorial comienzan plegados.',
          'Tutorial interactivo de la barra inferior deslizable, aviso flotante al inicio, flechas doradas en los bordes y etiqueta compacta «Encuestas» en móvil.',
          'Aviso flotante de proyecto independiente y no oficial al entrar (con acceso directo al Pack Comunidad), interruptor de estadísticas anónimas en Acerca de y notas orientativas.',
          'Contador de seguidores de la página G.O.E en Facebook actualizado a 20.402 seguidores.',
        ],
      },
    },
    '3.1.0': {
      en: {
        title: 'New «Tools» tab (7 offline modules) and «On This Day» Ephemeris',
        highlights: [
          'Physical Fitness Calculator (PAF) for Army, Navy, Air Force, GNR and PSP with indicative 0–20 score and Pass/Fail status.',
          'Portuguese Ribbon Rack & Decorations Simulator with automatic precedence sorting and PNG export.',
          'Offline Field Kit: NATO phonetic alphabet, audio Morse code, unit converter (knots, NM, feet, mils) and WGS84 coordinates (DMS/UTM).',
          'Instant dictionary of 55+ acronyms, visual Berets & Courses SVG guide, offline synthesized bugle calls and flag protocol.',
          'Exam Prep quiz mode and discreet «On This Day» historical milestone card on the Ranks tab.',
        ],
      },
      es: {
        title: 'Nueva pestaña «Herramientas» (7 módulos offline) y Efemérides «En este día»',
        highlights: [
          'Calculadora de Pruebas Físicas (PAF) para Ejército, Armada, Fuerza Aérea, GNR y PSP con estimación 0–20 y Apto/No apto.',
          'Simulador de pasadores y condecoraciones portuguesas con orden automático de precedencia y exportación PNG.',
          'Kit de terreno offline: alfabeto fonético OTAN, código Morse con audio, conversor de unidades y coordenadas WGS84 (DMS/UTM).',
          'Diccionario de 55+ siglas, guía visual de Boinas y Cursos (SVG), toques de clarín sintetizados y protocolo de banderas.',
          'Modo Estudio para oposiciones y tarjeta discreta de efemérides históricas en la pestaña Rangos.',
        ],
      },
    },
    '3.0.0': {
      en: {
        title: 'PostosPT v3.0 Stable — Complete PT / EN / ES & final polish',
        highlights: [
          'Official exit from Beta: all 16 forces, 234 ranks, offline PWA, Comparator, Quiz, Polls, Stats, Tutorial, and Changelog consolidated into stable v3.0.0.',
          'Complete multilingual coverage (PT / EN / ES) extended to tutorial phone mockups, NATO glossary, Protocol guide, Special Units, force descriptions, community links, achievements, rank sub-categories/notes, and release summary.',
          'Clean Android (Chrome) and iPhone (Safari) installation guide, automatic update toast, and full offline support.',
          'Official military rank titles and statutory wording stay authentic for historical rigor.',
        ],
      },
      es: {
        title: 'PostosPT v3.0 Estable — PT / EN / ES completo y pulido final',
        highlights: [
          'Salida oficial de fase Beta: las 16 fuerzas, 234 rangos, PWA offline, Comparador, Quiz, Encuestas, Estadísticas, Tutorial y Changelog consolidados en la v3.0.0 estable.',
          'Cobertura multilingüe completa (PT / EN / ES) ampliada a las ilustraciones del tutorial, glosario OTAN, guía de Protocolo, Unidades Especiales, descripciones de fuerzas, enlaces de comunidad, logros y subcategorías/notas.',
          'Guía de instalación verificada para Android (Chrome) y iPhone (Safari), aviso automático de actualización y soporte total sin conexión.',
          'Los títulos oficiales y textos reglamentarios de los rangos se mantienen auténticos por rigor histórico.',
        ],
      },
    },
    '2.9.0': {
      en: {
        title: 'App language switcher: Portuguese, English, and Spanish (PT / EN / ES)',
        highlights: [
          'Language selector added to the top bar (desktop & mobile) and Profile tab.',
          'Menus, tabs, filters, stats, polls, tutorial, glossary, and dynamic Quiz prompts adapt instantly.',
          'Preference saved automatically on device and 100% offline-compatible.',
        ],
      },
      es: {
        title: 'Selector de idioma: Portugués, Inglés y Español (PT / EN / ES)',
        highlights: [
          'Selector de idioma añadido en la barra superior (escritorio y móvil) y en la pestaña Perfil.',
          'Menús, pestañas, filtros, estadísticas, encuestas, tutorial, glosario y preguntas del Quiz se adaptan al instante.',
          'Preferencia guardada automáticamente en el dispositivo y 100% compatible sin conexión.',
        ],
      },
    },
    '2.8.0': {
      en: {
        title: 'Steel-blue icon, link clicks, Quiz by country, Special Units & sharing',
        highlights: [
          'Official app icon updated to tactical steel-blue with gold shield.',
          'Live anonymous click tracking for community links in Polls & Stats.',
          'Country filter in Quiz (All, PT, BR, ES) and «Challenge a friend» button.',
          'New «Units» tab in Glossary covering GOE, CTOE, DAE, CMD, GIOE, NOTP, BOPE, COTE, GRUMEC, PARA-SAR, GEO, UEI, and MOE.',
          'Vertical Stories share button added to the Comparator.',
        ],
      },
      es: {
        title: 'Icono azul acero, clics de enlaces, Quiz por país, Unidades Especiales y compartir',
        highlights: [
          'Icono oficial actualizado a azul acero táctico con escudo dorado.',
          'Conteo anónimo en vivo de clics en los enlaces de comunidad en Encuestas y Estadísticas.',
          'Filtro por país en el Quiz (Todos, PT, BR, ES) y botón «Desafiar a un amigo».',
          'Nueva pestaña «Unidades» en el Glosario con GOE, CTOE, DAE, CMD, GIOE, NOTP, BOPE, COTE, GRUMEC, PARA-SAR, GEO, UEI y MOE.',
          'Botón para compartir comparación en formato vertical (Stories).',
        ],
      },
    },
    '2.7.4': {
      en: {
        title: 'Tactical steel-blue theme and navigation reorder',
        highlights: [
          'App palette refined from olive green to tactical steel-blue with gold, emerald (BR), and burgundy (ES) accents.',
          'Navigation organized: Ranks · Compare · Quiz · Profile · Polls & Stats · Tutorial · Updates · About.',
        ],
      },
      es: {
        title: 'Tema azul acero táctico y reorganización de la navegación',
        highlights: [
          'Paleta actualizada a azul acero táctico con acentos dorados, esmeralda (BR) y burdeos (ES).',
          'Navegación organizada: Rangos · Comparar · Quiz · Perfil · Encuestas y Estadísticas · Tutorial · Novedades · Acerca de.',
        ],
      },
    },
    '2.7.3': {
      en: {
        title: 'Visits dashboard in Polls & Stats',
        highlights: [
          'Added 7-day visits KPI cards, interactive daily chart, error grid, and estimated country origin.',
        ],
      },
      es: {
        title: 'Panel de visitas en Encuestas y Estadísticas',
        highlights: [
          'Añadidos indicadores de 7 días, gráfico diario interactivo, cuadrícula de errores y origen estimado por país.',
        ],
      },
    },
    '2.7.2': {
      en: {
        title: 'Install banner and in-app browser detection',
        highlights: [
          'Dismissible install banner on the main tab with automatic detection of Facebook, Messenger, Instagram, and TikTok browsers.',
        ],
      },
      es: {
        title: 'Aviso de instalación y detección de navegador interno',
        highlights: [
          'Banner desplegable en la pestaña principal con detección automática de Facebook, Messenger, Instagram y TikTok.',
        ],
      },
    },
    '2.7.0': {
      en: {
        title: '7 new forces (Portugal, Brazil & Spain) — 16 structures & 234 ranks',
        highlights: [
          'Added PJ, Maritime Police, Brazilian Navy, FAB, Guardia Civil, Policía Nacional (GEO), and Ejército de Tierra.',
        ],
      },
      es: {
        title: '7 nuevas fuerzas (Portugal, Brasil y España) — 16 estructuras y 234 rangos',
        highlights: [
          'Añadidas PJ, Policía Marítima, Marina de Brasil, FAB, Guardia Civil, Policía Nacional (GEO) y Ejército de Tierra.',
        ],
      },
    },
  };

  return entries.map((entry) => {
    const ov = overrides[entry.version]?.[lang];
    return {
      version: entry.version,
      dateLabel: dateLabels[lang][entry.dateLabel] ?? entry.dateLabel,
      title: ov?.title ?? entry.title,
      highlights: ov?.highlights ?? entry.highlights,
    };
  });
}

const FEATURE_DIRECTORY_I18N: Record<'en' | 'es', FeatureDirectoryGroup[]> = {
  en: [
    {
      section: 'Ranks (Explore)',
      items: [
        'Cover banner with quick links to Facebook (G.O.E Page), TikTok (@g.o.e.tuga), and Discord Gaming base',
        'Country filter (All / Portugal / Brazil / Spain) with gold, emerald, and burgundy visual coding',
        'Global search by rank name, NATO code, role, or force',
        '16 structures: 9 in Portugal, 4 in Brazil, and 3 in Spain (234 ranks total)',
        'Category filters tailored to each institution plus Favorites filter',
        '«Which rank did I see?» visual identifier by color, element, and emblem',
        'Quick shortcut to NATO Glossary (OF/OR), Special Units, and Protocol guide',
      ],
    },
    {
      section: 'Rank Detail Sheet',
      items: [
        'Vector insignia with fullscreen zoom viewer',
        'Share vertical Stories card button',
        'Description, statutory note, and traditional form of address',
        'NATO code (or Civil / SCOS) and hierarchy position',
        'Clickable approximate equivalents in other forces',
        'Bookmark favorite and quick previous/next rank navigation',
      ],
    },
    {
      section: 'Compare Forces',
      items: [
        'Side-by-side comparison of 2 or 3 forces with PT / BR / ES flags',
        'Share vertical Stories comparison image',
        'Aligned across 6 hierarchical and protocol tiers',
        'Category filter (All, Officers, NCOs / Chiefs, Enlisted / Base)',
      ],
    },
    {
      section: 'Quiz & Study',
      items: [
        'Daily Challenge (same for everyone) with streak counter',
        'Filter by country (All / PT / BR / ES), force, and category',
        'Insignia → Rank, Equivalences, «Which is higher?», Sudden Death, and Time Attack (60s)',
        'Flashcards, Favorites Quiz, and Weak Spots review',
        'Optional sound effects and tactile haptics',
        'Share result card (Stories) and «Challenge a friend» button',
      ],
    },
    {
      section: 'Polls & Stats',
      items: [
        'Public live polls with vote counts and percentage bars',
        '7-day Visits dashboard with interactive chart, error grid, and estimated country origin',
        'Live community link click counters',
        'Anonymous voting (1 vote per device, no account required)',
        'Admin management panel for creating, closing, or editing polls',
      ],
    },
    {
      section: 'Profile, Language & Backup',
      items: [
        'Instant PT / EN / ES language selector persisted offline',
        '13-tier profile rank progression with shareable Stories card',
        '9 collectible achievements with progress bars',
        'Export/import backup code without creating an account',
        'Quiz sound/haptics toggles and local data reset',
      ],
    },
    {
      section: 'Tutorial, Updates & About',
      items: [
        'Step-by-step Android (Chrome) & iPhone (Safari) install guide with FAQ',
        'Manual update checker, version changelog, and full feature directory',
        'Project mission, independent disclaimer, community links, and install counter',
      ],
    },
    {
      section: 'PWA & Offline Mode',
      items: [
        'Installable home-screen app with quick shortcuts',
        'Full access to ranks, insignia, comparator, and quiz offline',
        'Automatic offline indicator and floating update toast',
      ],
    },
  ],
  es: [
    {
      section: 'Rangos (Explorar)',
      items: [
        'Portada con enlaces rápidos a Facebook (Página G.O.E), TikTok (@g.o.e.tuga) y Discord Base Gaming',
        'Filtro por país (Todos / Portugal / Brasil / España) con código visual dorado, esmeralda y burdeos',
        'Búsqueda global por nombre, código OTAN, función o fuerza',
        '16 estructuras: 9 de Portugal, 4 de Brasil y 3 de España (234 rangos en total)',
        'Filtros por categoría adaptados a cada institución y filtro de Favoritos',
        'Identificador visual «¿Qué rango vi?» por color, elemento y símbolo',
        'Acceso rápido al Glosario OTAN (OF/OR), Unidades Especiales y Protocolo',
      ],
    },
    {
      section: 'Ficha de detalle del rango',
      items: [
        'Insignia vectorial con visor en pantalla completa',
        'Botón para compartir tarjeta vertical (Stories)',
        'Descripción, nota adicional y tratamiento habitual',
        'Código OTAN (o Civil / SCOS) y posición jerárquica',
        'Equivalencias aproximadas clicables en otras fuerzas',
        'Guardar en favoritos y navegación rápida rango arriba/abajo',
      ],
    },
    {
      section: 'Comparar Fuerzas',
      items: [
        'Comparación lado a lado de 2 o 3 fuerzas con banderas PT / BR / ES',
        'Imagen vertical para compartir en Stories',
        'Agrupación en 6 escalones jerárquicos y protocolarios',
        'Filtro por categoría (Todo, Oficiales, Suboficiales / Jefes, Tropa / Base)',
      ],
    },
    {
      section: 'Quiz y Estudio',
      items: [
        'Reto diario (igual para todos) con contador de racha',
        'Filtro por país (Todos / PT / BR / ES), fuerza y categoría',
        'Insignia → Rango, Equivalencias, «¿Cuál es superior?», Muerte Súbita y Contrarreloj (60s)',
        'Flashcards, Quiz de Favoritos y repaso de puntos débiles',
        'Efectos sonoros y vibración táctil opcionales',
        'Compartir resultado (Stories) y botón «Desafiar a un amigo»',
      ],
    },
    {
      section: 'Encuestas y Estadísticas',
      items: [
        'Encuestas públicas con votos y barras de porcentaje en tiempo real',
        'Panel de visitas (7 días) con gráfico interactivo, errores y país estimado',
        'Conteo en vivo de clics en los enlaces de comunidad',
        'Votación anónima (1 voto por dispositivo, sin cuenta)',
        'Panel de administrador para crear, cerrar o editar encuestas',
      ],
    },
    {
      section: 'Perfil, Idioma y Copia de seguridad',
      items: [
        'Selector instantáneo PT / EN / ES guardado sin conexión',
        'Progresión de 13 niveles con tarjeta compartible (Stories)',
        '9 logros coleccionables con barra de progreso',
        'Exportar/importar código de respaldo sin crear cuenta',
        'Controles de sonido/vibración y reinicio de datos locales',
      ],
    },
    {
      section: 'Tutorial, Novedades y Acerca de',
      items: [
        'Guía visual paso a paso para Android (Chrome) e iPhone (Safari) con FAQ',
        'Buscador manual de actualizaciones, historial de versiones y directorio de funciones',
        'Objetivo del proyecto, aviso independiente, enlaces de comunidad y contador de instalaciones',
      ],
    },
    {
      section: 'PWA y Modo Offline',
      items: [
        'App instalable en la pantalla de inicio con accesos rápidos',
        'Acceso completo a rangos, insignias, comparador y quiz sin conexión',
        'Aviso automático de modo offline y notificación flotante de nueva versión',
      ],
    },
  ],
};

export function localizeFeatureDirectory(
  fallback: FeatureDirectoryGroup[],
  lang: AppLanguage
): FeatureDirectoryGroup[] {
  if (lang === 'pt') return fallback;
  return FEATURE_DIRECTORY_I18N[lang];
}
