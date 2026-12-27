import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Eye,
  HelpCircle,
  MoreVertical,
  PlusSquare,
  RefreshCw,
  Share,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { InstallCounterCard } from './InstallCounterCard';

type Platform = 'android' | 'ios';

interface TutorialStep {
  title: string;
  body: string;
  tip?: string;
  visual: React.ReactNode;
}

function getInitialPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'android';
  return /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase()) ? 'ios' : 'android';
}

const ANDROID_STEPS: TutorialStep[] = [
  {
    title: 'Abre no Google Chrome',
    body: 'Se abriste o link pelo Facebook ou Messenger, toca nos 3 pontos no canto superior e escolhe «Abrir no Chrome».',
    tip: 'Não instales diretamente dentro do navegador do Facebook ou Messenger.',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="px-3 py-2 bg-[#1a201a] border-b border-white/10 flex items-center justify-between text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="truncate font-medium">Facebook · Navegador interno</span>
          <span className="w-7 h-7 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <MoreVertical className="w-4 h-4" />
          </span>
        </div>
        <div className="p-3 flex flex-col gap-1.5 text-left">
          <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
            Copiar ligação
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center justify-between">
            <span>Abrir no Chrome</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Abre o menu do Chrome (⋮)',
    body: 'Já no Google Chrome, toca nos 3 pontos (⋮) no canto superior direito — ou usa o botão «Instalar» dentro da própria página.',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="px-3 py-2 bg-[#1a201a] border-b border-white/10 flex items-center justify-between text-[11px] text-[var(--md-on-surface-variant)]">
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-black/30 text-[var(--md-on-surface)]">
            postospt
          </span>
          <span className="w-7 h-7 rounded-full bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <MoreVertical className="w-4 h-4" />
          </span>
        </div>
        <div className="p-3 flex flex-col gap-2 text-left">
          <div className="px-2.5 py-2 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center gap-2">
            <Download className="w-4 h-4 shrink-0" />
            <span>Instalar aplicação</span>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
            Ou toca no botão «Instalar» no topo da app
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Escolhe mesmo «Instalar aplicação»',
    body: 'Não escolhas «Adicionar ao ecrã principal / Criar atalho». Só a opção «Instalar aplicação» cria uma app verdadeira em ecrã inteiro e offline.',
    visual: (
      <div className="w-full max-w-[280px] flex flex-col gap-2.5 text-left">
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/50 px-3.5 py-3 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-emerald-300">Instalar aplicação</div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              Ecrã inteiro · funciona sem internet
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-rose-500/12 border border-rose-500/40 px-3.5 py-3 flex items-start gap-2.5 opacity-90">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-rose-300">Adicionar ao ecrã / Criar atalho</div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5">
              Evita esta opção — abre só como atalho web
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: 'Pronto! Updates automáticos',
    body: 'Confirma em «Instalar» e o ícone do PostosPT fica no teu ecrã inicial. Sempre que houver novidades, atualiza automaticamente com internet.',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-[var(--md-primary-container)] border border-[#d4af5a]/50 flex items-center justify-center shadow-md">
          <Smartphone className="w-8 h-8 text-[#f2cc4d]" />
        </div>
        <div className="text-sm font-bold text-[var(--md-on-surface)]">PostosPT</div>
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Atualizações automáticas</span>
        </div>
      </div>
    ),
  },
];

const IOS_STEPS: TutorialStep[] = [
  {
    title: 'Abre no Safari',
    body: 'No iPhone ou iPad, a instalação funciona através do Safari. Se abriu dentro do Facebook ou Messenger, escolhe «Abrir no navegador».',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-14 h-14 rounded-2xl bg-[#d4af5a]/20 border border-[#d4af5a]/50 flex items-center justify-center">
          <Compass className="w-7 h-7 text-[#f2cc4d]" />
        </div>
        <div className="text-xs font-bold text-[#f2cc4d]">Facebook / Chrome → Safari</div>
        <div className="text-[11px] text-[var(--md-on-surface-variant)] text-center">
          Usa o Safari para instalar a app no ecrã principal.
        </div>
      </div>
    ),
  },
  {
    title: 'Toca em «Partilhar»',
    body: 'Na barra inferior do Safari, toca no ícone de partilhar (quadrado com seta apontada para cima).',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] overflow-hidden shadow-lg">
        <div className="p-5 text-center text-[11px] text-[var(--md-on-surface-variant)]">
          Barra inferior do Safari
        </div>
        <div className="px-4 py-2.5 bg-[#1a201a] border-t border-white/10 flex items-center justify-around">
          <ChevronLeft className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
          <ChevronRight className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
          <span className="w-10 h-10 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-[#f2cc4d] flex items-center justify-center">
            <Share className="w-5 h-5" />
          </span>
          <PlusSquare className="w-4 h-4 text-[var(--md-on-surface-variant)] opacity-45" />
        </div>
      </div>
    ),
  },
  {
    title: 'Escolhe «Adicionar ao ecrã principal»',
    body: 'Desliza a lista para baixo e toca em «Adicionar ao ecrã principal».',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] p-3 flex flex-col gap-2 text-left shadow-lg">
        <div className="px-3 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
          Copiar
        </div>
        <div className="px-3 py-2.5 rounded-xl bg-[#d4af5a]/20 border border-[#d4af5a]/60 text-xs font-bold text-[#f2cc4d] flex items-center justify-between gap-2">
          <span>Adicionar ao ecrã principal</span>
          <PlusSquare className="w-4 h-4 shrink-0" />
        </div>
        <div className="px-3 py-1.5 rounded-lg text-[11px] text-[var(--md-on-surface-variant)] opacity-55">
          Adicionar marcador
        </div>
      </div>
    ),
  },
  {
    title: 'Toca em «Adicionar» e pronto!',
    body: 'Confirma no canto superior direito. A app abre em ecrã inteiro, funciona offline e atualiza automaticamente sempre que tiveres internet.',
    visual: (
      <div className="w-full max-w-[260px] rounded-2xl bg-[#101410] border border-[var(--md-outline-variant)] p-5 flex flex-col items-center gap-3 shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-[var(--md-primary-container)] border border-[#d4af5a]/50 flex items-center justify-center shadow-md">
          <Smartphone className="w-8 h-8 text-[#f2cc4d]" />
        </div>
        <div className="text-sm font-bold text-[var(--md-on-surface)]">PostosPT</div>
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Atualizações automáticas</span>
        </div>
      </div>
    ),
  },
];

const APP_QUICK_TIPS = [
  {
    icon: Eye,
    title: 'Que patente vi?',
    desc: 'Na aba Patentes, usa o identificador visual para encontrar o posto pela cor, elemento e símbolos.',
  },
  {
    icon: CalendarCheck2,
    title: 'Desafio do dia',
    desc: 'Na aba Quiz, responde à pergunta diária (igual para todos) e mantém a tua sequência de dias seguidos.',
  },
  {
    icon: ShieldCheck,
    title: 'Cópia de segurança',
    desc: 'No Perfil, exporta um código com favoritos, recordes e patente para não perderes nada ao mudar de telemóvel.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'A opção «Instalar aplicação» não aparece no Chrome',
    a: 'Confirma que abriste o site diretamente no Google Chrome (e não dentro do Facebook ou Messenger). Se continuar a não aparecer, atualiza o Chrome na Play Store ou verifica se o PostosPT já não está instalado na lista de apps.',
  },
  {
    q: 'Como sei se ficou instalada corretamente?',
    a: 'Ao abrires o ícone do PostosPT no ecrã inicial, a aplicação deve abrir em ecrã inteiro (sem a barra de endereços do Chrome ou do Safari) e continuar a funcionar mesmo em modo de avião.',
  },
  {
    q: 'Não vejo as novidades mais recentes — como atualizo?',
    a: 'Não precisas de desinstalar nem voltar a instalar. Abre a aba Novidades, toca em «Procurar atualizações» com internet ligada e, se houver uma nova versão, toca em «Atualizar agora» (ou fecha e volta a abrir a app).',
  },
];

export const InstallTutorialView: React.FC = () => {
  const [platform, setPlatform] = useState<Platform>(getInitialPlatform);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const steps = platform === 'android' ? ANDROID_STEPS : IOS_STEPS;

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
      {/* Header Card */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-[var(--md-on-surface)]">
                Tutorial de instalação no telemóvel
              </h1>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                Segue estes passos para instalar o PostosPT como app verdadeira em ecrã inteiro e a funcionar sem internet.
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <PWAInstallButton variant="sidebar" className="!w-full sm:!w-auto" />
          </div>
        </div>

        {/* Platform Switch */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] max-w-md">
          <button
            type="button"
            onClick={() => setPlatform('android')}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              platform === 'android'
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            Android (Chrome)
          </button>
          <button
            type="button"
            onClick={() => setPlatform('ios')}
            className={`min-h-[42px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              platform === 'ios'
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
            }`}
          >
            iPhone (Safari)
          </button>
        </div>

        <InstallCounterCard compact />
      </section>

      {/* Important Warning Banner (Android highlight) */}
      <section className="rounded-2xl border border-amber-500/40 bg-[var(--md-secondary-container)]/75 p-4 sm:p-5 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-[var(--md-on-secondary-container)]">
          <strong className="text-[var(--md-on-surface)]">Importante:</strong> no Android, escolhe mesmo{' '}
          <strong className="text-[var(--md-on-surface)]">Instalar aplicação</strong> e não «Adicionar ao ecrã principal / Criar atalho», para que fique instalada como app verdadeira em ecrã inteiro e a funcionar sem internet.
        </div>
      </section>

      {/* Visual Step-by-Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step, idx) => (
          <article
            key={`${platform}-${idx}`}
            className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/50 font-mono text-xs font-bold tabular-nums text-[#f2cc4d] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <h2 className="text-sm font-bold text-[#f2cc4d]">{step.title}</h2>
            </div>

            <div className="w-full min-h-[168px] rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex items-center justify-center">
              {step.visual}
            </div>

            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-[var(--md-on-surface)] leading-relaxed">
                {step.body}
              </p>
              {step.tip && (
                <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
                  {step.tip}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Automatic Updates Note */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] px-5 py-4 flex items-center gap-3">
        <RefreshCw className="w-4 h-4 text-[var(--md-primary)] shrink-0" />
        <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
          <strong className="text-[var(--md-on-surface)]">Atualizações automáticas:</strong> não precisas de desinstalar nem voltar a instalar. Sempre que houver uma nova versão, a app atualiza sozinha assim que tiveres ligação à internet.
        </p>
      </section>

      {/* Quick Start: How to Use the App */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            Como usar a app (3 dicas rápidas)
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
            Para quem acabou de instalar e quer tirar o máximo partido logo no primeiro dia.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {APP_QUICK_TIPS.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <div
                key={tip.title}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col gap-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#d4af5a]/20 border border-[#d4af5a]/45 text-[#f2cc4d] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[var(--md-on-surface-variant)]">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
                  {tip.title}
                </h3>
                <p className="text-xs text-[var(--md-on-surface-variant)] leading-relaxed">
                  {tip.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Common Problems FAQ */}
      <section className="rounded-2xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#f2cc4d] shrink-0" />
          <div>
            <h2 className="text-base font-bold text-[var(--md-on-surface)]">
              Problemas comuns
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
              Respostas rápidas às dúvidas mais frequentes durante a instalação.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--md-surface-container-high)]/60 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[var(--md-on-surface)]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#f2cc4d] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-[var(--md-on-surface-variant)] leading-relaxed border-t border-[var(--md-outline-variant)]/40 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
