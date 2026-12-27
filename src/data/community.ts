export interface CommunityLinkItem {
  id: 'goe' | 'quartel' | 'tiktok' | 'discord' | 'github';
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
    url: 'https://www.facebook.com/share/1AaggEGHea/',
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
