import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/styles.css';
import { LuminaGridApp } from './LuminaGridApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LuminaGridApp />
  </StrictMode>
);
