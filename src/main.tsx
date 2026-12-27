import { createRoot } from 'react-dom/client';
import { initPWAUpdate } from './services/pwaUpdate';
import App from './App.tsx';
import './index.css';

initPWAUpdate();

createRoot(document.getElementById('root')!).render(<App />);
