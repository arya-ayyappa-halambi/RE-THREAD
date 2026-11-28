import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import './index.css';
import { initDb } from './services';
import { syncLocalUserListingsToFirestore } from './services/firebase/syncInventory';

initDb();
syncLocalUserListingsToFirestore();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
