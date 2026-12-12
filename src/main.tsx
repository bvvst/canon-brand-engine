import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { BUNDLED_FONTS } from './engine/geometry/fontEngine';

// Inject base-aware @font-face declarations so bundled TTF fonts resolve cleanly
// both at root (/) and on subpath deployments (e.g. GitHub Pages).
const baseUrl = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;
const fontStyle = document.createElement('style');
fontStyle.textContent = BUNDLED_FONTS.map(
  (f) =>
    `@font-face { font-family: '${f.family}'; src: url('${baseUrl}fonts/${f.file}') format('truetype'); font-weight: ${f.weight}; font-style: ${f.style}; font-display: swap; }`
).join('\n');
document.head.appendChild(fontStyle);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
