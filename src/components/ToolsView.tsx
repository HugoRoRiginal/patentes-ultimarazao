import React, { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  BookText,
  ClipboardCheck,
  Compass,
  Crosshair,
  Gift,
  GraduationCap,
  MapPin,
  Radio,
  Shield,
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
import type { UserProgress } from '../types/ranks';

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

const TOOL_TABS: Array<{
  id: ToolSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'onde', label: 'Onde Estou?', icon: MapPin },
  { id: 'radar', label: 'Radar GPS', icon: Radio },
  { id: 'paf', label: 'Calculadora PAF', icon: Activity },
  { id: 'barretes', label: 'Barretes', icon: Award },
  { id: 'terreno', label: 'Kit Terreno', icon: Compass },
  { id: 'otica', label: 'Ótica (MOA/MIL)', icon: Crosshair },
  { id: 'siglas', label: 'Siglas', icon: BookText },
  { id: 'boinas', label: 'Boinas & Cursos', icon: Shield },
  { id: 'toques', label: 'Toques & Bandeira', icon: Volume2 },
  { id: 'concursos', label: 'Concursos', icon: GraduationCap },
  { id: 'checklist', label: 'Checklist', icon: ClipboardCheck },
  { id: 'pack', label: 'Pack Comunidade', icon: Gift },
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
  const [activeTool, setActiveTool] = useState<ToolSectionId>(requestedTool?.id ?? 'paf');

  useEffect(() => {
    if (requestedTool?.id) {
      setActiveTool(requestedTool.id);
    }
  }, [requestedTool]);

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
          <Wrench className="w-4 h-4 shrink-0" />
          <span>
            {activeTool === 'onde'
              ? 'Localização Instantânea · Google Maps + WGS84 / DMS / UTM'
              : activeTool === 'radar'
                ? 'Tempo Real (Online) · Google Maps + Salas Privadas GPS'
                : 'Offline · Utilitários & Referência Rápida (exceto Mapas/GPS)'}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--md-on-surface)]">
          Ferramentas e Instrução
        </h1>
      </header>

      <div className="overflow-x-auto pb-1 -mx-1 px-1">
        <div className="inline-flex gap-1.5 p-1.5 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] min-w-full sm:min-w-0">
          {TOOL_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTool === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTool(tab.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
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
