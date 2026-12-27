import React, { useMemo, useState } from 'react';
import { Award, Check, Download, RotateCcw } from 'lucide-react';
import {
  MEDAL_CATEGORY_LABELS,
  PORTUGUESE_MEDALS,
  type MedalItem,
} from '../../data/medals';

const RibbonSvg: React.FC<{ medal: MedalItem; width?: number; height?: number }> = ({
  medal,
  width = 84,
  height = 24,
}) => {
  const total = medal.stripes.reduce((sum, [, w]) => sum + w, 0);
  let cursor = 0;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${total} 24`}
      preserveAspectRatio="none"
      className="rounded-[3px] shadow-sm border border-black/40 shrink-0"
      aria-label={medal.shortName}
    >
      {medal.stripes.map(([color, w], idx) => {
        const x = cursor;
        cursor += w;
        return <rect key={idx} x={x} y={0} width={w + 0.02} height={24} fill={color} />;
      })}
      {/* Subtle woven fabric sheen */}
      <rect x={0} y={0} width={total} height={24} fill="rgba(255,255,255,0.06)" />
      {medal.rosetteHex && (
        <circle
          cx={total / 2}
          cy={12}
          r={Math.min(5, total * 0.14)}
          fill={medal.rosetteHex}
          stroke="#1a1a1a"
          strokeWidth="0.35"
        />
      )}
    </svg>
  );
};

export const RibbonRackTool: React.FC = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'defesa-nacional',
    'comp-prata',
    'nato-mission',
  ]);
  const [downloadedMsg, setDownloadedMsg] = useState<string | null>(null);

  const toggleMedal = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Official left-to-right, top-to-bottom precedence sort (3 per row, top row centered if incomplete)
  const orderedSelected = useMemo(() => {
    return PORTUGUESE_MEDALS.filter((m) => selectedIds.includes(m.id)).sort(
      (a, b) => a.order - b.order
    );
  }, [selectedIds]);

  const rows = useMemo(() => {
    if (orderedSelected.length === 0) return [];
    const perRow = 3;
    const remainder = orderedSelected.length % perRow;
    const out: MedalItem[][] = [];
    let start = 0;
    if (remainder > 0) {
      out.push(orderedSelected.slice(0, remainder));
      start = remainder;
    }
    for (let i = start; i < orderedSelected.length; i += perRow) {
      out.push(orderedSelected.slice(i, i + perRow));
    }
    return out;
  }, [orderedSelected]);

  const handleDownloadPng = () => {
    if (orderedSelected.length === 0) return;
    const cellW = 180;
    const cellH = 54;
    const gap = 8;
    const padX = 60;
    const padY = 64;
    const maxCols = Math.min(3, Math.max(1, orderedSelected.length));
    const W = padX * 2 + maxCols * cellW + (maxCols - 1) * gap;
    const H = padY * 2 + rows.length * cellH + (rows.length - 1) * gap + 70;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#142636';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(242,204,77,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, W - 28, H - 28);

    ctx.fillStyle = '#f2cc4d';
    ctx.textAlign = 'center';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('BARRETE · POSTOSPT', W / 2, 46);

    rows.forEach((row, rIdx) => {
      const rowW = row.length * cellW + (row.length - 1) * gap;
      const startX = (W - rowW) / 2;
      const y = padY + 12 + rIdx * (cellH + gap);

      row.forEach((medal, cIdx) => {
        const x = startX + cIdx * (cellW + gap);
        const total = medal.stripes.reduce((sum, [, w]) => sum + w, 0);
        let cur = 0;
        for (const [color, w] of medal.stripes) {
          const sw = (w / total) * cellW;
          ctx.fillStyle = color;
          ctx.fillRect(x + cur, y, sw + 0.5, cellH);
          cur += sw;
        }
        if (medal.rosetteHex) {
          ctx.beginPath();
          ctx.arc(x + cellW / 2, y + cellH / 2, 11, 0, Math.PI * 2);
          ctx.fillStyle = medal.rosetteHex;
          ctx.fill();
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, cellW, cellH);
      });
    });

    ctx.fillStyle = '#c3d4e4';
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText(`${orderedSelected.length} condecorações por ordem de precedência`, W / 2, H - 40);

    ctx.fillStyle = 'rgba(242,204,77,0.75)';
    ctx.font = '500 11px system-ui, sans-serif';
    ctx.fillText('Simulação ilustrativa — PostosPT · Sem valor oficial.', W / 2, H - 22);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'postospt-barrete.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadedMsg('Imagem do barrete guardada!');
    window.setTimeout(() => setDownloadedMsg(null), 2500);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Live Ribbon Rack Preview */}
      <div className="rounded-2xl border border-[#d4af5a]/35 bg-[var(--md-surface-container)] p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#d4af5a]/18 text-[#f2cc4d] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
                Simulador de Barrete e Precedência
              </h2>
              <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-relaxed">
                Seleciona as tuas medalhas abaixo — o barrete organiza-se automaticamente da esquerda para a direita, de cima para baixo (3 por linha).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={orderedSelected.length === 0}
              onClick={handleDownloadPng}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#d4af5a]/18 border border-[#d4af5a]/50 text-xs font-bold text-[#f2cc4d] hover:bg-[#d4af5a]/28 disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Guardar PNG
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => setSelectedIds([])}
              className="min-h-[38px] px-3 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-xs font-semibold text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar
            </button>
          </div>
        </div>

        {/* Simulated Uniform Backing */}
        <div className="rounded-2xl bg-[#0e1b28] border border-[var(--md-outline-variant)]/60 py-7 px-4 flex flex-col items-center justify-center min-h-[140px] gap-1.5">
          {rows.length === 0 ? (
            <p className="text-xs text-[var(--md-on-surface-variant)] text-center">
              Nenhuma medalha selecionada. Toca nas condecorações abaixo para montar o barrete.
            </p>
          ) : (
            rows.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-1">
                {row.map((medal) => (
                  <div key={medal.id} title={`${medal.order}. ${medal.name}`}>
                    <RibbonSvg medal={medal} width={96} height={28} />
                  </div>
                ))}
              </div>
            ))
          )}
          {downloadedMsg && (
            <p className="text-[11px] font-semibold text-[#f2cc4d] mt-2">{downloadedMsg}</p>
          )}
        </div>

        {orderedSelected.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--md-on-surface-variant)]">
            <span className="font-bold text-[#f2cc4d]">Ordem correta:</span>
            {orderedSelected.map((m, i) => (
              <span key={m.id} className="font-mono">
                {i + 1}. {m.shortName}
                {i < orderedSelected.length - 1 ? ' →' : ''}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Medal Picker Catalog */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {PORTUGUESE_MEDALS.map((medal) => {
          const active = selectedIds.includes(medal.id);
          return (
            <button
              key={medal.id}
              type="button"
              onClick={() => toggleMedal(medal.id)}
              className={`rounded-2xl p-3.5 border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--md-primary-container)]/40 border-[#f2cc4d]/60'
                  : 'bg-[var(--md-surface-container)] border-[var(--md-outline-variant)]/60 hover:bg-[var(--md-surface-container-high)]'
              }`}
            >
              <RibbonSvg medal={medal} width={72} height={22} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] font-bold text-[#f2cc4d]">
                    #{medal.order}
                  </span>
                  <span className="text-xs font-bold text-[var(--md-on-surface)] truncate">
                    {medal.name}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] line-clamp-1 mt-0.5">
                  {MEDAL_CATEGORY_LABELS[medal.category]} · {medal.description}
                </p>
              </div>
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  active
                    ? 'bg-[#f2cc4d] border-[#f2cc4d] text-[#142636]'
                    : 'border-[var(--md-outline-variant)] text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
