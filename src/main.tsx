import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// @ts-ignore CSS is loaded by the bundler and has no TypeScript module declaration.
import './index.css';

// Automatically reload when an updated PWA service worker replaces an older cached version
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker.controller) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
