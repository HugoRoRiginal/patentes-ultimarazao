import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'compact';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'sidebar',
  className = '',
}) => {
  const { isInstallable, isStandalone, isIOS, isInAppBrowser, inAppName, installApp } =
    usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await installApp();
    } else {
      setShowInstructions(true);
    }
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-sm font-semibold bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] hover:brightness-105 transition cursor-pointer ${className}`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="truncate">Instalar no Android</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicação no Android"
          className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-full text-xs font-semibold bg-[var(--md-surface-container-high)] text-[var(--md-primary)] hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Instalar</span>
        </button>
      )}

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
          onClick={() => setShowInstructions(false)}
        >
          <div
            className="w-full max-w-sm bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)] rounded-3xl p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Ícone PostosPT"
                  className="w-10 h-10 rounded-xl shrink-0"
                />
                <div>
                  <h3
                    id="install-modal-title"
                    className="text-sm font-semibold text-[var(--md-on-surface)]"
                  >
                    Instalar PostosPT
                  </h3>
                  <p className="text-xs text-[var(--md-on-surface-variant)]">
                    {isIOS ? 'Adicionar ao ecrã inicial (iOS)' : 'Instalar como app no Android'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fechar instruções"
                onClick={() => setShowInstructions(false)}
                className="p-2 rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)] hover:text-[var(--md-on-surface)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInAppBrowser && (
              <div className="rounded-xl bg-[#d4af5a]/14 border border-[#d4af5a]/45 p-3 text-xs text-[#f2cc4d] leading-relaxed">
                Abriste o link dentro do <strong>{inAppName}</strong>. Toca nos 3 pontos{' '}
                <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5" /> em cima e escolhe{' '}
                <strong>{isIOS ? 'Abrir no Safari' : 'Abrir no navegador (Chrome)'}</strong> antes
                de instalar.
              </div>
            )}

            {isIOS ? (
              <ol className="text-xs text-[var(--md-on-surface-variant)] space-y-2.5 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">1.</span>
                  <span>
                    Toque em <Share className="w-3.5 h-3.5 inline mx-0.5 text-[var(--md-primary)]" /> Partilhar na barra do Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">2.</span>
                  <span>
                    Escolha <strong className="text-[var(--md-on-surface)]">Adicionar ao Ecrã Inicial</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">3.</span>
                  <span>
                    Confirme em <strong className="text-[var(--md-on-surface)]">Adicionar</strong> para abrir em ecrã inteiro.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-[var(--md-on-surface-variant)] space-y-2.5 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">1.</span>
                  <span>
                    No Chrome para Android, toque no menu <MoreVertical className="w-3.5 h-3.5 inline mx-0.5 text-[var(--md-primary)]" /> no canto superior direito.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">2.</span>
                  <span>
                    Selecione <strong className="text-[var(--md-on-surface)]">Instalar aplicação</strong> ou{' '}
                    <strong className="text-[var(--md-on-surface)]">Adicionar ao ecrã inicial</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono text-[var(--md-primary)] font-semibold">3.</span>
                  <span>
                    Confirme para aceder ao PostosPT offline com atalhos rápidos.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="w-full py-3 rounded-2xl bg-[var(--md-primary)] text-[var(--md-on-primary)] text-sm font-semibold hover:brightness-105 transition cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
