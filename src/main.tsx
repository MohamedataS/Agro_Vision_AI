import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Intercept and silently drop benign/transient HMR WebSocket connection errors
if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    const errorStr = event.reason ? String(event.reason.message || event.reason) : "";
    if (
      errorStr.includes("WebSocket") || 
      errorStr.includes("websocket") || 
      errorStr.includes("Vite") || 
      errorStr.includes("vite")
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  window.addEventListener("error", (event) => {
    const errorStr = event.message || "";
    if (
      errorStr.includes("WebSocket") || 
      errorStr.includes("websocket") || 
      errorStr.includes("Vite") || 
      errorStr.includes("vite")
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
