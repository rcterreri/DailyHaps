import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import { AppStateProvider } from './store/AppState.jsx';
import './styles.css';

// Auto-update: a new deploy is picked up the next time the app opens.
registerSW({ immediate: true });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppStateProvider>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
