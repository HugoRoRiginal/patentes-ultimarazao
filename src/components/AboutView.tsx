import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GitCompareArrows,
  History,
  Info,
  Medal,
  Shield,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import type { AppTab } from '../types/ranks';
import { BR_FORCES, ES_FORCES, FORCES, PT_FORCES } from '../data/forces';
import { RANKS } from '../data/ranks';
import { APP_VERSION } from '../data/changelog';
import { COMMUNITY_LINKS } from '../data/community';
import { recordCommunityLinkClick } from '../services/linkClickTracker';
import { InstallCounterCard } from './InstallCounterCard';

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
    title: 'Novidades e Changelog',
    description:
      'Histórico completo de versões (Changelog a amarelo), lista de todas as opções da aplicação e verificação manual de novas atualizações.',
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
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyAppLink = async () => {
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
    } catch {
      const input = document.createElement('textarea');
      input.value = appUrl;
      input.setAttribute('readonly', 'true');
      input.className = 'sr-only';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2500);
  };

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
            segurança e emergência de <strong>Portugal, Brasil e Espanha</strong>, o objetivo do{' '}
            <strong>PostosPT</strong> é reunir num só lugar as patentes, insígnias, códigos OTAN e
            funções típicas — incluindo forças especiais como <strong>GOE</strong>,{' '}
            <strong>BOPE</strong>, <strong>GRUMEC</strong>, <strong>PARA-SAR</strong>,{' '}
            <strong>GEO</strong> e <strong>MOE</strong> — de forma clara, rápida e totalmente
            disponível offline no telemóvel.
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

      {/* Social Links & Community (moved from Novidades) */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--md-on-surface)]">
                Redes Sociais & Comunidade
              </h2>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                Acompanha as novidades do projeto, entra no canal da comunidade ou consulta o glossário.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyAppLink()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 hover:bg-[#d4af5a]/28 text-xs font-bold text-[#f2cc4d] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Link copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar link da app
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenGlossary}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--md-primary)]" />
              Glossário OTAN
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COMMUNITY_LINKS.map((item) =>
            item.url ? (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void recordCommunityLinkClick(item.id)}
                className="p-4 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)] flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {item.label}
                  </div>
                  <div className="text-xs text-[var(--md-on-surface-variant)] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
              </a>
            ) : null
          )}
        </div>
      </section>

      {/* Independent Project Disclaimer (moved from Novidades, covering PT & BR) */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-secondary-container)]/75 text-[var(--md-on-secondary-container)] p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[var(--md-primary)] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed">
          <h2 className="text-sm font-bold text-[var(--md-on-surface)] mb-1">
            Projeto independente e não oficial
          </h2>
          <p>
            O <strong>PostosPT</strong> é uma iniciativa educativa e informativa criada por
            entusiastas, sem qualquer afiliação, patrocínio, ligação ou representação oficial do
            Exército Português, Marinha, Força Aérea, PSP, GNR, Polícia Judiciária, Polícia
            Marítima, Bombeiros Sapadores, Proteção Civil (ANEPC), Exército Brasileiro, BOPE/PMERJ,
            Marinha do Brasil, Força Aérea Brasileira, Guardia Civil, Policía Nacional ou Ejército
            de Tierra. Todas as insígnias e equivalências apresentadas têm caráter meramente
            ilustrativo e de consulta.
          </p>
        </div>
      </section>

      {/* Live Anonymous Install Counter (moved from Novidades) */}
      <InstallCounterCard />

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

          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              🇪🇸 Espanha ({ES_FORCES.length} estruturas)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ES_FORCES.map((force) => (
                <div
                  key={force.id}
                  className="rounded-xl bg-[#321d20] border border-rose-400/35 p-3 flex items-center gap-3"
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
                    <div className="text-[11px] text-rose-200/80 truncate">
                      {force.nature}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
