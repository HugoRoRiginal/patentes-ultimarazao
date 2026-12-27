import React, { useMemo, useState } from 'react';
import { Compass, Radio, Ruler, Square, Volume2 } from 'lucide-react';
import {
  NATO_ALPHABET,
  decimalToDms,
  formatDms,
  latLonToUtm,
  textToMorse,
  textToNato,
} from '../../utils/geoConvert';
import { playMorseSequence, stopSignalPlayback } from '../../utils/audioSignals';

export const FieldKitTool: React.FC = () => {
  const [subTab, setSubTab] = useState<'nato' | 'units' | 'coords'>('nato');
  const [phrase, setPhrase] = useState('POSTOS PT');
  const [playingMorse, setPlayingMorse] = useState(false);

  // Unit converters
  const [knots, setKnots] = useState('10');
  const [nm, setNm] = useState('5');
  const [feet, setFeet] = useState('1000');
  const [mils, setMils] = useState('1600');

  // Coordinates (default Lisbon)
  const [latInput, setLatInput] = useState('38.7223');
  const [lonInput, setLonInput] = useState('-9.1393');

  const natoWords = useMemo(() => textToNato(phrase), [phrase]);
  const morseText = useMemo(() => textToMorse(phrase), [phrase]);

  const latNum = parseFloat(latInput);
  const lonNum = parseFloat(lonInput);
  const coordValid =
    Number.isFinite(latNum) &&
    Number.isFinite(lonNum) &&
    latNum >= -80 &&
    latNum <= 84 &&
    lonNum >= -180 &&
    lonNum <= 180;
  const utm = coordValid ? latLonToUtm(latNum, lonNum) : null;

  const handlePlayMorse = (seq: string) => {
    if (!seq.trim()) return;
    if (playingMorse) {
      stopSignalPlayback();
      setPlayingMorse(false);
      return;
    }
    setPlayingMorse(true);
    playMorseSequence(seq, () => setPlayingMorse(false));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex p-1 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] w-full sm:w-auto self-start">
        {(
          [
            { id: 'nato', label: 'NATO / Morse', icon: Radio },
            { id: 'units', label: 'Unidades', icon: Ruler },
            { id: 'coords', label: 'Coordenadas UTM', icon: Compass },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                  : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'nato' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-xs">
              <span className="font-bold text-[var(--md-on-surface)]">
                Tradutor instantâneo (Fonético NATO + Código Morse)
              </span>
              <input
                type="text"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="Escreve indicativo, matrícula ou palavra..."
                className="min-h-[44px] px-3.5 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-sm font-medium text-[var(--md-on-surface)]"
              />
            </label>

            {natoWords.length > 0 && (
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5 flex flex-wrap gap-1.5">
                {natoWords.map((w, i) =>
                  w === ' / ' ? (
                    <span key={i} className="text-xs font-mono text-[var(--md-on-surface-variant)] px-1">
                      /
                    </span>
                  ) : (
                    <span
                      key={i}
                      className="text-xs font-semibold px-2 py-1 rounded-lg bg-[#5b9bd5]/18 text-[var(--md-on-surface)] border border-[#5b9bd5]/35"
                    >
                      {w}
                    </span>
                  )
                )}
              </div>
            )}

            <div className="rounded-xl bg-[#0e1b28] border border-[var(--md-outline-variant)]/60 p-3.5 flex items-center justify-between gap-3">
              <code className="font-mono text-sm font-bold tracking-widest text-[#f2cc4d] break-all">
                {morseText || '—'}
              </code>
              <button
                type="button"
                onClick={() => handlePlayMorse(morseText)}
                className="min-h-[38px] px-3 rounded-xl bg-[#f2cc4d]/18 border border-[#f2cc4d]/50 text-xs font-bold text-[#f2cc4d] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {playingMorse ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {playingMorse ? 'Parar' : 'Ouvir'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {NATO_ALPHABET.map((item) => (
              <button
                key={item.char}
                type="button"
                onClick={() => playMorseSequence(item.morse)}
                className="rounded-xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)] p-2.5 text-left cursor-pointer transition-colors"
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-mono text-base font-extrabold text-[#f2cc4d]">
                    {item.char}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                    {item.morse}
                  </span>
                </div>
                <div className="text-xs font-semibold text-[var(--md-on-surface)] mt-0.5">
                  {item.word}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {subTab === 'units' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-2">
            <span className="text-xs font-bold text-[#f2cc4d]">Velocidade (Nós ↔ km/h ↔ m/s)</span>
            <input
              type="number"
              value={knots}
              onChange={(e) => setKnots(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
            <div className="text-xs font-mono text-[var(--md-on-surface)] space-y-0.5">
              <div>{((parseFloat(knots) || 0) * 1.852).toFixed(2)} km/h</div>
              <div>{((parseFloat(knots) || 0) * 0.514444).toFixed(2)} m/s</div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-2">
            <span className="text-xs font-bold text-[#f2cc4d]">Distância Náutica (NM ↔ km ↔ m)</span>
            <input
              type="number"
              value={nm}
              onChange={(e) => setNm(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
            <div className="text-xs font-mono text-[var(--md-on-surface)] space-y-0.5">
              <div>{((parseFloat(nm) || 0) * 1.852).toFixed(3)} km</div>
              <div>{Math.round((parseFloat(nm) || 0) * 1852).toLocaleString('pt-PT')} m</div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-2">
            <span className="text-xs font-bold text-[#f2cc4d]">Altitude (Pés ↔ Metros)</span>
            <input
              type="number"
              value={feet}
              onChange={(e) => setFeet(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
            <div className="text-xs font-mono text-[var(--md-on-surface)] space-y-0.5">
              <div>{((parseFloat(feet) || 0) * 0.3048).toFixed(1)} m</div>
              <div>{((parseFloat(feet) || 0) * 0.0003048).toFixed(3)} km</div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-4 flex flex-col gap-2">
            <span className="text-xs font-bold text-[#f2cc4d]">Ângulo (Mils NATO 6400 ↔ Graus)</span>
            <input
              type="number"
              value={mils}
              onChange={(e) => setMils(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
            <div className="text-xs font-mono text-[var(--md-on-surface)] space-y-0.5">
              <div>{(((parseFloat(mils) || 0) * 360) / 6400).toFixed(2)}°</div>
              <div>{(((parseFloat(mils) || 0) * 2 * Math.PI) / 6400).toFixed(4)} rad</div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'coords' && (
        <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-bold text-[var(--md-on-surface)]">
              Conversor de Coordenadas WGS84 (Lat/Long ↔ DMS ↔ UTM)
            </h3>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
              Introduz Latitude e Longitude decimais (ex.: Lisboa 38.7223, -9.1393). Funciona 100% offline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-[var(--md-on-surface-variant)]">Latitude (decimal)</span>
              <input
                type="number"
                step="any"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-semibold text-[var(--md-on-surface-variant)]">Longitude (decimal)</span>
              <input
                type="number"
                step="any"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
              />
            </label>
          </div>

          {coordValid && utm ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  DMS (Graus / Min / Seg)
                </div>
                <div className="font-mono text-sm font-bold text-[#f2cc4d] mt-1">
                  {formatDms(decimalToDms(latNum, true))}
                </div>
                <div className="font-mono text-sm font-bold text-[#f2cc4d]">
                  {formatDms(decimalToDms(lonNum, false))}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                  UTM (WGS84)
                </div>
                <div className="font-mono text-sm font-bold text-[#f2cc4d] mt-1">
                  Zona {utm.zone}{utm.band}
                </div>
                <div className="font-mono text-xs text-[var(--md-on-surface)] mt-0.5">
                  E {utm.easting.toLocaleString('pt-PT')} m · N {utm.northing.toLocaleString('pt-PT')} m
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-rose-500/10 border border-rose-400/35 p-3 text-xs text-rose-300">
              Coordenadas inválidas. Usa Latitude entre -80 e 84 e Longitude entre -180 e 180.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
