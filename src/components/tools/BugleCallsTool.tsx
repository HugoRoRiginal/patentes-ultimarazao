import React, { useEffect, useState } from 'react';
import { Flag, Play, Square, Volume2 } from 'lucide-react';
import {
  BUGLE_CALLS,
  playBugleCall,
  stopSignalPlayback,
  type BugleCallSpec,
} from '../../utils/audioSignals';

const FLAG_RULES = [
  {
    title: 'Hasteamento e Arriar',
    body: 'A Bandeira Nacional é içada ao nascer do sol (ou início do expediente) de forma firme e rápida, e arriada de modo pausado ao pôr do sol.',
  },
  {
    title: 'Sinal de Luto (Meia-Haste)',
    body: 'Em luto oficial, a bandeira sobe primeiro até ao topo do mastro e só depois desce até metade da altura. Ao arriar, sobe novamente ao topo antes de descer.',
  },
  {
    title: 'Precedência em Mastros',
    body: 'Com 1 mastro: Bandeira Nacional. Com 2 mastros: Nacional à direita de quem olha para o edifício (esquerda do observador em mastros vistos de frente conforme norma local). Com 3 mastros: Nacional sempre ao centro e mais alta.',
  },
  {
    title: 'Apresentação e Respeito',
    body: 'Durante o hasteamento ou toque de continência, militares fardados perfilam-se e fazem continência; civis mantêm postura composta e cabeça descoberta.',
  },
];

export const BugleCallsTool: React.FC = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => () => stopSignalPlayback(), []);

  const handleToggle = (call: BugleCallSpec) => {
    if (playingId === call.id) {
      stopSignalPlayback();
      setPlayingId(null);
      return;
    }
    setPlayingId(call.id);
    playBugleCall(call, () => setPlayingId(null));
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/18 text-[#f2cc4d] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
              Toques de Clarim / Corneta (100% Offline)
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Sintetizados diretamente no telemóvel (sem ficheiros externos nem internet). Toca num toque para ouvir a sequência.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {BUGLE_CALLS.map((call) => {
            const isPlaying = playingId === call.id;
            return (
              <div
                key={call.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-colors ${
                  isPlaying
                    ? 'bg-[var(--md-primary-container)]/45 border-[#f2cc4d]/60'
                    : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)]/60'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {call.name}
                  </div>
                  <p className="text-[11px] text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                    {call.usage}
                  </p>
                  <div className="flex items-end gap-1 h-4 mt-2" aria-hidden="true">
                    {call.notes.slice(0, 10).map((n, idx) => (
                      <span
                        key={idx}
                        className={`w-1.5 rounded-sm transition-colors ${
                          isPlaying ? 'bg-[#f2cc4d]' : 'bg-[#74b4ed]/55'
                        }`}
                        style={{
                          height: `${Math.max(4, Math.min(16, Math.round((n.freq - 320) / 30)))}px`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggle(call)}
                  aria-label={isPlaying ? `Parar ${call.name}` : `Ouvir ${call.name}`}
                  className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    isPlaying
                      ? 'bg-[#f2cc4d] text-[#1d3954]'
                      : 'bg-[#d4af5a]/18 border border-[#d4af5a]/45 text-[#f2cc4d] hover:bg-[#d4af5a]/30'
                  }`}
                >
                  {isPlaying ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Flag Protocol Quick Reference */}
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-3.5">
        <div className="flex items-center gap-2.5">
          <Flag className="w-5 h-5 text-[#f2cc4d]" />
          <h3 className="text-base font-bold text-[var(--md-on-surface)]">
            Protocolo Rápido de Bandeiras
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FLAG_RULES.map((rule) => (
            <div
              key={rule.title}
              className="rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/50 p-3.5"
            >
              <div className="text-xs font-bold text-[#f2cc4d]">{rule.title}</div>
              <p className="text-[11px] text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                {rule.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
