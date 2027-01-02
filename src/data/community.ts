export const APP_OFFICIAL_DOMAIN = 'patentesapp.net';
export const APP_OFFICIAL_ORIGIN = 'https://patentesapp.net';
export const APP_OFFICIAL_URL = 'https://patentesapp.net/';
export const FACEBOOK_PAGE_URL = 'https://www.facebook.com/maybeagoe';
export const DEFAULT_FACEBOOK_FOLLOWERS = 23510;

export interface CommunityLinkItem {
  id: 'goe' | 'fbgrupo' | 'quartel' | 'tiktok' | 'discord' | 'github' | 'airsoft';
  label: string;
  subtitle: string;
  /** Preencher apenas com os endereços oficiais reais */
  url: string | null;
}

export const COMMUNITY_LINKS: CommunityLinkItem[] = [
  {
    id: 'goe',
    label: 'Página G.O.E',
    subtitle: 'Facebook · Comunidade e atualizações',
    url: FACEBOOK_PAGE_URL,
  },
  {
    id: 'fbgrupo',
    label: 'Grupo Facebook',
    subtitle: 'Facebook · Grupo da comunidade',
    url: 'https://www.facebook.com/groups/895544667177720',
  },
  {
    id: 'quartel',
    label: 'Canal Quartel-General',
    subtitle: 'Messenger · Novidades e conteúdos',
    url: 'https://www.messenger.com/channel/maybeagoe',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    subtitle: '@g.o.e.tuga · Vídeos sobre patentes',
    url: 'https://www.tiktok.com/@g.o.e.tuga',
  },
  {
    id: 'discord',
    label: 'Discord · Base Gaming',
    subtitle: 'Discord · A nossa base Gaming e comunidade',
    url: 'https://discord.gg/5wndEnhRZd',
  },
  {
    id: 'github',
    label: 'GitHub',
    subtitle: 'Código e sugestões técnicas',
    url: 'https://github.com/HugoRoRiginal/patentes-ultimarazao',
  },
];

export const AIRSOFT_EXTERNAL_LINK = {
  name: 'JogarAirsoft.pt',
  url: 'https://www.jogarairsoft.pt/',
  tag: {
    pt: 'Externo',
    en: 'External',
    es: 'Externo',
  },
  shortDesc: {
    pt: 'Clãs, mercado e comunidade de airsoft em Portugal',
    en: 'Airsoft clans, marketplace & community in Portugal',
    es: 'Clanes, mercado y comunidad de airsoft en Portugal',
  },
  description: {
    pt: 'Plataforma dedicada ao airsoft em Portugal: aqui podes juntar-te a um clã/equipa, aceder ao mercado para comprar e vender equipamento e ficar a par da comunidade.',
    en: 'Platform dedicated to airsoft in Portugal: join a clan/team, browse the marketplace to buy and sell gear, and stay up to date with the community.',
    es: 'Plataforma dedicada al airsoft en Portugal: únete a un clan/equipo, accede al mercado para comprar y vender equipamiento y sigue a la comunidad.',
  },
  disclaimer: {
    pt: 'Serviço externo — não gerido pela PostosPT.',
    en: 'External service — not managed by PostosPT.',
    es: 'Servicio externo — no gestionado por PostosPT.',
  },
  cta: {
    pt: 'Abrir JogarAirsoft.pt',
    en: 'Open JogarAirsoft.pt',
    es: 'Abrir JogarAirsoft.pt',
  },
} as const;

