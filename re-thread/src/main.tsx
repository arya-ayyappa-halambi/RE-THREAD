import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import './index.css';
import { initDb } from './services';
import { syncLocalUserListingsToFirestore } from './services/firebase/syncInventory';

// Auto-recover if a new production deployment changed chunk hashes while user has tab open
if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    console.warn('Vite preload chunk mismatch detected after deployment. Auto-reloading to latest version...', event);
    window.location.reload();
  });
}

initDb();
syncLocalUserListingsToFirestore();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
