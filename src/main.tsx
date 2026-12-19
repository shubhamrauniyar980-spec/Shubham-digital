import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __sdsDeferredInstallPrompt?: Event | null;
  }
}

// Capture beforeinstallprompt early before React mounts so it is never missed
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  window.__sdsDeferredInstallPrompt = event;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .catch((error) => {
        console.error('Service worker registration failed:', error);
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
