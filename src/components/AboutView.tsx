import React from 'react';
import {
  Award,
  BookOpen,
  GitCompareArrows,
  History,
  Info,
  Medal,
  Shield,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { BR_FORCES, FORCES, PT_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { APP_VERSION } from '../data/changelog';

interface AboutViewProps {
  onNavigate: (tab: AppTab) => void;
  onOpenGlossary: () => void;
}

const APP_PILLARS: Array<{
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tab: AppTab;
  actionLabel: string;
}> = [
  {
    title: 'Explorar e Identificar',
    description:
      'Insígnias vetoriais com visualização em ecrã inteiro, pesquisa global por nome ou código OTAN, filtros por categoria e favoritos, identificador visual «Que patente vi?» e ficha completa com tratamento habitual e partilha em formato Stories.',
    icon: Shield,
    tab: 'explore',
    actionLabel: 'Abrir Patentes',
  },
  {
    title: 'Comparar e Protocolo',
    description:
      'Coloca 2 ou 3 forças lado a lado em 6 escalões hierárquicos e consulta o Glossário OTAN (OF/OR), siglas das forças e guia de Protocolo (formas de tratamento, precedência geral e continência).',
    icon: GitCompareArrows,
    tab: 'compare',
    actionLabel: 'Abrir Comparar',
  },
  {
    title: 'Quiz e Estudo',
    description:
      'Desafio do dia com sequência diária, Insígnia → Posto, Equivalências, «Qual é o superior?» (duelos), Morte Súbita, Contra-Relógio (60s), Flashcards, Quiz dos Favoritos, Rever pontos fracos e feedback opcional por som e vibração.',
    icon: Award,
    tab: 'quiz',
    actionLabel: 'Abrir Quiz',
  },
  {
    title: 'Perfil e Conquistas',
    description:
      'Progressão de 13 níveis (de Recruta até General), 9 medalhas colecionáveis com barra de progresso, cartão da patente partilhável (Stories) e cópia de segurança por código para mudar de telemóvel sem criar conta.',
    icon: Medal,
    tab: 'profile',
    actionLabel: 'Abrir Perfil',
  },
  {
    title: 'Novidades e Comunidade',
    description:
      'Histórico de versões (Changelog a amarelo), lista completa de opções, verificação manual de atualizações, botão rápido para copiar o link da app e ligações para Facebook, Messenger, TikTok e GitHub.',
    icon: History,
    tab: 'community',
    actionLabel: 'Abrir Novidades',
  },
  {
    title: 'Tutorial e Modo Offline',
    description:
      'Guia visual passo a passo para instalar corretamente no Android (Chrome) e iPhone (Safari), 3 dicas rápidas de uso, perguntas frequentes (FAQ) e consulta completa sem precisar de internet.',
    icon: Smartphone,
    tab: 'tutorial',
    actionLabel: 'Abrir Tutorial',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate, onOpenGlossary }) => {
  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Hero / Purpose Section */}
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Objetivo da aplicação</span>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#d4af5a]/15 text-[#f2cc4d] border border-[#d4af5a]/30">
            v{APP_VERSION}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--md-on-surface)] text-balance">
            PostosPT — Guia Interativo de Patentes e Hierarquias
          </h1>
          <p className="text-sm text-[var(--md-on-surface)]/90 mt-3 leading-relaxed">
            Criado para entusiastas, candidatos a concursos e seguidores das forças de defesa,
            segurança e emergência de <strong>Portugal e do Brasil</strong>, o objetivo do{' '}
            <strong>PostosPT</strong> é reunir num só lugar as patentes, insígnias, códigos OTAN e
            funções típicas — incluindo as tropas especiais brasileiras (<strong>Exército Brasileiro</strong> e{' '}
            <strong>BOPE</strong>) — de forma clara, rápida e totalmente disponível offline no
            telemóvel.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {RANKS.length}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">Postos</div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              {FORCES.length}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              Estruturas
            </div>
          </div>
          <div className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-3.5 text-center">
            <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-[#f2cc4d]">
              100%
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">Offline</div>
          </div>
        </div>
      </section>

      {/* What the app does */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            O que podes fazer no PostosPT
          </h2>
          <button
            type="button"
            onClick={onOpenGlossary}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-primary)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Glossário e Protocolo
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {APP_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[var(--md-on-surface)]">{item.title}</h3>
                </div>
                <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed flex-1">
                  {item.description}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="self-start text-xs font-semibold text-[#f2cc4d] hover:underline cursor-pointer"
                >
                  {item.actionLabel} →
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Included Forces */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            As {FORCES.length} forças e estruturas incluídas
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
            Organizadas por categoria e com equivalências aproximadas entre ramos militares, forças
            de segurança e emergência civil.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#f2cc4d]">
              🇵🇹 Portugal ({PT_FORCES.length} estruturas)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PT_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[var(--md-surface-container-low)] border border-[#d4af5a]/20 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-[var(--md-on-surface-variant)] truncate">
                      {force.nature}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              🇧🇷 Brasil ({BR_FORCES.length} estruturas)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BR_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[#1f3123] border border-emerald-400/35 p-3 flex items-center gap-3"
                >
                  <span
                    className="font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[54px] text-center"
                    style={{ backgroundColor: force.badgeBgHex }}
                  >
                    {force.acronym}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                      {force.name}
                    </div>
                    <div className="text-[11px] text-emerald-200/80 truncate">
                      {force.nature}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Independent Project Disclaimer */}
      <footer className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)]/85 px-4 py-3.5 text-xs text-[var(--md-on-surface-variant)] leading-relaxed flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#f2cc4d] shrink-0 mt-0.5" />
        <span>
          <strong className="text-[var(--md-on-surface)]">Aviso legal:</strong> Projeto
          independente, educativo e não oficial, desenvolvido sem qualquer afiliação ou ligação ao
          Exército, Marinha, Força Aérea, PSP, GNR, Bombeiros Sapadores, Proteção Civil (ANEPC),
          Exército Brasileiro ou BOPE/PMERJ.
        </span>
      </footer>
    </div>
  );
};
