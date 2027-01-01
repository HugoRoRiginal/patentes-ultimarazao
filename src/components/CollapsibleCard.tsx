import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleCardProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  headerRight?: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  chevronClassName?: string;
  compact?: boolean;
  children: React.ReactNode;
}

export const CollapsibleCard: React.FC<CollapsibleCardProps> = ({
  title,
  subtitle,
  icon,
  badge,
  headerRight,
  defaultOpen = false,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  chevronClassName = 'text-[var(--md-primary)]',
  compact = false,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className={`rounded-2xl border border-[var(--md-outline-variant)]/85 bg-[var(--md-surface-container)] overflow-hidden transition-colors duration-150 ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-2.5 ${
          compact ? 'px-3.5 py-2.5 sm:px-4' : 'px-4 py-3.5 sm:px-5'
        } ${headerClassName}`}
      >
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="tap-snappy flex items-center gap-3 min-w-0 min-h-[40px] flex-1 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-primary)] rounded-xl -mx-1.5 px-1.5 py-1 hover:bg-white/[0.035]"
        >
          {icon && <div className="shrink-0">{icon}</div>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className={`font-bold text-[var(--md-on-surface)] leading-snug tracking-[-0.005em] ${
                  compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]'
                }`}
              >
                {title}
              </span>
              {badge && <span className="shrink-0">{badge}</span>}
            </div>
            {subtitle && (
              <div className="text-[11px] sm:text-xs text-[var(--md-on-surface-variant)] mt-0.5 leading-snug">
                {subtitle}
              </div>
            )}
          </div>
          {!headerRight && (
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform duration-200 ease-out ${chevronClassName} ${
                open ? 'rotate-180' : 'opacity-80 group-hover:opacity-100'
              }`}
            />
          )}
        </button>

        {headerRight && (
          <div className="flex items-center gap-1.5 shrink-0">
            {headerRight}
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? 'Minimizar' : 'Expandir'}
              onClick={() => setOpen((v) => !v)}
              className="tap-snappy min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl hover:bg-[var(--md-surface-container-high)] cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ease-out ${chevronClassName} ${
                  open ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        )}
      </div>

      {open && (
        <div
          className={`card-expand-enter border-t border-[var(--md-outline-variant)]/45 ${
            compact ? 'px-3.5 pb-3.5 pt-3 sm:px-4' : 'px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5'
          } ${bodyClassName}`}
        >
          {children}
        </div>
      )}
    </section>
  );
};
