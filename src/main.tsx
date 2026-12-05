import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    const key = 'shs_exit_vite_preload_reloaded';
    try {
      if (!window.sessionStorage.getItem(key)) {
        window.sessionStorage.setItem(key, '1');
        event.preventDefault();
        window.location.reload();
      }
    } catch {
      // Ignore sessionStorage restrictions in private contexts
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);

