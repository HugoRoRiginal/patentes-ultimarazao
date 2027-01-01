import React, { useState } from 'react';
import { CheckCircle2, Download, FileJson, FileSpreadsheet } from 'lucide-react';
import type { InstallStatsSnapshot } from '../../services/installTracker';
import type { VisitStatsSnapshot } from '../../services/visitTracker';
import type { LinkClicksSnapshot } from '../../services/linkClickTracker';
import type { PollView } from '../../services/polls';
import type { AdminGpsRoomSummary } from '../../services/adminRooms';
import { AIRSOFT_EXTERNAL_LINK, COMMUNITY_LINKS } from '../../data/community';
import { CollapsibleCard } from '../CollapsibleCard';
import { useI18n } from '../../i18n/I18nContext';

interface AdminExportCardProps {
  installState: InstallStatsSnapshot;
  visitState: VisitStatsSnapshot;
  linkState: LinkClicksSnapshot;
  polls: PollView[];
  rooms: AdminGpsRoomSummary[];
}

function escapeCsvCell(value: string | number | null | undefined): string {
  let str = value === null || value === undefined ? '' : String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AdminExportCard: React.FC<AdminExportCardProps> = ({
  installState,
  visitState,
  linkState,
  polls,
  rooms,
}) => {
  const { lang } = useI18n();
  const [lastExport, setLastExport] = useState<'json' | 'csv' | null>(null);

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'PostosPT',
      installs: {
        totalCount: installState.count,
        updatedAt: installState.updatedAt ? installState.updatedAt.toISOString() : null,
      },
      visits7d: {
        total: visitState.totalVisits7d,
        liveTotal: visitState.liveVisitsTotal7d,
        baselineTotal: visitState.baselineVisitsTotal7d,
        totalErrors: visitState.totalErrors7d,
        dailySeries: visitState.dailySeries.map((d) => ({
          date: d.dateKey,
          visits: d.visits,
          liveVisits: d.liveVisits,
          baselineVisits: d.baselineVisits,
          errors: d.errors,
        })),
        countries: visitState.countriesList.map((c) => ({
          code: c.code,
          name: c.name,
          visits: c.visits,
          liveVisits: c.liveVisits,
          baselineVisits: c.baselineVisits,
        })),
      },
      communityLinkClicks: {
        total: linkState.totalClicks,
        links: [
          ...COMMUNITY_LINKS.map((item) => ({
            id: item.id,
            title: item.label,
            clicks: linkState.counts[item.id] ?? 0,
          })),
          {
            id: 'airsoft',
            title: `${AIRSOFT_EXTERNAL_LINK.name} (${AIRSOFT_EXTERNAL_LINK.tag[lang]})`,
            clicks: linkState.counts.airsoft ?? 0,
          },
        ],
      },
      polls: polls.map((poll) => ({
        id: poll.id,
        question: poll.question,
        status: poll.status,
        totalVotes: poll.options.reduce((sum, o) => sum + o.totalVotes, 0),
        options: poll.options.map((o) => ({
          label: o.label,
          votes: o.totalVotes,
        })),
      })),
      gpsRooms: rooms.map((room) => ({
        id: room.id,
        name: room.name,
        status: room.status,
        memberCount: room.memberCount,
        updatedAt: room.updatedAtMs ? new Date(room.updatedAtMs).toISOString() : null,
      })),
    };

    triggerDownload(
      `postospt-admin-${dateStamp}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    setLastExport('json');
    window.setTimeout(() => setLastExport(null), 4000);
  };

  const handleExportCsv = () => {
    const lines: string[] = [];
    const pushRow = (cells: Array<string | number | null | undefined>) => {
      lines.push(cells.map(escapeCsvCell).join(';'));
    };

    pushRow(['Secção', 'Item', 'Detalhe', 'Valor', 'Extra']);
    pushRow(['Resumo', 'Data de exportação', dateStamp, new Date().toISOString(), '']);
    pushRow(['Instalações', 'Total registado', '', installState.count ?? 0, '']);
    pushRow(['Visitas (7d)', 'Total 7 dias', '', visitState.totalVisits7d, `Erros: ${visitState.totalErrors7d}`]);
    pushRow(['Cliques', 'Total comunidade', '', linkState.totalClicks, '']);

    for (const d of visitState.dailySeries) {
      pushRow(['Visitas por dia', d.dateKey, d.fullLabel, d.visits, `Ao vivo: ${d.liveVisits} | Erros: ${d.errors}`]);
    }
    for (const c of visitState.countriesList) {
      pushRow(['Visitas por país', c.code, c.name, c.visits, `Ao vivo: ${c.liveVisits}`]);
    }
    for (const item of COMMUNITY_LINKS) {
      pushRow(['Cliques por link', item.id, item.label, linkState.counts[item.id] ?? 0, '']);
    }
    pushRow([
      'Cliques por link',
      'airsoft',
      `${AIRSOFT_EXTERNAL_LINK.name} (${AIRSOFT_EXTERNAL_LINK.tag[lang]})`,
      linkState.counts.airsoft ?? 0,
      'Externo',
    ]);
    for (const p of polls) {
      const totalVotes = p.options.reduce((sum, o) => sum + o.totalVotes, 0);
      pushRow(['Sondagens', p.id, p.question, totalVotes, p.status]);
    }
    for (const r of rooms) {
      pushRow(['Salas GPS', r.id, r.name, r.memberCount ?? '', r.status]);
    }

    // UTF-8 BOM for proper Portuguese accents in Excel
    triggerDownload(
      `postospt-admin-${dateStamp}.csv`,
      `\uFEFF${lines.join('\r\n')}`,
      'text/csv;charset=utf-8'
    );
    setLastExport('csv');
    window.setTimeout(() => setLastExport(null), 4000);
  };

  const copy = {
    title:
      lang === 'en'
        ? 'Export report'
        : lang === 'es'
          ? 'Exportar informe'
          : 'Exportar relatório',
    subtitle:
      lang === 'en'
        ? 'Download a snapshot of visits, installs, clicks, polls and GPS rooms.'
        : lang === 'es'
          ? 'Descarga una copia de visitas, instalaciones, clics, encuestas y salas GPS.'
          : 'Descarrega os dados atuais de visitas, instalações, cliques, sondagens e salas GPS.',
    csvTitle: lang === 'en' ? 'Export CSV (Excel)' : lang === 'es' ? 'Exportar CSV (Excel)' : 'Exportar CSV (Excel)',
    csvNote:
      lang === 'en'
        ? 'Opens directly in Excel or Google Sheets.'
        : lang === 'es'
          ? 'Se abre directamente en Excel o Google Sheets.'
          : 'Abre diretamente no Excel ou Google Sheets.',
    jsonTitle: lang === 'en' ? 'Export JSON' : lang === 'es' ? 'Exportar JSON' : 'Exportar JSON',
    jsonNote:
      lang === 'en'
        ? 'Complete structured backup for analysis.'
        : lang === 'es'
          ? 'Copia estructurada completa para análisis.'
          : 'Cópia estruturada completa para arquivo ou análise.',
    saved:
      lang === 'en'
        ? 'Report downloaded successfully.'
        : lang === 'es'
          ? 'Informe descargado correctamente.'
          : 'Relatório descarregado com sucesso.',
  };

  return (
    <CollapsibleCard
      className="!rounded-3xl !border-[#74b4ed]/30 shadow-md"
      icon={
        <div className="w-9 h-9 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center">
          <Download className="w-4 h-4" />
        </div>
      }
      title={copy.title}
      subtitle={copy.subtitle}
      defaultOpen={false}
      bodyClassName="flex flex-col gap-3"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleExportCsv}
          className="min-h-[60px] rounded-2xl bg-[var(--md-surface-container-low)] border border-[#f5d04e]/35 hover:bg-[var(--md-surface-container-high)] p-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-[#f5d04e]/15 text-[#f5d04e] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--md-on-surface)]">
              {copy.csvTitle}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug">
              {copy.csvNote}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={handleExportJson}
          className="min-h-[60px] rounded-2xl bg-[var(--md-surface-container-low)] border border-[#74b4ed]/35 hover:bg-[var(--md-surface-container-high)] p-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors"
        >
          <div className="w-10 h-10 rounded-xl bg-[#74b4ed]/15 text-[#74b4ed] flex items-center justify-center shrink-0">
            <FileJson className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-[var(--md-on-surface)]">
              {copy.jsonTitle}
            </div>
            <div className="text-[11px] text-[var(--md-on-surface-variant)] leading-snug">
              {copy.jsonNote}
            </div>
          </div>
        </button>
      </div>

      {lastExport && (
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            {copy.saved} ({lastExport.toUpperCase()})
          </span>
        </div>
      )}
    </CollapsibleCard>
  );
};
