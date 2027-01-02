import { createRoot } from 'react-dom/client';
import { initPWAUpdate } from './services/pwaUpdate';
import { I18nProvider } from './i18n/I18nContext';
import { applyMilitaryTheme } from './utils/theme';
import { applyMotionPref, loadFeedbackPrefs } from './utils/feedback';
import App from './App.tsx';
import './index.css';

applyMilitaryTheme();
applyMotionPref(loadFeedbackPrefs().reducedMotion);
initPWAUpdate();

(window as unknown as Record<string, unknown>).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <App />
  </I18nProvider>
);
