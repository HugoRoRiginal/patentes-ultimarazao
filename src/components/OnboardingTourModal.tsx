import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitCompareArrows,
  Info,
  MapPin,
  Medal,
  Radio,
  Shield,
  Smartphone,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import type { ToolSectionId } from './ToolsView';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';
import { APP_VERSION } from '../data/changelog';
import { SkullBrandIcon } from './icons/TacticalSkullIcons';

export const ONBOARDING_DONE_KEY = 'postospt:onboarding-done-v2';

export function shouldOpenOnboardingOnLoad(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ONBOARDING_DONE_KEY) !== '1';
  } catch {
    return false;
  }
}

export function markOnboardingDone(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_DONE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

interface TourStep {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  badge: string;
  title: string;
  summary: string;
  bullets: string[];
  actionLabel?: string;
  targetTab?: AppTab;
  targetTool?: ToolSectionId;
}

function getTourSteps(lang: AppLanguage): TourStep[] {
  if (lang === 'en') {
    return [
      {
        id: 'welcome',
        icon: Sparkles,
        accent: '#f5d04e',
        badge: `Welcome · v${APP_VERSION}`,
        title: 'Everything inside PostosPT',
        summary:
          'A quick tour of all features: 11 countries, 41 structures, 599 ranks, 32 special units, offline tools, and live GPS maps.',
        bullets: [
          '10 high-contrast dark themes (incl. Camo, Desert, Night Ops, Naval & Arctic), custom settings & PT/EN/ES.',
          '9 offline mini-games inside Quiz (incl. Tetris & Pinball) and JogarAirsoft.pt community link.',
          'Replay this tutorial anytime from About, Install App, or the floating notice.',
        ],
      },
      {
        id: 'explore',
        icon: Shield,
        accent: '#74b4ed',
        badge: 'Tab 1 · Ranks',
        title: 'Explore Ranks, NATO Glossary & Special Units',
        summary: 'Browse and search 599 ranks across 41 forces in 11 countries.',
        bullets: [
          'Filter by country, force, or category (Officers, Warrant, NCOs, Enlisted).',
          'Use "What rank did I see?" visual identifier and save favorites.',
          'Open the Glossary for OF/WO/OR codes, Protocol, and 32 special units.',
        ],
        actionLabel: 'Open Ranks',
        targetTab: 'explore',
      },
      {
        id: 'compare',
        icon: GitCompareArrows,
        accent: '#74b4ed',
        badge: 'Tab 1 · Ranks → Compare',
        title: 'Side-by-Side Rank Equivalences',
        summary: 'Compare 2 or 3 structures across 6 hierarchical tiers.',
        bullets: [
          'Mix armies, navies, air forces, police, and fire services.',
          'Tap any rank card to view full details and NATO code.',
          'Export a vertical Stories image of your comparison.',
        ],
        actionLabel: 'Open Compare',
        targetTab: 'compare',
      },
      {
        id: 'quiz',
        icon: Award,
        accent: '#f5d04e',
        badge: 'Tab 2 · Quiz',
        title: 'Train with Quizzes & Flashcards',
        summary: 'Test your recognition with streaks, records, and country filters.',
        bullets: [
          'Daily Challenge, Insignia → Rank, Equivalences, and "Who ranks higher?".',
          'Sudden Death, 60s Time Attack, Flashcards, and Weak Spots review.',
          'Share your score card and challenge friends.',
        ],
        actionLabel: 'Open Quiz',
        targetTab: 'quiz',
      },
      {
        id: 'gps',
        icon: Radio,
        accent: '#34d399',
        badge: 'Tab 3 · Tools (Maps & GPS)',
        title: '"Where Am I?" & Live Squad Radar GPS',
        summary: 'Two real-time Google Maps tools built right into the app.',
        bullets: [
          'Where Am I?: instant map without login, with WGS84, DMS, and UTM coordinates.',
          'Radar GPS: private 8-char code rooms with live team pins, distance, and NATO mils.',
          'Tactical statuses (OK, Moving, Hold, SOS, Paused) and revocable GPS consent.',
        ],
        actionLabel: 'Open Radar GPS',
        targetTab: 'tools',
        targetTool: 'radar',
      },
      {
        id: 'tools',
        icon: Wrench,
        accent: '#74b4ed',
        badge: 'Tab 3 · 10 Offline Tools',
        title: 'Practical Field & Study Utilities',
        summary: 'Everything else in Tools works 100% offline.',
        bullets: [
          'PAF Fitness Calculator, Ribbon Rack Simulator, and Field Kit (NATO/Morse/UTM).',
          'Optics (MOA/MRAD), Acronyms, Berets & Courses, and Bugle Calls.',
          'Exam Prep, Exam Checklist, and Community Pack (GIFs, Stickers, Wallpapers).',
        ],
        actionLabel: 'Open Tools',
        targetTab: 'tools',
        targetTool: 'paf',
      },
      {
        id: 'topbar',
        icon: Compass,
        accent: '#f5d04e',
        badge: 'Always on top',
        title: 'Floating Tactical Top Bar',
        summary: 'Available from every tab with a single tap.',
        bullets: [
          'Compass with degrees, NATO mils, and manual fallback.',
          'Daily Step Counter (auto on Android, tap Start on iPhone).',
          'Live Weather, Local Clock, and quick GPS ("Where Am I?") button.',
        ],
      },
      {
        id: 'profile',
        icon: Medal,
        accent: '#f5d04e',
        badge: 'Tab 5 · More → Profile & Tab 4 · Community',
        title: 'Progress, Medals & Community Polls',
        summary: 'Track your mastery locally without needing an account.',
        bullets: [
          '13 progression ranks, 9 collectible medals, and local backup/import.',
          'Real-time Community Chat with emojis, @callsign replies & anonymous live polls.',
          'Check live click stats for community links (including JogarAirsoft.pt).',
        ],
        actionLabel: 'Open Profile',
        targetTab: 'profile',
      },
      {
        id: 'pwa',
        icon: Smartphone,
        accent: '#74b4ed',
        badge: 'Tab 5 · More → Install App',
        title: 'Install as an Offline Mobile App',
        summary: 'Add PostosPT to your home screen on Android or iPhone.',
        bullets: [
          'Step-by-step illustrated guides for Chrome (Android) and Safari (iPhone).',
          'Works offline for ranks, compare, quiz, 9 mini-games, and field tools.',
          'Unlocks bonus GIFs, stickers, and wallpapers in the Community Pack.',
        ],
        actionLabel: 'Open Install Guide',
        targetTab: 'tutorial',
      },
      {
        id: 'about',
        icon: Info,
        accent: '#f5d04e',
        badge: 'Tabs 4 & 5 · Community & More',
        title: 'Changelog & Independent Project Notice',
        summary: 'Stay updated and review the official project disclaimer.',
        bullets: [
          'Independent, educational, and unofficial project with no institutional affiliation.',
          'GPS tools are for recreational/informal coordination (not official emergencies).',
          'Full changelog and community links available in Updates & About.',
        ],
        actionLabel: 'Open About',
        targetTab: 'about',
      },
    ];
  }

  if (lang === 'es') {
    return [
      {
        id: 'welcome',
        icon: Sparkles,
        accent: '#f5d04e',
        badge: `Bienvenido · v${APP_VERSION}`,
        title: 'Todo lo que incluye PostosPT',
        summary:
          'Un recorrido rápido por todas las funciones: 11 países, 41 estructuras, 599 rangos, 32 unidades especiales, utilidades offline y mapas GPS.',
        bullets: [
          '10 temas oscuros de alto contraste (incl. Bosque, Desierto, Nocturno GOE, Naval y Ártico), ajustes y PT/EN/ES.',
          '9 mini-juegos offline en Quiz (incl. Tetris y Pinball) y enlace a JogarAirsoft.pt.',
          'Puedes repetir este tutorial desde Acerca de, Instalar App o el aviso flotante.',
        ],
      },
      {
        id: 'explore',
        icon: Shield,
        accent: '#74b4ed',
        badge: 'Pestaña 1 · Rangos',
        title: 'Explorar Rangos, Glosario OTAN y Unidades',
        summary: 'Consulta y busca 599 rangos de 41 fuerzas en 11 países.',
        bullets: [
          'Filtra por país, fuerza o categoría (Oficiales, Suboficiales, Tropa).',
          'Usa el identificador visual «¿Qué rango vi?» y guarda favoritos.',
          'Abre el Glosario para códigos OF/WO/OR, Protocolo y 32 unidades especiales.',
        ],
        actionLabel: 'Abrir Rangos',
        targetTab: 'explore',
      },
      {
        id: 'compare',
        icon: GitCompareArrows,
        accent: '#74b4ed',
        badge: 'Pestaña 1 · Rangos → Comparar',
        title: 'Equivalencias Lado a Lado',
        summary: 'Compara 2 o 3 estructuras en 6 escalones jerárquicos.',
        bullets: [
          'Combina ejércitos, armadas, fuerzas aéreas, policías y bomberos.',
          'Toca cualquier rango para ver su detalle y código OTAN.',
          'Genera una imagen vertical para compartir en Stories.',
        ],
        actionLabel: 'Abrir Comparador',
        targetTab: 'compare',
      },
      {
        id: 'quiz',
        icon: Award,
        accent: '#f5d04e',
        badge: 'Pestaña 2 · Quiz',
        title: 'Entrena con Quiz y Flashcards',
        summary: 'Pon a prueba tus conocimientos con rachas, récords y filtro por país.',
        bullets: [
          'Reto diario, Insignia → Rango, Equivalencias y «¿Cuál es superior?».',
          'Muerte Súbita, Contrarreloj 60s, Flashcards y repaso de fallos.',
          'Comparte tu puntuación y desafía a un amigo.',
        ],
        actionLabel: 'Abrir Quiz',
        targetTab: 'quiz',
      },
      {
        id: 'gps',
        icon: Radio,
        accent: '#34d399',
        badge: 'Pestaña 3 · Herramientas (GPS)',
        title: '«¿Dónde Estoy?» y Radar GPS de Equipo',
        summary: 'Dos herramientas con Google Maps integradas directamente en la app.',
        bullets: [
          '¿Dónde Estoy?: mapa instantáneo sin cuenta con coordenadas WGS84, DMS y UTM.',
          'Radar GPS: salas privadas de 8 caracteres con posición en vivo, distancia y mils OTAN.',
          'Estados rápidos (OK, Mover, Hold, SOS, Pausa) y consentimiento GPS revocable.',
        ],
        actionLabel: 'Abrir Radar GPS',
        targetTab: 'tools',
        targetTool: 'radar',
      },
      {
        id: 'tools',
        icon: Wrench,
        accent: '#74b4ed',
        badge: 'Pestaña 3 · 10 Herramientas Offline',
        title: 'Utilidades de Campo y Estudio',
        summary: 'El resto de herramientas funciona 100% sin conexión.',
        bullets: [
          'Calculadora PAF, Pasadores SVG y Kit de Terreno (OTAN/Morse/UTM).',
          'Óptica (MOA/MRAD), Siglas, Boinas y Cursos y Toques de Clarín.',
          'Estudio, Checklist de Oposiciones y Pack Comunidad (GIFs, Stickers, Fondos).',
        ],
        actionLabel: 'Abrir Herramientas',
        targetTab: 'tools',
        targetTool: 'paf',
      },
      {
        id: 'topbar',
        icon: Compass,
        accent: '#f5d04e',
        badge: 'Siempre arriba',
        title: 'Barra Táctica Flotante',
        summary: 'Accesible desde cualquier pantalla con un toque.',
        bullets: [
          'Brújula con grados, mils OTAN y modo manual.',
          'Contador de pasos diario (automático en Android, manual en iPhone).',
          'Tiempo, hora local y acceso rápido GPS («¿Dónde Estoy?»).',
        ],
      },
      {
        id: 'profile',
        icon: Medal,
        accent: '#f5d04e',
        badge: 'Pestaña 5 · Más → Perfil y 4 · Comunidad',
        title: 'Progreso, Medallas y Encuestas',
        summary: 'Sigue tu avance localmente sin necesidad de crear cuenta.',
        bullets: [
          '13 rangos de perfil, 9 medallas y copia de seguridad local.',
          'Chat de la Comunidad en tiempo real con emojis, menciones @indicativo y encuestas.',
          'Consulta el conteo de clics de los enlaces de comunidad (incl. JogarAirsoft.pt).',
        ],
        actionLabel: 'Abrir Perfil',
        targetTab: 'profile',
      },
      {
        id: 'pwa',
        icon: Smartphone,
        accent: '#74b4ed',
        badge: 'Pestaña 5 · Más → Instalar App',
        title: 'Instalar como App Offline',
        summary: 'Añade PostosPT a tu pantalla de inicio en Android o iPhone.',
        bullets: [
          'Guías ilustradas paso a paso para Chrome (Android) y Safari (iPhone).',
          'Funciona sin conexión en rangos, comparador, quiz, 9 mini-juegos y utilidades offline.',
          'Desbloquea GIFs, stickers y fondos extra en el Pack Comunidad.',
        ],
        actionLabel: 'Ver Guía',
        targetTab: 'tutorial',
      },
      {
        id: 'about',
        icon: Info,
        accent: '#f5d04e',
        badge: 'Pestañas 4 y 5 · Comunidad y Más',
        title: 'Historial y Aviso de Proyecto Independiente',
        summary: 'Mantente al día y revisa el aviso legal del proyecto.',
        bullets: [
          'Proyecto independiente, educativo y no oficial, sin afiliación institucional.',
          'Las funciones GPS son para coordinación informal/recreativa (no emergencias).',
          'Changelog completo y enlaces de comunidad en Novedades y Acerca de.',
        ],
        actionLabel: 'Abrir Acerca de',
        targetTab: 'about',
      },
    ];
  }

  return [
    {
      id: 'welcome',
      icon: Sparkles,
      accent: '#f5d04e',
      badge: `Bem-vindo · v${APP_VERSION}`,
      title: 'Tudo o que o PostosPT tem para ti',
      summary:
        'Tour rápido por todas as opções: 11 países, 41 estruturas, 599 postos, 32 unidades especiais, ferramentas offline e mapas GPS.',
      bullets: [
        '10 temas escuros de alto contraste (incl. Camuflado, Deserto, Noite GOE, Naval e Ártico), definições e PT/EN/ES.',
        '9 mini-jogos offline no Quiz (incl. Tetris e Pinball) e ligação externa ao JogarAirsoft.pt.',
        'Podes rever este tutorial a qualquer momento em Sobre, Instalar App ou no aviso flutuante.',
      ],
    },
    {
      id: 'explore',
      icon: Shield,
      accent: '#74b4ed',
      badge: 'Aba 1 · Patentes',
      title: 'Explorar Patentes, Glossário OTAN e Unidades',
      summary: 'Pesquisa e consulta 599 postos de 41 estruturas em 11 países.',
      bullets: [
        'Filtra por país, força ou categoria (Oficiais, Warrant, Sargentos, Praças).',
        'Usa o identificador visual «Que patente vi?» e guarda os teus favoritos.',
        'Abre o Glossário para códigos OF/WO/OR, Protocolo e 32 unidades especiais.',
      ],
      actionLabel: 'Abrir Patentes',
      targetTab: 'explore',
    },
    {
      id: 'compare',
      icon: GitCompareArrows,
      accent: '#74b4ed',
      badge: 'Aba 1 · Patentes → Comparar',
      title: 'Comparador de Equivalências Lado a Lado',
      summary: 'Compara 2 ou 3 estruturas nos 6 escalões hierárquicos.',
      bullets: [
        'Cruza exércitos, marinhas, forças aéreas, polícias e bombeiros.',
        'Toca em qualquer posto para ver detalhes e código OTAN.',
        'Exporta uma imagem vertical pronta a partilhar nas Stories.',
      ],
      actionLabel: 'Abrir Comparador',
      targetTab: 'compare',
    },
    {
      id: 'quiz',
      icon: Award,
      accent: '#f5d04e',
      badge: 'Aba 2 · Quiz',
      title: 'Treinar com Quiz e Flashcards',
      summary: 'Põe à prova o teu conhecimento com recordes, sequências e filtro por país.',
      bullets: [
        'Desafio do dia, Insígnia → Posto, Equivalências e «Qual é o superior?».',
        'Morte Súbita, Contra-Relógio (60s), Flashcards e rever pontos fracos.',
        'Partilha o teu resultado e desafia um amigo.',
      ],
      actionLabel: 'Abrir Quiz',
      targetTab: 'quiz',
    },
    {
      id: 'gps',
      icon: Radio,
      accent: '#34d399',
      badge: 'Aba 3 · Ferramentas (GPS)',
      title: '«Onde Estou?» e Radar GPS da Equipa',
      summary: 'Duas ferramentas em Google Maps integradas diretamente na aplicação.',
      bullets: [
        'Onde Estou?: mapa imediato sem conta com coordenadas WGS84, DMS e UTM.',
        'Radar GPS: salas privadas de 8 caracteres com equipa ao vivo, distância e mils OTAN.',
        'Estados rápidos (OK, Mover, Hold, SOS, Pausa) e consentimento GPS revogável.',
      ],
      actionLabel: 'Abrir Radar GPS',
      targetTab: 'tools',
      targetTool: 'radar',
    },
    {
      id: 'tools',
      icon: Wrench,
      accent: '#74b4ed',
      badge: 'Aba 3 · 10 Ferramentas Offline',
      title: 'Utilitários de Campo, Estudo e Pack',
      summary: 'Os restantes módulos de Ferramentas funcionam 100% offline.',
      bullets: [
        'Calculadora PAF, Simulador de Barretes e Kit de Terreno (NATO/Morse/UTM).',
        'Ótica (MOA/MRAD), Siglas, Boinas & Cursos e Toques de Clarim.',
        'Estudo e Checklist de Concursos + Pack da Comunidade (GIFs, Stickers e Fundos).',
      ],
      actionLabel: 'Abrir Ferramentas',
      targetTab: 'tools',
      targetTool: 'paf',
    },
    {
      id: 'topbar',
      icon: Compass,
      accent: '#f5d04e',
      badge: 'Sempre no topo',
      title: 'Barra Tática Flutuante',
      summary: 'Disponível em todas as abas com um único toque.',
      bullets: [
        'Bússola com graus, mils OTAN e ajuste manual.',
        'Contador de passos diário (automático no Android; «Ativar» no iPhone).',
        'Meteorologia, relógio local e botão rápido GPS («Onde Estou?»).',
      ],
    },
    {
      id: 'profile',
      icon: Medal,
      accent: '#f5d04e',
      badge: 'Aba 5 · Mais → Perfil & Aba 4 · Comunidade',
      title: 'Progresso, Conquistas e Sondagens',
      summary: 'Acompanha a tua evolução localmente, sem precisar de criar conta.',
      bullets: [
        '13 níveis de patente, 9 medalhas/conquistas e backup/importação local.',
        'Chat da Comunidade em direto com emojis, menções @indicativo e sondagens.',
        'Contagem ao vivo de cliques nos links da comunidade (incl. JogarAirsoft.pt).',
      ],
      actionLabel: 'Abrir Perfil',
      targetTab: 'profile',
    },
    {
      id: 'pwa',
      icon: Smartphone,
      accent: '#74b4ed',
      badge: 'Aba 5 · Mais → Instalar App',
      title: 'Instalar no Telemóvel (Offline / PWA)',
      summary: 'Adiciona o PostosPT ao ecrã principal no Android ou iPhone.',
      bullets: [
        'Guia ilustrado passo a passo para Chrome (Android) e Safari (iPhone).',
        'Funciona offline nas patentes, comparador, quiz, 9 mini-jogos e ferramentas offline.',
        'Desbloqueia GIFs, stickers e fundos bónus no Pack da Comunidade.',
      ],
      actionLabel: 'Ver Guia',
      targetTab: 'tutorial',
    },
    {
      id: 'about',
      icon: Info,
      accent: '#f5d04e',
      badge: 'Abas 4 e 5 · Comunidade & Mais',
      title: 'Changelog e Aviso de Projeto Independente',
      summary: 'Fica a par das novidades e consulta a informação legal.',
      bullets: [
        'Projeto independente, educativo e não oficial, sem afiliação institucional.',
        'As funções GPS destinam-se a coordenação informal/recreativa (não emergências).',
        'Histórico completo de versões e links da comunidade em Novidades e Sobre.',
      ],
      actionLabel: 'Abrir Sobre',
      targetTab: 'about',
    },
  ];
}

interface OnboardingTourModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: AppTab, tool?: ToolSectionId) => void;
}

export const OnboardingTourModal: React.FC<OnboardingTourModalProps> = ({
  open,
  onClose,
  onNavigate,
}) => {
  const { lang } = useI18n();
  const steps = getTourSteps(lang);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (open) setStepIndex(0);
  }, [open]);

  const handleClose = () => {
    markOnboardingDone();
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!open) return null;

  const step = steps[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const progressPct = ((stepIndex + 1) / steps.length) * 100;

  const ui =
    lang === 'en'
      ? {
          skip: 'Skip',
          prev: 'Back',
          next: 'Next',
          finish: 'Start exploring',
          closeAria: 'Close tour',
          quickHint: 'Jump to:',
        }
      : lang === 'es'
        ? {
            skip: 'Saltar',
            prev: 'Anterior',
            next: 'Siguiente',
            finish: 'Empezar',
            closeAria: 'Cerrar recorrido',
            quickHint: 'Ir a:',
          }
        : {
            skip: 'Saltar',
            prev: 'Anterior',
            next: 'Seguinte',
            finish: 'Começar',
            closeAria: 'Fechar tutorial',
            quickHint: 'Saltar para:',
          };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-tour-title"
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface)] backdrop-blur-xl text-[var(--md-on-surface)] shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top progress bar */}
        <div className="h-1.5 w-full bg-[var(--md-surface-container-low)]">
          <div
            className="h-full bg-[var(--md-primary)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Header */}
        <div className="px-5 pt-4 pb-2 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#f5d04e]">
            <SkullBrandIcon className="w-4 h-4 shrink-0" />
            <span>PostosPT</span>
            <span className="text-[#d2e3f3]/70 font-mono font-medium">
              {stepIndex + 1}/{steps.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="text-xs font-semibold text-[#d2e3f3] hover:text-white cursor-pointer"
            >
              {ui.skip}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label={ui.closeAria}
              className="p-1.5 rounded-xl bg-[var(--md-surface-container-low)] hover:bg-[var(--md-surface-container-high)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-3 overflow-y-auto flex flex-col gap-3.5">
          <div className="flex items-start gap-3">
            <span
              className="w-11 h-11 rounded-2xl bg-[var(--md-surface-container-low)] border flex items-center justify-center shrink-0"
              style={{ borderColor: `${step.accent}70`, color: step.accent }}
            >
              <Icon className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex flex-col gap-0.5">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: step.accent }}
              >
                {step.badge}
              </span>
              <h2
                id="onboarding-tour-title"
                className="text-base sm:text-lg font-bold text-white leading-snug"
              >
                {step.title}
              </h2>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#e4eef7] leading-relaxed">{step.summary}</p>

          <ul className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] p-3.5 flex flex-col gap-2">
            {step.bullets.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug text-[#f0f6fc]">
                <span
                  className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: step.accent }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Quick section jump chips on the welcome slide */}
          {isFirst && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10.5px] font-semibold text-[#d2e3f3] mr-0.5">
                {ui.quickHint}
              </span>
              {(lang === 'en'
                ? [
                    { label: 'Ranks', idx: 1 },
                    { label: 'Compare', idx: 2 },
                    { label: 'Quiz', idx: 3 },
                    { label: 'GPS', idx: 4, icon: MapPin },
                    { label: 'Tools', idx: 5 },
                    { label: 'Install', idx: 8 },
                  ]
                : lang === 'es'
                  ? [
                      { label: 'Rangos', idx: 1 },
                      { label: 'Comparar', idx: 2 },
                      { label: 'Quiz', idx: 3 },
                      { label: 'GPS', idx: 4, icon: MapPin },
                      { label: 'Herramientas', idx: 5 },
                      { label: 'Instalar', idx: 8 },
                    ]
                  : [
                      { label: 'Patentes', idx: 1 },
                      { label: 'Comparar', idx: 2 },
                      { label: 'Quiz', idx: 3 },
                      { label: 'GPS', idx: 4, icon: MapPin },
                      { label: 'Ferramentas', idx: 5 },
                      { label: 'Instalar', idx: 8 },
                    ]
              ).map((chip) => (
                <button
                  key={chip.idx}
                  type="button"
                  onClick={() => setStepIndex(chip.idx)}
                  className="px-2.5 py-1 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[var(--md-on-surface)] inline-flex items-center gap-1 cursor-pointer"
                >
                  {'icon' in chip && chip.icon && <MapPin className="w-3 h-3 text-[#f5d04e]" />}
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* Direct jump action button */}
          {step.actionLabel && step.targetTab && (
            <button
              type="button"
              onClick={() => {
                markOnboardingDone();
                onNavigate(step.targetTab!, step.targetTool);
                onClose();
              }}
              className="self-start px-3.5 py-2 rounded-xl bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-container-high)] border border-[var(--md-outline-variant)] text-xs font-bold text-[var(--md-primary)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{step.actionLabel}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Progress dots */}
        <div className="px-5 pt-1 pb-2 flex items-center justify-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`${idx + 1}: ${s.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex ? 'w-6 bg-[#f5d04e]' : 'w-2 bg-[#74b4ed]/40 hover:bg-[#74b4ed]/75'
              }`}
            />
          ))}
        </div>

        {/* Footer controls */}
        <div className="px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-[var(--md-outline-variant)]/60">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className="min-h-[42px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer hover:bg-[var(--md-surface-container-high)]"
          >
            <ChevronLeft className="w-4 h-4" />
            {ui.prev}
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#f5d04e] hover:brightness-105 text-[#13263a] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {ui.finish}
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
              className="flex-1 min-h-[42px] px-4 rounded-xl bg-[#f5d04e] hover:brightness-105 text-[#13263a] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {ui.next}
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
