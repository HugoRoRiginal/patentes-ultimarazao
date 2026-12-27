import { createRoot } from 'react-dom/client';
import { initPWAUpdate } from './services/pwaUpdate';
import { I18nProvider } from './i18n/I18nContext';
import App from './App.tsx';
import './index.css';

initPWAUpdate();

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <App />
  </I18nProvider>
);
