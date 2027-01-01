export interface BuiltInPollOption {
  id: string;
  label: string;
  baseVotes: number;
  order: number;
}

export interface BuiltInPoll {
  id: string;
  question: string;
  status: 'open' | 'closed';
  sourceNote: string;
  order: number;
  options: BuiltInPollOption[];
}

export const POLL_ADMIN_EMAIL = 'hugor671@gmail.com';

export const BUILT_IN_POLLS: BuiltInPoll[] = [
  {
    id: 'prioridades-2027',
    question: 'O que queres ver como prioridade no PostosPT em 2027?',
    status: 'open',
    sourceNote: 'Nova sondagem de 2027 — 1 voto anónimo por dispositivo',
    order: 0,
    options: [
      {
        id: 'mais-paises',
        label: 'Mais países e forças (ex.: NATO / CPLP) 🌍',
        baseVotes: 0,
        order: 0,
      },
      {
        id: 'mais-jogos',
        label: 'Novos mini-jogos e desafios diários 🎮',
        baseVotes: 0,
        order: 1,
      },
      {
        id: 'mais-radar',
        label: 'Melhorias no Radar GPS (rotas e pontos) 📡',
        baseVotes: 0,
        order: 2,
      },
      {
        id: 'mais-ferramentas',
        label: 'Novas ferramentas offline de estudo e terreno 🛠️',
        baseVotes: 0,
        order: 3,
      },
    ],
  },
  {
    id: 'conteudos-pausa',
    question: 'Que conteúdos querem ver primeiro quando voltarmos da pausa?',
    status: 'open',
    sourceNote: 'Inclui votos iniciais do canal Última Razão • Quartel-General (Messenger)',
    order: 1,
    options: [
      {
        id: 'psp-eir',
        label: 'Vídeos completos de operações (PSP / EIR) 🚨',
        baseVotes: 87,
        order: 0,
      },
      {
        id: 'goe-arquivo',
        label: 'Vídeos e fotos de arquivo / treinos do G.O.E. 🦅',
        baseVotes: 44,
        order: 1,
      },
      {
        id: 'historia-equipamento',
        label: 'Curiosidades, história e equipamento tático ⚔️',
        baseVotes: 33,
        order: 2,
      },
    ],
  },
  {
    id: 'proximos-gifs',
    question: 'Que frases querem no próximo Pack de GIFs e Stickers?',
    status: 'open',
    sourceNote: 'As mais votadas entram na próxima atualização do Pack da Comunidade',
    order: 2,
    options: [
      {
        id: 'alvorada',
        label: '«A alvorada custou» ☕',
        baseVotes: 0,
        order: 0,
      },
      {
        id: 'paisana',
        label: '«À paisana» 🕶️',
        baseVotes: 0,
        order: 1,
      },
      {
        id: 'silencio',
        label: '«Em modo silêncio» 🤫',
        baseVotes: 0,
        order: 2,
      },
      {
        id: 'aguardar',
        label: '«A aguardar ordens» 🫡',
        baseVotes: 0,
        order: 3,
      },
    ],
  },
  {
    id: 'proximos-paises',
    question: 'Que país ou força gostavam de ver adicionado a seguir na PostosPT?',
    status: 'closed',
    sourceNote: 'Concluída — Reino Unido, França, Itália e Alemanha adicionados na v3.4.0!',
    order: 3,
    options: [
      {
        id: 'uk-sas',
        label: 'Reino Unido (SAS / British Army) 🇬🇧',
        baseVotes: 0,
        order: 0,
      },
      {
        id: 'fr-legion',
        label: 'França (Légion Étrangère / GIGN) 🇫🇷',
        baseVotes: 0,
        order: 1,
      },
      {
        id: 'it-carabinieri',
        label: 'Itália (Carabinieri / Col Moschin) 🇮🇹',
        baseVotes: 0,
        order: 2,
      },
      {
        id: 'de-ksk',
        label: 'Alemanha (KSK / Bundeswehr) 🇩🇪',
        baseVotes: 0,
        order: 3,
      },
    ],
  },
];

const BUILT_IN_POLL_I18N: Record<
  string,
  {
    en: { question: string; sourceNote: string; options: Record<string, string> };
    es: { question: string; sourceNote: string; options: Record<string, string> };
  }
> = {
  'prioridades-2027': {
    en: {
      question: 'What should be the top priority for PostosPT in 2027?',
      sourceNote: 'New 2027 poll — 1 anonymous vote per device',
      options: {
        'mais-paises': 'More countries and forces (e.g., NATO / CPLP) 🌍',
        'mais-jogos': 'New mini-games and daily challenges 🎮',
        'mais-radar': 'GPS Radar upgrades (routes & waypoints) 📡',
        'mais-ferramentas': 'New offline study and field tools 🛠️',
      },
    },
    es: {
      question: '¿Qué debería ser prioritario en PostosPT en 2027?',
      sourceNote: 'Nueva encuesta 2027 — 1 voto anónimo por dispositivo',
      options: {
        'mais-paises': 'Más países y fuerzas (ej.: OTAN / CPLP) 🌍',
        'mais-jogos': 'Nuevos mini-juegos y desafíos diarios 🎮',
        'mais-radar': 'Mejoras en el Radar GPS (rutas y puntos) 📡',
        'mais-ferramentas': 'Nuevas herramientas offline de estudio y campo 🛠️',
      },
    },
  },
  'conteudos-pausa': {
    en: {
      question: 'What content do you want to see first when we return from break?',
      sourceNote: 'Includes initial votes from Última Razão • Quartel-General (Messenger)',
      options: {
        'psp-eir': 'Full operations videos (PSP / EIR) 🚨',
        'goe-arquivo': 'Archive videos & training photos (G.O.E.) 🦅',
        'historia-equipamento': 'Trivia, history & tactical gear ⚔️',
      },
    },
    es: {
      question: '¿Qué contenido queréis ver primero al volver de la pausa?',
      sourceNote: 'Incluye votos iniciales del canal Última Razão • Quartel-General (Messenger)',
      options: {
        'psp-eir': 'Vídeos completos de operaciones (PSP / EIR) 🚨',
        'goe-arquivo': 'Vídeos y fotos de archivo / entrenamientos (G.O.E.) 🦅',
        'historia-equipamento': 'Curiosidades, historia y equipo táctico ⚔️',
      },
    },
  },
  'proximos-gifs': {
    en: {
      question: 'Which phrases should join the next GIF & Sticker Pack?',
      sourceNote: 'Top-voted phrases enter the next Community Pack update',
      options: {
        alvorada: '“Reveille hit hard” ☕',
        paisana: '“In plain clothes” 🕶️',
        silencio: '“Silent mode” 🤫',
        aguardar: '“Awaiting orders” 🫡',
      },
    },
    es: {
      question: '¿Qué frases queréis en el próximo Pack de GIFs y Stickers?',
      sourceNote: 'Las más votadas entran en la próxima actualización del Pack',
      options: {
        alvorada: '«La diana costó» ☕',
        paisana: '«De paisano» 🕶️',
        silencio: '«En modo silencio» 🤫',
        aguardar: '«A la espera de órdenes» 🫡',
      },
    },
  },
  'proximos-paises': {
    en: {
      question: 'Which country or force would you like added next to PostosPT?',
      sourceNote: 'Completed — UK, France, Italy & Germany added in v3.4.0!',
      options: {
        'uk-sas': 'United Kingdom (SAS / British Army) 🇬🇧',
        'fr-legion': 'France (Légion Étrangère / GIGN) 🇫🇷',
        'it-carabinieri': 'Italy (Carabinieri / Col Moschin) 🇮🇹',
        'de-ksk': 'Germany (KSK / Bundeswehr) 🇩🇪',
      },
    },
    es: {
      question: '¿Qué país o fuerza te gustaría añadir a PostosPT?',
      sourceNote: 'Completada — Reino Unido, Francia, Italia y Alemania añadidos en v3.4.0!',
      options: {
        'uk-sas': 'Reino Unido (SAS / British Army) 🇬🇧',
        'fr-legion': 'Francia (Légion Étrangère / GIGN) 🇫🇷',
        'it-carabinieri': 'Italia (Carabinieri / Col Moschin) 🇮🇹',
        'de-ksk': 'Alemania (KSK / Bundeswehr) 🇩🇪',
      },
    },
  },
};

export function localizeBuiltInPollText(
  pollId: string,
  lang: string,
  fallbackQuestion: string,
  fallbackSourceNote: string
): { question: string; sourceNote: string } {
  if (lang !== 'en' && lang !== 'es') {
    return { question: fallbackQuestion, sourceNote: fallbackSourceNote };
  }
  const entry = BUILT_IN_POLL_I18N[pollId]?.[lang];
  if (!entry) return { question: fallbackQuestion, sourceNote: fallbackSourceNote };
  return { question: entry.question, sourceNote: entry.sourceNote };
}

export function localizeBuiltInOptionLabel(
  pollId: string,
  optionId: string,
  lang: string,
  fallbackLabel: string
): string {
  if (lang !== 'en' && lang !== 'es') return fallbackLabel;
  return BUILT_IN_POLL_I18N[pollId]?.[lang]?.options[optionId] ?? fallbackLabel;
}
