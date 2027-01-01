import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BookText,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Crosshair,
  ExternalLink,
  Gift,
  GraduationCap,
  MapPin,
  Radio,
  Shield,
  ShoppingBag,
  Volume2,
  Wrench,
} from 'lucide-react';
import { PafCalculatorTool } from './tools/PafCalculatorTool';
import { RibbonRackTool } from './tools/RibbonRackTool';
import { FieldKitTool } from './tools/FieldKitTool';
import { AcronymsTool } from './tools/AcronymsTool';
import { BeretsCoursesTool } from './tools/BeretsCoursesTool';
import { BugleCallsTool } from './tools/BugleCallsTool';
import { ExamPrepTool } from './tools/ExamPrepTool';
import { ExamChecklistTool } from './tools/ExamChecklistTool';
import { OpticsZeroTool } from './tools/OpticsZeroTool';
import { CommunityPackTool } from './tools/CommunityPackTool';
import { TeamGpsTool } from './tools/TeamGpsTool';
import { WhereAmITool } from './tools/WhereAmITool';
import { useI18n } from '../i18n/I18nContext';
import type { AppLanguage } from '../i18n/translations';
import type { UserProgress } from '../types/ranks';
import { AIRSOFT_EXTERNAL_LINK } from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';

export type ToolSectionId =
  | 'onde'
  | 'radar'
  | 'paf'
  | 'barretes'
  | 'terreno'
  | 'otica'
  | 'siglas'
  | 'boinas'
  | 'toques'
  | 'concursos'
  | 'checklist'
  | 'pack';

type ToolGroupId = 'location' | 'field' | 'reference';

interface ToolMeta {
  id: ToolSectionId;
  group: ToolGroupId;
  icon: React.ComponentType<{ className?: string }>;
  online?: boolean;
  label: Record<AppLanguage, string>;
  shortDesc: Record<AppLanguage, string>;
}

const TOOL_GROUPS: Array<{
  id: ToolGroupId;
  title: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
}> = [
  {
    id: 'location',
    title: {
      pt: 'Localização e Equipa',
      en: 'Location & Team',
      es: 'Ubicación y Equipo',
    },
    subtitle: {
      pt: 'Requer internet / GPS',
      en: 'Requires internet / GPS',
      es: 'Requiere internet / GPS',
    },
  },
  {
    id: 'field',
    title: {
      pt: 'Cálculo e Terreno',
      en: 'Calculators & Field',
      es: 'Cálculo y Terreno',
    },
    subtitle: {
      pt: 'Funciona 100% offline',
      en: 'Works 100% offline',
      es: 'Funciona 100% offline',
    },
  },
  {
    id: 'reference',
    title: {
      pt: 'Consulta e Carreira',
      en: 'Reference & Prep',
      es: 'Consulta y Carrera',
    },
    subtitle: {
      pt: 'Guias rápidos offline',
      en: 'Quick offline guides',
      es: 'Guías rápidas offline',
    },
  },
];

const TOOLS: ToolMeta[] = [
  {
    id: 'onde',
    group: 'location',
    icon: MapPin,
    online: true,
    label: { pt: 'Onde Estou?', en: 'Where Am I?', es: '¿Dónde Estoy?' },
    shortDesc: {
      pt: 'Coordenadas WGS84, DMS e UTM no mapa',
      en: 'WGS84, DMS & UTM coordinates on map',
      es: 'Coordenadas WGS84, DMS y UTM en el mapa',
    },
  },
  {
    id: 'radar',
    group: 'location',
    icon: Radio,
    online: true,
    label: { pt: 'Radar GPS', en: 'GPS Radar', es: 'Radar GPS' },
    shortDesc: {
      pt: 'Salas privadas para partilhar posição em tempo real',
      en: 'Private rooms to share live team location',
      es: 'Salas privadas para compartir posición en vivo',
    },
  },
  {
    id: 'paf',
    group: 'field',
    icon: Activity,
    label: { pt: 'Calculadora PAF', en: 'Fitness Test (PAF)', es: 'Calculadora PAF' },
    shortDesc: {
      pt: 'Simula provas físicas e resultados',
      en: 'Simulate physical fitness tests & scores',
      es: 'Simula pruebas físicas y resultados',
    },
  },
  {
    id: 'terreno',
    group: 'field',
    icon: Compass,
    label: { pt: 'Kit Terreno', en: 'Field Kit', es: 'Kit de Campo' },
    shortDesc: {
      pt: 'Conversões, azimutes e referências de mapa',
      en: 'Conversions, azimuths & map references',
      es: 'Conversiones, acimuts y referencias',
    },
  },
  {
    id: 'otica',
    group: 'field',
    icon: Crosshair,
    label: { pt: 'Ótica (MOA/MIL)', en: 'Optics (MOA/MIL)', es: 'Óptica (MOA/MIL)' },
    shortDesc: {
      pt: 'Ajuste de cliques, MOA e MIL',
      en: 'Click adjustments, MOA & MIL math',
      es: 'Ajuste de clics, MOA y MIL',
    },
  },
  {
    id: 'barretes',
    group: 'field',
    icon: Award,
    label: { pt: 'Barretes', en: 'Ribbon Rack', es: 'Pasadores' },
    shortDesc: {
      pt: 'Monta e organiza condecorações',
      en: 'Build and order medal ribbon racks',
      es: 'Organiza y monta pasadores',
    },
  },
  {
    id: 'siglas',
    group: 'reference',
    icon: BookText,
    label: { pt: 'Siglas', en: 'Acronyms', es: 'Siglas' },
    shortDesc: {
      pt: 'Dicionário de abreviaturas militares e policiais',
      en: 'Military & police abbreviations dictionary',
      es: 'Diccionario de siglas militares y policiales',
    },
  },
  {
    id: 'boinas',
    group: 'reference',
    icon: Shield,
    label: { pt: 'Boinas & Cursos', en: 'Berets & Courses', es: 'Boinas y Cursos' },
    shortDesc: {
      pt: 'Cores de boina e cursos de especialidade',
      en: 'Beret colors & specialty courses',
      es: 'Colores de boina y cursos especiales',
    },
  },
  {
    id: 'toques',
    group: 'reference',
    icon: Volume2,
    label: { pt: 'Toques & Bandeira', en: 'Calls & Flag', es: 'Toques y Bandera' },
    shortDesc: {
      pt: 'Toques de clarim e protocolo da bandeira',
      en: 'Bugle calls & flag protocol guide',
      es: 'Toques de corneta y protocolo de bandera',
    },
  },
  {
    id: 'concursos',
    group: 'reference',
    icon: GraduationCap,
    label: { pt: 'Concursos', en: 'Exams & Careers', es: 'Oposiciones' },
    shortDesc: {
      pt: 'Informação de acesso às forças',
      en: 'Entry requirements & career info',
      es: 'Información de acceso a los cuerpos',
    },
  },
  {
    id: 'checklist',
    group: 'reference',
    icon: ClipboardCheck,
    label: { pt: 'Checklist', en: 'Checklist', es: 'Checklist' },
    shortDesc: {
      pt: 'Lista prática para preparação de provas',
      en: 'Practical prep checklist for exams',
      es: 'Lista práctica para preparar pruebas',
    },
  },
  {
    id: 'pack',
    group: 'reference',
    icon: Gift,
    label: { pt: 'Pack Comunidade', en: 'Community Pack', es: 'Pack Comunidad' },
    shortDesc: {
      pt: 'GIFs, stickers e cartões para partilhar',
      en: 'GIFs, stickers & shareable cards',
      es: 'GIFs, stickers y tarjetas para compartir',
    },
  },
];

interface ToolsViewProps {
  requestedTool?: { id: ToolSectionId; nonce: number } | null;
  initialRoomCode?: string | null;
  progress?: UserProgress;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  requestedTool,
  initialRoomCode,
  progress,
}) => {
  const { lang } = useI18n();
  const [activeTool, setActiveTool] = useState<ToolSectionId | null>(
    requestedTool?.id ?? (initialRoomCode ? 'radar' : null)
  );

  useEffect(() => {
    if (requestedTool?.id) {
      setActiveTool(requestedTool.id);
    }
  }, [requestedTool]);

  useEffect(() => {
    if (initialRoomCode) {
      setActiveTool('radar');
    }
  }, [initialRoomCode]);

  const currentMeta = activeTool ? TOOLS.find((item) => item.id === activeTool) ?? null : null;

  const uiCopy = {
    eyebrow:
      lang === 'en'
        ? '12 tools · organized by category'
        : lang === 'es'
          ? '12 herramientas · organizadas por categoría'
          : '12 ferramentas · organizadas por categoria',
    title:
      lang === 'en'
        ? 'Tools & Training'
        : lang === 'es'
          ? 'Herramientas e Instrucción'
          : 'Ferramentas e Instrução',
    hubHint:
      lang === 'en'
        ? 'Tap any tool below to open it.'
        : lang === 'es'
          ? 'Toca cualquier herramienta para abrirla.'
          : 'Toca numa ferramenta abaixo para abrir.',
    back:
      lang === 'en'
        ? 'All tools'
        : lang === 'es'
          ? 'Todas las herramientas'
          : 'Todas as ferramentas',
    onlineTag: lang === 'en' ? 'Online' : lang === 'es' ? 'Online' : 'Online',
  };

  if (!activeTool) {
    return (
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-5">
        <header className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
            <Wrench className="w-4 h-4 shrink-0" />
            <span>{uiCopy.eyebrow}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--md-on-surface)]">
            {uiCopy.title}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--md-on-surface-variant)]">
            {uiCopy.hubHint}
          </p>
        </header>

        <div className="flex flex-col gap-5">
          {TOOL_GROUPS.map((group) => {
            const items = TOOLS.filter((item) => item.group === group.id);
            return (
              <section key={group.id} className="flex flex-col gap-2.5">
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2 className="text-sm font-bold text-[var(--md-on-surface)]">
                    {group.title[lang]}
                  </h2>
                  <span className="text-[11px] text-[var(--md-on-surface-variant)] shrink-0">
                    {group.subtitle[lang]}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {items.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setActiveTool(tool.id)}
                        className="group min-h-[72px] w-full rounded-2xl border border-[var(--md-outline-variant)]/75 bg-[var(--md-surface-container)]/92 hover:bg-[var(--md-surface-container-high)] hover:border-[#f2cc4d]/55 p-3.5 flex items-center gap-3 text-left transition-all active:scale-[0.99] cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[#f5d04e] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                              {tool.label[lang]}
                            </span>
                            {tool.online && (
                              <span className="text-[10px] font-semibold text-[#74b4ed] shrink-0">
                                · {uiCopy.onlineTag}
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-[var(--md-on-surface-variant)] mt-0.5 line-clamp-1">
                            {tool.shortDesc[lang]}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] group-hover:text-[#f5d04e] shrink-0 transition-colors" />
                      </button>
                    );
                  })}
                  {group.id === 'location' && (
                    <a
                      href={AIRSOFT_EXTERNAL_LINK.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => void recordCommunityLinkClick('airsoft')}
                      title={AIRSOFT_EXTERNAL_LINK.disclaimer[lang]}
                      className="group min-h-[72px] w-full rounded-2xl border border-[#74b4ed]/40 bg-[var(--md-surface-container)]/92 hover:bg-[var(--md-surface-container-high)] hover:border-[#f2cc4d]/55 p-3.5 flex items-center gap-3 text-left transition-all active:scale-[0.99]"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#74b4ed]/18 border border-[#74b4ed]/35 text-[#74b4ed] flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                            {AIRSOFT_EXTERNAL_LINK.name}
                          </span>
                          <span className="text-[10px] font-semibold text-[#74b4ed] shrink-0">
                            · {AIRSOFT_EXTERNAL_LINK.tag[lang]}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[var(--md-on-surface-variant)] mt-0.5 line-clamp-1">
                          {AIRSOFT_EXTERNAL_LINK.shortDesc[lang]}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-[#74b4ed] group-hover:text-[#f5d04e] shrink-0 transition-colors" />
                    </a>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveTool(null)}
          className="min-h-[42px] pl-2.5 pr-4 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] hover:bg-[var(--md-surface-container-high)] hover:border-[#f2cc4d]/55 text-xs font-bold text-[var(--md-on-surface)] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-4 h-4 text-[#f5d04e]" />
          <span>{uiCopy.back}</span>
        </button>

        {currentMeta && (
          <div className="text-xs font-semibold text-[#f2cc4d] truncate min-w-0">
            {currentMeta.label[lang]}
          </div>
        )}
      </div>

      {activeTool === 'onde' && (
        <WhereAmITool onOpenRadar={() => setActiveTool('radar')} />
      )}
      {activeTool === 'radar' && <TeamGpsTool initialRoomCode={initialRoomCode} />}
      {activeTool === 'paf' && <PafCalculatorTool />}
      {activeTool === 'barretes' && <RibbonRackTool />}
      {activeTool === 'terreno' && <FieldKitTool />}
      {activeTool === 'otica' && <OpticsZeroTool />}
      {activeTool === 'siglas' && <AcronymsTool />}
      {activeTool === 'boinas' && <BeretsCoursesTool />}
      {activeTool === 'toques' && <BugleCallsTool />}
      {activeTool === 'concursos' && <ExamPrepTool />}
      {activeTool === 'checklist' && <ExamChecklistTool />}
      {activeTool === 'pack' && <CommunityPackTool progress={progress} />}
    </div>
  );
};
