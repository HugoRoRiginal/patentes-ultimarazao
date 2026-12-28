import React, { useMemo, useState } from 'react';
import { Crosshair, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import type { AppLanguage } from '../../i18n/translations';

type OpticUnit = 'mrad' | 'moa';

interface ClickPreset {
  id: string;
  label: string;
  unit: OpticUnit;
  valuePerClick: number;
}

const CLICK_PRESETS: ClickPreset[] = [
  { id: '0.1mrad', label: '0.1 MRAD (1 cm/100m)', unit: 'mrad', valuePerClick: 0.1 },
  { id: '0.05mrad', label: '0.05 MRAD (0.5 cm/100m)', unit: 'mrad', valuePerClick: 0.05 },
  { id: '0.25moa', label: '1/4 MOA (~0.73 cm/100m)', unit: 'moa', valuePerClick: 0.25 },
  { id: '0.125moa', label: '1/8 MOA (~0.36 cm/100m)', unit: 'moa', valuePerClick: 0.125 },
  { id: '0.5moa', label: '1/2 MOA (~1.45 cm/100m)', unit: 'moa', valuePerClick: 0.5 },
  { id: '1moa', label: '1 MOA (~2.91 cm/100m)', unit: 'moa', valuePerClick: 1 },
];

const QUICK_DISTANCES = [10, 25, 50, 100, 200, 300];

// 1 MOA = 1/60 degree -> tan(1/60°) * 10000 cm ≈ 2.90888 cm at 100 m
const CM_PER_MOA_AT_100M = 2.908882;
// 1 MRAD (milliradian) = 10 cm at 100 m
const CM_PER_MRAD_AT_100M = 10;

const COPY: Record<
  AppLanguage,
  {
    eyebrow: string;
    title: string;
    intro: string;
    distanceLabel: string;
    presetLabel: string;
    targetHint: string;
    maxRangeLabel: string;
    horizontalLabel: string;
    verticalLabel: string;
    positiveH: string;
    negativeH: string;
    positiveV: string;
    negativeV: string;
    resultTitle: string;
    elevLabel: string;
    windLabel: string;
    clicksUnit: string;
    up: string;
    down: string;
    left: string;
    right: string;
    centered: string;
    oneClickAtDist: string;
    resetBtn: string;
    disclaimer: string;
  }
> = {
  pt: {
    eyebrow: '100% Offline · Matemática Ótica & Tiro Desportivo',
    title: 'Ajuste de Ótica (MOA / MRAD)',
    intro:
      'Calcula rapidamente quantos cliques precisas para centrar o ponto de impacto no alvo (tiro desportivo, airsoft ou óticas legais). Toca no alvo ou introduz o desvio em centímetros.',
    distanceLabel: 'Distância ao alvo (metros)',
    presetLabel: 'Valor por clique da mira',
    targetHint: 'Toca no alvo para marcar onde acertou (desvio em relação ao centro)',
    maxRangeLabel: 'Escala do alvo',
    horizontalLabel: 'Desvio Horizontal (cm)',
    verticalLabel: 'Desvio Vertical (cm)',
    positiveH: '+ direita',
    negativeH: '− esquerda',
    positiveV: '+ cima',
    negativeV: '− baixo',
    resultTitle: 'Correção recomendada',
    elevLabel: 'Elevação',
    windLabel: 'Deriva',
    clicksUnit: 'cliques',
    up: 'CIMA (UP)',
    down: 'BAIXO (DOWN)',
    left: 'ESQUERDA (LEFT)',
    right: 'DIREITA (RIGHT)',
    centered: 'Centrado (0 cliques)',
    oneClickAtDist: '1 clique a esta distância',
    resetBtn: 'Centrar alvo',
    disclaimer:
      'Ferramenta matemática e educativa baseada apenas em trigonometria angular (MOA/MRAD) para óticas de tiro desportivo, airsoft e caça legal. Não substitui a verificação física em carreira de tiro nem as normas de segurança.',
  },
  en: {
    eyebrow: '100% Offline · Optics Math & Sport Shooting',
    title: 'Optics Zero Calculator (MOA / MRAD)',
    intro:
      'Quickly calculate the dial clicks needed to center your point of impact (sport shooting, airsoft or legal optics). Tap the target or enter offset in centimetres.',
    distanceLabel: 'Target distance (meters)',
    presetLabel: 'Scope click value',
    targetHint: 'Tap the target to mark your impact point relative to center',
    maxRangeLabel: 'Target scale',
    horizontalLabel: 'Horizontal Offset (cm)',
    verticalLabel: 'Vertical Offset (cm)',
    positiveH: '+ right',
    negativeH: '− left',
    positiveV: '+ up',
    negativeV: '− down',
    resultTitle: 'Suggested adjustment',
    elevLabel: 'Elevation',
    windLabel: 'Windage',
    clicksUnit: 'clicks',
    up: 'UP',
    down: 'DOWN',
    left: 'LEFT',
    right: 'RIGHT',
    centered: 'Centered (0 clicks)',
    oneClickAtDist: '1 click at this distance',
    resetBtn: 'Center target',
    disclaimer:
      'Educational angular-math calculator (MOA/MRAD) for sport shooting, airsoft and legal optics. Does not replace physical verification at a shooting range or safety regulations.',
  },
  es: {
    eyebrow: '100% Offline · Matemática Óptica y Tiro Deportivo',
    title: 'Ajuste de Óptica (MOA / MRAD)',
    intro:
      'Calcula rápidamente los clics necesarios para centrar el punto de impacto (tiro deportivo, airsoft u ópticas legales). Toca la diana o escribe el desvío en centímetros.',
    distanceLabel: 'Distancia al blanco (metros)',
    presetLabel: 'Valor por clic de la mira',
    targetHint: 'Toca la diana para marcar dónde impactó respecto al centro',
    maxRangeLabel: 'Escala de la diana',
    horizontalLabel: 'Desvío Horizontal (cm)',
    verticalLabel: 'Desvío Vertical (cm)',
    positiveH: '+ derecha',
    negativeH: '− izquierda',
    positiveV: '+ arriba',
    negativeV: '− abajo',
    resultTitle: 'Corrección recomendada',
    elevLabel: 'Elevación',
    windLabel: 'Deriva',
    clicksUnit: 'clics',
    up: 'ARRIBA (UP)',
    down: 'ABAJO (DOWN)',
    left: 'IZQUIERDA (LEFT)',
    right: 'DERECHA (RIGHT)',
    centered: 'Centrado (0 clics)',
    oneClickAtDist: '1 clic a esta distancia',
    resetBtn: 'Centrar diana',
    disclaimer:
      'Herramienta matemática y educativa basada en trigonometría angular (MOA/MRAD) para ópticas de tiro deportivo, airsoft y caza legal. No sustituye la verificación física en galería de tiro ni las normas de seguridad.',
  },
};

export const OpticsZeroTool: React.FC = () => {
  const { lang } = useI18n();
  const c = COPY[lang];

  const [distanceM, setDistanceM] = useState<number>(100);
  const [presetId, setPresetId] = useState<string>('0.1mrad');
  const [targetScaleCm, setTargetScaleCm] = useState<number>(20);
  // Impact offset relative to center (cm): +X = right, +Y = up
  const [impactX, setImpactX] = useState<number>(0);
  const [impactY, setImpactY] = useState<number>(0);

  const preset = useMemo(
    () => CLICK_PRESETS.find((p) => p.id === presetId) ?? CLICK_PRESETS[0],
    [presetId]
  );

  const calc = useMemo(() => {
    const safeDist = Math.max(1, Number.isFinite(distanceM) ? distanceM : 1);
    const cmPerUnit =
      (preset.unit === 'mrad' ? CM_PER_MRAD_AT_100M : CM_PER_MOA_AT_100M) * (safeDist / 100);
    const cmPerClick = cmPerUnit * preset.valuePerClick;

    // To move impact back to center, adjustment is opposite sign of impact
    const adjH = -impactX;
    const adjV = -impactY;

    const unitAdjH = adjH / cmPerUnit;
    const unitAdjV = adjV / cmPerUnit;

    const clicksH = Math.round(adjH / cmPerClick);
    const clicksV = Math.round(adjV / cmPerClick);

    const otherUnitH =
      preset.unit === 'mrad' ? adjH / (CM_PER_MOA_AT_100M * (safeDist / 100)) : adjH / (CM_PER_MRAD_AT_100M * (safeDist / 100));
    const otherUnitV =
      preset.unit === 'mrad' ? adjV / (CM_PER_MOA_AT_100M * (safeDist / 100)) : adjV / (CM_PER_MRAD_AT_100M * (safeDist / 100));

    return {
      cmPerClick,
      clicksH,
      clicksV,
      unitAdjH,
      unitAdjV,
      otherUnitH,
      otherUnitV,
      unitLabel: preset.unit === 'mrad' ? 'MRAD' : 'MOA',
      otherUnitLabel: preset.unit === 'mrad' ? 'MOA' : 'MRAD',
    };
  }, [distanceM, impactX, impactY, preset]);

  const handleTargetClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width; // 0..1
    const ny = (e.clientY - rect.top) / rect.height; // 0..1
    const cmX = (nx * 2 - 1) * targetScaleCm;
    const cmY = (1 - ny * 2) * targetScaleCm;
    setImpactX(Number(cmX.toFixed(1)));
    setImpactY(Number(cmY.toFixed(1)));
  };

  // Clamp marker visually inside the SVG grid
  const markerX = 50 + Math.max(-46, Math.min(46, (impactX / targetScaleCm) * 46));
  const markerY = 50 - Math.max(-46, Math.min(46, (impactY / targetScaleCm) * 46));

  const elevDirection =
    calc.clicksV === 0 ? c.centered : calc.clicksV > 0 ? c.up : c.down;
  const windDirection =
    calc.clicksH === 0 ? c.centered : calc.clicksH > 0 ? c.right : c.left;

  return (
    <div className="flex flex-col gap-4">
      <section className="rounded-3xl border border-[#d4af5a]/30 bg-[var(--md-surface-container)] p-5 sm:p-6 flex flex-col gap-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#f2cc4d]">
          <Crosshair className="w-4 h-4 shrink-0" />
          <span>{c.eyebrow}</span>
        </div>

        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[var(--md-on-surface)]">{c.title}</h2>
          <p className="text-xs sm:text-sm text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
            {c.intro}
          </p>
        </div>

        {/* Distance & Click Preset */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="optics-distance"
              className="text-xs font-semibold text-[var(--md-on-surface)]"
            >
              {c.distanceLabel}
            </label>
            <input
              id="optics-distance"
              type="number"
              min={1}
              max={2000}
              step={1}
              value={distanceM}
              onChange={(e) => setDistanceM(Math.max(1, Number(e.target.value) || 1))}
              className="min-h-[42px] px-3 rounded-xl bg-[#142636] border border-[var(--md-outline-variant)] font-mono text-sm font-bold text-[#f2cc4d] focus:outline-none focus:border-[#f2cc4d]/70"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_DISTANCES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistanceM(d)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border cursor-pointer transition-colors ${
                    distanceM === d
                      ? 'bg-[#27425b] border-[#f2cc4d]/60 text-[#f2cc4d]'
                      : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="optics-preset"
              className="text-xs font-semibold text-[var(--md-on-surface)]"
            >
              {c.presetLabel}
            </label>
            <select
              id="optics-preset"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="min-h-[42px] px-3 rounded-xl bg-[#142636] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface)] focus:outline-none focus:border-[#f2cc4d]/70 cursor-pointer"
            >
              {CLICK_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <div className="rounded-xl bg-[#142636] border border-[#5b9bd5]/25 px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="text-[#c3d4e4]">{c.oneClickAtDist}</span>
              <span className="font-mono font-bold text-[#8cbeeb] tabular-nums">
                {calc.cmPerClick.toFixed(2)} cm
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Target + Manual Inputs + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Target Card */}
        <section className="rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--md-on-surface)]">{c.targetHint}</p>
            <button
              type="button"
              onClick={() => {
                setImpactX(0);
                setImpactY(0);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--md-surface-container-low)] hover:bg-[#27425b] border border-[var(--md-outline-variant)] text-[11px] font-semibold text-[#c3d4e4] hover:text-white cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{c.resetBtn}</span>
            </button>
          </div>

          <div className="w-full max-w-[300px] mx-auto aspect-square rounded-2xl bg-[#142636] border border-[#5b9bd5]/40 p-2 select-none">
            <svg
              viewBox="0 0 100 100"
              onClick={handleTargetClick}
              role="img"
              aria-label={c.targetHint}
              className="w-full h-full cursor-crosshair touch-none"
            >
              {/* Subtle grid */}
              {[25, 50, 75].map((pos) => (
                <React.Fragment key={pos}>
                  <line
                    x1={pos}
                    y1={4}
                    x2={pos}
                    y2={96}
                    stroke={pos === 50 ? 'rgba(91,155,213,0.65)' : 'rgba(91,155,213,0.2)'}
                    strokeWidth={pos === 50 ? 0.6 : 0.35}
                  />
                  <line
                    x1={4}
                    y1={pos}
                    x2={96}
                    y2={pos}
                    stroke={pos === 50 ? 'rgba(91,155,213,0.65)' : 'rgba(91,155,213,0.2)'}
                    strokeWidth={pos === 50 ? 0.6 : 0.35}
                  />
                </React.Fragment>
              ))}

              {/* Concentric scoring rings */}
              <circle cx={50} cy={50} r={44} fill="none" stroke="rgba(195,212,228,0.22)" strokeWidth={0.5} />
              <circle cx={50} cy={50} r={30} fill="none" stroke="rgba(195,212,228,0.3)" strokeWidth={0.5} />
              <circle cx={50} cy={50} r={16} fill="rgba(242,204,77,0.08)" stroke="rgba(242,204,77,0.45)" strokeWidth={0.6} />
              <circle cx={50} cy={50} r={2.2} fill="#f2cc4d" />

              {/* Scale labels */}
              <text x={50} y={8.5} textAnchor="middle" fill="#8cbeeb" fontSize={3.6} fontFamily="JetBrains Mono, monospace">
                +{targetScaleCm}cm
              </text>
              <text x={50} y={94.5} textAnchor="middle" fill="#8cbeeb" fontSize={3.6} fontFamily="JetBrains Mono, monospace">
                −{targetScaleCm}cm
              </text>

              {/* Adjustment arrow from impact to center */}
              {(impactX !== 0 || impactY !== 0) && (
                <line
                  x1={markerX}
                  y1={markerY}
                  x2={50}
                  y2={50}
                  stroke="#f2cc4d"
                  strokeWidth={0.65}
                  strokeDasharray="1.8 1.4"
                />
              )}

              {/* Impact point marker */}
              <circle
                cx={markerX}
                cy={markerY}
                r={3.2}
                fill="#ef4444"
                stroke="#f0f5fa"
                strokeWidth={0.8}
              />
            </svg>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px]">
            <span className="text-[var(--md-on-surface-variant)]">{c.maxRangeLabel}:</span>
            {[10, 20, 50].map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() => setTargetScaleCm(scale)}
                className={`px-2 py-0.5 rounded-md font-mono font-semibold border cursor-pointer ${
                  targetScaleCm === scale
                    ? 'bg-[#27425b] border-[#f2cc4d]/60 text-[#f2cc4d]'
                    : 'bg-[var(--md-surface-container-low)] border-[var(--md-outline-variant)] text-[var(--md-on-surface-variant)]'
                }`}
              >
                ±{scale}cm
              </button>
            ))}
          </div>
        </section>

        {/* Manual Inputs & Calculated Clicks */}
        <section className="rounded-3xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] p-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="optics-x" className="text-[11px] font-semibold text-[var(--md-on-surface)]">
                {c.horizontalLabel}
              </label>
              <input
                id="optics-x"
                type="number"
                step={0.5}
                value={impactX}
                onChange={(e) => setImpactX(Number(e.target.value) || 0)}
                className="min-h-[40px] px-3 rounded-xl bg-[#142636] border border-[var(--md-outline-variant)] font-mono text-sm font-bold text-[#f0f5fa] focus:outline-none focus:border-[#f2cc4d]/70"
              />
              <span className="text-[10px] text-[var(--md-on-surface-variant)]">
                {c.negativeH} / {c.positiveH}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="optics-y" className="text-[11px] font-semibold text-[var(--md-on-surface)]">
                {c.verticalLabel}
              </label>
              <input
                id="optics-y"
                type="number"
                step={0.5}
                value={impactY}
                onChange={(e) => setImpactY(Number(e.target.value) || 0)}
                className="min-h-[40px] px-3 rounded-xl bg-[#142636] border border-[var(--md-outline-variant)] font-mono text-sm font-bold text-[#f0f5fa] focus:outline-none focus:border-[#f2cc4d]/70"
              />
              <span className="text-[10px] text-[var(--md-on-surface-variant)]">
                {c.negativeV} / {c.positiveV}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2 border-t border-[var(--md-outline-variant)]/50">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#f2cc4d]">
              {c.resultTitle}
            </h3>

            {/* Elevation Result */}
            <div className="rounded-2xl bg-[#142636] border border-[#f2cc4d]/40 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-[#c3d4e4]">{c.elevLabel}</div>
                <div className="text-sm font-bold text-[#f2cc4d] mt-0.5">{elevDirection}</div>
                <div className="font-mono text-[10.5px] text-[#8cbeeb] mt-1 tabular-nums">
                  {Math.abs(calc.unitAdjV).toFixed(2)} {calc.unitLabel} ·{' '}
                  {Math.abs(calc.otherUnitV).toFixed(2)} {calc.otherUnitLabel}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#f0f5fa] tabular-nums leading-none">
                  {Math.abs(calc.clicksV)}
                </div>
                <div className="text-[10px] font-semibold text-[#c3d4e4] uppercase mt-1">
                  {c.clicksUnit}
                </div>
              </div>
            </div>

            {/* Windage Result */}
            <div className="rounded-2xl bg-[#142636] border border-[#5b9bd5]/40 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-[#c3d4e4]">{c.windLabel}</div>
                <div className="text-sm font-bold text-[#8cbeeb] mt-0.5">{windDirection}</div>
                <div className="font-mono text-[10.5px] text-[#c3d4e4] mt-1 tabular-nums">
                  {Math.abs(calc.unitAdjH).toFixed(2)} {calc.unitLabel} ·{' '}
                  {Math.abs(calc.otherUnitH).toFixed(2)} {calc.otherUnitLabel}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-2xl sm:text-3xl font-bold text-[#f0f5fa] tabular-nums leading-none">
                  {Math.abs(calc.clicksH)}
                </div>
                <div className="text-[10px] font-semibold text-[#c3d4e4] uppercase mt-1">
                  {c.clicksUnit}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <p className="text-[11px] text-[var(--md-on-surface-variant)] text-center leading-relaxed px-2">
        {c.disclaimer}
      </p>
    </div>
  );
};
