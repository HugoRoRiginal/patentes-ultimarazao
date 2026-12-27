const ANALYTICS_OPT_OUT_KEY = 'postospt:analytics-opt-out';
const CONSENT_EVENT = 'postospt:analytics-consent';

const listeners = new Set<(enabled: boolean) => void>();

export function isAnalyticsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(ANALYTICS_OPT_OUT_KEY) !== '1';
  } catch {
    return true;
  }
}

export function setAnalyticsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (enabled) {
      window.localStorage.removeItem(ANALYTICS_OPT_OUT_KEY);
    } else {
      window.localStorage.setItem(ANALYTICS_OPT_OUT_KEY, '1');
    }
  } catch {
    // Ignore privacy-mode or quota errors
  }

  for (const listener of listeners) {
    listener(enabled);
  }

  try {
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { enabled } }));
  } catch {
    // Ignore environments without CustomEvent
  }
}

export function subscribeAnalyticsConsent(
  listener: (enabled: boolean) => void
): () => void {
  listeners.add(listener);
  listener(isAnalyticsEnabled());

  const handleStorage = (event: StorageEvent) => {
    if (event.key === ANALYTICS_OPT_OUT_KEY || event.key === null) {
      listener(isAnalyticsEnabled());
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorage);
    }
  };
}
