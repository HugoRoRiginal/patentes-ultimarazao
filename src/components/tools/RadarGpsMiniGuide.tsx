import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  HelpCircle,
  KeyRound,
  List,
  LogIn,
  Navigation,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { AppLanguage } from '../../i18n/translations';

interface GuideStep {
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  title: string;
  body: string;
  tip: string;
}

const GUIDE_DATA: Record<
  AppLanguage,
  {
    fabLabel: string;
    headerTitle: string;
    headerSub: string;
    viewAll: string;
    stepView: string;
    prev: string;
    next: string;
    done: string;
    closeAria: string;
    steps: GuideStep[];
  }
> = {
  pt: {
    fabLabel: 'Como funciona?',
    headerTitle: 'Mini Tutorial — Radar GPS',
    headerSub: 'Guia rápido de 5 passos para salas e localização',
    viewAll: 'Ver tudo',
    stepView: 'Passo a passo',
    prev: 'Anterior',
    next: 'Seguinte',
    done: 'Entendi',
    closeAria: 'Fechar mini tutorial',
    steps: [
      {
        icon: LogIn,
        accent: '#f5d04e',
        title: '1. Entrar com Google (só no Radar)',
        body: 'A sessão Google serve apenas para garantir que só tu podes mover o teu próprio pino no mapa. O teu email e foto nunca são mostrados nem guardados na sala — só aparece o indicativo que escolheres (ex.: ALFA-1).',
        tip: 'Se só quiseres ver a tua própria posição sem login, usa «Onde Estou?» ou o botão GPS no topo.',
      },
      {
        icon: KeyRound,
        accent: '#74b4ed',
        title: '2. Criar ou Entrar numa Sala',
        body: 'Um elemento toca em «Criar Sala», escolhe o nome (ex.: Airsoft Serra) e o seu indicativo. A app gera um código privado de 8 caracteres (ex.: K7M2P9QX). Os outros tocam em «Entrar com Código» e escrevem esse código — ou abrem o link do botão «Convidar».',
        tip: 'As salas não são públicas nem pesquisáveis: só entra quem tiver o código exato.',
      },
      {
        icon: Navigation,
        accent: '#34d399',
        title: '3. Ativar e Partilhar o GPS',
        body: 'Já dentro da sala, marca a caixa de autorização (consentimento explícito) e toca em «Iniciar GPS». Aceita o pedido de localização do navegador/telemóvel. A tua posição atualiza automaticamente a cada ~5 segundos ou quando andas mais de 8 metros.',
        tip: 'Podes tocar em «Parar GPS» ou «Sair» a qualquer momento para cortar logo a partilha.',
      },
      {
        icon: Compass,
        accent: '#f5d04e',
        title: '4. Mapa, Distância, Mils e Estados',
        body: 'Toca num marcador no mapa (ou num nome na lista em baixo) para ver a distância, azimute em graus e mils OTAN, precisão (±m), nota e atalho para o Google Maps. Usa «Satélite / Mapa / Terreno» e os botões «Mim» e «Equipa».',
        tip: 'Usa os estados rápidos: OK, Mover, Hold, SOS (destaque vermelho pulsante) e Pausa.',
      },
      {
        icon: ShieldCheck,
        accent: '#74b4ed',
        title: '5. Controlo e Segurança',
        body: 'Quem cria a sala pode fechá-la (impede novas entradas), reabri-la, remover elementos ou apagar a sala inteira. Destina-se apenas a coordenação informal e recreativa (airsoft, caminhadas, treino).',
        tip: 'Não substitui serviços oficiais de emergência nem sistemas operacionais.',
      },
    ],
  },
  en: {
    fabLabel: 'How it works?',
    headerTitle: 'Mini Guide — Radar GPS',
    headerSub: 'Quick 5-step guide to rooms and live tracking',
    viewAll: 'View all',
    stepView: 'Step by step',
    prev: 'Back',
    next: 'Next',
    done: 'Got it',
    closeAria: 'Close mini guide',
    steps: [
      {
        icon: LogIn,
        accent: '#f5d04e',
        title: '1. Sign in with Google (Radar only)',
        body: 'Google Sign-In ensures only you can move your own pin on the map. Your email and photo are never shown or stored in the room — only the callsign you choose (e.g., ALPHA-1).',
        tip: 'Just want to see your own spot with no login? Use "Where Am I?" or the top GPS button.',
      },
      {
        icon: KeyRound,
        accent: '#74b4ed',
        title: '2. Create or Join a Room',
        body: 'One person taps "Create Room", sets a name and callsign, and gets a private 8-character code (e.g., K7M2P9QX). Others tap "Join with Code" or open the direct link copied via "Invite".',
        tip: 'Rooms are private and unsearchable — only people with the exact code can join.',
      },
      {
        icon: Navigation,
        accent: '#34d399',
        title: '3. Start Sharing Your GPS',
        body: 'Inside the room, check the explicit consent box and tap "Start GPS". Allow location access on your phone/browser. Your position updates automatically every ~5s or when moving 8+ meters.',
        tip: 'Tap "Stop GPS" or "Leave" anytime to immediately stop broadcasting.',
      },
      {
        icon: Compass,
        accent: '#f5d04e',
        title: '4. Map, Distance, Mils & Statuses',
        body: 'Tap any pin (or roster row) to see distance, bearing in degrees & NATO mils, accuracy (±m), note, and Open in Google Maps link. Switch Satellite / Map / Terrain and use "Me" / "Team" camera buttons.',
        tip: 'Quick statuses: OK, Moving, Hold, SOS (pulsing red alert), and Paused.',
      },
      {
        icon: ShieldCheck,
        accent: '#74b4ed',
        title: '5. Room Controls & Safety',
        body: 'The room creator can lock/reopen the room, remove members, or delete the entire room. Intended for recreational and informal coordination (airsoft, hiking, training).',
        tip: 'Not a replacement for official emergency rescue services.',
      },
    ],
  },
  es: {
    fabLabel: '¿Cómo funciona?',
    headerTitle: 'Mini Tutorial — Radar GPS',
    headerSub: 'Guía rápida de 5 pasos para salas y ubicación',
    viewAll: 'Ver todo',
    stepView: 'Paso a paso',
    prev: 'Anterior',
    next: 'Siguiente',
    done: 'Entendido',
    closeAria: 'Cerrar mini tutorial',
    steps: [
      {
        icon: LogIn,
        accent: '#f5d04e',
        title: '1. Entrar con Google (solo Radar)',
        body: 'El inicio de sesión con Google solo sirve para que nadie más pueda mover tu pin. Tu email y foto nunca se muestran ni se guardan en la sala — solo el indicativo que elijas (ej.: ALFA-1).',
        tip: 'Si solo quieres ver tu ubicación sin login, usa «¿Dónde Estoy?» o el botón GPS de arriba.',
      },
      {
        icon: KeyRound,
        accent: '#74b4ed',
        title: '2. Crear o Entrar en una Sala',
        body: 'Una persona pulsa «Crear Sala», elige nombre e indicativo y obtiene un código privado de 8 caracteres (ej.: K7M2P9QX). Los demás pulsan «Entrar con Código» o abren el enlace del botón «Invitar».',
        tip: 'Las salas no son públicas: solo entra quien tenga el código exacto.',
      },
      {
        icon: Navigation,
        accent: '#34d399',
        title: '3. Activar y Compartir el GPS',
        body: 'Dentro de la sala, marca la casilla de consentimiento y pulsa «Iniciar GPS». Acepta el permiso de ubicación. Tu posición se actualiza cada ~5 segundos o al moverte más de 8 metros.',
        tip: 'Puedes pulsar «Parar GPS» o «Salir» en cualquier momento para dejar de compartir.',
      },
      {
        icon: Compass,
        accent: '#f5d04e',
        title: '4. Mapa, Distancia, Mils y Estados',
        body: 'Toca un marcador (o una fila de la lista) para ver distancia, acimut en grados y mils OTAN, precisión (±m), nota y enlace a Google Maps. Cambia Satélite / Mapa / Terreno y usa «Yo» / «Equipo».',
        tip: 'Estados rápidos: OK, Mover, Hold, SOS (alerta roja pulsante) y Pausa.',
      },
      {
        icon: ShieldCheck,
        accent: '#74b4ed',
        title: '5. Control y Seguridad',
        body: 'El creador puede cerrar/reabrir la sala, quitar miembros o borrarla por completo. Pensado para coordinación informal y recreativa (airsoft, senderismo, entrenamiento).',
        tip: 'No sustituye a los servicios oficiales de emergencia.',
      },
    ],
  },
};

export const RadarGpsMiniGuide: React.FC = () => {
  const { lang } = useI18n();
  const data = GUIDE_DATA[lang];
  const [open, setOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (!showAll && e.key === 'ArrowRight') {
        setStepIdx((i) => Math.min(data.steps.length - 1, i + 1));
      } else if (!showAll && e.key === 'ArrowLeft') {
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, showAll, data.steps.length]);

  const step = data.steps[stepIdx];
  const StepIcon = step.icon;
  const isFirst = stepIdx === 0;
  const isLast = stepIdx === data.steps.length - 1;

  return (
    <>
      {/* Floating Radar GPS Mini-Tutorial Pill Button (only visible inside Radar GPS) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setShowAll(false);
              setOpen(true);
            }}
            aria-label={data.headerTitle}
            className="fixed right-3.5 bottom-[84px] lg:right-6 lg:bottom-6 z-40 min-h-[42px] px-3.5 rounded-full bg-[#f5d04e] hover:bg-[#fae078] text-[#13263a] font-bold text-xs shadow-xl shadow-black/35 border border-[#1d3954]/30 inline-flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>{data.fabLabel}</span>
          </button>,
          document.body
        )}

      {/* Mini Tutorial Modal */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="radar-mini-guide-title"
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3.5 sm:p-5"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[#26496b] border border-[#74b4ed]/60 shadow-2xl text-[#f5f9fe] overflow-hidden flex flex-col max-h-[88dvh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top progress bar */}
              {!showAll && (
                <div className="h-1.5 w-full bg-[#1d3954]">
                  <div
                    className="h-full bg-[#f5d04e] transition-all duration-300"
                    style={{ width: `${((stepIdx + 1) / data.steps.length) * 100}%` }}
                  />
                </div>
              )}

              {/* Header */}
              <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#74b4ed]/25 flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#1d3954] border border-[#f5d04e]/45 text-[#f5d04e] flex items-center justify-center shrink-0">
                    <Radio className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="radar-mini-guide-title"
                      className="text-sm sm:text-base font-bold text-white leading-tight"
                    >
                      {data.headerTitle}
                    </h2>
                    <p className="text-[11px] text-[#d2e3f3] mt-0.5">{data.headerSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={data.closeAria}
                  className="p-1.5 rounded-xl bg-[#1d3954] hover:bg-[#335f88] text-[#d2e3f3] hover:text-white cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* View mode toggle */}
              <div className="px-4 sm:px-5 pt-2.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-[#f5d04e]">
                  {showAll ? `1–${data.steps.length}` : `${stepIdx + 1} / ${data.steps.length}`}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8cbeeb] hover:text-[#f5d04e] cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                  {showAll ? data.stepView : data.viewAll}
                </button>
              </div>

              {/* Body */}
              <div className="px-4 sm:px-5 py-3 overflow-y-auto flex flex-col gap-3">
                {showAll ? (
                  data.steps.map((s, idx) => {
                    const Ico = s.icon;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl bg-[#1d3954]/85 border border-[#74b4ed]/30 p-3 flex items-start gap-2.5"
                      >
                        <span
                          className="w-8 h-8 rounded-xl bg-[#26496b] border flex items-center justify-center shrink-0 mt-0.5"
                          style={{ borderColor: `${s.accent}60`, color: s.accent }}
                        >
                          <Ico className="w-4 h-4" />
                        </span>
                        <div className="flex flex-col gap-1 min-w-0">
                          <h3 className="text-xs font-bold text-white">{s.title}</h3>
                          <p className="text-[11.5px] leading-relaxed text-[#e4eef7]">{s.body}</p>
                          <p className="text-[10.5px] leading-snug text-[#f5d04e]/95 font-medium">
                            {s.tip}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-2xl bg-[#1d3954]/85 border border-[#74b4ed]/30 p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-10 h-10 rounded-xl bg-[#26496b] border flex items-center justify-center shrink-0"
                        style={{ borderColor: `${step.accent}70`, color: step.accent }}
                      >
                        <StepIcon className="w-5 h-5" />
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#e8f1fa]">
                      {step.body}
                    </p>
                    <div className="rounded-xl bg-[#26496b]/90 border border-[#f5d04e]/35 px-3 py-2 text-[11.5px] leading-snug text-[#fff0b3]">
                      💡 {step.tip}
                    </div>
                  </div>
                )}
              </div>

              {/* Dots + Controls */}
              {!showAll && (
                <div className="px-4 pb-2 flex items-center justify-center gap-1.5">
                  {data.steps.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      aria-label={s.title}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === stepIdx ? 'w-6 bg-[#f5d04e]' : 'w-2 bg-[#74b4ed]/40 hover:bg-[#74b4ed]/75'
                      }`}
                    />
                  ))}
                </div>
              )}

              <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-[#74b4ed]/25 flex items-center gap-2">
                {showAll ? (
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="w-full min-h-[40px] rounded-xl bg-[#f5d04e] hover:brightness-105 text-[#13263a] text-xs font-bold cursor-pointer"
                  >
                    {data.done}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                      className="min-h-[40px] px-3 rounded-xl bg-[#1d3954] border border-[#74b4ed]/35 text-xs font-bold text-white inline-flex items-center gap-1 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer hover:bg-[#335f88]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {data.prev}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        isLast
                          ? setOpen(false)
                          : setStepIdx((i) => Math.min(data.steps.length - 1, i + 1))
                      }
                      className="flex-1 min-h-[40px] px-4 rounded-xl bg-[#f5d04e] hover:brightness-105 text-[#13263a] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isLast ? data.done : data.next}
                      {!isLast && <ChevronRight className="w-4 h-4" />}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
