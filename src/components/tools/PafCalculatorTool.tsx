import React, { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Info, XCircle } from 'lucide-react';
import {
  PAF_AGE_GROUPS,
  PAF_FORCES,
  evaluatePaf,
  type PafAgeGroup,
  type PafForce,
  type PafSex,
} from '../../data/pafTables';

export const PafCalculatorTool: React.FC = () => {
  const [force, setForce] = useState<PafForce>('exercito');
  const [sex, setSex] = useState<PafSex>('M');
  const [ageGroup, setAgeGroup] = useState<PafAgeGroup>('u24');
  const [runMin, setRunMin] = useState('11');
  const [runSec, setRunSec] = useState('00');
  const [pushups, setPushups] = useState('32');
  const [situps, setSitups] = useState('38');

  const activeForce = PAF_FORCES.find((f) => f.id === force) ?? PAF_FORCES[0];

  const result = useMemo(() => {
    const m = Math.max(0, parseInt(runMin || '0', 10) || 0);
    const s = Math.max(0, Math.min(59, parseInt(runSec || '0', 10) || 0));
    const push = Math.max(0, parseInt(pushups || '0', 10) || 0);
    const sit = Math.max(0, parseInt(situps || '0', 10) || 0);
    return evaluatePaf({
      force,
      sex,
      ageGroup,
      runSeconds: m * 60 + s,
      pushups: push,
      situps: sit,
    });
  }, [force, sex, ageGroup, runMin, runSec, pushups, situps]);

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
              Calculadora de Provas Físicas (PAF)
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
              Escolhe a força, sexo e escalão etário para estimar a nota (0–20) e aptidão imediata.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">Força / Ramo</span>
            <select
              value={force}
              onChange={(e) => setForce(e.target.value as PafForce)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-medium text-[var(--md-on-surface)]"
            >
              {PAF_FORCES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">Sexo</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]">
              {(['M', 'F'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSex(opt)}
                  className={`min-h-[32px] rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    sex === opt
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {opt === 'M' ? 'Masculino' : 'Feminino'}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">Escalão Etário</span>
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as PafAgeGroup)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-medium text-[var(--md-on-surface)]"
            >
              {PAF_AGE_GROUPS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">
              {activeForce.runLabel} (min : seg)
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={45}
                value={runMin}
                onChange={(e) => setRunMin(e.target.value)}
                aria-label="Minutos de corrida"
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)] text-center"
              />
              <span className="font-mono font-bold text-[var(--md-on-surface-variant)]">:</span>
              <input
                type="number"
                min={0}
                max={59}
                value={runSec}
                onChange={(e) => setRunSec(e.target.value)}
                aria-label="Segundos de corrida"
                className="w-full min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)] text-center"
              />
            </div>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">
              Extensões de braços (Flexões)
            </span>
            <input
              type="number"
              min={0}
              max={200}
              value={pushups}
              onChange={(e) => setPushups(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-semibold text-[var(--md-on-surface-variant)]">
              Abdominais (repetições)
            </span>
            <input
              type="number"
              min={0}
              max={200}
              value={situps}
              onChange={(e) => setSitups(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] font-mono text-sm text-[var(--md-on-surface)]"
            />
          </label>
        </div>
      </div>

      {/* Results Card */}
      <div
        className={`rounded-2xl border p-5 flex flex-col gap-4 ${
          result.overallPass
            ? 'bg-emerald-500/10 border-emerald-400/45'
            : 'bg-rose-500/10 border-rose-400/45'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {result.overallPass ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-7 h-7 text-rose-400 shrink-0" />
            )}
            <div>
              <div
                className={`text-lg font-extrabold tracking-tight ${
                  result.overallPass ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {result.overallPass ? 'APTO (Estimativa)' : 'INAPTO (Estimativa)'}
              </div>
              <div className="text-xs text-[var(--md-on-surface-variant)]">
                {activeForce.shortName} · {sex === 'M' ? 'Masculino' : 'Feminino'} ·{' '}
                {PAF_AGE_GROUPS.find((g) => g.id === ageGroup)?.label}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
              Média Estimada
            </div>
            <div className="font-mono text-2xl font-bold tabular-nums text-[#f2cc4d]">
              {result.averageScore.toFixed(1)}
              <span className="text-sm text-[var(--md-on-surface-variant)]"> / 20</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {result.events.map((ev) => (
            <div
              key={ev.event}
              className="rounded-xl bg-[var(--md-surface-container)]/90 border border-[var(--md-outline-variant)]/60 p-3 flex flex-col gap-1"
            >
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {ev.event}
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-base font-bold tabular-nums text-[var(--md-on-surface)]">
                  {ev.inputLabel}
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    ev.pass ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {ev.pass ? 'Apto' : 'Abaixo'} · {ev.score.toFixed(1)}
                </span>
              </div>
              <div className="text-[10.5px] font-mono text-[var(--md-on-surface-variant)]">
                Mínimo ref.: {ev.minLabel}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed pt-1 border-t border-[var(--md-outline-variant)]/35">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#f2cc4d]" />
          <span>
            {activeForce.note} Os valores são referências educativas aproximadas — prevalece sempre a tabela oficial publicada em Diário da República ou aviso de concurso.
          </span>
        </div>
      </div>
    </div>
  );
};
