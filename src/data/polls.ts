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
];
