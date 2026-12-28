import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { AppLanguage } from '../../i18n/translations';
import { CollapsibleCard } from '../CollapsibleCard';

type TrackId = 'gnr' | 'psp' | 'ffaa';

interface ChecklistGroup {
  id: string;
  title: Record<AppLanguage, string>;
  items: Array<{ id: string; text: Record<AppLanguage, string> }>;
}

interface CustomItem {
  id: string;
  text: string;
}

interface ChecklistState {
  checked: Record<string, boolean>;
  customItems: Record<TrackId, CustomItem[]>;
}

const STORAGE_KEY = 'postospt:exam-checklist-v1';

const DEFAULT_STATE: ChecklistState = {
  checked: {},
  customItems: {
    gnr: [],
    psp: [],
    ffaa: [],
  },
};

const TRACK_META: Record<
  TrackId,
  { label: string; subtitle: Record<AppLanguage, string> }
> = {
  gnr: {
    label: 'GNR',
    subtitle: {
      pt: 'Curso de Formação de Guardas (CFG)',
      en: 'Guard Training Course (GNR)',
      es: 'Curso de Formación de Guardias (GNR)',
    },
  },
  psp: {
    label: 'PSP',
    subtitle: {
      pt: 'Curso de Formação de Agentes (CFA)',
      en: 'Police Officer Training Course (PSP)',
      es: 'Curso de Formación de Agentes (PSP)',
    },
  },
  ffaa: {
    label: 'Forças Armadas',
    subtitle: {
      pt: 'Exército · Marinha · Força Aérea',
      en: 'Army · Navy · Air Force',
      es: 'Ejército · Armada · Fuerza Aérea',
    },
  },
};

const TRACK_GROUPS: Record<TrackId, ChecklistGroup[]> = {
  gnr: [
    {
      id: 'gnr-docs',
      title: {
        pt: 'Documentos essenciais',
        en: 'Essential documents',
        es: 'Documentos esenciales',
      },
      items: [
        {
          id: 'gnr-cc',
          text: {
            pt: 'Cartão de Cidadão válido e cópias atualizadas',
            en: 'Valid national ID card and updated copies',
            es: 'Documento de identidad válido y copias actualizadas',
          },
        },
        {
          id: 'gnr-hab',
          text: {
            pt: 'Certificado de habilitações literárias (mín. 12.º ano)',
            en: 'Academic certificate (minimum 12th grade)',
            es: 'Certificado de estudios (mínimo bachillerato)',
          },
        },
        {
          id: 'gnr-rc',
          text: {
            pt: 'Certificado do Registo Criminal dentro do prazo',
            en: 'Valid criminal record certificate',
            es: 'Certificado de antecedentes penales vigente',
          },
        },
        {
          id: 'gnr-carta',
          text: {
            pt: 'Carta de condução categoria B',
            en: 'Category B driving licence',
            es: 'Permiso de conducir categoría B',
          },
        },
      ],
    },
    {
      id: 'gnr-med',
      title: {
        pt: 'Requisitos médicos e psicológicos',
        en: 'Medical and psychological checks',
        es: 'Requisitos médicos y psicológicos',
      },
      items: [
        {
          id: 'gnr-vacinas',
          text: {
            pt: 'Boletim de vacinas atualizado',
            en: 'Up-to-date vaccination record',
            es: 'Cartilla de vacunación al día',
          },
        },
        {
          id: 'gnr-visao',
          text: {
            pt: 'Consulta de oftalmologia / acuidade visual verificada',
            en: 'Ophthalmology check / visual acuity verified',
            es: 'Revisión oftalmológica / agudeza visual verificada',
          },
        },
        {
          id: 'gnr-psico',
          text: {
            pt: 'Treinar testes psicotécnicos (atenção, lógica e memória)',
            en: 'Practice psychotechnical tests (focus, logic, memory)',
            es: 'Practicar psicotécnicos (atención, lógica y memoria)',
          },
        },
      ],
    },
    {
      id: 'gnr-fis',
      title: {
        pt: 'Preparação física / PAF',
        en: 'Physical preparation / Fitness',
        es: 'Preparación física / PAF',
      },
      items: [
        {
          id: 'gnr-flex',
          text: {
            pt: 'Extensões de braços (flexões) no mínimo exigido',
            en: 'Push-ups meeting minimum standard',
            es: 'Flexiones en el mínimo exigido',
          },
        },
        {
          id: 'gnr-abs',
          text: {
            pt: 'Abdominais cronometrados (1 minuto / 2 minutos)',
            en: 'Timed sit-ups (1 min / 2 min)',
            es: 'Abdominales cronometrados (1 min / 2 min)',
          },
        },
        {
          id: 'gnr-corrida',
          text: {
            pt: 'Corrida de resistência (ex.: Cooper / 2400 m)',
            en: 'Endurance run (e.g. Cooper / 2400 m)',
            es: 'Carrera de resistencia (p. ej. Cooper / 2400 m)',
          },
        },
        {
          id: 'gnr-salto',
          text: {
            pt: 'Salto em comprimento sem balanço ou muro',
            en: 'Standing long jump / wall obstacle',
            es: 'Salto de longitud sin carrera o muro',
          },
        },
      ],
    },
    {
      id: 'gnr-estudo',
      title: {
        pt: 'Estudo e provas escritas',
        en: 'Study and written exams',
        es: 'Estudio y pruebas escritas',
      },
      items: [
        {
          id: 'gnr-pt',
          text: {
            pt: 'Rever gramática, interpretação e redação em Português',
            en: 'Review Portuguese grammar, comprehension and writing',
            es: 'Repasar gramática, comprensión y redacción',
          },
        },
        {
          id: 'gnr-lei',
          text: {
            pt: 'Ler Lei Orgânica da GNR e Constituição (noções gerais)',
            en: 'Read GNR Organic Law and Constitution basics',
            es: 'Leer Ley Orgánica de la GNR y Constitución básica',
          },
        },
        {
          id: 'gnr-postos',
          text: {
            pt: 'Dominar os postos e equivalências da GNR no Quiz',
            en: 'Master GNR ranks and equivalences in the Quiz',
            es: 'Dominar rangos y equivalencias de la GNR en el Quiz',
          },
        },
      ],
    },
  ],
  psp: [
    {
      id: 'psp-docs',
      title: {
        pt: 'Documentos essenciais',
        en: 'Essential documents',
        es: 'Documentos esenciales',
      },
      items: [
        {
          id: 'psp-cc',
          text: {
            pt: 'Cartão de Cidadão válido e NIF/NISS acessíveis',
            en: 'Valid national ID card and tax/social numbers ready',
            es: 'Documento de identidad válido y NIF/NISS listos',
          },
        },
        {
          id: 'psp-hab',
          text: {
            pt: 'Certificado de habilitações (12.º ano ou equivalente)',
            en: 'Academic certificate (12th grade or equivalent)',
            es: 'Certificado de estudios (12.º año o equivalente)',
          },
        },
        {
          id: 'psp-rc',
          text: {
            pt: 'Registo Criminal válido para candidatura pública',
            en: 'Valid criminal record certificate for public service',
            es: 'Antecedentes penales vigentes para oposición',
          },
        },
        {
          id: 'psp-carta',
          text: {
            pt: 'Carta de condução categoria B válida',
            en: 'Valid category B driving licence',
            es: 'Permiso de conducir categoría B vigente',
          },
        },
      ],
    },
    {
      id: 'psp-med',
      title: {
        pt: 'Requisitos médicos e psicológicos',
        en: 'Medical and psychological checks',
        es: 'Requisitos médicos y psicológicos',
      },
      items: [
        {
          id: 'psp-atestado',
          text: {
            pt: 'Atestado médico de robustez física para provas',
            en: 'Medical fitness certificate for physical tests',
            es: 'Certificado médico de aptitud física',
          },
        },
        {
          id: 'psp-visao',
          text: {
            pt: 'Verificar visão e audição antes da inspeção médica',
            en: 'Check vision and hearing ahead of medical board',
            es: 'Revisar visión y audición antes del examen médico',
          },
        },
        {
          id: 'psp-entrevista',
          text: {
            pt: 'Preparar entrevista profissional e motivação pessoal',
            en: 'Prepare professional interview and motivation points',
            es: 'Preparar entrevista profesional y motivación',
          },
        },
      ],
    },
    {
      id: 'psp-fis',
      title: {
        pt: 'Preparação física / PAF',
        en: 'Physical preparation / Fitness',
        es: 'Preparación física / PAF',
      },
      items: [
        {
          id: 'psp-flex',
          text: {
            pt: 'Extensões de braços / elevações na barra',
            en: 'Push-ups / pull-ups on bar',
            es: 'Flexiones / dominadas en barra',
          },
        },
        {
          id: 'psp-abs',
          text: {
            pt: 'Abdominais dentro do tempo regulamentar',
            en: 'Sit-ups within regulation time',
            es: 'Abdominales dentro del tiempo oficial',
          },
        },
        {
          id: 'psp-corrida',
          text: {
            pt: 'Corrida de 1000 m ou 2400 m cronometrada',
            en: 'Timed 1000 m or 2400 m run',
            es: 'Carrera cronometrada de 1000 m o 2400 m',
          },
        },
        {
          id: 'psp-salto',
          text: {
            pt: 'Salto em comprimento ou salto de muro',
            en: 'Long jump or wall obstacle jump',
            es: 'Salto de longitud o salto de muro',
          },
        },
      ],
    },
    {
      id: 'psp-estudo',
      title: {
        pt: 'Estudo e provas escritas',
        en: 'Study and written exams',
        es: 'Estudio y pruebas escritas',
      },
      items: [
        {
          id: 'psp-lei',
          text: {
            pt: 'Rever Lei Orgânica da PSP e Direitos Fundamentais',
            en: 'Review PSP Organic Law and Fundamental Rights',
            es: 'Repasar Ley Orgánica de la PSP y Derechos Fundamentales',
          },
        },
        {
          id: 'psp-pt',
          text: {
            pt: 'Treinar prova de Português e cultura geral portuguesa',
            en: 'Practice Portuguese language and general knowledge',
            es: 'Practicar lengua portuguesa y cultura general',
          },
        },
        {
          id: 'psp-postos',
          text: {
            pt: 'Rever categorias e divisas da PSP no Quiz',
            en: 'Review PSP ranks and insignia in the Quiz',
            es: 'Repasar rangos e insignias de la PSP en el Quiz',
          },
        },
      ],
    },
  ],
  ffaa: [
    {
      id: 'ffaa-docs',
      title: {
        pt: 'Documentos essenciais',
        en: 'Essential documents',
        es: 'Documentos esenciales',
      },
      items: [
        {
          id: 'ffaa-cc',
          text: {
            pt: 'Cartão de Cidadão válido e comprovativo de morada',
            en: 'Valid national ID card and proof of address',
            es: 'Documento de identidad válido y justificante de domicilio',
          },
        },
        {
          id: 'ffaa-hab',
          text: {
            pt: 'Certificado de habilitações para Praça / Sargento / Oficial',
            en: 'Academic certificate for Enlisted / NCO / Officer track',
            es: 'Certificado de estudios según escala elegida',
          },
        },
        {
          id: 'ffaa-rc',
          text: {
            pt: 'Registo Criminal válido e situação militar regularizada',
            en: 'Valid criminal record and military status clearance',
            es: 'Antecedentes penales y situación militar en regla',
          },
        },
        {
          id: 'ffaa-iban',
          text: {
            pt: 'Comprovativo de IBAN e número de utente de saúde',
            en: 'IBAN proof and national health user number',
            es: 'Comprobante de IBAN y número sanitario',
          },
        },
      ],
    },
    {
      id: 'ffaa-med',
      title: {
        pt: 'Requisitos médicos e psicológicos',
        en: 'Medical and psychological checks',
        es: 'Requisitos médicos y psicológicos',
      },
      items: [
        {
          id: 'ffaa-exames',
          text: {
            pt: 'Reunir exames clínicos pedidos pelo Centro de Recrutamento',
            en: 'Gather medical exams requested by the Recruitment Center',
            es: 'Reunir pruebas médicas pedidas por Reclutamiento',
          },
        },
        {
          id: 'ffaa-psico',
          text: {
            pt: 'Treinar raciocínio lógico, numérico e espacial',
            en: 'Practice logical, numerical and spatial reasoning',
            es: 'Practicar razonamiento lógico, numérico y espacial',
          },
        },
        {
          id: 'ffaa-dent',
          text: {
            pt: 'Check-up dentário e ortopédico preventivo',
            en: 'Preventive dental and orthopedic check-up',
            es: 'Revisión dental y ortopédica preventiva',
          },
        },
      ],
    },
    {
      id: 'ffaa-fis',
      title: {
        pt: 'Preparação física / PAF',
        en: 'Physical preparation / Fitness',
        es: 'Preparación física / PAF',
      },
      items: [
        {
          id: 'ffaa-flex',
          text: {
            pt: 'Flexões de braços no chão (meta acima do mínimo)',
            en: 'Floor push-ups (aim above minimum)',
            es: 'Flexiones en suelo (superar el mínimo)',
          },
        },
        {
          id: 'ffaa-abs',
          text: {
            pt: 'Abdominais em 2 minutos com técnica correta',
            en: '2-minute sit-ups with proper form',
            es: 'Abdominales en 2 minutos con buena técnica',
          },
        },
        {
          id: 'ffaa-corrida',
          text: {
            pt: 'Teste de Cooper (12 min) ou corrida de 2400 m',
            en: 'Cooper test (12 min) or 2400 m run',
            es: 'Test de Cooper (12 min) o carrera de 2400 m',
          },
        },
        {
          id: 'ffaa-natacao',
          text: {
            pt: 'Natação básica (obrigatória em especialidades navais/especiais)',
            en: 'Basic swimming (required for naval/special units)',
            es: 'Natación básica (obligatoria en unidades navales/especiales)',
          },
        },
      ],
    },
    {
      id: 'ffaa-estudo',
      title: {
        pt: 'Estudo e preparação militar',
        en: 'Study and military readiness',
        es: 'Estudio y preparación militar',
      },
      items: [
        {
          id: 'ffaa-ramo',
          text: {
            pt: 'Escolher especialidade e conferir requisitos do ramo',
            en: 'Select specialty and check branch requirements',
            es: 'Elegir especialidad y revisar requisitos de la rama',
          },
        },
        {
          id: 'ffaa-postos',
          text: {
            pt: 'Rever postos, códigos NATO e continências na app',
            en: 'Review ranks, NATO codes and honors in the app',
            es: 'Repasar rangos, códigos OTAN y honores en la app',
          },
        },
        {
          id: 'ffaa-siglas',
          text: {
            pt: 'Estudar siglas militares mais comuns na aba Ferramentas',
            en: 'Study common military acronyms in Tools',
            es: 'Estudiar siglas militares comunes en Herramientas',
          },
        },
      ],
    },
  ],
};

const COPY: Record<
  AppLanguage,
  {
    eyebrow: string;
    title: string;
    intro: string;
    completed: string;
    customTitle: string;
    customPlaceholder: string;
    addBtn: string;
    resetBtn: string;
    resetConfirm: string;
    cancelBtn: string;
    disclaimer: string;
    emptyCustom: string;
  }
> = {
  pt: {
    eyebrow: '100% Offline · Guardado no teu dispositivo',
    title: 'Checklist de Concursos',
    intro:
      'Acompanha o teu progresso passo a passo para GNR, PSP ou Forças Armadas. Marca tarefas concluídas e adiciona os teus próprios lembretes pessoais.',
    completed: 'concluídos',
    customTitle: 'Os teus itens pessoais',
    customPlaceholder: 'Ex.: Levar ténis de corrida, tirar foto tipo passe...',
    addBtn: 'Adicionar',
    resetBtn: 'Repor lista',
    resetConfirm: 'Confirmar reposição',
    cancelBtn: 'Cancelar',
    disclaimer:
      'Guia indicativo e não oficial. Confirma sempre os requisitos exatos, prazos e documentos no aviso de abertura oficial de cada concurso.',
    emptyCustom: 'Ainda não adicionaste lembretes pessoais nesta categoria.',
  },
  en: {
    eyebrow: '100% Offline · Saved on your device',
    title: 'Exam Prep Checklist',
    intro:
      'Track your step-by-step preparation for GNR, PSP or Armed Forces. Check off completed tasks and add your own personal reminders.',
    completed: 'completed',
    customTitle: 'Your personal items',
    customPlaceholder: 'E.g.: Pack running shoes, passport photo...',
    addBtn: 'Add',
    resetBtn: 'Reset list',
    resetConfirm: 'Confirm reset',
    cancelBtn: 'Cancel',
    disclaimer:
      'Indicative unofficial guide. Always verify exact requirements, deadlines and documents in the official recruitment notice.',
    emptyCustom: 'You have not added any personal reminders to this track yet.',
  },
  es: {
    eyebrow: '100% Offline · Guardado en tu dispositivo',
    title: 'Checklist de Oposiciones',
    intro:
      'Sigue tu progreso paso a paso para GNR, PSP o Fuerzas Armadas. Marca tareas completadas y añade tus propios recordatorios.',
    completed: 'completados',
    customTitle: 'Tus elementos personales',
    customPlaceholder: 'Ej.: Llevar zapatillas de correr, foto carné...',
    addBtn: 'Añadir',
    resetBtn: 'Restablecer lista',
    resetConfirm: 'Confirmar reinicio',
    cancelBtn: 'Cancelar',
    disclaimer:
      'Guía indicativa y no oficial. Confirma siempre los requisitos exactos, plazos y documentos en la convocatoria oficial.',
    emptyCustom: 'Aún no has añadido recordatorios personales en esta categoría.',
  },
};

function loadChecklistState(): ChecklistState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ChecklistState>;
    const safeCustom: Record<TrackId, CustomItem[]> = { gnr: [], psp: [], ffaa: [] };
    (['gnr', 'psp', 'ffaa'] as TrackId[]).forEach((track) => {
      const list = parsed.customItems?.[track];
      if (Array.isArray(list)) {
        safeCustom[track] = list.filter(
          (item): item is CustomItem =>
            typeof item?.id === 'string' && typeof item?.text === 'string' && item.text.trim().length > 0
        );
      }
    });
    return {
      checked: parsed.checked && typeof parsed.checked === 'object' ? parsed.checked : {},
      customItems: safeCustom,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export const ExamChecklistTool: React.FC = () => {
  const { lang } = useI18n();
  const c = COPY[lang];

  const [track, setTrack] = useState<TrackId>('gnr');
  const [state, setState] = useState<ChecklistState>(loadChecklistState);
  const [newText, setNewText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    setConfirmReset(false);
  }, [track]);

  const groups = TRACK_GROUPS[track];
  const customList = state.customItems[track];

  const allTrackIds = useMemo(() => {
    const ids: string[] = [];
    groups.forEach((g) => g.items.forEach((i) => ids.push(i.id)));
    customList.forEach((i) => ids.push(i.id));
    return ids;
  }, [groups, customList]);

  const doneCount = useMemo(
    () => allTrackIds.filter((id) => Boolean(state.checked[id])).length,
    [allTrackIds, state.checked]
  );
  const totalCount = allTrackIds.length;
  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const toggleItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      checked: {
        ...prev.checked,
        [id]: !prev.checked[id],
      },
    }));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed) return;
    const item: CustomItem = {
      id: `${track}-custom-${Date.now()}`,
      text: trimmed.slice(0, 120),
    };
    setState((prev) => ({
      ...prev,
      customItems: {
        ...prev.customItems,
        [track]: [...prev.customItems[track], item],
      },
    }));
    setNewText('');
  };

  const handleDeleteCustom = (id: string) => {
    setState((prev) => {
      const nextChecked = { ...prev.checked };
      delete nextChecked[id];
      return {
        checked: nextChecked,
        customItems: {
          ...prev.customItems,
          [track]: prev.customItems[track].filter((item) => item.id !== id),
        },
      };
    });
  };

  const handleResetTrack = () => {
    setState((prev) => {
      const nextChecked = { ...prev.checked };
      allTrackIds.forEach((id) => {
        delete nextChecked[id];
      });
      return {
        ...prev,
        checked: nextChecked,
      };
    });
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header & Track Selector */}
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
          <ClipboardCheck className="w-4 h-4 shrink-0" />
          <span>{c.eyebrow}</span>
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)]">{c.title}</h2>
          <p className="text-xs sm:text-sm text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
            {c.intro}
          </p>
        </div>

        {/* Track Pills */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]">
          {(['gnr', 'psp', 'ffaa'] as TrackId[]).map((id) => {
            const active = track === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTrack(id)}
                className={`min-h-[40px] px-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#27425b] text-[#f2cc4d] border border-[#f2cc4d]/50'
                    : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {TRACK_META[id].label}
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/80 p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[var(--md-on-surface)]">
              {TRACK_META[track].subtitle[lang]}
            </span>
            <span className="font-mono font-bold tabular-nums text-[#f2cc4d] shrink-0">
              {doneCount}/{totalCount} {c.completed} ({pct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#142636] overflow-hidden border border-[#5b9bd5]/25">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background:
                  pct === 100
                    ? 'linear-gradient(90deg, #10b981, #34d399)'
                    : 'linear-gradient(90deg, #5b9bd5, #f2cc4d)',
              }}
            />
          </div>
          <div className="flex justify-end pt-0.5">
            {!confirmReset ? (
              <button
                type="button"
                disabled={doneCount === 0}
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--md-on-surface-variant)] hover:text-[#f2cc4d] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{c.resetBtn}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[11px] font-medium text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] cursor-pointer"
                >
                  {c.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleResetTrack}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-[11px] font-bold text-rose-200 cursor-pointer"
                >
                  {c.resetConfirm}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Built-in Groups */}
      <div className="flex flex-col gap-3">
        {groups.map((group) => {
          const groupDone = group.items.filter((i) => Boolean(state.checked[i.id])).length;
          return (
            <CollapsibleCard
              key={group.id}
              defaultOpen
              compact
              title={group.title[lang]}
              badge={
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[#f2cc4d] tabular-nums">
                  {groupDone}/{group.items.length}
                </span>
              }
            >
              <ul className="flex flex-col gap-2">
                {group.items.map((item) => {
                  const checked = Boolean(state.checked[item.id]);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`w-full rounded-xl px-3 py-2.5 flex items-start gap-2.5 text-left border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-500/12 border-emerald-500/35 text-[var(--md-on-surface-variant)]'
                            : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/70 hover:border-[#5b9bd5]/55 text-[var(--md-on-surface)]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#f2cc4d] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs leading-snug ${checked ? 'line-through opacity-75' : 'font-medium'}`}
                        >
                          {item.text[lang]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CollapsibleCard>
          );
        })}

        {/* Custom Personal Items */}
        <CollapsibleCard
          defaultOpen
          compact
          title={c.customTitle}
          badge={
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-[#5b9bd5] tabular-nums">
              {customList.length}
            </span>
          }
        >
          <div className="flex flex-col gap-3">
            <form onSubmit={handleAddCustom} className="flex gap-2">
              <input
                type="text"
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder={c.customPlaceholder}
                maxLength={120}
                className="flex-1 min-w-0 min-h-[40px] px-3 rounded-xl bg-[#142636] border border-[var(--md-outline-variant)] text-xs text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none focus:border-[#f2cc4d]/70"
              />
              <button
                type="submit"
                disabled={!newText.trim()}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#f2cc4d] hover:bg-[#f7d86e] disabled:opacity-45 disabled:cursor-not-allowed text-[#142636] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{c.addBtn}</span>
              </button>
            </form>

            {customList.length === 0 ? (
              <p className="text-xs text-[var(--md-on-surface-variant)]">{c.emptyCustom}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {customList.map((item) => {
                  const checked = Boolean(state.checked[item.id]);
                  return (
                    <li key={item.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`flex-1 min-w-0 rounded-xl px-3 py-2.5 flex items-start gap-2.5 text-left border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-500/12 border-emerald-500/35 text-[var(--md-on-surface-variant)]'
                            : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/70 hover:border-[#5b9bd5]/55 text-[var(--md-on-surface)]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#5b9bd5] shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-xs leading-snug break-words ${
                            checked ? 'line-through opacity-75' : 'font-medium'
                          }`}
                        >
                          {item.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(item.id)}
                        aria-label="Delete"
                        className="w-9 h-9 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:text-rose-300 hover:border-rose-400/50 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </CollapsibleCard>
      </div>

      <p className="text-[11px] text-[var(--md-on-surface-variant)] text-center leading-relaxed px-2">
        {c.disclaimer}
      </p>
    </div>
  );
};
