import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { exposeApi, setupApiEndpoint } from './lib/api-handler';

// Setup API endpoint
setupApiEndpoint();
exposeApi();

// Sync database to server cache every 2 seconds
setInterval(() => {
  const localdbData = localStorage.getItem('localdb');
  if (localdbData) {
    try {
      const db = JSON.parse(localdbData);
      fetch('/api/update-cache', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(db)
      }).catch(() => {
        // Ignore errors
      });
    } catch (error) {
      // Ignore errors
    }
  }
}, 2000);

// Check for updates from server every 3 seconds
setInterval(() => {
  fetch('/api/get-cache')
    .then(res => res.json())
    .then(result => {
      if (result.success && result.data) {
        const currentData = localStorage.getItem('localdb');
        const newData = JSON.stringify(result.data);
        
        // Only update if data changed
        if (currentData !== newData) {
          localStorage.setItem('localdb', newData);
          // Trigger storage event for other tabs
          window.dispatchEvent(new Event('storage'));
        }
      }
    })
    .catch(() => {
      // Ignore errors
    });
}, 3000);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
