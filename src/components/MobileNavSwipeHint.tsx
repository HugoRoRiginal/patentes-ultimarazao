import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface MobileNavSwipeHintProps {
  visible: boolean;
  onDismiss: () => void;
}

export const MobileNavSwipeHint: React.FC<MobileNavSwipeHintProps> = ({
  visible,
  onDismiss,
}) => {
  const { lang } = useI18n();
  if (!visible) return null;

  const text =
    lang === 'en'
      ? 'Swipe menu sideways for more tabs'
      : lang === 'es'
        ? 'Desliza el menú hacia los lados'
        : 'Desliza a barra para o lado';

  return (
    <div
      role="status"
      aria-live="polite"
      className="lg:hidden fixed left-1/2 -translate-x-1/2 bottom-[calc(env(safe-area-inset-bottom,0px)+68px)] z-30 pointer-events-auto"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1e3448]/95 border border-[#f2cc4d]/70 shadow-xl backdrop-blur-md pl-2.5 pr-1.5 py-1 text-[11px] font-bold text-[#f2cc4d] whitespace-nowrap">
        <ChevronLeft className="w-3.5 h-3.5 animate-pulse" />
        <span>{text}</span>
        <ChevronRight className="w-3.5 h-3.5 animate-pulse" />
        <button
          type="button"
          aria-label={lang === 'en' ? 'Dismiss' : lang === 'es' ? 'Cerrar' : 'Fechar'}
          onClick={onDismiss}
          className="ml-0.5 p-1 rounded-full hover:bg-white/10 text-[#e8ebe0] cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
