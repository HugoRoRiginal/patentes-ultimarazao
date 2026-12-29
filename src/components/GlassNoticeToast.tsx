import React, { useEffect, useState } from 'react';
import { PartyPopper, Rocket, X } from 'lucide-react';
import {
  loadGlassNoticeSeen,
  loadThemeMode,
  markGlassNoticeSeen,
  setThemeMode,
  subscribeThemeMode,
} from '../utils/theme';
import { triggerFireworkSalvo } from './NewYearFireworksCanvas';

interface GlassNoticeToastProps {
  lang: string;
  suppressed?: boolean;
  onOpenTour?: () => void;
}

export const GlassNoticeToast: React.FC<GlassNoticeToastProps> = ({
  lang,
  suppressed = false,
}) => {
  const [visible, setVisible] = useState<boolean>(
    () => !loadGlassNoticeSeen() && loadThemeMode() === 'newyear'
  );

  // If the user switches theme manually, consider the greeting seen.
  useEffect(() => {
    if (!visible) return;
    return subscribeThemeMode(() => {
      markGlassNoticeSeen();
      setVisible(false);
    });
  }, [visible]);

  if (!visible || suppressed) return null;

  const dismiss = () => {
    markGlassNoticeSeen();
    setVisible(false);
  };

  const switchToGlass = () => {
    markGlassNoticeSeen();
    setThemeMode('glass');
    setVisible(false);
  };

  const title =
    lang === 'en'
      ? 'Happy New Year 2027!'
      : lang === 'es'
        ? '¡Próspero Año Nuevo 2027!'
        : 'Boas Entradas e Feliz 2027!';
  const body =
    lang === 'en'
      ? 'Wishing you a great year ahead! You can switch themes anytime using the paintbrush icon at the top.'
      : lang === 'es'
        ? '¡Que tengas un gran año! Puedes cambiar de tema en el icono del pincel cuando quieras.'
        : 'Votos de um excelente 2027 para ti e os teus! Podes mudar de tema no ícone do pincel quando quiseres.';
  const okBtn =
    lang === 'en' ? 'Cheers!' : lang === 'es' ? '¡Gracias!' : 'Igualmente!';
  const launchBtn =
    lang === 'en' ? 'Fireworks' : lang === 'es' ? 'Cohetes' : 'Foguetes';
  const glassBtn =
    lang === 'en' ? 'Glass' : lang === 'es' ? 'Glass' : 'Ver outros';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm bottom-[76px] md:bottom-5 z-40 rounded-2xl border border-[#f5c856]/60 bg-[rgba(12,16,32,0.92)] backdrop-blur-xl shadow-[0_14px_38px_rgba(0,0,0,0.65),0_0_24px_rgba(245,200,86,0.22)] p-3.5 text-[#fffbf0]"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#f5c856]/20 border border-[#f5c856]/50 flex items-center justify-center shrink-0 mt-0.5">
          <PartyPopper className="w-4 h-4 text-[#ffd466]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs sm:text-sm font-bold leading-snug text-[#ffe8a3]">
              {title}
            </p>
            <button
              type="button"
              onClick={dismiss}
              aria-label={lang === 'en' ? 'Close' : lang === 'es' ? 'Cerrar' : 'Fechar'}
              className="p-0.5 -mr-1 -mt-0.5 rounded-lg text-[#e3d5ae] hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[#f0e4be] mt-1">
            {body}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={dismiss}
              className="min-h-[30px] px-3 rounded-lg bg-[#f5c856] text-[#141124] text-[11px] font-bold hover:brightness-110 transition cursor-pointer"
            >
              {okBtn}
            </button>
            <button
              type="button"
              onClick={() => triggerFireworkSalvo(5)}
              className="min-h-[30px] px-2.5 rounded-lg border border-[#f5c856]/50 bg-[#f5c856]/15 text-[11px] font-semibold text-[#ffe8a3] inline-flex items-center gap-1 hover:bg-[#f5c856]/25 transition-colors cursor-pointer"
            >
              <Rocket className="w-3 h-3 shrink-0" />
              {launchBtn}
            </button>
            <button
              type="button"
              onClick={switchToGlass}
              className="min-h-[30px] px-2.5 rounded-lg border border-white/20 bg-white/5 text-[11px] font-semibold text-[#e3d5ae] hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
            >
              {glassBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
