import React, { useState } from 'react';
import { Award, Shield } from 'lucide-react';
import { BERET_GUIDE, COURSES_GUIDE } from '../../data/berets';

const BeretSvg: React.FC<{ hex: string; rimHex: string; badgeHex: string }> = ({
  hex,
  rimHex,
  badgeHex,
}) => (
  <svg width="78" height="52" viewBox="0 0 78 52" className="shrink-0" aria-hidden="true">
    {/* Soft draped crown */}
    <path
      d="M12 31 C8 16, 23 6, 44 7 C62 8, 74 16, 72 28 C70 35, 58 38, 42 36 C28 35, 16 36, 12 31 Z"
      fill={hex}
      stroke="rgba(0,0,0,0.45)"
      strokeWidth="1.4"
    />
    {/* Top subtle highlight */}
    <path
      d="M22 14 C32 10, 48 10, 60 15"
      fill="none"
      stroke="rgba(255,255,255,0.18)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* Leather headband rim */}
    <path
      d="M12 31 C22 36, 42 38, 57 34 L56 41 C40 45, 22 43, 12 38 Z"
      fill={rimHex}
      stroke="rgba(0,0,0,0.5)"
      strokeWidth="1"
    />
    {/* Stylized cap badge */}
    <ellipse
      cx="29"
      cy="24"
      rx="5.5"
      ry="6.5"
      fill={badgeHex}
      stroke="rgba(0,0,0,0.4)"
      strokeWidth="0.9"
    />
    <circle cx="29" cy="24" r="2.2" fill={hex} opacity="0.55" />
  </svg>
);

export const BeretsCoursesTool: React.FC = () => {
  const [section, setSection] = useState<'berets' | 'courses'>('berets');

  return (
    <div className="flex flex-col gap-4">
      <div className="inline-flex p-1 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] w-full sm:w-auto self-start">
        <button
          type="button"
          onClick={() => setSection('berets')}
          className={`flex-1 sm:flex-initial min-h-[38px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            section === 'berets'
              ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
              : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          Cores de Boinas ({BERET_GUIDE.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('courses')}
          className={`flex-1 sm:flex-initial min-h-[38px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
            section === 'courses'
              ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
              : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          Cursos e Lemas ({COURSES_GUIDE.length})
        </button>
      </div>

      {section === 'berets' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BERET_GUIDE.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 p-4 flex items-center gap-4"
            >
              <div className="rounded-xl bg-[#0e1b28] border border-[var(--md-outline-variant)]/50 p-2 flex items-center justify-center">
                <BeretSvg hex={item.beretHex} rimHex={item.rimHex} badgeHex={item.badgeHex} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#f2cc4d] leading-snug">
                  {item.colorName}
                </div>
                <div className="text-[11px] font-semibold text-[var(--md-on-surface)] mt-0.5">
                  {item.unit} · {item.force}
                </div>
                <p className="text-[11px] text-[var(--md-on-surface-variant)] mt-1 leading-relaxed">
                  {item.meaning}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COURSES_GUIDE.map((course) => (
            <article
              key={course.id}
              className="rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60 p-4 flex flex-col gap-2"
            >
              <div className="flex items-center gap-3">
                <span
                  className="font-mono text-xs font-extrabold px-2.5 py-1.5 rounded-lg text-white shrink-0 min-w-[48px] text-center"
                  style={{ backgroundColor: course.accentHex }}
                >
                  {course.acronym}
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[var(--md-on-surface)] truncate">
                    {course.name}
                  </h3>
                  <div className="text-[11px] text-[var(--md-on-surface-variant)]">
                    {course.force}
                  </div>
                </div>
              </div>
              <p className="text-xs italic font-medium text-[#f2cc4d]">
                {course.motto}
              </p>
              <p className="text-[11px] text-[var(--md-on-surface-variant)] leading-relaxed">
                {course.summary}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
