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
    id: 'conteudos-pausa',
    question: 'Que conteúdos querem ver primeiro quando voltarmos da pausa?',
    status: 'open',
    sourceNote: 'Inclui votos iniciais do canal Última Razão • Quartel-General (Messenger)',
    order: 0,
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
    id: 'proximos-paises',
    question: 'Que país ou força gostavam de ver adicionado a seguir na PostosPT?',
    status: 'closed',
    sourceNote: 'Concluída — Reino Unido, França, Itália e Alemanha adicionados na v3.4.0!',
    order: 1,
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
];
