import React, { useMemo, useState } from 'react';
import { BookText, Search, X } from 'lucide-react';
import { ACRONYMS, ACRONYM_AREAS, type AcronymItem } from '../../data/acronyms';

export const AcronymsTool: React.FC = () => {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<'Todos' | AcronymItem['area']>('Todos');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ACRONYMS.filter((item) => {
      if (area !== 'Todos' && item.area !== area) return false;
      if (!q) return true;
      return (
        item.acronym.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q)
      );
    });
  }, [query, area]);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-5 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] flex items-center justify-center shrink-0">
            <BookText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--md-on-surface)]">
              Dicionário de Siglas e Acrónimos
            </h2>
            <p className="text-xs text-[var(--md-on-surface-variant)] mt-0.5">
              Pesquisa offline instantânea entre {ACRONYMS.length} siglas militares, policiais, de emergência e OTAN.
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--md-on-surface-variant)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: EMGFA, UEP, NEP, CTOE, SIOPS, EOD..."
            className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)] text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar pesquisa"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ACRONYM_AREAS.map((a) => {
            const active = area === a;
            return (
              <button
                key={a}
                type="button"
                onClick={() => setArea(a)}
                className={`min-h-[34px] px-3 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                    : 'bg-[var(--md-surface-container-low)] border border-[var(--md-outline-variant)]/60 text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                }`}
              >
                {a}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] p-8 text-center text-xs text-[var(--md-on-surface-variant)]">
          Nenhuma sigla encontrada para «{query}».
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filtered.map((item) => (
            <article
              key={`${item.acronym}-${item.area}`}
              className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-extrabold text-[#f2cc4d]">
                  {item.acronym}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)]">
                  {item.area}
                </span>
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-[var(--md-on-surface)]">
                {item.meaning}
              </h3>
              <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
