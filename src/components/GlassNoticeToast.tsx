import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import {
  loadGlassNoticeSeen,
  loadThemeMode,
  markGlassNoticeSeen,
  setThemeMode,
  subscribeThemeMode,
} from '../utils/theme';

interface GlassNoticeToastProps {
  lang: string;
  suppressed?: boolean;
}

export const GlassNoticeToast: React.FC<GlassNoticeToastProps> = ({
  lang,
  suppressed = false,
}) => {
  const [visible, setVisible] = useState<boolean>(
    () => !loadGlassNoticeSeen() && loadThemeMode() === 'glass'
  );

  // If the user switches theme manually from the header/profile, consider the notice seen.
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

  const switchTo = (mode: 'dark-glass' | 'classic') => {
    markGlassNoticeSeen();
    setThemeMode(mode);
    setVisible(false);
  };

  const title =
    lang === 'en'
      ? 'New Glass theme active'
      : lang === 'es'
        ? 'Nuevo tema Glass activo'
        : 'Novo tema Glass ativo';
  const body =
    lang === 'en'
      ? 'Try Dark Glass or Classic anytime using the paintbrush icon next to language or in Profile.'
      : lang === 'es'
        ? 'Prueba Glass Oscuro o Clásico en el icono del pincel junto al idioma o en Perfil.'
        : 'Podes mudar para Glass Escuro ou Clássico no ícone do pincel junto ao idioma ou em Perfil.';
  const darkBtn =
    lang === 'en' ? 'Dark Glass' : lang === 'es' ? 'Glass Oscuro' : 'Glass Escuro';
  const classicBtn =
    lang === 'en' ? 'Classic' : lang === 'es' ? 'Clásico' : 'Clássico';
  const okBtn = lang === 'en' ? 'Got it' : lang === 'es' ? 'Entendido' : 'Boa';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm bottom-[76px] md:bottom-5 z-40 rounded-2xl border border-[var(--md-outline)]/60 bg-[rgba(18,38,60,0.90)] backdrop-blur-xl shadow-2xl p-3.5 text-[var(--md-on-surface)]"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-[var(--md-primary)]/18 border border-[var(--md-primary)]/40 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-[var(--md-primary)]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold leading-snug text-[var(--md-on-surface)]">
              {title}
            </p>
            <button
              type="button"
              onClick={dismiss}
              aria-label={lang === 'en' ? 'Close' : lang === 'es' ? 'Cerrar' : 'Fechar'}
              className="p-0.5 -mr-1 -mt-0.5 rounded-lg text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--md-on-surface-variant)] mt-1">
            {body}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <button
              type="button"
              onClick={dismiss}
              className="min-h-[30px] px-3 rounded-lg bg-[var(--md-primary)] text-[var(--md-on-primary)] text-[11px] font-bold hover:brightness-105 transition cursor-pointer"
            >
              {okBtn}
            </button>
            <button
              type="button"
              onClick={() => switchTo('dark-glass')}
              className="min-h-[30px] px-2.5 rounded-lg border border-[var(--md-outline-variant)] bg-white/8 text-[11px] font-semibold text-[var(--md-on-surface)] hover:bg-white/15 transition-colors cursor-pointer"
            >
              {darkBtn}
            </button>
            <button
              type="button"
              onClick={() => switchTo('classic')}
              className="min-h-[30px] px-2.5 rounded-lg border border-[var(--md-outline-variant)] bg-white/5 text-[11px] font-semibold text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)] hover:bg-white/12 transition-colors cursor-pointer"
            >
              {classicBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
