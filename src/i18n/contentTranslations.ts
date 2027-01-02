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
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / W-1–W-5 / E-1–E-9 (NATO OF/WO/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs (Sgt)', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama terrestre de las Fuerzas Armadas de EE. UU., incluyendo Rangers, Boinas Verdes y Delta Force. Escalas O/W/E y códigos OTAN.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / W-1–W-5 / E-1–E-9 (OTAN OF/WO/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales (NCO)', pracas: 'Tropa (Enlisted)' },
    },
  },
  'us-navy': {
    en: {
      description: 'Naval service branch of the United States, home to Naval Special Warfare (Navy SEALs). Distinct naval officer ranks, Warrant Officers, and gold sleeve stripes.',
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / W-2–W-5 / E-1–E-9 (NATO OF/WO/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Petty / Chief', pracas: 'Seamen' },
    },
    es: {
      description: 'Armada de los Estados Unidos, hogar de los Navy SEALs. Emplea denominaciones navales propias, Warrant Officers y galones dorados.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / W-2–W-5 / E-1–E-9 (OTAN OF/WO/OR).',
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
      statuteNote: 'USA · U.S. Armed Forces · O-1–O-10 / W-1–W-5 / E-1–E-9 (NATO OF/WO/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs / SNCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Cuerpo de Marines de EE. UU. (MARSOC / Force Recon), fuerza anfibia de respuesta rápida. Lema: Semper Fidelis.',
      statuteNote: 'EE. UU. · Fuerzas Armadas · O-1–O-10 / W-1–W-5 / E-1–E-9 (OTAN OF/WO/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'NCOs / SNCOs', pracas: 'Tropa' },
    },
  },
  'us-coast-guard': {
    en: {
      description: 'U.S. maritime military service dedicated to coastal defense, search and rescue (SAR), maritime law enforcement, and MSRT tactical teams.',
      statuteNote: 'USA · U.S. Coast Guard · O-1–O-10 / E-1–E-9 (NATO OF/OR).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Petty / Chief', pracas: 'Seamen' },
    },
    es: {
      description: 'Servicio militar marítimo de EE. UU. dedicado a la seguridad costera, rescate (SAR), interdicción marítima y equipos tácticos MSRT.',
      statuteNote: 'EE. UU. · Guardia Costera · O-1–O-10 / E-1–E-9 (OTAN OF/OR).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Petty / Chief', pracas: 'Marinería' },
    },
  },
  'guarda-prisional': {
    en: {
      description: 'Portuguese Prison Guard Corps (DGRSP), responsible for prison security, inmate transport, and the tactical GISP unit.',
      statuteNote: 'Portugal · Civil security career · Functional equivalence.',
      categoryLabels: { oficiais: 'Command / Heads', sargentos: 'Chiefs', pracas: 'Guards' },
    },
    es: {
      description: 'Cuerpo de Guardia de Prisiones de Portugal (DGRSP), encargado de la seguridad penitenciaria y de la unidad táctica GISP.',
      statuteNote: 'Portugal · Seguridad penitenciaria · Equivalencia funcional.',
      categoryLabels: { oficiais: 'Mando / Comisarios', sargentos: 'Jefes', pracas: 'Guardias' },
    },
  },
  'bombeiros-voluntarios': {
    en: {
      description: 'Portuguese Volunteer Firefighters, structured into Command, Career, and Active Ranks supporting civil protection nationwide.',
      statuteNote: 'Portugal · Emergency & Civil Protection · Functional alignment.',
      categoryLabels: { oficiais: 'Command', sargentos: 'Officers / Sub-chiefs', pracas: 'Firefighters' },
    },
    es: {
      description: 'Bomberos Voluntarios de Portugal, estructurados en mando y carrera operativa al servicio de la protección civil.',
      statuteNote: 'Portugal · Emergencias y Protección Civil · Alineación funcional.',
      categoryLabels: { oficiais: 'Mando', sargentos: 'Subjefes', pracas: 'Bomberos' },
    },
  },
  'policia-federal-br': {
    en: {
      description: 'Brazilian Federal Police (PF), investigating federal crimes, border security, and home to the elite COT tactical command.',
      statuteNote: 'Brazil · Federal judicial police · Functional equivalence.',
      categoryLabels: { oficiais: 'Delegates / Directors', sargentos: 'Chiefs / Experts', pracas: 'Agents / Clerks' },
    },
    es: {
      description: 'Policía Federal de Brasil (PF), dedicada a delitos federales, fronteras y sede del comando táctico COT.',
      statuteNote: 'Brasil · Policía federal · Equivalencia funcional.',
      categoryLabels: { oficiais: 'Delegados / Dirección', sargentos: 'Jefes / Peritos', pracas: 'Agentes' },
    },
  },
  'prf-br': {
    en: {
      description: 'Brazilian Federal Highway Police (PRF), patrolling federal highways nationwide and deploying tactical GRR response groups.',
      statuteNote: 'Brazil · Federal highway police · Functional equivalence.',
      categoryLabels: { oficiais: 'Directors', sargentos: 'Superintendents / Inspectors', pracas: 'Officers' },
    },
    es: {
      description: 'Policía Federal de Carreteras de Brasil (PRF), encargada de la vigilancia vial federal y de los grupos tácticos GRR.',
      statuteNote: 'Brasil · Policía vial federal · Equivalencia funcional.',
      categoryLabels: { oficiais: 'Dirección', sargentos: 'Inspectores', pracas: 'Agentes' },
    },
  },
  'bombeiros-militar-br': {
    en: {
      description: 'Brazilian Military Fire Corps (CBM), state-level military emergency service responsible for firefighting, rescue, and civil defense.',
      statuteNote: 'Brazil · State military emergency service · Equivalent to PM hierarchy.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Sub-lieutenants / Sergeants', pracas: 'Enlisted' },
    },
    es: {
      description: 'Cuerpo de Bomberos Militar de Brasil (CBM), servicio militar estatal de extinción, rescate y defensa civil.',
      statuteNote: 'Brasil · Servicio militar estatal · Jerarquía equivalente a PM.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Subtenientes / Sargentos', pracas: 'Tropa' },
    },
  },
  'armada-es': {
    en: {
      description: 'Spanish Navy (Armada Española), including Marine Infantry and the elite FGNE special naval warfare force.',
      statuteNote: 'Spain · Armed Forces · NATO scale OF-10 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Sailors' },
    },
    es: {
      description: 'Armada Española, que integra la Infantería de Marina y la Fuerza de Guerra Naval Especial (FGNE).',
      statuteNote: 'España · Fuerzas Armadas · Escala OTAN OF-10 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Marinería' },
    },
  },
  'aire-es': {
    en: {
      description: 'Spanish Air and Space Force (Ejército del Aire y del Espacio), home to the EZAPAC paratrooper special operations squadron.',
      statuteNote: 'Spain · Armed Forces · NATO scale OF-10 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Ejército del Aire y del Espacio de España, hogar del escuadrón de operaciones especiales EZAPAC.',
      statuteNote: 'España · Fuerzas Armadas · Escala OTAN OF-10 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'uk-army': {
    en: {
      description: 'British Army, the land warfare branch of the UK Armed Forces, home to the world-famous Special Air Service (SAS).',
      statuteNote: 'UK · British Armed Forces · NATO scale OF-10 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Warrant / NCOs', pracas: 'Other Ranks' },
    },
    es: {
      description: 'Ejército Británico (British Army), rama terrestre de las Fuerzas Armadas del Reino Unido y sede del SAS.',
      statuteNote: 'Reino Unido · Fuerzas Armadas · Escala OTAN OF-10 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales / WO', pracas: 'Tropa' },
    },
  },
  'uk-navy': {
    en: {
      description: 'Royal Navy of the United Kingdom, including the Royal Marines and the Special Boat Service (SBS).',
      statuteNote: 'UK · British Armed Forces · NATO scale OF-10 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'WO / Petty Officers', pracas: 'Ratings' },
    },
    es: {
      description: 'Marina Real Británica (Royal Navy), incluyendo los Royal Marines y el Special Boat Service (SBS).',
      statuteNote: 'Reino Unido · Fuerzas Armadas · Escala OTAN OF-10 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales / WO', pracas: 'Marinería' },
    },
  },
  'uk-raf': {
    en: {
      description: 'Royal Air Force (RAF), the air and space warfare force of the United Kingdom with its own officer and aviator rank structure.',
      statuteNote: 'UK · British Armed Forces · NATO scale OF-10 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'WO / NCOs', pracas: 'Aviators' },
    },
    es: {
      description: 'Real Fuerza Aérea Británica (RAF), con denominaciones propias de oficiales y aviadores.',
      statuteNote: 'Reino Unido · Fuerzas Armadas · Escala OTAN OF-10 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales / WO', pracas: 'Aviadores' },
    },
  },
  'fr-army': {
    en: {
      description: 'French Army (Armée de Terre), including the French Foreign Legion and the elite 2e REP parachute regiment.',
      statuteNote: 'France · French Armed Forces · NATO scale OF-10 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Ejército de Tierra de Francia (Armée de Terre), que incluye la Legión Extranjera y el 2e REP.',
      statuteNote: 'Francia · Fuerzas Armadas · Escala OTAN OF-10 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'fr-gendarmerie': {
    en: {
      description: 'French National Gendarmerie, a military-status police force home to the renowned GIGN counter-terror unit.',
      statuteNote: 'France · Military police · NATO scale OF-9 to OR-2.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Volunteers' },
    },
    es: {
      description: 'Gendarmería Nacional de Francia, fuerza policial de estatus militar y sede del grupo táctico GIGN.',
      statuteNote: 'Francia · Policía militar · Escala OTAN OF-9 a OR-2.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Voluntarios' },
    },
  },
  'fr-raid': {
    en: {
      description: 'French National Police and RAID elite counter-terror and crisis negotiation tactical unit.',
      statuteNote: 'France · Civil police · Functional equivalence.',
      categoryLabels: { oficiais: 'Commissioners / Command', sargentos: 'Brigadiers', pracas: 'Officers' },
    },
    es: {
      description: 'Policía Nacional de Francia y su unidad de élite antiterrorista RAID.',
      statuteNote: 'Francia · Policía civil · Equivalencia funcional.',
      categoryLabels: { oficiais: 'Comisarios / Mando', sargentos: 'Brigadieres', pracas: 'Agentes' },
    },
  },
  'it-carabinieri': {
    en: {
      description: 'Italy’s Arma dei Carabinieri, a military-status national gendarmerie and home to the elite GIS tactical group.',
      statuteNote: 'Italy · Armed Force / Military police · NATO scale.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Marshals / Brigadiers', pracas: 'Carabinieri' },
    },
    es: {
      description: 'Arma de Carabineros de Italia, gendarmería de estatus militar y sede del grupo especial GIS.',
      statuteNote: 'Italia · Fuerza Armada / Policía militar · Escala OTAN.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Carabineros' },
    },
  },
  'it-esercito': {
    en: {
      description: 'Italian Army (Esercito Italiano), land branch of Italy’s Armed Forces and home to the 9th Paratroopers Assault Regiment Col Moschin.',
      statuteNote: 'Italy · Armed Forces · NATO scale OF-9 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs / Marshals', pracas: 'Enlisted' },
    },
    es: {
      description: 'Ejército Italiano (Esercito Italiano), sede del 9.º Regimiento de Asalto Paracaidista Col Moschin.',
      statuteNote: 'Italia · Fuerzas Armadas · Escala OTAN OF-9 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'de-bundeswehr': {
    en: {
      description: 'German Armed Forces (Bundeswehr — Heer), featuring the Kommando Spezialkräfte (KSK) special operations command.',
      statuteNote: 'Germany · Bundeswehr · NATO scale OF-9 to OR-1.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs / Feldwebel', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Alemania (Bundeswehr — Heer), hogar del mando de operaciones especiales KSK.',
      statuteNote: 'Alemania · Bundeswehr · Escala OTAN OF-9 a OR-1.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'de-gsg9': {
    en: {
      description: 'German Federal Police (Bundespolizei) including the world-renowned GSG 9 counter-terrorism unit.',
      statuteNote: 'Germany · Federal Police · Functional equivalence.',
      categoryLabels: { oficiais: 'Senior Police', sargentos: 'Inspectors / Commissioners', pracas: 'Officers' },
    },
    es: {
      description: 'Policía Federal de Alemania (Bundespolizei), incluyendo la unidad antiterrorista GSG 9.',
      statuteNote: 'Alemania · Policía federal · Equivalencia funcional.',
      categoryLabels: { oficiais: 'Dirección policial', sargentos: 'Comisarios', pracas: 'Agentes' },
    },
  },
  'ao-faa': {
    en: {
      description: 'Angolan Armed Forces (FAA), structured across Officers, NCOs, and Enlisted with Lusophone military heritage.',
      statuteNote: 'Angola · Armed Forces · Equivalent to OF/OR structure.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas Angoleñas (FAA), estructuradas en Oficiales, Suboficiales y Tropa.',
      statuteNote: 'Angola · Fuerzas Armadas · Equivalencia OF/OR.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'cv-fa': {
    en: {
      description: 'Cape Verdean Armed Forces (FA), comprising the National Guard and Coast Guard with Lusophone military ranks.',
      statuteNote: 'Cape Verde · Armed Forces · Equivalent to OF/OR structure.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Cabo Verde (FA), integradas por la Guardia Nacional y la Guardia Costera.',
      statuteNote: 'Cabo Verde · Fuerzas Armadas · Equivalencia OF/OR.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'mz-fadm': {
    en: {
      description: 'Mozambique Defense Armed Forces (FADM), combining land, naval, and air branches with Lusophone rank traditions.',
      statuteNote: 'Mozambique · Armed Forces · Equivalent to OF/OR structure.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Defensa de Mozambique (FADM), con rangos de tradición lusófona.',
      statuteNote: 'Mozambique · Fuerzas Armadas · Equivalencia OF/OR.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'policia-municipal-pt': {
    en: {
      description: 'Municipal administrative police focused on local traffic, bylaws, and community policing.',
      statuteNote: 'Portugal · Municipal Police Act (Law 19/2004).',
      categoryLabels: { oficiais: 'Command', sargentos: 'Supervisors', pracas: 'Officers' },
    },
    es: {
      description: 'Policía administrativa municipal dedicada al tráfico, ordenanzas y proximidad ciudadana.',
      statuteNote: 'Portugal · Ley de Policías Municipales (Ley 19/2004).',
      categoryLabels: { oficiais: 'Dirección', sargentos: 'Mandos', pracas: 'Agentes' },
    },
  },
  'asae-pt': {
    en: {
      description: 'Portuguese national economic and food safety authority with criminal police powers.',
      statuteNote: 'Portugal · Special Inspection Career (ASAE).',
      categoryLabels: { oficiais: 'Management', sargentos: 'Chiefs', pracas: 'Inspectors' },
    },
    es: {
      description: 'Autoridad nacional de seguridad alimentaria y económica con competencias de policía criminal.',
      statuteNote: 'Portugal · Carrera Especial de Inspección (ASAE).',
      categoryLabels: { oficiais: 'Dirección', sargentos: 'Jefaturas', pracas: 'Inspectores' },
    },
  },
  'pm-br': {
    en: {
      description: 'State Military Police forces responsible for visible preventive policing across Brazil.',
      statuteNote: 'Brazil · Standard State Military Police hierarchy.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Policías Militares estatales encargadas del patrullaje preventivo y el orden público en Brasil.',
      statuteNote: 'Brasil · Jerarquía estándar de las Policías Militares estatales.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Subten. / Sgto.', pracas: 'Cabos y Soldados' },
    },
  },
  'policia-civil-br': {
    en: {
      description: 'State judicial police responsible for criminal investigation, inquiries, and forensics.',
      statuteNote: 'Brazil · Representative Civil Police structure.',
      categoryLabels: { oficiais: 'Chiefs / Forensics', sargentos: 'Investigators', pracas: 'Agents' },
    },
    es: {
      description: 'Policía judicial estatal encargada de la investigación criminal, diligencias y policía científica.',
      statuteNote: 'Brasil · Estructura representativa de las Policías Civiles.',
      categoryLabels: { oficiais: 'Delegados / Peritos', sargentos: 'Investigadores', pracas: 'Agentes' },
    },
  },
  'policia-penal-br': {
    en: {
      description: 'Constitutional security force guarding federal and state correctional facilities in Brazil.',
      statuteNote: 'Brazil · Federal & State Penal Police (EC 104/2019).',
      categoryLabels: { oficiais: 'Leadership', sargentos: 'Senior', pracas: 'Penal Officers' },
    },
    es: {
      description: 'Fuerza constitucional de seguridad de los centros penitenciarios federales y estatales en Brasil.',
      statuteNote: 'Brasil · Policía Penal Federal y Estatal (EC 104/2019).',
      categoryLabels: { oficiais: 'Dirección', sargentos: 'Sénior', pracas: 'Policías Penales' },
    },
  },
  'gcm-br': {
    en: {
      description: 'Municipal civil guards providing preventive community protection and public asset security.',
      statuteNote: 'Brazil · General Statute of Municipal Guards (Law 13.022/2014).',
      categoryLabels: { oficiais: 'Command / Insp.', sargentos: 'Supervision', pracas: 'Guards' },
    },
    es: {
      description: 'Guardias civiles municipales dedicadas a la prevención comunitaria y protección de bienes públicos.',
      statuteNote: 'Brasil · Estatuto General de las Guardias Municipales.',
      categoryLabels: { oficiais: 'Mando / Insp.', sargentos: 'Supervisión', pracas: 'Guardias' },
    },
  },
  'mossos-es': {
    en: {
      description: 'Autonomous police force of Catalonia covering public safety, investigations, and traffic.',
      statuteNote: 'Spain · Policia de la Generalitat — Mossos d’Esquadra.',
      categoryLabels: { oficiais: 'Senior / Exec.', sargentos: 'Intermediate', pracas: 'Basic' },
    },
    es: {
      description: 'Policía autonómica integral de Cataluña con competencias en seguridad ciudadana, investigación y tráfico.',
      statuteNote: 'España · Policia de la Generalitat — Mossos d’Esquadra.',
      categoryLabels: { oficiais: 'Superior / Ejec.', sargentos: 'Intermedia', pracas: 'Básica' },
    },
  },
  'ertzaintza-es': {
    en: {
      description: 'Autonomous police force of the Basque Country handling public order and criminal investigations.',
      statuteNote: 'Spain · Basque Country Autonomous Police.',
      categoryLabels: { oficiais: 'Senior / Exec.', sargentos: 'Inspection', pracas: 'Basic' },
    },
    es: {
      description: 'Policía autonómica integral del País Vasco (Euskadi), encargada de seguridad pública e investigación.',
      statuteNote: 'España · Policía Autónoma del País Vasco.',
      categoryLabels: { oficiais: 'Superior / Ejec.', sargentos: 'Inspección', pracas: 'Básica' },
    },
  },
  'us-space-force': {
    en: {
      description: 'Newest branch of the U.S. Armed Forces (2019), dedicated to space defense, satellites, and orbital surveillance.',
      statuteNote: 'USA · United States Space Force (Guardians).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Specialists' },
    },
    es: {
      description: 'Rama más reciente de las Fuerzas Armadas de EE. UU. (2019), dedicada a la defensa espacial y vigilancia orbital.',
      statuteNote: 'EE. UU. · United States Space Force (Guardians).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Especialistas' },
    },
  },
  'uk-met-police': {
    en: {
      description: 'Territorial police force for Greater London (Scotland Yard), including national counter-terrorism.',
      statuteNote: 'United Kingdom · Metropolitan Police Service.',
      categoryLabels: { oficiais: 'Chief / Senior', sargentos: 'Insp. / Sgt.', pracas: 'Constables' },
    },
    es: {
      description: 'Policía territorial de Londres (Scotland Yard), con mando en contraterrorismo nacional.',
      statuteNote: 'Reino Unido · Metropolitan Police Service.',
      categoryLabels: { oficiais: 'Jefes / Senior', sargentos: 'Insp. / Sgto.', pracas: 'Constables' },
    },
  },
  'fr-marine': {
    en: {
      description: 'French Navy, operating nuclear aircraft carriers, submarines, and naval special forces.',
      statuteNote: 'France · Marine Nationale.',
      categoryLabels: { oficiais: 'Officiers', sargentos: 'Officiers Mariniers', pracas: 'Équipage' },
    },
    es: {
      description: 'Armada de Francia, con fuerzas oceánicas estratégicas, portaaviones y comandos navales.',
      statuteNote: 'Francia · Marine Nationale.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Marinería' },
    },
  },
  'it-polizia': {
    en: {
      description: 'Italian national civil police handling public order, criminal investigation, borders, and highways.',
      statuteNote: 'Italy · Polizia di Stato.',
      categoryLabels: { oficiais: 'Executives', sargentos: 'Inspectors / Sup.', pracas: 'Agents' },
    },
    es: {
      description: 'Policía civil nacional italiana encargada del orden público, investigación, fronteras y carreteras.',
      statuteNote: 'Italia · Polizia di Stato.',
      categoryLabels: { oficiais: 'Dirigentes', sargentos: 'Inspectores / Sup.', pracas: 'Agentes' },
    },
  },
  'de-marine': {
    en: {
      description: 'Naval branch of the German Bundeswehr, operating frigates, submarines, and naval commandos.',
      statuteNote: 'Germany · Bundeswehr — Deutsche Marine.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Petty Officers', pracas: 'Enlisted' },
    },
    es: {
      description: 'Rama naval de la Bundeswehr alemana, con fragatas, submarinos y unidades especiales navales.',
      statuteNote: 'Alemania · Bundeswehr — Deutsche Marine.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Marinería' },
    },
  },
  'ao-pna': {
    en: {
      description: 'National Police of Angola responsible for public order, traffic, and internal security.',
      statuteNote: 'Angola · National Police Statute (PNA).',
      categoryLabels: { oficiais: 'Commissioners / Off.', sargentos: 'Sub-Chiefs', pracas: 'Agents' },
    },
    es: {
      description: 'Policía Nacional de Angola encargada del orden público, tráfico y seguridad interna.',
      statuteNote: 'Angola · Estatuto de la Policía Nacional (PNA).',
      categoryLabels: { oficiais: 'Comisarios / Of.', sargentos: 'Subjefes', pracas: 'Agentes' },
    },
  },
  'cv-pn': {
    en: {
      description: 'National civil police of Cape Verde ensuring urban safety, traffic, and border control.',
      statuteNote: 'Cape Verde · National Police (PN).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Chiefs', pracas: 'Agents' },
    },
    es: {
      description: 'Policía nacional civil de Cabo Verde encargada de la seguridad urbana, tráfico y fronteras.',
      statuteNote: 'Cabo Verde · Policía Nacional (PN).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Jefes', pracas: 'Agentes' },
    },
  },
  'mz-prm': {
    en: {
      description: 'Police of the Republic of Mozambique maintaining public order and preventing crime nationwide.',
      statuteNote: 'Mozambique · PRM.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'Sergeants', pracas: 'Guards' },
    },
    es: {
      description: 'Policía de la República de Mozambique encargada del orden y la prevención criminal.',
      statuteNote: 'Mozambique · PRM.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Guardias' },
    },
  },
  'gw-farp': {
    en: {
      description: 'Armed Forces of Guinea-Bissau, completing the CPLP Lusophone defense block.',
      statuteNote: 'Guinea-Bissau · FARP.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Guinea-Bisáu, completando el bloque lusófono CPLP.',
      statuteNote: 'Guinea-Bisáu · FARP.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'st-fastp': {
    en: {
      description: 'Armed Forces of São Tomé and Príncipe (Army and Coast Guard).',
      statuteNote: 'São Tomé and Príncipe · FASTP.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Santo Tomé y Príncipe (Ejército y Guardia Costera).',
      statuteNote: 'Santo Tomé y Príncipe · FASTP.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'tl-ffdtl': {
    en: {
      description: 'Timor-Leste Defense Force (Falintil-FDTL), rooted in historic resistance and Lusophone military tradition.',
      statuteNote: 'Timor-Leste · Falintil-FDTL.',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas de Defensa de Timor Oriental (Falintil-FDTL), con tradición militar lusófona.',
      statuteNote: 'Timor Oriental · Falintil-FDTL.',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
    },
  },
  'ua-zsu': {
    en: {
      description: 'Armed Forces of Ukraine (ZSU), modernized with NATO-aligned officer and NCO ranks since 2020.',
      statuteNote: 'Ukraine · Zbroini Syly Ukrainy (ZSU).',
      categoryLabels: { oficiais: 'Officers', sargentos: 'NCOs', pracas: 'Enlisted' },
    },
    es: {
      description: 'Fuerzas Armadas de Ucrania (ZSU), modernizadas según el estándar OTAN desde 2020.',
      statuteNote: 'Ucrania · Zbroini Syly Ukrainy (ZSU).',
      categoryLabels: { oficiais: 'Oficiales', sargentos: 'Suboficiales', pracas: 'Tropa' },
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
  airsoft: { en: 'External community & marketplace', es: 'Comunidad externa y mercado' },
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
  'daily-30': {
    en: { title: 'Full Commitment', description: 'Maintain a 30-day streak in the Daily Challenge.', unit: 'days' },
    es: { title: 'Compromiso Total', description: 'Mantén 30 días seguidos en el Reto diario.', unit: 'días' },
  },
  'world-collector': {
    en: { title: 'Global Explorer', description: 'Save favorites from 5 different countries.', unit: 'countries' },
    es: { title: 'Explorador Global', description: 'Guarda favoritos de 5 países diferentes.', unit: 'países' },
  },
  'arcade-starter': {
    en: { title: 'Arcade Debut', description: 'Set a personal record in 3 different mini-games.', unit: 'games' },
    es: { title: 'Estreno Arcade', description: 'Logra récord en 3 minijuegos distintos.', unit: 'juegos' },
  },
  'arcade-master': {
    en: { title: 'Arcade Master', description: 'Set a personal record in all 9 mini-games.', unit: 'games' },
    es: { title: 'Maestro Arcade', description: 'Logra récord en los 9 minijuegos de la app.', unit: 'juegos' },
  },
  'general-250': {
    en: { title: 'High Command', description: 'Reach 250 correct answers in the Quiz.' },
    es: { title: 'Alto Mando', description: 'Acumula 250 respuestas correctas en el Quiz.' },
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
    '4.8.0': {
      en: {
        title: 'Global Expansion — 15 Countries, 61 Structures & 796 3D Ranks!',
        highlights: [
          '🌍 +20 new structures and +197 new ranks across every country (expanding from 11 to 15 countries, 41 to 61 structures, and 599 to 796 ranks with automatic 3D insignias).',
          '🇧🇷 Major Brazil expansion (+4 forces · 125 ranks total): Military Police (PM), Civil Police (PC), Penal Police, and Municipal Guard (GCM).',
          '🇵🇹 🇪🇸 🇺🇸 🇬🇧 🇫🇷 🇮🇹 🇩🇪 Portugal & NATO expansion: Polícia Municipal & ASAE (PT), Mossos d’Esquadra & Ertzaintza (ES), U.S. Space Force (US), Metropolitan Police (UK), Marine Nationale (FR), Polizia di Stato (IT), and Deutsche Marine (DE).',
          '🤝 Complete CPLP + Ukraine: National Police of Angola (PNA), Cape Verde (PN), and Mozambique (PRM), plus 4 new countries — Guinea-Bissau (FARP), São Tomé and Príncipe (FASTP), Timor-Leste (F-FDTL), and Ukraine (ZSU).',
        ],
      },
      es: {
        title: 'Gran Expansión Global — ¡15 Países, 61 Estructuras y 796 Rangos 3D!',
        highlights: [
          '🌍 +20 nuevas estructuras y +197 nuevos rangos en todos los países (de 11 a 15 países, de 41 a 61 estructuras y de 599 a 796 rangos con insignias 3D automáticas).',
          '🇧🇷 Gran expansión en Brasil (+4 cuerpos · 125 rangos): Policía Militar (PM), Policía Civil (PC), Policía Penal y Guardia Civil Municipal (GCM).',
          '🇵🇹 🇪🇸 🇺🇸 🇬🇧 🇫🇷 🇮🇹 🇩🇪 Portugal y OTAN: Polícia Municipal y ASAE (PT), Mossos d’Esquadra y Ertzaintza (ES), U.S. Space Force (US), Metropolitan Police (UK), Marine Nationale (FR), Polizia di Stato (IT) y Deutsche Marine (DE).',
          '🤝 CPLP completa + Ucrania: Policías Nacionales de Angola (PNA), Cabo Verde (PN) y Mozambique (PRM), más 4 nuevos países — Guinea-Bisáu (FARP), Santo Tomé y Príncipe (FASTP), Timor Oriental (F-FDTL) y Ucrania (ZSU).',
        ],
      },
    },
    '4.7.0': {
      en: {
        title: 'Tactical Tetris 3D & Tactical Pinball 3D — Fire, Plasma & Arcade SFX',
        highlights: [
          '🔥 Tactical Tetris 3D rebuilt: beveled 3D crystal-metal blocks with shadows and sheen (also in Next & Hold previews), hard-drop plasma beams, additive fire line-clear waves, flame plumes, sparks, smoke, ambient embers, shockwaves, top danger alert, micro-hitstop, camera shake, combo flame trails, and layered Web Audio SFX.',
          '⚡ Tactical Pinball 3D rebuilt: lacquered metallic cabinet with glass sheen, brushed chrome dome arch, rotating holographic multiplier reactor (1×–4×), domed 3D chrome bumpers with shockwaves & flames, tapered 3D flippers with swing flare & sparks, real compressing coil plunger, dynamic ball floor lighting, fireball mode on speed/combos, emerald laser ball-save shield, and layered arcade SFX.',
          '📱 Smooth & accessible: 60fps 100% offline with zero bundle bloat, respecting sound, haptics, and Reduced Motion settings.',
        ],
      },
      es: {
        title: 'Tetris Táctico 3D y Pinball Táctico 3D — Fuego, Plasma y Sonido Arcade',
        highlights: [
          '🔥 Tetris Táctico 3D renovado: bloques 3D biselados en cristal metálico con sombras y brillo (también en Siguiente y Reserva), haz de plasma en caída rápida, olas de fuego aditivas al limpiar líneas, llamaradas, chispas, humo, brasas flotantes, ondas de choque, alerta superior, micro-hitstop, sacudida de cámara, estela ígnea en combos y sonido por capas.',
          '⚡ Pinball Táctico 3D renovado: tablero metálico lacado con reflejo de cristal, arco cromado 3D, reactor holográfico giratorio (1×–4×), bumpers cromados en cúpula con ondas y llamas, palas cónicas 3D con destellos y chispas, muelle de lanzamiento real que se comprime, iluminación dinámica bajo la bola, modo bola de fuego, escudo láser verde y efectos arcade por capas.',
          '📱 Fluido y accesible: 60fps 100% offline respetando sonido, vibración y Movimiento Reducido.',
        ],
      },
    },
    '4.6.1': {
      en: {
        title: 'Deduplication Pass & Updated Tutorials',
        highlights: [
          '🧹 Removed repeated notices and cards: legal disclaimer kept solely in About (removed duplicate in Profile), JogarAirsoft.pt kept solely in Community → Facebook (removed duplicate in About), and startup modal streamlined without repeating Pack or step-counter tips.',
          '🧭 Cleaned up outdated tutorials: removed the obsolete 9-tab scrolling bar guide and duplicate Tour button from Install App (Tour lives in More → About); updated Tour copy to reflect 11 Tools (2 GPS + 9 offline) and all 5 Community sub-tabs.',
          '📊 Admin panel deduplicated: Conversion and Export report now appear once, solely inside Analytics.',
        ],
      },
      es: {
        title: 'Limpieza de Duplicados y Tutoriales Actualizados',
        highlights: [
          '🧹 Eliminados avisos y tarjetas repetidos: aviso legal únicamente en Acerca de (eliminada la copia en Perfil), JogarAirsoft.pt solo en Comunidad → Facebook (eliminada la copia en Acerca de) y modal inicial simplificado sin repetir el Pack ni el consejo de pasos.',
          '🧭 Tutoriales limpios y al día: eliminada la guía obsoleta de la barra antigua de 9 pestañas y el botón duplicado del Tour en Instalar App (vive en Más → Acerca de); Tour actualizado para 11 Herramientas (2 GPS + 9 offline) y las 5 pestañas de Comunidad.',
          '📊 Panel Admin sin repeticiones: Conversión y Exportar informe aparecen una sola vez en Estadísticas.',
        ],
      },
    },
    '4.6.0': {
      en: {
        title: '4-Tab Admin Panel, Live Chat Moderation & Diagnostics',
        highlights: [
          '🗂️ Reorganized Admin Panel into 4 clean sub-tabs (Overview · Analytics · Community · GPS & System): faster navigation on mobile and desktop with zero endless scrolling.',
          '💬 Live Chat Moderation (Admin → Community): search by callsign or text, Admin filter, quick official message sender with ★ ADMIN badge, copy message, and inline-confirmed delete — listener only runs while this sub-tab is open.',
          '⚡ Quick Actions, Report & Firebase Console (Overview): new live Facebook followers KPI, quick jump shortcuts to Polls, Chat, Facebook, Pack, Tools and Ranks, 1-click Copy official link & status report, plus direct links to Firebase Console, Firestore, Auth and Billing/Budgets.',
          '📡 Upgraded GPS Rooms, Polls & Diagnostics: search and status filters in GPS Rooms and Polls, per-room invite link copy, bulk cleanup for empty/closed rooms, project/catalog overview and Copy Diagnostics button.',
        ],
      },
      es: {
        title: 'Panel Admin en 4 Pestañas, Moderación del Chat y Diagnóstico',
        highlights: [
          '🗂️ Panel Admin reorganizado en 4 sub-pestañas limpias (Resumen · Estadísticas · Comunidad · GPS y Sistema): navegación mucho más rápida en móvil y ordenador.',
          '💬 Moderación del Chat en directo (Admin → Comunidad): búsqueda por indicativo o mensaje, filtro Admin, envío rápido de aviso oficial con insignia ★ ADMIN, copia de texto y borrado con confirmación — la suscripción solo está activa en esta pestaña.',
          '⚡ Atajos rápidos, Resumen y Consola Firebase (Resumen): nuevo KPI en vivo de seguidores de Facebook, accesos directos a Encuestas, Chat, Facebook, Pack, Herramientas y Rangos, copia en 1 clic del enlace oficial e informe rápido, y enlaces directos a Firebase Console, Firestore, Auth y Facturación.',
          '📡 Salas GPS, Encuestas y Diagnóstico mejorados: búsqueda y filtros por estado, copia de enlace de invitación por sala, limpieza rápida de salas vacías/cerradas, resumen de proyecto/catálogo y botón «Copiar diagnóstico».',
        ],
      },
    },
    '4.5.0': {
      en: {
        title: '3D Beveled Rank Insignias (599 Ranks) & Full Tab Audit',
        highlights: [
          '🎖️ Upgraded 3D shoulder-board insignias across all 599 ranks / 41 structures: beveled trim, recessed double stitching, woven twill texture on large views, domed top button, faceted 5-point stars, specular bullion bars, molded chevrons, faceted diamonds and sculpted emblems — 100% offline and PNG/Stories export compatible.',
          '🗂️ Full tab organization audit: moved Community Pack to Community → Pack (Polls · Chat · Facebook · Pack · Updates), moved external JogarAirsoft.pt link out of GPS into Community → Facebook (plus About), moved Ribbon Rack to Reference & Career (leaving 11 pure tools grouped 2 + 3 + 6), and separated GPS & Local Data settings out of Quiz Sound & Haptics in Profile.',
          '🧭 Swipe gesture fix & About overview: horizontal swipe in Chat, Facebook and Pack now aligns properly with Community, and About feature cards now include Tools and Community.',
        ],
      },
      es: {
        title: 'Insignias en Efecto 3D (599 Rangos) y Auditoría Completa de Pestañas',
        highlights: [
          '🎖️ Insignias remodeladas en efecto 3D realista en los 599 rangos / 41 estructuras: galones biselados, costura doble, textura de tejido en vistas grandes, botón abombado, estrellas facetadas, barras metálicas con brillo, divisas moldeadas, rombos facetados y emblemas esculpidos — 100% offline y compatible con exportación PNG/Stories.',
          '🗂️ Auditoría y reorganización de todas las pestañas: Pack Comunidad movido a Comunidad → Pack (Encuestas · Chat · Facebook · Pack · Novedades), enlace externo JogarAirsoft.pt sacado de GPS hacia Comunidad → Facebook (además de Acerca de), Pasadores movido a Consulta y Carrera (11 herramientas puras en 2 + 3 + 6) y ajustes de GPS/Datos Locales separados de Sonido del Quiz en Perfil.',
          '🧭 Corrección de gestos y resumen en Acerca de: deslizar en Chat, Facebook y Pack mantiene el índice correcto de Comunidad, y las tarjetas de Acerca de ahora incluyen Herramientas y Comunidad.',
        ],
      },
    },
    '4.4.0': {
      en: {
        title: 'Official Facebook Feed in Community, Live Followers & Admin Notices',
        highlights: [
          '📰 New "Facebook" tab inside Community (Polls · Chat · Facebook · Updates): embeds the official public feed of facebook.com/maybeagoe directly in the app, with clear offline/adblocker fallback messaging and a quick button to open on Facebook.',
          '👥 Live admin-editable followers count: new "Facebook Page & Notices" card in Admin to update the follower count (+10/+50/+100 shortcuts) — instantly synced across About and Feed for everyone without republishing.',
          '📣 Offline-friendly Community Notices: admin can publish, pin to top, and delete short announcements (with optional https:// links), always visible above the feed even offline or with adblockers, secured by deployed Firestore rules.',
        ],
      },
      es: {
        title: 'Feed Oficial de Facebook en Comunidad, Seguidores en Vivo y Avisos del Admin',
        highlights: [
          '📰 Nueva pestaña «Facebook» dentro de Comunidad (Encuestas · Chat · Facebook · Novedades): incrusta el feed público oficial de facebook.com/maybeagoe dentro de la app, con aviso claro para modo offline o bloqueadores y botón directo para abrir en Facebook.',
          '👥 Seguidores editables en vivo desde Admin: nueva tarjeta «Página Facebook y Avisos» para actualizar el contador (+10/+50/+100) al instante en Acerca de y en el Feed sin volver a publicar la app.',
          '📣 Avisos de la Comunidad offline: el administrador puede publicar, fijar arriba y borrar avisos cortos (con enlace https:// opcional), siempre visibles incluso sin conexión o con bloqueadores y protegidos por reglas Firestore publicadas.',
        ],
      },
    },
    '4.3.0': {
      en: {
        title: 'New Animated "Última Razão" Default Theme & 23,510 Facebook Followers',
        highlights: [
          '🎯 New default animated "Última Razão" theme (11 themes total): living ghillie sniper wallpaper with smooth breathing motion, locked optical scope lens glint, drifting canopy sunbeams, forest mist wisps, glowing pollen/spores with subtle desktop cursor parallax, crisp tactical tap rings, minimal HUD corners, and Portugal green/red accent glow.',
          '👥 Facebook community updated: G.O.E: Última Razão PT page follower count updated to 23,510 followers (PT / EN / ES).',
          '⚡ Smart offline wallpaper caching: stored locally after first load (CacheFirst) so it loads instantly offline without bloating eager PWA precache.',
        ],
      },
      es: {
        title: 'Nuevo Tema Animado «Última Razão» (Predeterminado) y 23.510 Seguidores en Facebook',
        highlights: [
          '🎯 Nuevo tema animado predeterminado «Última Razão» (11 temas en total): fondo sniper Ghillie con movimiento suave tipo GIF, destello óptico fijado exactamente en la lente de la mira, rayos de sol entre la arboleda, neblina en movimiento, esporas/polen luminosos con paralaje sutil al ratón, anillos tácticos al tocar, esquinas HUD y línea luminosa verde/roja de Portugal.',
          '👥 Comunidad Facebook actualizada: contador de la página G.O.E: Última Razão PT actualizado a 23.510 seguidores (PT / EN / ES).',
          '⚡ Caché inteligente offline: el nuevo fondo se guarda localmente tras la primera carga (CacheFirst) sin sobrecargar la precarga inicial PWA.',
        ],
      },
    },
    '4.2.0': {
      en: {
        title: 'Official patentesapp.net Domain, Much Faster Loading & New Tactical GPS Options',
        highlights: [
          '🌐 Official domain consolidated on https://patentesapp.net/: share links, Story cards, SEO metadata, install tutorial, and trackers all aligned to the final address with verified Firebase authorized domains.',
          '⚡ Much faster startup and caching: removed ~20 MB of heavy assets from eager PWA precache (unused screenshots and lazy-cached theme wallpapers), isolated Google Maps completely out of the startup bundle so it loads only when GPS or Tools opens, 1-year immutable asset caching, and Firebase preconnect hints.',
          '📍 New Tactical GPS options ("Where Am I?"): live signal quality badge (Excellent / Good / Fair / Weak), Keep Screen Awake toggle (Wake Lock), one-tap Tactical Field Report copy (WGS84, DMS, UTM, altitude, speed, heading, declination, UTC & map link), magnetic azimuth in active navigation, offline GPX import (waypoints & tracks), "Return to Start", "Use current position" in Go To, and confirmed clear-all waypoints.',
          '🛠️ Full checkup & cleanup: verified authorized domains, Firestore rules, Firebase config, metadata, and clean build/lint with zero legacy preview URLs.',
        ],
      },
      es: {
        title: 'Dominio Oficial patentesapp.net, App Mucho Más Rápida y Nuevas Opciones GPS Táctico',
        highlights: [
          '🌐 Dominio oficial consolidado en https://patentesapp.net/: enlaces compartidos, tarjetas Stories, metadatos SEO, tutorial de instalación y contadores alineados con la dirección definitiva y dominios autorizados en Firebase verificados.',
          '⚡ Arranque y caché mucho más rápidos: eliminados ~20 MB de archivos pesados de la precarga inicial PWA (capturas antiguas y fondos de temas en caché bajo demanda), Google Maps aislado fuera del arranque para cargarse solo al abrir el GPS o Herramientas, caché inmutable de 1 año para recursos optimizados y preconexión a Firebase.',
          '📍 Nuevas opciones de GPS Táctico («¿Dónde Estoy?»): indicador de calidad de señal (Excelente / Buena / Media / Débil), botón para mantener pantalla activa (Wake Lock), copia de Informe Táctico completo (WGS84, DMS, UTM, altitud, velocidad, rumbo, declinación, UTC y enlace), acimut magnético en navegación activa, importación GPX offline (puntos y rutas), botón «Volver al inicio», «Usar posición actual» en Ir a y borrado confirmado de puntos.',
          '🛠️ Revisión completa y limpieza técnica: verificados dominios autorizados, reglas Firestore, configuración Firebase, metadatos y compilación/lint limpios sin enlaces antiguos.',
        ],
      },
    },
    '4.1.0': {
      en: {
        title: 'Tactical GPS & Fixed Compass, New Settings, Locked Dark Glass & Upgraded Mini-Games',
        highlights: [
          '🧭 Fixed & stabilized compass: improved heading math with smooth anti-jitter filtering and cleaner mobile calibration.',
          '📍 Upgraded Tactical GPS ("Where Am I?" & "Team Radar"): accuracy circles, dashed bearing lines, walk ETA, back-azimuth, offline saved waypoints, GPX track recorder & export, and coordinate jump parser.',
          '🎨 Unified high-contrast dark themes: removed the redundant Dark/Light toggle button from headers, theme menu, and Profile while keeping all 10 tactical themes crisp.',
          '⚙️ New Profile settings: reduced-motion mode (applied at boot), preferred coordinate format (WGS84 / DMS / UTM), speed unit (km/h, m/s or knots), and inline-confirmed local cleanup for game records and GPS waypoints.',
          '🕹️ All 9 mini-games upgraded: Tactical Blocks (callouts, lock delay, micro-shake & hold-to-repeat), Tactical Pinball (trail, bumper combos, plunger gauge & Nudge), True/False & Rank Battle (×2/×3 streaks & shortcuts), Memory (mismatch flash, combos & X/6 bar), Hierarchy Order (exact count & NATO code), Guess the Force & Who Am I? (progress bars, streak flame & 1–4 keys), and Bingo (winning-line glow & PT/EN/ES clues), plus a 9-game record bar.',
        ],
      },
      es: {
        title: 'GPS Táctico y Brújula Corregida, Nuevos Ajustes, Modo Oscuro Fijo y Minijuegos Mejorados',
        highlights: [
          '🧭 Brújula corregida y estabilizada: cálculo de rumbo mejorado con suavizado anti-oscilación y calibración más fiable en móvil.',
          '📍 GPS Táctico mejorado («¿Dónde Estoy?» y «Radar Equipo»): círculos de precisión, líneas de rumbo discontinuas, ETA a pie, contra-acimut, puntos guardados offline, grabador de ruta con exportación GPX y salto directo por coordenadas.',
          '🎨 Temas oscuros de alto contraste unificados: eliminado el botón redundante de modo Oscuro/Claro en cabecera, menú y Perfil manteniendo los 10 temas tácticos nítidos.',
          '⚙️ Nuevos ajustes en Perfil: modo de movimiento reducido (aplicado al arrancar), formato GPS preferido (WGS84 / DMS / UTM), unidad de velocidad (km/h, m/s o nudos) y limpieza local con confirmación para récords y puntos GPS.',
          '🕹️ Los 9 minijuegos mejorados: Bloques Tácticos (avisos, retardo de encaje, micro-vibración y botones de mantener), Pinball Táctico (estela, combos, barra de potencia y Empujar), Verdadero/Falso y Batalla de Rangos (rachas ×2/×3 y atajos), Memoria (destaque de error, combo y barra X/6), Ordenar Jerarquía (conteo exacto y código OTAN), Adivina la Fuerza y ¿Quién Soy? (barras de progreso, racha y teclas 1–4) y Bingo (línea ganadora resaltada y pistas PT/EN/ES), además de la barra de récords (X/9).',
        ],
      },
    },
    '4.0.0': {
      en: {
        title: '10 Tactical Themes, Dark/Light Toggle, Clearer Glass, Airsoft Clicks & Emoji Chat',
        highlights: [
          '🪖 5 new troop & group themes (10 total): Woodland Camo, Desert, Night Ops GOE, Maritime/Naval, and Arctic — selectable from the header paintbrush or Profile.',
          '🌗 New quick Dark / Light toggle right beside the theme picker (and inside the menu & Profile) to flip any of the 10 themes between dark and light frosted glass.',
          '🪟 Stronger glass transparency across all themes: slightly lighter frosted panels and boosted background opacity so the tactical art behind the cards shines through while keeping text crisp and readable.',
          '🎯 External community click tracking for JogarAirsoft.pt: taps from Tools and About are now counted live in the Community Links card and Admin dashboard, with updated & deployed Firestore rules.',
          '😄 Upgraded Community Chat: new emoji / smiles picker organized in 4 categories (Expressions, Tactical, Support & Flags), one-tap @Callsign reply button on other operators’ messages, safe @mention highlighting, and live message counter.',
          '🧭 Tutorials, changelog & docs refreshed to v4.0.0: Welcome Tour, README, feature directory, and security rules all synced across PT / EN / ES.',
        ],
      },
      es: {
        title: '10 Temas Tácticos, Modo Oscuro/Claro, Más Transparencia, Clics Airsoft y Chat con Emojis',
        highlights: [
          '🪖 5 nuevos temas tácticos de tropa y grupo (10 en total): Camuflaje, Desierto, Nocturno GOE, Naval y Ártico — disponibles en el pincel y en Perfil.',
          '🌗 Nuevo botón rápido Oscuro / Claro junto al selector de temas (y dentro del menú y Perfil) para alternar cualquiera de los 10 temas entre cristal oscuro y claro.',
          '🪟 Más transparencia glass en todos los temas: paneles esmerilados más ligeros y fondo más visible detrás de las tarjetas manteniendo contraste y lectura clara.',
          '🎯 Conteo de clics para la comunidad externa JogarAirsoft.pt: los accesos desde Herramientas y Acerca de ahora se contabilizan en vivo en la tarjeta de clics y en Admin, con reglas Firestore actualizadas y publicadas.',
          '😄 Chat de la Comunidad mejorado: nuevo selector de emojis / smiles en 4 categorías (Expresiones, Táctico, Apoyo y Banderas), botón rápido @Indicativo para responder, resaltado seguro de menciones y contador en directo.',
          '🧭 Tutoriales, changelog y documentación actualizados a v4.0.0: Tour inicial, README, directorio de funciones y seguridad sincronizados en PT / EN / ES.',
        ],
      },
    },
    '3.9.0': {
      en: {
        title: 'Real-Time Community Chat, Deep UI Polish & Clean Minimal Skull',
        highlights: [
          '💬 New real-time Community Chat under Community → Chat: anyone can read messages, and Google Sign-In lets you post with a customizable callsign (never exposing your email), anti-spam cooldown, author/admin deletion, and safe user-friendly error messages.',
          '📅 Polished chat experience: automatic date dividers (Today, Yesterday, date), soft top/bottom edge fade, floating scroll-to-latest button, loading skeletons, and subtle bubble entrance animation.',
          '✨ Deep UI polish across the app: balanced heading typography (`text-wrap: balance`), crisp keyboard focus rings (`focus-visible`), smoother font rendering, top specular rim on the floating mobile dock and desktop active indicator, thin scrollbars (incl. Firefox), and animated expandable cards.',
          '🧹 Cleaner visual rhythm (fewer nested boxes/pills): unboxed country labels in rank cards, quiet inline poll status and changelog version metadata, gradient-smoothed vote bars, and snappier tactile button press feedback.',
          '💀 Minimal skull tab animation: removed surrounding rings and crosshair, keeping only the clean skull emblem at the exact click/tap point.',
        ],
      },
      es: {
        title: 'Chat de la Comunidad en Tiempo Real, Pulido Profundo de la UI y Calavera Minimalista',
        highlights: [
          '💬 Nuevo Chat de la Comunidad en tiempo real en Comunidad → Chat: cualquiera puede leer mensajes y entrar con Google para escribir con indicativo personalizable (sin exponer tu correo), protección anti-spam, borrado por autor o admin y mensajes de error claros.',
          '📅 Experiencia de chat mejorada: separadores automáticos de fecha (Hoy, Ayer, fecha), degradado suave en bordes, botón flotante para bajar a lo más reciente, esqueletos de carga y animación sutil de entrada.',
          '✨ Pulido visual profundo en toda la app: tipografía equilibrada en títulos (`text-wrap: balance`), anillo de foco visible (`focus-visible`), suavizado tipográfico, brillo especular superior en el dock móvil y en el indicador activo de escritorio, barras de desplazamiento finas (incl. Firefox) y apertura animada en tarjetas desplegables.',
          '🧹 Interfaz más limpia (menos cápsulas innecesarias): etiquetas de país integradas en texto en las tarjetas de rangos, estado de encuestas y versión del changelog sin cajas extra, barras de voto con degradado suave y respuesta táctil más rápida.',
          '💀 Animación de calavera minimalista: retirados los anillos y la mira exterior, dejando solo la calavera limpia exactamente donde pulsas.',
        ],
      },
    },
    '3.8.0': {
      en: {
        title: 'Tactical Tetris & Pinball, Modern UI, Faster Navigation & Tap-Point Skull Animation',
        highlights: [
          '🕹️ 2 new 100% offline arcade games inside Quiz → Fun Mini-Games (9 total): Tactical Blocks / Tetris (7-bag, ghost piece, Hold, always-visible Next preview on mobile, levels & combos) and Tactical Pinball (smooth physics, bumpers, slingshots, 2×–4× multipliers, Ball Save & multi-touch flippers).',
          '💀 New tactical skull animation anchored directly where you click/tap when switching tabs (not always center) — theme-aware and reduced-motion friendly.',
          '✨ Modern visual polish: floating frosted-glass bottom dock on mobile, sharper specular card depth, subtle thin desktop scrollbars, and snappier tactile button press states.',
          '⚡ Faster performance & instant feel: background preloading of all tabs, sheets & arcade games, instant tab switching, GPU-isolated rank cards (`content-visibility: auto`), O(1) favorites lookup, and memoized SVG insignias.',
          '📊 New official 2027 poll ("Priorities for 2027") with 4 PT/EN/ES options plus updated & deployed Firestore rules.',
          '🛠️ Full audit & fixes: metadata, copy & privacy policy updated to January 2027 (9 mini-games, 12 tools & JogarAirsoft.pt), clearer Google sign-in error messages in GPS Radar, theme-matched modals/popovers, and unused files removed.',
        ],
      },
      es: {
        title: 'Tetris y Pinball Táctico, Visual Moderno, Más Velocidad y Animación Calavera al Toque',
        highlights: [
          '🕹️ 2 nuevos juegos arcade 100% offline dentro de Quiz → Minijuegos divertidos (9 en total): Bloques Tácticos / Tetris (7-bag, pieza fantasma, Hold, vista previa Next visible en móvil, niveles y combos) y Pinball Táctico (física fluida, bumpers, slingshots, multiplicadores 2×–4×, Ball Save y flippers multitáctiles).',
          '💀 Nueva animación táctica de calavera justo donde haces clic/tocas al cambiar de pestaña (en lugar de siempre en el centro), adaptada a cada tema y respetando movimiento reducido.',
          '✨ Visual más moderno: barra inferior flotante de cristal esmerilado en móvil, profundidad y brillo especular mejorados en las tarjetas, barras de desplazamiento finas en escritorio y respuesta táctil más rápida.',
          '⚡ Más velocidad y fluidez: precarga en segundo plano de todas las pestañas, paneles y juegos arcade, cambio inmediato de pestaña, tarjetas de rangos aisladas en GPU (`content-visibility: auto`), favoritos O(1) e insignias memoizadas.',
          '📊 Nueva encuesta oficial de 2027 («Prioridades para 2027») con 4 opciones en PT/EN/ES y reglas Firestore actualizadas y publicadas.',
          '🛠️ Auditoría completa y correcciones: metadatos, textos y política de privacidad actualizados a enero de 2027 (9 mini-juegos, 12 herramientas y JogarAirsoft.pt), errores de inicio de sesión Google más claros en el Radar GPS, modales/popovers adaptados a los 5 temas y limpieza de archivos sin uso.',
        ],
      },
    },
    '3.7.0': {
      en: {
        title: '5 Themes (incl. Skull Ops & New Year), 7 Mini-Games, Tour v2, Admin & 75% Faster Load',
        highlights: [
          '🎨 5 visual themes selectable from the paintbrush icon in the header or Profile: New Year (seasonal default with Lisbon fireworks, live animated rockets, 2027 countdown & launch button), Glass, Dark Glass, Skull Ops (skull & crossed rifles art, carbon-fiber cards, tactical corner brackets & drifting embers), and Classic.',
          '🥂 One-time "Happy New Year 2027!" greeting toast with a button to launch extra fireworks and switch themes anytime.',
          '🌓 Full theme matching across chrome, modals & launch: mobile bottom nav bar, headers, top tactical pill (anchored below safe areas with zero clipping on iPhone/Android), sub-tabs (`tablist`), Tour/notice modals, and PWA launch color (`#0B0E1C`) all match the active theme with zero blue bars or launch flash.',
          '⚡ Major speed & fluidity upgrade: initial JS reduced by >75% (3.7 MB → 908 KB) via lazy-loaded tabs, modals, and New Year effects, vendor chunk caching, single active backdrop image decoding, and GPU-composited fixed bars.',
          '🧭 Welcome Tour updated to v2 (rendered via portal above all layers) featuring the 5 themes and 7 mini-games.',
          '🎮 7 new offline mini-games inside Quiz with local high scores: Insignia Memory, Order the Ranks, Rank Battle, Guess the Force, Quick True/False, Who Am I? (30/20/10), and Acronyms & Berets Bingo.',
          '🎯 New external community link to JogarAirsoft.pt (clean URL without trackers) in Tools (Location & Team) and About, clearly labeled as an independent external service.',
          '🛡️ New private Admin tab inside More (admin-only) with 6 panels: KPIs, visits & clicks conversion, polls manager, GPS rooms, formula-safe CSV export, and system status.',
          '📲 Hardened install detector (live standalone media query listener, consent retry, and prompt acceptance tracking) plus audited & deployed Firestore security rules.',
        ],
      },
      es: {
        title: '5 Temas (incl. Calavera y Año Nuevo), 7 Mini-juegos, Tour v2, Admin y App 75% Más Rápida',
        highlights: [
          '🎨 5 temas visuales seleccionables desde el pincel en la cabecera o en Perfil: Año Nuevo (predeterminado de temporada con fuegos artificiales de Lisboa, cohetes en vivo, cuenta atrás 2027 y botón de cohetes), Glass, Glass Oscuro, Calavera (arte épico, fibra de carbono, esquinas tácticas y brasas) y Clásico.',
          '🥂 Mensaje único de «¡Próspero Año Nuevo 2027!» al abrir la app, con botón para lanzar cohetes y cambiar de tema.',
          '🌓 Barras, modales y arranque 100% adaptados al tema: barra inferior móvil, cabeceras, barra táctica superior (anclada sin cortes en iPhone/Android), sub-pestañas (`tablist`), modales (Tour y Aviso) y color base PWA (`#0B0E1C`) siguen fielmente el tema activo sin barras ni destello azul.',
          '⚡ Gran optimización de velocidad y fluidez: código inicial >75% más ligero (de 3,7 MB a 908 KB) con carga bajo demanda (lazy loading) de pestañas secundarias, modales y efectos, caché independiente, solo el fondo del tema activo y aceleración GPU en las barras fijas.',
          '🧭 Tour/Tutorial inicial actualizado a v2 (renderizado en portal sobre todas las capas) con los 5 temas y 7 mini-juegos.',
          '🎮 7 nuevos mini-juegos offline dentro de Quiz con récords locales: Memoria de Insignias, Ordenar Jerarquía, Batalla de Rangos, Adivina la Fuerza, Verdadero o Falso Rápido, ¿Quién Soy? (30/20/10) y Bingo de Siglas y Boinas.',
          '🎯 Nuevo enlace externo a la comunidad JogarAirsoft.pt (enlace limpio sin rastreadores) en Herramientas y Acerca de, identificado como servicio externo independiente.',
          '🛡️ Nueva pestaña privada Admin dentro de Más (solo administrador) con 6 paneles: KPIs, conversión y clics, encuestas, salas GPS, exportación CSV segura y estado del sistema.',
          '📲 Detector de instalaciones reforzado (escucha en vivo del modo standalone, consentimiento y confirmación del navegador) y reglas de seguridad Firestore auditadas y publicadas.',
        ],
      },
    },
    '3.6.0': {
      en: {
        title: 'Simplified 5-Tab Menu, Full PT/EN/ES Translations, GPS Mini-Guide & UI Polish',
        highlights: [
          '🌐 Complete translation audit (513/513 keys across PT/EN/ES with zero missing keys or mismatched placeholders) and full real-time Quiz localization — Daily Challenge, mid-round language switching, and "Challenge a friend" message.',
          '🖼️ All shareable Stories PNG cards (Quiz, Comparator, Profile, and Rank Sheet) now follow the active language (PT/EN/ES), and the Rank Sheet card was updated to steel-blue with "11 Countries · 41 Structures".',
          '🧭 Navigation simplified from 9 to 5 main tabs with zero horizontal scrolling on phones: Ranks (Ranks / Compare), Quiz, Tools, Community (Polls / Updates), and More (About / Profile / Install App).',
          '👤 Profile moved into the "More" tab alongside About and Install App, keeping Quiz clean and focused.',
          '📣 New "Updated Menu · 9 → 5 Tabs" notice (PT/EN/ES) shown once to returning users, explaining where every section lives with direct jump rows.',
          '📡 New floating "How does it work?" button inside Radar GPS with a 5-step mini-tutorial covering Google sign-in, room codes, GPS consent, and tactical statuses.',
          '✨ UI polish: clearer background artwork (50%), dead-center "GRUPO OPERAÇÕES ESPECIAIS" header badge on mobile, glass depth, accessible sub-tab switchers (`tablist`), and dynamic mobile header title.',
          '🔄 Welcome tour updated to match the new 5-tab structure.',
        ],
      },
      es: {
        title: 'Menú Simplificado (5 pestañas), Traducciones PT/EN/ES, Mini-guía GPS y UI Pulida',
        highlights: [
          '🌐 Auditoría completa de traducciones (513/513 claves en PT/EN/ES sin faltas ni variables desalineadas) y localización total del Quiz en tiempo real — Reto diario, cambio de idioma a mitad de ronda y mensaje «Desafiar a un amigo».',
          '🖼️ Todas las tarjetas compartibles (Stories PNG — Quiz, Comparador, Perfil y Ficha de Rango) ahora siguen el idioma activo (PT/EN/ES), y la Ficha de Rango pasó a azul acero con «11 Países · 41 Estructuras».',
          '🧭 Navegación simplificada de 9 a 5 pestañas principales sin scroll lateral en el móvil: Rangos (Rangos / Comparar), Quiz, Herramientas, Comunidad (Encuestas / Novedades) y Más (Acerca de / Perfil / Instalar App).',
          '👤 Perfil movido dentro de «Más» junto a Acerca de e Instalar App, dejando Quiz más limpio y directo.',
          '📣 Nuevo aviso «Menú Actualizado · 9 → 5 Pestañas» (PT/EN/ES) mostrado una sola vez a usuarios recurrentes, con acceso directo a cada sección.',
          '📡 Nuevo botón flotante «¿Cómo funciona?» dentro de Radar GPS con mini-tutorial de 5 pasos sobre inicio Google, código de sala, consentimiento GPS y estados tácticos.',
          '✨ Pulido visual de la UI: imagen de fondo más visible (50%), emblema «GRUPO OPERAÇÕES ESPECIAIS» centrado en el móvil, efecto cristal, selector de sub-pestañas accesible (`tablist`) y título móvil dinámico.',
          '🔄 Recorrido inicial actualizado para reflejar las 5 pestañas.',
        ],
      },
    },
    '3.5.0': {
      en: {
        title: 'GPS Radar, "Where Am I?", Welcome Tour & Lighter Blue UI',
        highlights: [
          '🧭 New 10-step interactive welcome tour (PT/EN/ES) shown automatically on first visit, covering every feature with direct jump links and replay buttons in Tutorial and About.',
          '🎨 Updated steel-blue theme to a brighter, lighter tone (#26496B / #335F88 / #74B4ED) across the app, top bar, modals, share cards, and PWA manifest.',
          '📍 New "Where Am I?" option always available in the top tactical bar and Tools — opens the map right where you are (no account or room needed) with WGS84, DMS, and UTM coordinates.',
          '📡 New "Radar GPS" module in Tools to track your squad live on Google Maps (Satellite, Map, and Terrain).',
          '🔐 Private invite-only rooms protected by an 8-character code (direct link `?tab=tools&tool=radar&room=CODE`), verified Google sign-in, and zero exposed email/photo.',
          '🧭 Live distance and bearing (degrees and NATO mils) to each member, GPS accuracy (±m), speed, last update age, copy coordinates, and Open in Google Maps link.',
          '🚦 Quick tactical statuses (OK, Moving, Hold, pulsing SOS, and Paused), customizable callsign/role, and short note.',
          '✅ Explicit, revocable location consent before sharing, instant pause/leave, owner controls, and intended for airsoft, hiking, and informal coordination.',
        ],
      },
      es: {
        title: 'Radar GPS, «¿Dónde Estoy?», Tour Inicial y Azul Más Claro',
        highlights: [
          '🧭 Nuevo recorrido interactivo de bienvenida (10 pasos en PT/EN/ES) en la primera visita, con todas las funciones, accesos directos y botón para repetirlo en Tutorial y Acerca de.',
          '🎨 Tema azul acero actualizado a un tono más claro y luminoso (#26496B / #335F88 / #74B4ED) en toda la interfaz, barra superior, modales, tarjetas y manifiesto PWA.',
          '📍 Nueva opción «¿Dónde Estoy?» siempre accesible en la barra táctica superior y en Herramientas — abre el mapa donde te encuentras (sin cuenta ni sala) con coordenadas WGS84, DMS y UTM.',
          '📡 Nuevo módulo «Radar GPS» en Herramientas para seguir a tu equipo en tiempo real sobre Google Maps (Satélite, Mapa y Terreno).',
          '🔐 Salas privadas protegidas con código de 8 caracteres (enlace directo `?tab=tools&tool=radar&room=CÓDIGO`), inicio de sesión Google verificado y sin exponer email ni foto.',
          '🧭 Distancia y acimut (grados y mils OTAN) en tiempo real hacia cada miembro, precisión GPS (±m), velocidad, última actualización, copiar coordenadas y abrir en Google Maps.',
          '🚦 Estados tácticos rápidos (OK, Mover, Hold, SOS pulsante y Pausa), indicativo/rol personalizable y nota corta.',
          '✅ Consentimiento explícito y revocable antes de compartir ubicación, pausa/salida instantánea, control del creador y uso recomendado para airsoft, senderismo y entrenamiento informal.',
        ],
      },
    },
    '3.4.0': {
      en: {
        title: 'Major International Expansion — 11 countries, 41 structures, 599 ranks & 32 special units',
        highlights: [
          '🌍 +21 new structures and +286 new ranks across 7 new countries (growing from 20 to 41 structures, 313 to 599 ranks, and 4 to 11 countries).',
          '🇵🇹 Portugal (+2): Prison Guard (DGRSP / GISP, 8 categories) and Volunteer Firefighters (8 ranks).',
          '🇧🇷 Brazil (+3): Federal Police (COT, 7), Federal Highway Police (GRR, 5), and Military Fire Corps (13).',
          '🇪🇸 Spain (+2): Armada Española (FGNE, 18) and Ejército del Aire y del Espacio (EZAPAC, 17).',
          '🇺🇸 United States (+1 branch + Warrant Officers): US Coast Guard (MSRT, 18) plus Warrant Officers (WO1–CW5 / CWO2–CWO5) for US Army, US Navy, and US Marines (+14).',
          '🇬🇧🇫🇷🇮🇹🇩🇪 Europe (+10): United Kingdom (British Army, Royal Navy, RAF), France (Armée de Terre, Gendarmerie, RAID), Italy (Carabinieri, Esercito), and Germany (Bundeswehr, GSG 9).',
          '🇦🇴🇨🇻🇲🇿 PALOP (+3): Angola (FAA), Cape Verde (FA), and Mozambique (FADM).',
          '🛡️ +15 new elite special units in the Glossary (32 total): GISP, COT, GRR, FGNE, EZAPAC, MSRT, SAS, SBS, GIGN, 2e REP, RAID, GIS, Col Moschin, KSK, and GSG 9.',
          '🧭 All views (Explore, Compare, Quiz, Flashcards, Glossary, Protocol, About) and share cards updated dynamically for 11 countries.',
        ],
      },
      es: {
        title: 'Gran Expansión Internacional — 11 países, 41 estructuras, 599 rangos y 32 unidades especiales',
        highlights: [
          '🌍 +21 nuevas estructuras y +286 nuevos rangos en 7 nuevos países (de 20 a 41 estructuras, de 313 a 599 rangos y de 4 a 11 países).',
          '🇵🇹 Portugal (+2): Guardia de Prisiones (DGRSP / GISP, 8) y Bomberos Voluntarios (8).',
          '🇧🇷 Brasil (+3): Policía Federal (COT, 7), Policía Federal de Carreteras (GRR, 5) y Cuerpo de Bomberos Militar (13).',
          '🇪🇸 España (+2): Armada Española (FGNE, 18) y Ejército del Aire y del Espacio (EZAPAC, 17).',
          '🇺🇸 Estados Unidos (+1 rama + Warrant Officers): US Coast Guard (MSRT, 18) y los escalones Warrant Officer (WO1–CW5 / CWO2–CWO5) en US Army, US Navy y US Marines (+14).',
          '🇬🇧🇫🇷🇮🇹🇩🇪 Europa (+10): Reino Unido (British Army, Royal Navy, RAF), Francia (Armée de Terre, Gendarmerie, RAID), Italia (Carabinieri, Esercito) y Alemania (Bundeswehr, GSG 9).',
          '🇦🇴🇨🇻🇲🇿 PALOP (+3): Angola (FAA), Cabo Verde (FA) y Mozambique (FADM).',
          '🛡️ +15 nuevas unidades especiales en el Glosario (32 en total): GISP, COT, GRR, FGNE, EZAPAC, MSRT, SAS, SBS, GIGN, 2e REP, RAID, GIS, Col Moschin, KSK y GSG 9.',
          '🧭 Todas las vistas (Explorar, Comparar, Quiz, Flashcards, Glosario, Protocolo, Acerca de) y tarjetas actualizadas dinámicamente para 11 países.',
        ],
      },
    },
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
        'Country filter (All / 11 countries: PT, BR, ES, US, UK, FR, IT, DE, AO, CV & MZ) with distinct visual coding',
        'Global search by rank name, NATO code, role, or force',
        '41 structures and 599 ranks total across 11 countries',
        'Category filters tailored to each institution plus Favorites filter',
        '«Which rank did I see?» visual identifier by color, element, and emblem',
        'Quick shortcut to NATO Glossary (OF/WO/OR), 32 Special Units, and Protocol guide',
        'Compact tactical top bar with compass, step counter, weather, and clock',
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
        'Side-by-side comparison of 2 or 3 forces across all 11 countries',
        'Share vertical Stories comparison image',
        'Aligned across 6 hierarchical and protocol tiers',
        'Category filter (All, Officers, NCOs / Chiefs, Enlisted / Base)',
      ],
    },
    {
      section: 'Quiz, Mini-Games & Study',
      items: [
        'Daily Challenge (same for everyone) with streak counter',
        'Filter by country (All / 11 countries), force, and category',
        'Insignia → Rank, Equivalences, «Which is higher?», Sudden Death, and Time Attack (60s)',
        '9 offline mini-games (Tactical Tetris, Pinball, Memory, Order Ranks, Battle, Guess the Force, True/False, Who Am I? & Bingo)',
        'Flashcards, Favorites Quiz, and Weak Spots review',
        'Optional sound effects and tactile haptics',
        'Share result card (Stories) and «Challenge a friend» button',
      ],
    },
    {
      section: 'Tools (12 modules + Airsoft Community)',
      items: [
        'Where Am I? (global top-bar shortcut + instant map with WGS84, DMS, and UTM)',
        'Live GPS Radar (Google Maps, private 8-char code rooms, distance & NATO mils)',
        'External JogarAirsoft.pt community & marketplace link (independent service)',
        'PAF Fitness Calculator, Ribbon Rack Simulator, and Field Kit (NATO, Morse, WGS84/UTM)',
        'Optics Zero Calculator (MOA / MRAD) with interactive target and clicks',
        'Acronyms dictionary, Berets & Courses guide, Bugle Calls, and Exam Prep',
        'Offline Exam Checklist (GNR / PSP / Armed Forces) with personal items',
        'Community Pack (GIFs, PNG stickers, wallpapers + 4 Quiz bonus rewards)',
      ],
    },
    {
      section: 'Community: Chat, Polls & Private Admin',
      items: [
        'Real-time Community Chat (Firebase) with Google Sign-In, custom callsign (no email exposed), emoji picker, @callsign replies, date dividers & anti-spam',
        'Public live polls with vote counts and percentage bars',
        'Anonymous voting (1 vote per device, no account required)',
        'Private Admin tab (under More) with KPIs, visits, clicks, polls, GPS rooms & CSV export',
      ],
    },
    {
      section: 'Profile, Themes, Language & Backup',
      items: [
        '10 visual themes (New Year, Glass, Dark Glass, Skull Ops, Woodland, Desert, Night Ops, Maritime, Arctic, Classic) + instant Dark/Light toggle',
        'Instant PT / EN / ES language selector persisted offline',
        '13-tier profile rank progression with shareable Stories card',
        '9 collectible achievements with progress bars',
        'Export/import backup code without creating an account',
        'Quiz sound, haptics, and touch gesture toggles plus local reset',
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
        'Lazy-loaded tabs, split vendor cache, and GPU-smooth bars (>75% lighter initial load)',
      ],
    },
  ],
  es: [
    {
      section: 'Rangos (Explorar)',
      items: [
        'Portada con enlaces rápidos a Facebook (Página G.O.E), TikTok (@g.o.e.tuga) y Discord Base Gaming',
        'Filtro por país (Todos / 11 países: PT, BR, ES, EE. UU., UK, FR, IT, DE, AO, CV y MZ) con código visual propio',
        'Búsqueda global por nombre, código OTAN, función o fuerza',
        '41 estructuras y 599 rangos en total en 11 países',
        'Filtros por categoría adaptados a cada institución y filtro de Favoritos',
        'Identificador visual «¿Qué rango vi?» por color, elemento y símbolo',
        'Acceso rápido al Glosario OTAN (OF/WO/OR), 32 Unidades Especiales y Protocolo',
        'Barra táctica compacta superior con brújula, contador de pasos, el tiempo y reloj',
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
        'Comparación lado a lado de 2 o 3 fuerzas entre los 11 países',
        'Imagen vertical para compartir en Stories',
        'Agrupación en 6 escalones jerárquicos y protocolarios',
        'Filtro por categoría (Todo, Oficiales, Suboficiales / Jefes, Tropa / Base)',
      ],
    },
    {
      section: 'Quiz, Mini-juegos y Estudio',
      items: [
        'Reto diario (igual para todos) con contador de racha',
        'Filtro por país (Todos / 11 países), fuerza y categoría',
        'Insignia → Rango, Equivalencias, «¿Cuál es superior?», Muerte Súbita y Contrarreloj (60s)',
        '9 mini-juegos offline (Tetris Táctico, Pinball, Memoria, Ordenar, Batalla, Adivina la Fuerza, Verdadero/Falso, ¿Quién Soy? y Bingo)',
        'Flashcards, Quiz de Favoritos y repaso de puntos débiles',
        'Efectos sonoros y vibración táctil opcionales',
        'Compartir resultado (Stories) y botón «Desafiar a un amigo»',
      ],
    },
    {
      section: 'Herramientas (12 módulos + Airsoft)',
      items: [
        '¿Dónde Estoy? (acceso rápido global + mapa instantáneo con WGS84, DMS y UTM)',
        'Radar GPS en tiempo real (Google Maps, salas privadas por código, distancia y mils OTAN)',
        'Enlace externo a JogarAirsoft.pt (equipos y mercado — servicio independiente)',
        'Calculadora PAF, Simulador de Pasadores y Kit de Terreno (OTAN, Morse, WGS84/UTM)',
        'Calculadora de Óptica (MOA / MRAD) con diana interactiva y clics',
        'Diccionario de siglas, Boinas y Cursos, Toques de Clarín y Estudio para Oposiciones',
        'Checklist offline de Oposiciones (GNR / PSP / Fuerzas Armadas) con ítems personales',
        'Pack Comunidad (GIFs, stickers PNG, fondos + 4 recompensas extra del Quiz)',
      ],
    },
    {
      section: 'Comunidad: Chat, Encuestas y Admin Privado',
      items: [
        'Chat de la Comunidad en tiempo real (Firebase) con Google, indicativo propio sin correo público, selector de emojis, menciones @indicativo, separadores de fecha y anti-spam',
        'Encuestas públicas con votos y barras de porcentaje en tiempo real',
        'Votación anónima (1 voto por dispositivo, sin cuenta)',
        'Pestaña privada Admin (en Más) con KPIs, visitas, clics, encuestas, salas GPS y CSV',
      ],
    },
    {
      section: 'Perfil, Temas, Idioma y Copia',
      items: [
        '10 temas visuales (Año Nuevo, Glass, Glass Oscuro, Calavera, Camuflaje, Desierto, Nocturno GOE, Naval, Ártico, Clásico) + modo Oscuro/Claro',
        'Selector instantáneo PT / EN / ES guardado sin conexión',
        'Progresión de 13 niveles con tarjeta compartible (Stories)',
        '9 logros coleccionables con barra de progreso',
        'Exportar/importar código de respaldo sin crear cuenta',
        'Controles de sonido, vibración y gestos táctiles más reinicio local',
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
        'Carga bajo demanda (lazy loading), caché optimizada y barras GPU (>75% más ligero al iniciar)',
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
