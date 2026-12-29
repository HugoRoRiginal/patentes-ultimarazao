import React, { useEffect, useState } from 'react';
import { PartyPopper, Rocket } from 'lucide-react';
import { triggerFireworkSalvo } from './NewYearFireworksCanvas';

interface NewYearCountdownBannerProps {
  lang: string;
}

interface CountdownState {
  isCelebration: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdown(): CountdownState {
  const now = new Date();
  const currentYear = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan
  const day = now.getDate();

  // From Jan 1 to Jan 6, celebrate the new year!
  if (month === 0 && day <= 6) {
    return {
      isCelebration: true,
      targetYear: currentYear,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const nextYear = currentYear + 1;
  const target = new Date(nextYear, 0, 1, 0, 0, 0).getTime();
  const diff = Math.max(0, target - now.getTime());

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isCelebration: diff === 0,
    targetYear: nextYear,
    days,
    hours,
    minutes,
    seconds,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

export const NewYearCountdownBanner: React.FC<NewYearCountdownBannerProps> = ({ lang }) => {
  const [state, setState] = useState<CountdownState>(getCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setState(getCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const title = state.isCelebration
    ? lang === 'en'
      ? `Happy ${state.targetYear}!`
      : lang === 'es'
        ? `¡Feliz ${state.targetYear}!`
        : `Feliz ${state.targetYear}!`
    : lang === 'en'
      ? `Countdown to ${state.targetYear}`
      : lang === 'es'
        ? `Cuenta atrás ${state.targetYear}`
        : `Passagem de Ano ${state.targetYear}`;

  const launchLabel =
    lang === 'en' ? 'Launch' : lang === 'es' ? 'Lanzar' : 'Foguetes';

  return (
    <div className="mb-4">
      <div className="rounded-2xl border border-[#f5c856]/55 bg-[rgba(14,18,34,0.78)] backdrop-blur-md px-3.5 py-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.48),0_0_20px_rgba(245,200,86,0.2)]">
        <div className="inline-flex items-center gap-2 min-w-0">
          <PartyPopper className="w-4 h-4 text-[#ffd466] shrink-0" />
          <span className="text-xs sm:text-sm font-bold tracking-wide text-[#ffe8a3] truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          {!state.isCelebration && (
            <span className="font-mono tabular-nums text-xs sm:text-sm font-extrabold text-[#fff4cc] tracking-wider">
              {state.days}d {pad(state.hours)}:{pad(state.minutes)}:{pad(state.seconds)}
            </span>
          )}
          <button
            type="button"
            onClick={() => triggerFireworkSalvo(4)}
            className="min-h-[32px] px-3 rounded-lg bg-[#f5c856] text-[#141224] text-[11px] font-bold inline-flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition cursor-pointer shrink-0"
          >
            <Rocket className="w-3.5 h-3.5 shrink-0" />
            <span>{launchLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
