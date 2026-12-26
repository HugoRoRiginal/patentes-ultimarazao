import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="alert"
      className="bg-[var(--md-secondary-container)] border-b border-[var(--md-outline-variant)] px-4 py-2 text-xs text-[var(--md-on-secondary-container)] flex items-center justify-center gap-2"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-[var(--md-primary)]" />
      <span>Modo offline ativo. Todas as patentes, insígnias e o quiz continuam disponíveis.</span>
    </div>
  );
};
